# Nivaran AI 🇮🇳

**Community-Powered Civic Issue Detection, Coordination and Resolution Verification**

Built for [Code Relay 5.0](https://code-relay-5.0.webnd-iitbbs.in/) · Track: AI for Bharat · IIT Bhubaneswar

---

## The Problem

A blocked drain in Bhubaneswar generates 30 separate complaints across different channels. The department sees 30 unrelated tickets — not one community problem. The drain stays blocked.

## The Solution

Nivaran AI clusters multiple citizen reports about the **same physical location** into one community incident, routes it to the responsible municipal department with consolidated evidence, and lets citizens independently verify that the fix actually happened.

---

## Core Features

| Feature | Description |
|---|---|
| **Community Clustering** | Reports within 500m of same category → one incident |
| **Multilingual Voice** | Bhashini API: voice input in Hindi, Odia, Telugu, Tamil, Bengali + 6 more |
| **AI Classification** | GPT-4o classifies complaint into category, department, severity |
| **Photo Analysis** | GPT-4o Vision confirms issue from photos |
| **Smart Routing** | Consolidated evidence report to correct municipal department |
| **Live Status** | Citizens track progress until resolution |
| **Citizen Verification** | Citizens confirm or dispute resolutions — no fake closures |
| **Auditable Trail** | Every action logged with actor, timestamp, metadata |
| **Human Approval Gate** | No incident auto-closes; officer must manually mark resolved |
| **Dispute Escalation** | Disputed closures automatically re-open for officer review |

---

## Why This Isn't Just Another CPGRAMS

| | CPGRAMS / Samadhan Didi | Nivaran AI |
|---|---|---|
| Scope | Individual grievances, all central govt | Municipal civic issues only |
| Clustering | No | Yes — core feature |
| Resolution verification | Government side only | Citizen-side independent |
| Community evidence | No | Consolidated multi-report evidence |
| Fake closure detection | No | Yes — citizen dispute re-opens incident |

---

## Tech Stack

| Component | Technology |
|---|---|
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| Backend | Next.js API routes (Node.js) |
| Database | PostgreSQL + Prisma ORM |
| AI Classification | OpenAI GPT-4o |
| Vision Analysis | OpenAI GPT-4o Vision |
| Translation + Voice | Bhashini API (Indian govt platform) |
| Maps | OpenStreetMap + React-Leaflet |
| Clustering | Haversine formula (geo-spatial) |
| Notifications | MSG91 SMS (stubbed, ready to integrate) |

---

## Setup

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- OpenAI API key
- Bhashini API key ([register here](https://bhashini.gov.in/ulca/web/register))

### Installation

```bash
# Clone and install
cd nivaran-ai
npm install

# Configure environment
cp .env.example .env
# Edit .env with your API keys and DATABASE_URL

# Database setup
npx prisma generate
npx prisma db push

# Seed demo data (Bhubaneswar scenarios)
npm run db:seed

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Demo Scenarios

After seeding, you'll have:

1. **Drainage incident** — 12 reports clustered, IN_PROGRESS (see the community clustering in action)
2. **Road incident** — 7 reports, DISPUTED because a citizen rejected the fake closure
3. **Garbage incident** — 8 reports, OPEN
4. **Water supply** — 19 reports, CRITICAL severity (auto-escalated from report count)

Demo user IDs: `demo-user-1` (citizen, Odia), `demo-officer-1` (officer)

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Landing page
│   ├── report/               # Citizen report submission
│   ├── incidents/            # Map + list view
│   │   └── [id]/             # Incident detail + verification
│   ├── dashboard/            # Officer dashboard
│   └── api/
│       ├── reports/submit/   # POST: submit + AI pipeline
│       ├── incidents/        # GET: list + map query
│       │   └── [id]/
│       │       ├── status/   # PATCH: officer status update
│       │       ├── dispute/  # POST: citizen dispute
│       │       └── verify/   # POST: citizen verification
│       ├── dashboard/stats/  # GET: metrics
│       └── upload/           # POST: photo upload
├── lib/
│   ├── ai/
│   │   ├── bhashini.ts       # Translation + ASR
│   │   ├── classifier.ts     # GPT-4o complaint classification
│   │   ├── vision.ts         # GPT-4o photo analysis
│   │   ├── clustering.ts     # Haversine + merge logic
│   │   └── index.ts          # Pipeline orchestrator
│   ├── db.ts                 # Prisma client
│   ├── constants.ts          # Categories, departments, config
│   └── notifications.ts      # SMS/email (stubbed)
├── components/
│   └── map/IncidentMap.tsx   # Leaflet map component
└── middleware.ts
prisma/
├── schema.prisma             # Full DB schema
└── seed.ts                   # Demo data
```

---

## AI Pipeline Flow

```
Citizen submits report
        ↓
[Bhashini] Detect language → Translate to English
        ↓
[GPT-4o] Classify: category + department + severity + keywords
        ↓
[GPT-4o Vision] Analyze photos (if attached)
        ↓
[Haversine] Find open incidents within 500m, same category
        ↓
    Nearby?  ──YES──→  MERGE: add report to existing incident
       │                       increment reportCount
       │                       recalculate severity
       NO
       ↓
    CREATE: new incident
        ↓
Notify department officer
```

---

## Code Relay 5.0 — Problem Statement Mapping

| Requirement | Nivaran Implementation |
|---|---|
| Grievances in Indian languages | Bhashini voice + text, 10+ languages |
| Intelligent routing across departments | GPT-4o classification → department mapping |
| Live status until closure | Status updates on incident detail page |
| Citizen data protection | Phone stored, not exposed; minimal data collection |
| Basic-phone accessibility | SMS notifications; no app required for reporting |
| Auditable trail for citizens and officers | AuditLog table, visible on incident page |
| Human approval before irreversible actions | PATCH /status requires officer actorId; no auto-close |

---

Built by: [Your Name] · Code Relay 5.0 · December 2026
