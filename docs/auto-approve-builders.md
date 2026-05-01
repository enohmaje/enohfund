# Builder Application Auto-Approval

New builder applications are auto-approved on submission so they appear on the
public builders feed instantly, with no admin gating.

## Rules

1. **Database default** — `public.builder_applications.status` defaults to
   `'approved'`. Any insert that omits the column lands as approved.
2. **Backfill** — All previously `'pending'` rows were promoted to `'approved'`
   when the rule was introduced. Verified: 17/17 rows are `approved`.
3. **Public visibility** — RLS policy `Anyone can view approved builders`
   (`status = 'approved'`) makes the row visible to anonymous and authenticated
   users on `/m/builders`.
4. **Admin override** — Admins still hold full ALL-rights via
   `Admins can manage builder applications` and may flip status to `pending`
   or `rejected` if a profile needs to be hidden.
5. **Owner edits** — Builders update their own row via
   `Users can update own builder applications` (matched on
   `email = auth.jwt()->>'email'`); they cannot change status arbitrarily,
   but the default ensures they don't need to.

## Code touchpoints

- `MobileApply.tsx` inserts the application without specifying `status` →
  inherits the `'approved'` default.
- `MobileBuilders.tsx` queries with `.eq('status', 'approved')` and therefore
  shows new applications immediately on the feed.
- `BuilderApplicationManager.tsx` reads the builder's own row (regardless of
  status) for the profile manager UI.

## Verifying

```sql
SELECT column_default FROM information_schema.columns
 WHERE table_schema='public' AND table_name='builder_applications' AND column_name='status';
-- expected: 'approved'::text

SELECT status, count(*) FROM public.builder_applications GROUP BY status;
-- expected: only 'approved' (plus any admin-flipped rows)
```
