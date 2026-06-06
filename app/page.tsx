"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { SearchDrugHit } from "@/lib/types";

const maxMedications = 10;
type Language = "en" | "es";
type Region = "us" | "ecuador" | "general";

const copy = {
  en: {
    safetyCheck: "Medication safety check",
    headline: "Check if your loved one's medications are safe together",
    subheadline: {
      us: "Free tool for family caregivers - powered by public FDA medication safety data",
      ecuador:
        "Free tool for family caregivers - built for Spanish-speaking families and local pharmacist conversations",
      general:
        "Free tool for family caregivers - based on public medication safety information",
    },
    language: "Language",
    region: "Region",
    english: "English",
    spanish: "Spanish",
    unitedStates: "United States",
    ecuador: "Ecuador",
    general: "General",
    addLabel: "Add a prescription, OTC medicine, or supplement",
    placeholder: "Try Warfarin, fish oil, lisinipril",
    addMedication: "Add medication",
    searching: "Searching...",
    searchUnavailable: "Medication search is unavailable. Check your Algolia keys.",
    alreadyAdded: (name: string) => `${name} is already on the list.`,
    maxReached: "You can check up to 10 medications at a time.",
    chooseResult: "Choose a medication from the search results.",
    demoLoaded: "Demo medications loaded. Click Check interactions to view the report.",
    medicationsToCheck: "Medications to check",
    emptyList: "Search and add at least two items to check for interactions.",
    remove: "Remove",
    check: "Check interactions",
    demoPresets: [
      { label: "Blood thinner risk", description: "Warfarin, Fish Oil, Aspirin" },
      { label: "Supplement warning", description: "Sertraline, St. John's Wort" },
      { label: "Timing problem", description: "Levothyroxine, Calcium, Iron supplement" },
    ],
    disclaimer: {
      us: "This tool displays publicly available medication interaction information, including FDA-oriented safety context. Always consult your doctor or pharmacist before making any medication changes.",
      ecuador:
        "This tool displays known medication and supplement interaction information for education. It is not an official ARCSA or MSP service. Availability, brands, and sanitary registration may vary in Ecuador. Always consult a doctor or pharmacist before making medication changes.",
      general:
        "This tool displays publicly available medication interaction information. Availability and brand names vary by country. Always consult a doctor or pharmacist before making medication changes.",
    },
  },
  es: {
    safetyCheck: "Revisión de seguridad de medicamentos",
    headline: "Revise si los medicamentos de su familiar son seguros juntos",
    subheadline: {
      us: "Herramienta gratuita para cuidadores familiares - basada en información pública de seguridad de medicamentos de EE. UU.",
      ecuador:
        "Herramienta gratuita para cuidadores familiares - pensada para familias ecuatorianas y consultas con farmacéuticos",
      general:
        "Herramienta gratuita para cuidadores familiares - basada en información pública de seguridad de medicamentos",
    },
    language: "Idioma",
    region: "Región",
    english: "Inglés",
    spanish: "Español",
    unitedStates: "Estados Unidos",
    ecuador: "Ecuador",
    general: "General",
    addLabel: "Agregue un medicamento, producto OTC o suplemento",
    placeholder: "Pruebe Warfarin, fish oil, lisinipril",
    addMedication: "Agregar",
    searching: "Buscando...",
    searchUnavailable: "La búsqueda no está disponible. Revise sus claves de Algolia.",
    alreadyAdded: (name: string) => `${name} ya está en la lista.`,
    maxReached: "Puede revisar hasta 10 medicamentos a la vez.",
    chooseResult: "Elija un medicamento de los resultados de búsqueda.",
    demoLoaded: "Medicamentos de ejemplo cargados. Presione Revisar interacciones.",
    medicationsToCheck: "Medicamentos para revisar",
    emptyList: "Busque y agregue al menos dos elementos para revisar interacciones.",
    remove: "Quitar",
    check: "Revisar interacciones",
    demoPresets: [
      { label: "Riesgo con anticoagulantes", description: "Warfarin, Fish Oil, Aspirin" },
      { label: "Alerta con suplemento", description: "Sertraline, St. John's Wort" },
      { label: "Problema de horarios", description: "Levothyroxine, Calcium, Iron supplement" },
    ],
    disclaimer: {
      us: "Esta herramienta muestra información pública sobre interacciones de medicamentos, incluyendo contexto de seguridad usado en EE. UU. Consulte siempre con su médico o farmacéutico antes de cambiar medicamentos.",
      ecuador:
        "Esta herramienta muestra información conocida sobre interacciones entre medicamentos y suplementos con fines educativos. No es un servicio oficial de ARCSA o MSP. La disponibilidad, marcas y registros sanitarios pueden variar en Ecuador. Consulte siempre con un médico o farmacéutico antes de cambiar medicamentos.",
      general:
        "Esta herramienta muestra información pública sobre interacciones de medicamentos. La disponibilidad y marcas pueden variar según el país. Consulte siempre con un médico o farmacéutico antes de cambiar medicamentos.",
    },
  },
};

const demoPresets: Array<{ drugs: SearchDrugHit[] }> = [
  {
    drugs: [
      {
        objectID: "warfarin",
        id: "warfarin",
        name: "Warfarin",
        genericName: "Warfarin",
        brandNames: ["Coumadin"],
        category: "Blood thinner",
        isOTC: false,
      },
      {
        objectID: "fish-oil",
        id: "fish-oil",
        name: "Fish Oil",
        genericName: "Omega-3 fatty acids",
        brandNames: ["Omega-3"],
        category: "Supplement",
        isOTC: true,
      },
      {
        objectID: "aspirin",
        id: "aspirin",
        name: "Aspirin",
        genericName: "Aspirin",
        brandNames: [],
        category: "Blood thinner / pain",
        isOTC: false,
      },
    ],
  },
  {
    drugs: [
      {
        objectID: "sertraline",
        id: "sertraline",
        name: "Sertraline",
        genericName: "Sertraline",
        brandNames: ["Zoloft"],
        category: "Antidepressant",
        isOTC: false,
      },
      {
        objectID: "st-johns-wort",
        id: "st-johns-wort",
        name: "St. John's Wort",
        genericName: "Hypericum perforatum",
        brandNames: [],
        category: "Herbal antidepressant",
        isOTC: true,
      },
    ],
  },
  {
    drugs: [
      {
        objectID: "levothyroxine",
        id: "levothyroxine",
        name: "Levothyroxine",
        genericName: "Levothyroxine",
        brandNames: ["Synthroid"],
        category: "Thyroid",
        isOTC: false,
      },
      {
        objectID: "calcium",
        id: "calcium",
        name: "Calcium",
        genericName: "Calcium",
        brandNames: [],
        category: "Supplement",
        isOTC: true,
      },
      {
        objectID: "iron-supplement",
        id: "iron-supplement",
        name: "Iron supplement",
        genericName: "Iron",
        brandNames: [],
        category: "Mineral",
        isOTC: true,
      },
    ],
  },
];

export default function Home() {
  const router = useRouter();
  const [language, setLanguage] = useState<Language>("en");
  const [region, setRegion] = useState<Region>("us");
  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState<SearchDrugHit[]>([]);
  const [selected, setSelected] = useState<SearchDrugHit[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const selectedNames = useMemo(
    () => new Set(selected.map((drug) => drug.name)),
    [selected],
  );
  const t = copy[language];

  useEffect(() => {
    const search = query.trim();

    if (search.length < 2) {
      setMatches([]);
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setLoading(true);
      setMessage("");

      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(search)}`, {
          signal: controller.signal,
        });
        const data = (await response.json()) as { hits?: SearchDrugHit[]; error?: string };

        if (!response.ok) {
          throw new Error(data.error ?? "Search failed");
        }

        setMatches(data.hits ?? []);
      } catch {
        if (!controller.signal.aborted) {
          setMatches([]);
          setMessage(t.searchUnavailable);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 180);

    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [query, t.searchUnavailable]);

  function addMedication(drug: SearchDrugHit) {
    if (selectedNames.has(drug.name)) {
      setMessage(t.alreadyAdded(drug.name));
      return;
    }

    if (selected.length >= maxMedications) {
      setMessage(t.maxReached);
      return;
    }

    setSelected((current) => [...current, drug]);
    setQuery("");
    setMatches([]);
    setMessage("");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const exactMatch = matches.find(
      (drug) => drug.name.toLowerCase() === query.trim().toLowerCase(),
    );

    if (exactMatch) {
      addMedication(exactMatch);
      return;
    }

    if (matches[0]) {
      addMedication(matches[0]);
      return;
    }

    setMessage(t.chooseResult);
  }

  function checkInteractions() {
    const params = new URLSearchParams();
    selected.forEach((drug) => params.append("drugs", drug.name));
    params.set("lang", language);
    params.set("region", region);
    router.push(`/results?${params.toString()}`);
  }

  function loadDemoPreset(drugs: SearchDrugHit[]) {
    setSelected(drugs);
    setQuery("");
    setMatches([]);
    setMessage(t.demoLoaded);
  }

  return (
    <main className="min-h-screen bg-[#F7FAF8] text-[#17211E]">
      <section className="mx-auto flex min-h-screen w-full max-w-4xl flex-col px-5 py-6 sm:px-8">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#0F6E56] text-xl font-bold text-white">
              M
            </div>
            <div>
              <p className="font-semibold text-[#0F6E56]">MedGuard</p>
              <p className="text-sm text-[#5E6C67]">{t.safetyCheck}</p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-semibold text-[#12352D]">
              {t.language}
              <select
                className="mt-1 block min-h-10 w-full rounded-md border border-[#B9C9C4] bg-white px-3 text-base font-normal"
                onChange={(event) => setLanguage(event.target.value as Language)}
                value={language}
              >
                <option value="en">{t.english}</option>
                <option value="es">{t.spanish}</option>
              </select>
            </label>
            <label className="text-sm font-semibold text-[#12352D]">
              {t.region}
              <select
                className="mt-1 block min-h-10 w-full rounded-md border border-[#B9C9C4] bg-white px-3 text-base font-normal"
                onChange={(event) => setRegion(event.target.value as Region)}
                value={region}
              >
                <option value="us">{t.unitedStates}</option>
                <option value="ecuador">{t.ecuador}</option>
                <option value="general">{t.general}</option>
              </select>
            </label>
          </div>
        </header>

        <div className="grid flex-1 content-center gap-8 pb-10">
          <div className="max-w-3xl">
            <h1 className="text-balance text-4xl font-semibold leading-tight tracking-normal text-[#12352D] sm:text-5xl">
              {t.headline}
            </h1>
            <p className="mt-5 max-w-2xl text-xl leading-8 text-[#4C5F59]">
              {t.subheadline[region]}
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {demoPresets.map((preset, index) => (
                <button
                  className="rounded-lg border border-[#B9C9C4] bg-white p-4 text-left shadow-sm transition hover:border-[#0F6E56] hover:bg-[#F2F7F5]"
                  key={t.demoPresets[index].label}
                  onClick={() => loadDemoPreset(preset.drugs)}
                  type="button"
                >
                  <span className="block text-base font-semibold text-[#0F6E56]">
                    {t.demoPresets[index].label}
                  </span>
                  <span className="mt-1 block text-sm leading-5 text-[#5E6C67]">
                    {t.demoPresets[index].description}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-[#D6E1DD] bg-white p-4 shadow-sm sm:p-6">
            <form className="relative" onSubmit={submit}>
              <label
                className="mb-2 block text-base font-semibold text-[#12352D]"
                htmlFor="medication-search"
              >
                {t.addLabel}
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id="medication-search"
                  className="min-h-14 flex-1 rounded-md border border-[#B9C9C4] px-4 text-lg outline-none transition focus:border-[#0F6E56] focus:ring-4 focus:ring-[#0F6E56]/15"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t.placeholder}
                  autoComplete="off"
                />
                <button
                  className="min-h-14 rounded-md bg-[#0F6E56] px-5 text-lg font-semibold text-white transition hover:bg-[#0B5C48] disabled:cursor-not-allowed disabled:bg-[#8BA89F]"
                  type="submit"
                  disabled={!query.trim()}
                >
                  {t.addMedication}
                </button>
              </div>

              {(matches.length > 0 || loading) && (
                <div className="absolute left-0 right-0 top-full z-10 mt-2 overflow-hidden rounded-md border border-[#D6E1DD] bg-white shadow-lg">
                  {loading && (
                    <div className="px-4 py-3 text-base text-[#5E6C67]">
                      {t.searching}
                    </div>
                  )}
                  {!loading &&
                    matches.map((drug) => (
                      <button
                        className="flex w-full items-start justify-between gap-3 border-b border-[#EEF3F1] px-4 py-3 text-left last:border-b-0 hover:bg-[#F2F7F5]"
                        key={drug.objectID}
                        onClick={() => addMedication(drug)}
                        type="button"
                      >
                        <span>
                          <span className="block font-semibold text-[#12352D]">
                            {drug.name}
                          </span>
                          <span className="block text-sm text-[#5E6C67]">
                            {drug.brandNames.length > 0
                              ? `${drug.category} (${drug.brandNames.join(", ")})`
                              : drug.category}
                          </span>
                        </span>
                        <span className="rounded bg-[#EAF3F0] px-2 py-1 text-xs font-semibold uppercase tracking-normal text-[#0F6E56]">
                          {drug.isOTC ? "OTC" : "Rx"}
                        </span>
                      </button>
                    ))}
                </div>
              )}
            </form>

            {message && <p className="mt-3 text-base text-[#A15C00]">{message}</p>}

            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between gap-4">
                <h2 className="text-lg font-semibold text-[#12352D]">
                  {t.medicationsToCheck}
                </h2>
                <span className="text-sm text-[#5E6C67]">
                  {selected.length}/{maxMedications}
                </span>
              </div>

              {selected.length === 0 ? (
                <div className="rounded-md border border-dashed border-[#B9C9C4] bg-[#FAFCFB] px-4 py-5 text-[#5E6C67]">
                  {t.emptyList}
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {selected.map((drug) => (
                    <span
                      className="inline-flex max-w-full items-center gap-2 rounded-md border border-[#B9C9C4] bg-[#F2F7F5] px-3 py-2 text-base font-medium text-[#12352D]"
                      key={drug.objectID}
                    >
                      <span className="truncate">{drug.name}</span>
                      <button
                        aria-label={`${t.remove} ${drug.name}`}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-white text-[#5E6C67] hover:text-[#DC2626]"
                        onClick={() =>
                          setSelected((current) =>
                            current.filter((item) => item.objectID !== drug.objectID),
                          )
                        }
                        type="button"
                      >
                        x
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <button
              className="mt-6 min-h-14 w-full rounded-md bg-[#0F6E56] px-5 text-lg font-semibold text-white transition hover:bg-[#0B5C48] disabled:cursor-not-allowed disabled:bg-[#8BA89F]"
              disabled={selected.length < 2}
              onClick={checkInteractions}
              type="button"
            >
              {t.check}
            </button>
          </div>
        </div>

        <footer className="border-t border-[#D6E1DD] pt-5 text-sm leading-6 text-[#5E6C67]">
          {t.disclaimer[region]}
        </footer>
      </section>
    </main>
  );
}
