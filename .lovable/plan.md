

# Phase 1 Implementation Plan: Admin Setup & Core Features

## Overview

This plan covers the immediate priorities you've outlined:
1. Complete admin setup (sign up + role assignment)
2. Add Updates management to admin dashboard
3. Add Milestones management to admin dashboard  
4. Calendly integration on Talk page
5. Paystack payment integration for funding flow

---

## Step 1: Complete Admin Setup

**Current Status:** The `user_roles` table exists but is empty. You need to sign up first.

**Action Required (Your Part):**
1. Navigate to `/auth`
2. Click "Need an account? Sign up"
3. Register with `dataanalystenoh@gmail.com`
4. Let me know once complete

**Action Required (My Part):**
After you sign up, I'll insert your user ID into the `user_roles` table with the `admin` role using a database migration.

---

## Step 2: Updates Management (Admin Dashboard)

**New File:** `src/pages/admin/Updates.tsx`

A full CRUD interface for managing updates shown on the `/updates` page.

**Features:**
- Table listing all updates (title, date, content preview)
- Create new update button (opens modal/dialog)
- Edit existing updates
- Delete updates with confirmation
- Form with title (text input) and content (textarea)

**UI Pattern:** Will match existing admin pages (Builders/Funders) with Card, Table, Dialog components.

**Navigation Update:** Add "Updates" link to AdminLayout sidebar with `FileText` icon.

**Route:** `/admin/updates`

---

## Step 3: Milestones Management (Admin Dashboard)

**New File:** `src/pages/admin/Milestones.tsx`

A CRUD interface with visual status tracking.

**Features:**
- Table/list view showing all milestones with status badges
- Create new milestone (title + status)
- Edit milestone title and status
- Delete milestone with confirmation
- Status options: `planned` | `in_progress` | `done`
- Visual status badges:
  - Planned: Gray/secondary badge
  - In Progress: Amber badge
  - Done: Primary/green badge

**Navigation Update:** Add "Milestones" link to AdminLayout sidebar with `Target` icon.

**Route:** `/admin/milestones`

---

## Step 4: Calendly Integration (Talk Page)

**Modified File:** `src/pages/Talk.tsx`

Replace the placeholder "Calendly widget will be embedded here" with an actual Calendly inline embed.

**Implementation:**
- Use Calendly's inline embed widget (script-based)
- Add `useEffect` to load Calendly script dynamically
- Replace placeholder div with Calendly inline widget container
- Styling to match the card design

**Required from You:**
Your Calendly scheduling link (e.g., `https://calendly.com/your-username/15min`)

---

## Step 5: Paystack Payment Integration

**Overview:** Enable $1,000 funding contributions via Paystack.

**Components:**
1. **Edge Function:** `supabase/functions/paystack-initialize/index.ts`
   - Initialize payment with Paystack API
   - Create pending payment record in database
   
2. **Edge Function:** `supabase/functions/paystack-webhook/index.ts`
   - Handle Paystack webhooks (payment success/failure)
   - Update payment status in database
   - Create supporter record on success

3. **Frontend Updates:**
   - Update ApplyFunder page or create dedicated Fund page
   - Add "Contribute $1,000" button that triggers Paystack popup
   - Handle success/failure redirects

**Required from You:**
- Paystack Secret Key (will need to be added as a secret)
- Paystack Public Key (for frontend)

**Database:** Already has `payments` and `supporters` tables with correct structure.

---

## Files to Create

| File | Purpose |
|------|---------|
| `src/pages/admin/Updates.tsx` | CRUD for updates |
| `src/pages/admin/Milestones.tsx` | CRUD for milestones with status |
| `supabase/functions/paystack-initialize/index.ts` | Initialize Paystack payment |
| `supabase/functions/paystack-webhook/index.ts` | Handle Paystack callbacks |

## Files to Modify

| File | Change |
|------|--------|
| `src/components/admin/AdminLayout.tsx` | Add Updates & Milestones nav items |
| `src/App.tsx` | Add routes for new admin pages |
| `src/pages/Talk.tsx` | Replace placeholder with Calendly embed |

---

## Technical Notes

### No Database Migrations Needed
- `updates` table already exists with correct columns (id, title, content, created_at)
- `milestones` table already exists with correct columns (id, title, status, created_at)
- `payments` and `supporters` tables already exist for Paystack flow
- RLS policies already allow admin full access

### Admin Layout Updates

```text
Current Nav:
├── Overview
├── Builders
└── Funders

Updated Nav:
├── Overview
├── Builders
├── Funders
├── Updates      ← NEW
└── Milestones   ← NEW
```

---

## Implementation Order

1. **First:** You sign up at `/auth`, then I assign admin role
2. Create Updates management page
3. Create Milestones management page
4. Update AdminLayout and routes
5. Integrate Calendly (need your link)
6. Set up Paystack (need your API keys)

---

## Immediate Next Step

**Please sign up at `/auth` with your email (dataanalystenoh@gmail.com)**, then reply "I've signed up" and I'll:
1. Grant you admin access
2. Proceed with implementing the admin dashboard features

