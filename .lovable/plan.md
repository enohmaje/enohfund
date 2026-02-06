

# Homepage Enhancement Plan: Funding Options, Rounds & Transparency

## Overview

Adding three new sections to the homepage that reduce decision friction for funders and build trust — without feeling like a sales pitch. These are "decision reducers" placed strategically within the existing page flow.

---

## Current vs. New Structure

**Current order:**
1. Hero
2. What Is (WhatIsSection)
3. Why Talent-First (WhyTalentFirstSection)
4. How It Works (HowItWorksSection)
5. For Builders
6. For Funders
7. Social Proof
8. CTA

**New order (per your spec):**
1. Hero
2. What Is
3. Why Talent-First
4. How It Works (pooled rounds)
5. **Funding Options** (3 cards) ← NEW
6. **Builder Funding Rounds** ← NEW
7. For Builders
8. For Funders
9. **Transparency & Tracking** ← NEW
10. Social Proof
11. CTA

---

## New Components

### 1. Funding Options Section
**File:** `src/components/home/FundingOptionsSection.tsx`

Three subtle cards showing funder choices:

| Card | Title | Description |
|------|-------|-------------|
| 1 | 12 months · Return + interest | Principal returned with agreed interest after 12 months. |
| 2 | 6 months · Return only | Principal returned without interest after 6 months. |
| 3 | Pay-it-forward | Capital is recycled to fund future builders. |

**Design notes:**
- Section title: "Funding Options"
- Cards use existing `bg-card` styling with subtle borders
- Small footer text: "All options are tracked transparently per contribution."
- Clean, minimal — no bold "interest" language

---

### 2. Builder Funding Rounds Section
**File:** `src/components/home/BuilderRoundsSection.tsx`

Simple text section explaining allocation scale.

**Content:**
- Title: "Builder Funding Rounds"
- Body: "Builders receive capital through pooled funding rounds. Rather than $1,000 fragments, builders may be funded with $10,000–$20,000+ depending on readiness and round size. Larger allocations create momentum, not just survival."

**Design notes:**
- Light background (matches alternating pattern)
- Centered text layout
- No numbers overload — just facts

---

### 3. Transparency & Tracking Section
**File:** `src/components/home/TransparencySection.tsx`

Factual bullet list of what gets tracked.

**Content:**
- Title: "Transparency & Tracking"
- Bullets:
  - Funding rounds: target vs raised
  - Builders funded per round
  - Progress updates (monthly)
  - Repayment status (where applicable)
  - Learnings and outcomes
- Footer: "We document progress openly — including what doesn't work."

**Design notes:**
- Placed after For Funders, before Social Proof
- Simple list format (intentionally "boring" = trustworthy)
- Uses check or bullet icons

---

## Technical Details

### Files to Create

| File | Purpose |
|------|---------|
| `src/components/home/FundingOptionsSection.tsx` | 3 funding option cards |
| `src/components/home/BuilderRoundsSection.tsx` | Funding rounds explanation |
| `src/components/home/TransparencySection.tsx` | Tracking bullet list |

### File to Modify

| File | Change |
|------|--------|
| `src/pages/Home.tsx` | Import and add new sections in correct order |

### Component Styling

All new components will:
- Follow existing design patterns (DM Serif Display for headings, DM Sans for body)
- Use the warm terracotta primary color (`text-primary`)
- Maintain the alternating background pattern (white/cream)
- Use `max-w-4xl mx-auto` container pattern like other sections
- Apply `shadow-subtle` for cards

### Background Pattern

To maintain visual rhythm:
- **FundingOptionsSection:** White background (following HowItWorksSection's cream)
- **BuilderRoundsSection:** Cream/secondary background (`bg-secondary/30`)
- **TransparencySection:** White background (following ForFundersSection's cream)

---

## Implementation Order

1. Create `FundingOptionsSection.tsx` with 3 card layout
2. Create `BuilderRoundsSection.tsx` with centered text
3. Create `TransparencySection.tsx` with bullet list
4. Update `Home.tsx` to import and render all sections in new order

---

## No Database Changes Required

This is purely a frontend update — no Supabase migrations needed.

