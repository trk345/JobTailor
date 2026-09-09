# JobCraft — AI Job Application Assistant

Paste your CV + any job description and get a tailored resume, cover letter, interview prep, and match score — powered by **Groq (free)** + **Llama 3.1 70B**.

## Stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS + custom CSS vars |
| LLM | Groq API — Llama 3.1 70B (free tier) |
| Auth | NextAuth.js — GitHub OAuth |
| Database | SQLite via Prisma |
| PDF parse | pdf-parse |
| PDF export | jsPDF |

---

## Setup (5 minutes)

### 1. Clone & install

```bash
git clone <your-repo>
cd job-assistant
npm install
```

### 2. Get your free API keys

**Groq (LLM — free):**
1. Go to [console.groq.com](https://console.groq.com)
2. Create an account → API Keys → Create key
3. Copy the key

**GitHub OAuth (auth — free):**
1. Go to [github.com/settings/developers](https://github.com/settings/developers)
2. New OAuth App
3. Homepage URL: `http://localhost:3000`
4. Callback URL: `http://localhost:3000/api/auth/callback/github`
5. Copy Client ID and Client Secret

### 3. Configure environment

```bash
cp .env.example .env.local
```

Fill in `.env.local`:

```env
GROQ_API_KEY=gsk_...
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<run: openssl rand -base64 32>
GITHUB_ID=your_github_client_id
GITHUB_SECRET=your_github_client_secret
DATABASE_URL="file:./prisma/dev.db"
```

### 4. Set up the database

```bash
npm run db:push
```

### 5. Run it

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Features

- **Match score** — 0–100% with strengths and gaps breakdown
- **Tailored resume** — ATS-optimized, keywords injected naturally
- **Cover letter** — personalized, human-sounding
- **Interview prep** — 9 Q&As (behavioral / technical / situational)
- **PDF upload** — upload your CV as a PDF, text extracted automatically
- **PDF download** — export resume and cover letter as PDFs
- **Auth + history** — sign in with GitHub to save and revisit past applications

---

## Deploying to Vercel (free)

```bash
npm i -g vercel
vercel
```

> For production, swap SQLite for a free hosted database:
> - [Turso](https://turso.tech) (libSQL, free tier) — update `DATABASE_URL` and Prisma provider to `libsql`
> - [Neon](https://neon.tech) (Postgres, free tier) — update Prisma provider to `postgresql`

---

## Live Demo
Check out the live application by clicking [here](https://job-tailor-red.vercel.app/)

---

## Project structure

```
job-assistant/
├── app/
│   ├── api/
│   │   ├── analyze/route.ts      # Main LLM endpoint (all 4 analyses)
│   │   ├── applications/route.ts # CRUD for saved applications
│   │   └── auth/[...nextauth]/   # NextAuth handler
│   ├── apply/page.tsx            # Main app page (form + results)
│   ├── dashboard/page.tsx        # Saved applications
│   ├── login/page.tsx            # Login page
│   └── layout.tsx
├── components/
│   ├── Navbar.tsx
│   ├── ScoreRing.tsx             # Animated SVG score circle
│   ├── DownloadPDF.tsx           # jsPDF export button
│   └── Providers.tsx
├── lib/
│   ├── groq.ts                   # All Groq/LLM prompt functions
│   ├── auth.ts                   # NextAuth config
│   ├── pdf.ts                    # PDF text extraction
│   └── prisma.ts                 # Prisma singleton
└── prisma/
    └── schema.prisma
```
