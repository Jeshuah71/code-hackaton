import { loadEnvConfig } from "@next/env";
import { drugs, interactions } from "../lib/seed-data";
import { getNeo4jDriver } from "../lib/neo4j";

loadEnvConfig(process.cwd());

async function seedNeo4j() {
  const driver = getNeo4jDriver();
  const session = driver.session();

  try {
    await session.executeWrite((tx) =>
      tx.run(`
        MATCH (n)
        DETACH DELETE n
      `),
    );

    await session.executeWrite((tx) =>
      tx.run(
        `
        UNWIND $drugs AS drug
        MERGE (d:Drug {id: drug.id})
        SET d.name = drug.name,
            d.genericName = drug.genericName,
            d.brandNames = drug.brandNames,
            d.category = drug.category,
            d.isOTC = drug.isOTC,
            d.commonFor = drug.commonFor
        `,
        { drugs },
      ),
    );

    await session.executeWrite((tx) =>
      tx.run(
        `
        UNWIND $interactions AS interaction
        MATCH (d1:Drug {name: interaction.drugA})
        MATCH (d2:Drug {name: interaction.drugB})
        MERGE (i:Interaction {id: interaction.id})
        SET i.severity = interaction.severity,
            i.plainEnglish = interaction.plainEnglish,
            i.clinicalNote = interaction.clinicalNote,
            i.askDoctorAbout = interaction.askDoctorAbout
        MERGE (d1)-[r:INTERACTS_WITH {interactionId: interaction.id}]->(d2)
        SET r.severity = interaction.severity
        MERGE (d1)-[:HAS_INTERACTION]->(i)
        MERGE (d2)-[:HAS_INTERACTION]->(i)
        `,
        { interactions },
      ),
    );

    await session.executeWrite((tx) =>
      tx.run(`
        CREATE CONSTRAINT drug_id IF NOT EXISTS
        FOR (d:Drug)
        REQUIRE d.id IS UNIQUE
      `),
    );

    await session.executeWrite((tx) =>
      tx.run(`
        CREATE CONSTRAINT interaction_id IF NOT EXISTS
        FOR (i:Interaction)
        REQUIRE i.id IS UNIQUE
      `),
    );

    console.log(`Seeded ${drugs.length} drugs and ${interactions.length} interactions.`);
  } finally {
    await session.close();
    await driver.close();
  }
}

seedNeo4j().catch((error) => {
  console.error(error);
  process.exit(1);
});
