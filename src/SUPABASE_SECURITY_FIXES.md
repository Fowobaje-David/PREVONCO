# Supabase Security & Performance Fixes

This guide addresses two important issues flagged by Supabase's security and performance linters.

---

## Issue 1: Enable Leaked Password Protection ⚠️ SECURITY

### What's the Problem?
Supabase Auth's leaked password protection is currently **disabled**, allowing users to register with passwords that have been exposed in known data breaches (checked against HaveIBeenPwned database).

### Risk Level
**HIGH** - Users with compromised passwords are vulnerable to:
- Account takeover
- Credential stuffing attacks
- Unauthorized access

### How to Fix (2 minutes)

#### Step 1: Enable in Supabase Dashboard
1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your Prevonco project
3. Navigate to **Authentication** → **Policies** (or **Settings** → **Auth**)
4. Find the section labeled **"Leaked password protection"** or **"Prevent using compromised passwords"**
5. Toggle it **ON** / **Enable**

#### Step 2: Verify
After enabling, test by attempting to register with a known weak password like:
- `password123`
- `123456`
- `qwerty`

You should receive an error: *"This password has been seen in a data breach"*

### What This Does
- ✅ Checks all new passwords against HaveIBeenPwned database
- ✅ Uses k-Anonymity (only sends first 5 chars of SHA-1 hash - secure & private)
- ✅ Automatically rejects compromised passwords during signup and password changes
- ✅ No code changes needed - built into Supabase Auth

### Best Practices Moving Forward
1. **Require strong passwords**: Consider setting minimum length (12+ characters)
2. **Add MFA**: For high-risk accounts, require 2-factor authentication
3. **Monitor rejections**: Watch for spikes in rejected passwords (could indicate attacks)
4. **User education**: Add helpful error messages explaining why a password was rejected

---

## Issue 2: Remove Duplicate Database Indexes 🐌 PERFORMANCE

### What's the Problem?
The `kv_store_a6c39d20` table has **14 identical indexes** on the `key` column:
- `kv_store_a6c39d20_key_idx`
- `kv_store_a6c39d20_key_idx1` through `kv_store_a6c39d20_key_idx13`

### Impact
- 💾 Wastes disk space (13x redundant data)
- 🐌 Slows down writes (each INSERT/UPDATE/DELETE updates 14 indexes instead of 1)
- 🔧 Makes maintenance harder

### How to Fix (5 minutes)

#### Step 1: Verify the Duplicates
1. Go to **Supabase Dashboard** → **SQL Editor**
2. Run this query to inspect the indexes:

```sql
SELECT
  indexname,
  indexdef
FROM
  pg_indexes
WHERE
  schemaname = 'public'
  AND tablename = 'kv_store_a6c39d20'
  AND indexname LIKE 'kv_store_a6c39d20_key_idx%'
ORDER BY indexname;
```

3. Confirm that all `indexdef` values are identical

#### Step 2: Drop the Duplicate Indexes
Run these commands **one at a time** in the SQL Editor:

```sql
-- Keep kv_store_a6c39d20_key_idx, drop all duplicates
DROP INDEX CONCURRENTLY IF EXISTS public.kv_store_a6c39d20_key_idx1;
DROP INDEX CONCURRENTLY IF EXISTS public.kv_store_a6c39d20_key_idx2;
DROP INDEX CONCURRENTLY IF EXISTS public.kv_store_a6c39d20_key_idx3;
DROP INDEX CONCURRENTLY IF EXISTS public.kv_store_a6c39d20_key_idx4;
DROP INDEX CONCURRENTLY IF EXISTS public.kv_store_a6c39d20_key_idx5;
DROP INDEX CONCURRENTLY IF EXISTS public.kv_store_a6c39d20_key_idx6;
DROP INDEX CONCURRENTLY IF EXISTS public.kv_store_a6c39d20_key_idx7;
DROP INDEX CONCURRENTLY IF EXISTS public.kv_store_a6c39d20_key_idx8;
DROP INDEX CONCURRENTLY IF EXISTS public.kv_store_a6c39d20_key_idx9;
DROP INDEX CONCURRENTLY IF EXISTS public.kv_store_a6c39d20_key_idx10;
DROP INDEX CONCURRENTLY IF EXISTS public.kv_store_a6c39d20_key_idx11;
DROP INDEX CONCURRENTLY IF EXISTS public.kv_store_a6c39d20_key_idx12;
DROP INDEX CONCURRENTLY IF EXISTS public.kv_store_a6c39d20_key_idx13;
```

**Note**: The `CONCURRENTLY` keyword ensures drops don't lock the table, allowing the app to keep running during cleanup.

#### Step 3: Optimize the Table
After dropping duplicates, refresh statistics:

```sql
VACUUM ANALYZE public.kv_store_a6c39d20;
```

#### Step 4: Verify Cleanup
Run the inspection query from Step 1 again. You should now see only **1 index**:
- `kv_store_a6c39d20_key_idx`

### Why Did This Happen?
Likely caused by:
- Repeated migrations that create indexes without checking if they exist
- Multiple deployments creating the same index
- Database reset/restore issues

### Prevent Future Duplicates
When creating indexes in migrations, always use:
```sql
CREATE INDEX IF NOT EXISTS index_name ON table_name (column_name);
```

---

## Summary Checklist

### Security Fix (Do First)
- [ ] Open Supabase Dashboard → Authentication
- [ ] Enable "Leaked password protection"
- [ ] Test with weak password to verify it's blocked

### Performance Fix
- [ ] Run inspection query to verify duplicates
- [ ] Execute DROP INDEX CONCURRENTLY commands (13 duplicates)
- [ ] Run VACUUM ANALYZE to optimize
- [ ] Verify only 1 index remains

---

## Expected Results

### Security
✅ All new signups and password changes will be checked against HaveIBeenPwned
✅ Compromised passwords will be automatically rejected
✅ Users will see clear error messages guiding them to choose stronger passwords

### Performance
✅ Disk space reduced by ~13x for index storage
✅ Faster INSERT/UPDATE/DELETE operations on kv_store_a6c39d20
✅ Improved write throughput for all backend operations

---

## Need Help?

If you encounter any errors during these fixes:
1. Check the Supabase Dashboard logs for detailed error messages
2. Ensure you have admin/owner permissions on the project
3. For index drops, ensure no active queries are using the indexes (unlikely with CONCURRENTLY)

Both fixes are **non-breaking** and can be applied while the app is running in production.
