# Legal Tech PoC - Implementation Plan

## Overview

French legal tech chatbot helping SMBs choose their company form (SASU, SARL, EURL, auto-entreprise).

**Stack**: Next.js (App Router), pnpm, TypeScript, Vercel AI SDK v6, AI Elements, Tavily, Claude

---

## Phase 1: Project Foundation

### 1.1 Project Setup

- [ ] Initialize Next.js project with pnpm
- [ ] Configure TypeScript, Tailwind CSS v4, PostCSS
- [ ] Set up shadcn/ui with AI Elements registry
- [ ] install ai sdk v6
- [ ] Create `.env.local` with API keys (ANTHROPIC_API_KEY, TAVILY_API_KEY)

### 1.2 AI Elements Integration

- [ ] Install AI Elements components via CLI:
  ```bash
  npx ai-elements@latest add conversation
  npx ai-elements@latest add message
  npx ai-elements@latest add prompt-input
  npx ai-elements@latest add tool
  npx ai-elements@latest add sources
  ```
- [ ] Copy `stream-to-ui.ts` and `render-parts.tsx` from reference
- [ ] Set up base UI components (button, badge, collapsible)

### 1.3 Basic Chat Route

- [ ] Create `/api/chat/route.ts` with streamText
- [ ] Configure Claude model (claude-sonnet-4-20250514)
- [ ] Implement basic system prompt (French, legal context)
- [ ] Wire up useChat hook on frontend

**Deliverable**: Working chat interface with Claude responses

---

## Phase 2: Tavily Web Search

### 2.1 Tavily Tool Implementation

- [ ] Create `/src/tools/tavily-search.ts`
- [ ] Configure domain filtering for French legal sources:
  - `service-public.fr`
  - `legifrance.gouv.fr`
  - `entreprendre.service-public.fr`
  - `bpifrance-creation.fr`
  - `bofip.impots.gouv.fr`
  - `economie.gouv.fr`
  - `urssaf.fr`
  - `infogreffe.fr`
- [ ] Set search depth to "advanced"
- [ ] Include answer synthesis

### 2.2 Source Display

- [ ] Integrate Sources component from AI Elements
- [ ] Parse Tavily results into source citations
- [ ] Display sources at end of messages

### 2.3 Tool Integration

- [ ] Register tavily_search tool in chat route
- [ ] Update system prompt with search instructions
- [ ] Test search quality with sample queries

**Deliverable**: Chat can search and cite French legal sources

---

## Phase 3: Skills System

### 3.1 Skill Architecture

- [ ] Create `/src/lib/skills/types.ts` with Skill interface
- [ ] Create `/src/lib/skills/index.ts` registry
- [ ] Implement `getSkill()` and `listSkills()` functions

### 3.2 Company Creation Skill

- [ ] Create `/src/lib/skills/company-creation.ts`
- [ ] Content sections:
  - SASU details (capital, régime social, fiscalité, avantages/inconvénients)
  - SARL details
  - EURL details
  - Auto-entreprise details (plafonds 2024/2025)
  - Comparison matrix (structured data)
  - Decision criteria

### 3.3 Load Skill Tool

- [ ] Create `/src/tools/load-skill.ts`
- [ ] Tool returns skill context to inject into conversation
- [ ] Update system prompt builder to include loaded skills

### 3.4 Skill Content (Deep Research)

- [ ] Research current thresholds and rates
- [ ] Verify information against official sources
- [ ] Structure comparison data as JSON

**Deliverable**: Skills can be loaded dynamically, company-creation skill complete

---

## Phase 4: Proactive UX

### 4.1 Suggestion Chips Component

- [ ] Create `/src/components/chat/suggestion-chips.tsx`
- [ ] Animated chips with Framer Motion
- [ ] Click handler sends suggestion as user message

### 4.2 Suggestion Parsing

- [ ] Create `/src/lib/parse-suggestions.ts`
- [ ] Parse ```suggestions JSON blocks from AI responses
- [ ] Strip suggestion blocks from displayed text

### 4.3 Proactive System Prompt

- [ ] Create `/src/prompts/proactive-questioning.ts`
- [ ] Rules:
  - Always ask follow-up questions
  - One question at a time
  - End with 2-4 suggestion chips
  - French language, vouvoiement
- [ ] Discovery flow guidance:
  1. Nombre d'associés
  2. Protection du patrimoine
  3. Régime social préféré
  4. Chiffre d'affaires prévisionnel
  5. Besoin de lever des fonds
  6. Simplicité vs flexibilité

### 4.4 Welcome Screen

- [ ] Create `/src/components/chat/welcome-screen.tsx`
- [ ] Initial guidance text
- [ ] Starting suggestion chips

**Deliverable**: Proactive chat experience with clickable suggestions

---

## Phase 5: Polish & Testing

### 5.1 French Localization

- [ ] Translate all UI labels to French
- [ ] Tool status labels (En cours, Terminé, Erreur)
- [ ] Error messages in French

### 5.2 Company Form Display

- [ ] Create `/src/components/chat/company-form-card.tsx`
- [ ] Structured display for form comparisons
- [ ] Visual comparison table/matrix

### 5.3 Error Handling

- [ ] Tavily API errors (fallback message)
- [ ] Rate limiting handling
- [ ] Network error recovery

### 5.4 Testing

- [ ] Test full conversation flows
- [ ] Verify Tavily source quality
- [ ] Test skill loading
- [ ] Mobile responsiveness check

### 5.5 Documentation

- [ ] Update README with setup instructions
- [ ] Document environment variables
- [ ] Add example conversations

**Deliverable**: Production-ready PoC

---

## Directory Structure

```
/Users/valentin/Development/ai/tmp/legal/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── globals.css
│   │   └── api/
│   │       └── chat/
│   │           └── route.ts
│   ├── components/
│   │   ├── ai-elements/          # Via AI Elements CLI
│   │   ├── ui/                   # shadcn/ui
│   │   ├── chat/
│   │   │   ├── suggestion-chips.tsx
│   │   │   ├── welcome-screen.tsx
│   │   │   └── company-form-card.tsx
│   │   └── render-parts.tsx
│   ├── lib/
│   │   ├── utils.ts
│   │   ├── stream-to-ui.ts
│   │   ├── parse-suggestions.ts
│   │   └── skills/
│   │       ├── types.ts
│   │       ├── index.ts
│   │       └── company-creation.ts
│   ├── tools/
│   │   ├── tavily-search.ts
│   │   └── load-skill.ts
│   └── prompts/
│       ├── system.ts
│       └── proactive-questioning.ts
├── docs/
│   └── IMPLEMENTATION_PLAN.md
├── package.json
├── tsconfig.json
├── next.config.ts
├── .env.local
└── README.md
```

---

## Environment Variables

```env
# .env.local
ANTHROPIC_API_KEY=sk-ant-...
TAVILY_API_KEY=tvly-...
```

---

## Dependencies

```json
{
  "dependencies": {
    "next": "^15",
    "react": "^19",
    "ai": "^6",
    "@ai-sdk/react": "^3",
    "@ai-sdk/anthropic": "^3",
    "zod": "^3",
    "motion": "^12",
    "clsx": "^2",
    "tailwind-merge": "^2"
  }
}
```

---

## Tavily Domain Whitelist

```typescript
const FRENCH_LEGAL_DOMAINS = [
  "service-public.fr",
  "legifrance.gouv.fr",
  "entreprendre.service-public.fr",
  "bpifrance-creation.fr",
  "bofip.impots.gouv.fr",
  "economie.gouv.fr",
  "urssaf.fr",
  "infogreffe.fr",
];
```
