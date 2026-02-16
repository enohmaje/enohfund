

# Builders Showcase Page

A public-facing page at `/builders` where funders can browse approved builders, see what they're working on, and feel motivated to fund them.

## What Gets Built

A new `/builders` page displaying builder profiles in a card grid layout. Only builders with `status = 'approved'` will be shown publicly. Each card highlights the builder's name, country, what they're building, and their proof of work links.

## Page Structure

- **Hero section** with headline like "Meet the Builders" and a short description encouraging funders
- **Filter/search bar** (optional, simple text filter by name or project)
- **Card grid** showing approved builders:
  - Name and country
  - What they're building (main pitch)
  - What they would build with runway
  - Proof of work links (clickable)
  - LinkedIn/Twitter link if available
- **CTA section** at the bottom encouraging funders to apply or contribute

## Navigation

Add "Builders" link to the site header so it's easily discoverable.

## Technical Details

### New Files
- `src/pages/Builders.tsx` -- public page fetching from `builder_applications` where `status = 'approved'`

### Modified Files
- `src/App.tsx` -- add `/builders` route
- `src/components/layout/Header.tsx` -- add "Builders" nav link
- `src/components/home/ForFundersSection.tsx` -- optionally link to the new page

### Data Access
- The `builder_applications` table already has RLS allowing admins full access, but currently has no public SELECT policy for approved builders
- A new RLS policy will be added: allow anonymous SELECT on `builder_applications` where `status = 'approved'`
- This ensures only admin-approved builders are visible publicly

### Database Migration
```sql
CREATE POLICY "Anyone can view approved builders"
ON public.builder_applications
FOR SELECT
USING (status = 'approved');
```

### Query Pattern
```typescript
const { data } = await supabase
  .from("builder_applications")
  .select("name, country, what_building, what_would_build, proof_of_work, linkedin_twitter")
  .eq("status", "approved")
  .order("created_at", { ascending: false });
```

## Implementation Order
1. Add RLS policy for public read of approved builders
2. Create `src/pages/Builders.tsx` with card grid layout
3. Add route in `App.tsx`
4. Add nav link in `Header.tsx`

