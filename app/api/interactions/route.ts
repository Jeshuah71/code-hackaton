import { NextResponse } from "next/server";
import type { Node, Relationship } from "neo4j-driver";
import { getNeo4jDriver } from "@/lib/neo4j";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";
import type { Drug, InteractionResult } from "@/lib/types";

type DrugNode = Node<number, Drug>;
type InteractionRelationship = Relationship<number, {
  severity: "mild" | "moderate" | "serious";
  interactionId: string;
}>;

const maxBodyBytes = 10_000;
const maxDrugNameLength = 100;
const drugNamePattern = /^[\p{L}\p{N}\s.'()+-]+$/u;

function fromNode(node: DrugNode): Drug {
  return {
    id: node.properties.id,
    name: node.properties.name,
    genericName: node.properties.genericName,
    brandNames: node.properties.brandNames ?? [],
    category: node.properties.category,
    isOTC: node.properties.isOTC,
    commonFor: node.properties.commonFor ?? [],
  };
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rateLimit = checkRateLimit({
    key: `interactions:${ip}`,
    limit: 30,
    windowMs: 60_000,
  });

  if (!rateLimit.allowed) {
    return rateLimitResponse(rateLimit.resetAt);
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);

  if (contentLength > maxBodyBytes) {
    return NextResponse.json({ error: "Request body is too large." }, { status: 413 });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const drugs = Array.isArray((body as { drugs?: unknown }).drugs)
    ? (body as { drugs: unknown[] }).drugs
        .filter((drug): drug is string => typeof drug === "string")
        .map((drug) => drug.trim())
        .filter((drug) => drug.length > 0)
        .slice(0, 10)
    : [];

  const invalidDrug = drugs.find(
    (drug) => drug.length > maxDrugNameLength || !drugNamePattern.test(drug),
  );

  if (invalidDrug) {
    return NextResponse.json(
      { error: "Medication names contain unsupported characters." },
      { status: 400 },
    );
  }

  if (drugs.length < 2) {
    return NextResponse.json({ interactions: [], safe: [] });
  }

  const driver = getNeo4jDriver();
  const session = driver.session();

  try {
    const interactionResult = await session.executeRead((tx) =>
      tx.run(
        `
        MATCH (d1:Drug)-[r:INTERACTS_WITH]->(d2:Drug)
        WHERE d1.name IN $drugs AND d2.name IN $drugs
        MATCH (i:Interaction {id: r.interactionId})
        RETURN d1, d2, r, i
        `,
        { drugs },
      ),
    );
    const drugResult = await session.executeRead((tx) =>
      tx.run(
        `
        MATCH (d:Drug)
        WHERE d.name IN $drugs
        RETURN d
        `,
        { drugs },
      ),
    );

    const interactions: InteractionResult[] = interactionResult.records.map((record) => {
      const drugA = fromNode(record.get("d1") as DrugNode);
      const drugB = fromNode(record.get("d2") as DrugNode);
      const relationship = record.get("r") as InteractionRelationship;
      const interaction = record.get("i") as Node<number, {
        id: string;
        severity: "mild" | "moderate" | "serious";
        plainEnglish: string;
        clinicalNote: string;
        askDoctorAbout: string;
      }>;

      return {
        id: interaction.properties.id,
        severity: relationship.properties.severity,
        plainEnglish: interaction.properties.plainEnglish,
        clinicalNote: interaction.properties.clinicalNote,
        askDoctorAbout: interaction.properties.askDoctorAbout,
        drugA,
        drugB,
      };
    });

    const affectedNames = new Set(
      interactions.flatMap((interaction) => [
        interaction.drugA.name,
        interaction.drugB.name,
      ]),
    );
    const safe = drugResult.records
      .map((record) => fromNode(record.get("d") as DrugNode))
      .filter((drug) => !affectedNames.has(drug.name));

    return NextResponse.json({ interactions, safe });
  } catch {
    return NextResponse.json(
      { error: "Unable to check interactions right now." },
      { status: 500 },
    );
  } finally {
    await session.close();
  }
}
