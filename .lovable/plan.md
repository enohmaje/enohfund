

# Enoh Fund MVP — Implementation Plan

## Overview
A mini-Kickstarter website for funding talent runway, featuring a public-facing site with fund collection, calendar booking, updates tracking, and a secure admin panel.

---

## Pages & Features

### 1. Home Page
- **Hero Section**: Headline "Investing in people, not just ideas" with subheadline
- **3 CTA Buttons**: "Fund $1,000", "Talk to Enoh", "Not now — get updates"
- **Content Sections**: What it is, The Problem, The Solution, How it Works, Ground Zero, Transparency
- **Footer**: Links to all pages + social/contact info

### 2. Fund Page
- **Single $1,000 tier card** with description of what the contribution supports
- **"Fund $1,000 Securely" button** → Paystack checkout integration
- **Thank You page** after successful payment with confirmation message

### 3. Talk Page
- **Calendly embed** for booking 15-20 minute calls
- **Question form**: Name, Email, Message, Interest level (Yes/Maybe/Not now)
- Form submissions stored in database

### 4. Updates Page
- **Email signup section** at the top (stored in database)
- **Updates feed**: Date, Title, Content, displayed chronologically
- **Milestones tracker**: Visual progress with status badges (Planned/In Progress/Done)

### 5. About/FAQ Page
- **About section**: Explaining the fund's purpose
- **Scope & Boundaries**: Clear disclaimers about non-investment nature
- **Expandable FAQ accordion**: 6 key questions with answers

### 6. Admin Dashboard (Protected)
- **Email/password authentication** for secure access
- **Post new Updates**: Title, content, publish date
- **Manage Milestones**: Add/edit milestones with status
- **View analytics**: Total supporters, total raised, latest update

---

## Backend (Supabase Database)

**Tables to create:**
- `supporters` — name, email, amount, created_at
- `payments` — supporter_id, amount, paystack_reference, status, created_at
- `questions` — name, email, message, interested_in_funding, created_at
- `email_subscribers` — email, created_at
- `updates` — title, content, created_at
- `milestones` — title, status, created_at

**Security:** Row Level Security policies to protect data, admin-only access for posting

---

## Integrations

1. **Paystack** — Payment processing for $1,000 contributions
2. **Calendly** — Embedded scheduling widget on Talk page

---

## Analytics Dashboard (Admin)
- Total number of supporters
- Total amount raised
- Latest update date
- Quick stats visible on admin home

---

## Design
- **Style**: Modern, minimal, warm aesthetic
- **Typography**: Clean, readable fonts
- **Layout**: Mobile-first responsive design
- **Colors**: Warm, trust-inspiring palette

