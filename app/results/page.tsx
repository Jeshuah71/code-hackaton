"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { InteractionsResponse, InteractionResult, Severity } from "@/lib/types";

const severityOrder: Severity[] = ["serious", "moderate", "mild"];
type Language = "en" | "es";
type Region = "us" | "ecuador" | "general";

const severityClasses: Record<Severity, string> = {
  serious: "border-[#FCA5A5] bg-[#FEF2F2] text-[#DC2626]",
  moderate: "border-[#FDBA74] bg-[#FFF7ED] text-[#D97706]",
  mild: "border-[#86EFAC] bg-[#F0FDF4] text-[#16A34A]",
};

const resultCopy = {
  en: {
    back: "Check different medications",
    download: "Download report",
    reportLabel: "MedGuard interaction report",
    title: "Medication safety results",
    known: "Known interactions",
    serious: "Serious",
    moderate: "Moderate",
    mild: "Mild",
    loading: "Checking known interactions...",
    unavailable: "Interaction results are unavailable. Check your Neo4j settings.",
    none: "No known interactions found between these medications",
    noneDetail:
      "This does not rule out every possible risk. Keep using the medication list during doctor or pharmacist visits.",
    actionTitle: "Bring this report to a pharmacist or doctor",
    actionDetail:
      "MedGuard found known interactions in this medication list. Do not stop or change prescriptions based on this report alone; use it to ask a focused medication safety question.",
    severityHeading: {
      serious: "Serious interactions",
      moderate: "Moderate interactions",
      mild: "Mild interactions",
    },
    ask: "Ask your doctor or pharmacist:",
    safe: "No listed interactions found for",
    disclaimer: {
      us: "This report uses public medication safety information, including FDA-oriented interaction context. It is not medical advice.",
      ecuador:
        "This report uses known medication safety information for education. It is not an official ARCSA or MSP service, and Ecuadorian availability, brands, and sanitary registration may vary.",
      general:
        "This report uses public medication safety information. Availability, product names, and clinical guidance may vary by country.",
    },
  },
  es: {
    back: "Revisar otros medicamentos",
    download: "Descargar reporte",
    reportLabel: "Reporte de interacciones de MedGuard",
    title: "Resultados de seguridad de medicamentos",
    known: "Interacciones conocidas",
    serious: "Serias",
    moderate: "Moderadas",
    mild: "Leves",
    loading: "Revisando interacciones conocidas...",
    unavailable: "Los resultados no están disponibles. Revise la configuración de Neo4j.",
    none: "No se encontraron interacciones conocidas entre estos medicamentos",
    noneDetail:
      "Esto no descarta todos los riesgos posibles. Lleve esta lista a sus consultas con un médico o farmacéutico.",
    actionTitle: "Lleve este reporte a un farmacéutico o médico",
    actionDetail:
      "MedGuard encontró interacciones conocidas en esta lista. No suspenda ni cambie medicamentos solo por este reporte; úselo para hacer una pregunta específica de seguridad.",
    severityHeading: {
      serious: "Interacciones serias",
      moderate: "Interacciones moderadas",
      mild: "Interacciones leves",
    },
    ask: "Pregunte a su médico o farmacéutico:",
    safe: "No se encontraron interacciones listadas para",
    disclaimer: {
      us: "Este reporte usa información pública de seguridad de medicamentos, incluyendo contexto de interacciones usado en EE. UU. No es consejo médico.",
      ecuador:
        "Este reporte usa información conocida de seguridad de medicamentos con fines educativos. No es un servicio oficial de ARCSA o MSP, y la disponibilidad, marcas y registros sanitarios pueden variar en Ecuador.",
      general:
        "Este reporte usa información pública de seguridad de medicamentos. La disponibilidad, nombres comerciales y guía clínica pueden variar según el país.",
    },
  },
};

function ResultsContent() {
  const searchParams = useSearchParams();
  const language = searchParams.get("lang") === "es" ? "es" : "en";
  const regionParam = searchParams.get("region");
  const region: Region =
    regionParam === "ecuador" || regionParam === "general" ? regionParam : "us";
  const t = resultCopy[language satisfies Language];
  const drugs = useMemo(
    () => Array.from(new Set(searchParams.getAll("drugs").filter(Boolean))).slice(0, 10),
    [searchParams],
  );
  const [data, setData] = useState<InteractionsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (drugs.length < 2) {
      setLoading(false);
      setData({ interactions: [], safe: [] });
      return;
    }

    async function loadInteractions() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch("/api/interactions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ drugs }),
        });
        const payload = (await response.json()) as InteractionsResponse & {
          error?: string;
        };

        if (!response.ok) {
          throw new Error(payload.error ?? "Interaction check failed");
        }

        setData(payload);
      } catch {
        setError(t.unavailable);
      } finally {
        setLoading(false);
      }
    }

    loadInteractions();
  }, [drugs, t.unavailable]);

  const grouped = useMemo(() => {
    const groups: Record<Severity, InteractionResult[]> = {
      serious: [],
      moderate: [],
      mild: [],
    };

    data?.interactions.forEach((interaction) => {
      groups[interaction.severity].push(interaction);
    });

    return groups;
  }, [data]);

  const severityCounts = useMemo(
    () => ({
      serious: grouped.serious.length,
      moderate: grouped.moderate.length,
      mild: grouped.mild.length,
    }),
    [grouped],
  );

  return (
    <main className="min-h-screen bg-[#F7FAF8] text-[#17211E] print-friendly">
      <section className="mx-auto w-full max-w-4xl px-5 py-6 sm:px-8">
        <div className="no-print mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-md border border-[#B9C9C4] bg-white px-4 font-semibold text-[#0F6E56] hover:bg-[#F2F7F5]"
            href="/"
          >
            {t.back}
          </Link>
          <button
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-[#0F6E56] px-4 font-semibold text-white hover:bg-[#0B5C48]"
            onClick={() => window.print()}
            type="button"
          >
            {t.download}
          </button>
        </div>

        <header className="rounded-lg border border-[#D6E1DD] bg-white p-5 shadow-sm sm:p-6">
          <p className="font-semibold text-[#0F6E56]">{t.reportLabel}</p>
          <h1 className="mt-2 text-3xl font-semibold leading-tight text-[#12352D]">
            {t.title}
          </h1>
          <div className="mt-5 flex flex-wrap gap-2">
            {drugs.map((drug) => (
              <span
                className="rounded-md border border-[#B9C9C4] bg-[#F2F7F5] px-3 py-2 text-base font-medium"
                key={drug}
              >
                {drug}
              </span>
            ))}
          </div>
          {!loading && !error && data && (
            <div className="mt-6 grid gap-3 sm:grid-cols-4">
              <div className="rounded-md border border-[#D6E1DD] bg-[#F7FAF8] p-4">
                <p className="text-3xl font-semibold text-[#12352D]">
                  {data.interactions.length}
                </p>
                <p className="mt-1 text-sm text-[#5E6C67]">{t.known}</p>
              </div>
              <div className="rounded-md border border-[#FCA5A5] bg-[#FEF2F2] p-4">
                <p className="text-3xl font-semibold text-[#DC2626]">
                  {severityCounts.serious}
                </p>
                <p className="mt-1 text-sm text-[#7F1D1D]">{t.serious}</p>
              </div>
              <div className="rounded-md border border-[#FDBA74] bg-[#FFF7ED] p-4">
                <p className="text-3xl font-semibold text-[#D97706]">
                  {severityCounts.moderate}
                </p>
                <p className="mt-1 text-sm text-[#7C2D12]">{t.moderate}</p>
              </div>
              <div className="rounded-md border border-[#86EFAC] bg-[#F0FDF4] p-4">
                <p className="text-3xl font-semibold text-[#16A34A]">
                  {severityCounts.mild}
                </p>
                <p className="mt-1 text-sm text-[#14532D]">{t.mild}</p>
              </div>
            </div>
          )}
        </header>

        {loading && (
          <section className="mt-6 rounded-lg border border-[#D6E1DD] bg-white p-6">
            {t.loading}
          </section>
        )}

        {error && (
          <section className="mt-6 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] p-6 text-[#991B1B]">
            {error}
          </section>
        )}

        {!loading && !error && data && data.interactions.length === 0 && (
          <section className="mt-6 rounded-lg border border-[#86EFAC] bg-white p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#16A34A] text-2xl font-bold text-white">
              ✓
            </div>
            <h2 className="mt-4 text-2xl font-semibold text-[#12352D]">
              {t.none}
            </h2>
            <p className="mt-3 leading-7 text-[#4C5F59]">
              {t.noneDetail}
            </p>
          </section>
        )}

        {!loading && !error && data && data.interactions.length > 0 && (
          <div className="mt-6 space-y-6">
            <section className="rounded-lg border border-[#FCA5A5] bg-white p-5 shadow-sm">
              <h2 className="text-2xl font-semibold text-[#12352D]">
                {t.actionTitle}
              </h2>
              <p className="mt-3 leading-7 text-[#4C5F59]">
                {t.actionDetail}
              </p>
            </section>
            {severityOrder.map((severity) => {
              const interactions = grouped[severity];

              if (interactions.length === 0) {
                return null;
              }

              return (
                <section key={severity}>
                  <h2 className="mb-3 text-xl font-semibold capitalize text-[#12352D]">
                    {t.severityHeading[severity]}
                  </h2>
                  <div className="space-y-4">
                    {interactions.map((interaction) => (
                      <article
                        className="rounded-lg border border-[#D6E1DD] bg-white p-5 shadow-sm"
                        key={interaction.id}
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <h3 className="text-2xl font-semibold leading-tight text-[#12352D]">
                            {interaction.drugA.name} + {interaction.drugB.name}
                          </h3>
                          <span
                            className={`inline-flex w-fit rounded-md border px-3 py-1 text-sm font-bold uppercase tracking-normal ${severityClasses[interaction.severity]}`}
                          >
                            {interaction.severity}
                          </span>
                        </div>
                        <p className="mt-4 leading-7 text-[#3E514B]">
                          {interaction.plainEnglish}
                        </p>
                        <div className="mt-4 rounded-md bg-[#F7FAF8] p-4">
                          <p className="text-base font-semibold text-[#12352D]">
                            {t.ask}
                          </p>
                          <p className="mt-1 leading-7 text-[#3E514B]">
                            {interaction.askDoctorAbout}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {!loading && !error && data && data.safe.length > 0 && (
          <section className="mt-6 rounded-lg border border-[#D6E1DD] bg-white p-5">
            <h2 className="text-xl font-semibold text-[#12352D]">
              {t.safe}
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {data.safe.map((drug) => (
                <span
                  className="rounded-md border border-[#86EFAC] bg-[#F0FDF4] px-3 py-2 text-base font-medium text-[#16A34A]"
                  key={drug.id}
                >
                  {drug.name}
                </span>
              ))}
            </div>
          </section>
        )}
        <footer className="mt-8 border-t border-[#D6E1DD] pt-5 text-sm leading-6 text-[#5E6C67]">
          {t.disclaimer[region]}
        </footer>
      </section>
    </main>
  );
}

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#F7FAF8] px-5 py-6 text-[#17211E]">
          Loading report...
        </main>
      }
    >
      <ResultsContent />
    </Suspense>
  );
}
