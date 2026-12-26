# CLOUDWISE

> Every workload has an optimal cloud.

Cloud cost intelligence, deterministic service/deployment model advisor, and 24-hour elasticity & SLA breach simulator built for **ABES Cloud Hackathon 2026**.

**Author:** Sri Krishna Gopal Yadav  
**Roll No:** `2500320101180`

## Features

- **Cloud Advisor (`/advisor`)** — 4-step workload assessment wizard, 6 quick-start templates, 6 traffic presets, 24-hour RPS profile editor, and plain-English NLP auto-fill parser.
- **Recommendation Engine (`/results`)** — Transparent deterministic rules (`S1`–`S8`, `D1`–`D4`) with scoring, advantages, trade-offs, alternatives, save/share URLs, and PDF export.
- **Cost Intelligence (`/costs`)** — 5-model monthly cost comparison (`On-Demand IaaS`, `Reserved IaaS`, `PaaS`, `SaaS`, `On-Premise`), clickable assumptions panel, 48-month On-Premise break-even chart, and Mixed Reserved + On-Demand optimizer.
- **Elasticity Lab (`/simulator`)** — Interactive 24-hour autoscaling simulator with instance sizing, target utilization, min instances, scale-up boot delay, SLA breach detection, and step-by-step playback.
- **Scenarios & Compare (`/scenarios`, `/scenario/[id]`, `/compare`)** — Save, share, edit, delete, and compare workload architectures side by side.
- **Transparency Docs (`/how-we-decide`, `/about`, `/health`)** — Complete rule catalog, centralized rate card (`src/config/cloudRates.ts`), system architecture diagram, REST API docs, and health check endpoint.

## Getting Started

```bash
npm install
npm run dev
```

For production:

```bash
npm run build
npm run start
```

Optional environment variable:
- `HUGGINGFACE_API_KEY` — enables HuggingFace inference for `/api/parse-workload` (falls back automatically to the built-in deterministic NLP parser when unset).
