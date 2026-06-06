# MedGuard

MedGuard is a caregiver-focused medication interaction checker for older adults. It helps family caregivers quickly check whether a parent's prescriptions may interact with common over-the-counter supplements.

The app is intentionally calm and practical: search for medications, add up to 10 items, and generate a plain-English interaction report that can be brought to a doctor or pharmacist.

MedGuard also supports English and Spanish with a simple region selector for United States, Ecuador, and general international use. Region selection changes the safety framing and disclaimer without claiming to replace local medical or regulatory guidance.

## Why This Is Useful

Older adults often take multiple prescriptions while also using OTC supplements such as fish oil, calcium, magnesium, melatonin, or St. John's Wort. Family caregivers may not know which combinations are risky, and supplement interactions are easy to miss during appointments.

MedGuard gives caregivers a fast first-pass safety check:

- Fuzzy medication search for misspellings like `lisinipril`
- Graph-powered interaction lookup across selected medication pairs
- Severity grouping: serious, moderate, mild
- Plain-English explanations instead of clinical-only language
- Print-friendly report with questions to ask a doctor or pharmacist
- English/Spanish language mode for Spanish-speaking caregivers
- Region-aware disclaimer for the United States, Ecuador, or general use

## Demo Scenarios

Use the buttons on the landing page or manually enter these combinations:

- `Warfarin`, `Fish Oil`, `Aspirin`
  - Serious: Warfarin + Aspirin
  - Moderate: Warfarin + Fish Oil
  - Moderate: Aspirin + Fish Oil
- `Sertraline`, `St. John's Wort`
  - Serious serotonin syndrome warning
- `Levothyroxine`, `Calcium`, `Iron supplement`
  - Moderate absorption timing warnings

## Tech Stack

- Next.js 14 app router
- TypeScript
- Tailwind CSS
- Neo4j Aura for graph interaction relationships
- Algolia for fuzzy medication search
- Vercel deployment target

## Architecture

Algolia powers the caregiver search experience. It indexes 25 common senior prescriptions and high-risk OTC supplements with searchable names, generic names, and brand names.

Neo4j stores the medication interaction graph:

```cypher
(Drug)-[:INTERACTS_WITH {severity, interactionId}]->(Drug)
(Drug)-[:HAS_INTERACTION]->(Interaction)
```

The API routes keep credentials server-side:

- `GET /api/search?q=` proxies Algolia and returns the top 5 medication matches
- `POST /api/interactions` accepts `{ drugs: string[] }` and returns interaction pairs plus safe medications

## Security Controls

MedGuard includes baseline security controls appropriate for a public demo healthcare-adjacent app:

- Server-only Neo4j and Algolia admin credentials
- Algolia search proxied through `/api/search`
- Parameterized Neo4j Cypher queries
- API input validation for search queries and medication names
- Request body size limit for the interaction endpoint
- Per-IP in-memory rate limiting on API routes
- Generic production error responses to avoid leaking stack traces or credentials
- Content Security Policy, frame protection, referrer policy, MIME sniffing protection, and restrictive permissions policy

These controls do not make MedGuard HIPAA compliant and the app intentionally avoids collecting patient identity, accounts, or protected health information.

## Local Setup

Install dependencies:

```bash
npm install
```

Create `.env.local`:

```env
NEO4J_URI=
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=
ALGOLIA_APP_ID=
ALGOLIA_ADMIN_KEY=
ALGOLIA_SEARCH_KEY=
NEXT_PUBLIC_ALGOLIA_APP_ID=
NEXT_PUBLIC_ALGOLIA_SEARCH_KEY=
NEXT_PUBLIC_ALGOLIA_INDEX_NAME=medguard_drugs
```

Seed Algolia:

```bash
npm run seed:algolia
```

Seed Neo4j:

```bash
npm run seed:neo4j
```

Run the app:

```bash
npm run dev
```

Open the local URL printed by Next.js, usually `http://localhost:3000` or `http://localhost:3001`.

## Scripts

```bash
npm run dev
npm run build
npm run lint
npm run seed:neo4j
npm run seed:algolia
npm run seed:all
```

## Seed Data

The seed includes 25 medications and supplements:

- Common senior prescriptions: Warfarin, Lisinopril, Metformin, Atorvastatin, Amlodipine, Metoprolol, Omeprazole, Levothyroxine, Gabapentin, Sertraline, Furosemide, Aspirin, Clopidogrel, Losartan, Simvastatin
- OTC supplements: St. John's Wort, Fish Oil, Vitamin K, Ginkgo Biloba, Melatonin, Magnesium, CoQ10, Garlic supplement, Calcium, Iron supplement

The graph includes 15 known interaction examples across blood thinners, antidepressants, thyroid medications, supplements, and minerals.

## Proof of Usefulness Notes

MedGuard is built for a concrete user: family caregivers managing medication safety for older parents. The practical value is the ability to turn a confusing medication and supplement list into a focused report with specific pharmacist questions.

Current evidence available for submission:

- Working live app once deployed
- Algolia-backed fuzzy search
- Neo4j-backed graph interaction API
- Seeded demo cases with known risky interactions
- GitHub repository and runnable setup
- Print-friendly report for real caregiver workflows

Recommended next evidence to collect:

- Short demo video showing the three demo scenarios
- Vercel live URL
- GitHub repo URL
- A few user quotes from caregivers, classmates, or pharmacists reviewing the flow
- Vercel analytics or API logs showing real usage

## Medical Disclaimer

MedGuard is not medical advice. It displays seeded, publicly known interaction examples for educational and caregiver discussion purposes. Patients should always consult a doctor or pharmacist before changing medications.
