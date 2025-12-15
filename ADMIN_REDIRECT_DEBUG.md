# Admin Redirect Debug Guide

## Current Issue
When logging in with an admin account, users are being redirected to `/home` instead of `/admin/dashboard`.

## How to Debug

1. **Open Browser Console** (F12) and look for these log messages:
   - "Checking admin status for user: [user-id]"
   - "✓ User is admin (from userProfile) - redirecting to admin dashboard"
   - "✗ User is not an admin - redirecting to home"
   - "Home page: User is admin, redirecting to admin dashboard"

2. **Check Database**:
   ```sql
   SELECT "UserID", "First Name", "Last Name", is_admin 
   FROM public."userProfile" 
   WHERE "UserID" = 'your-user-id-here';
   ```

3. **Check if Migration Ran**:
   - Go to Supabase Dashboard → Database → Migrations
   - Verify `20250102000000_fix_admin_policies.sql` is listed

## Expected Flow

1. User logs in → `SIGNED_IN` event fires
2. AuthContext checks admin status
3. If admin → redirect to `/admin/dashboard`
4. If not admin → redirect to `/home`
5. Home page also checks admin status (backup redirect)

## Quick Fix

Run this SQL to verify/set admin status:
```sql
-- Check current admin status
SELECT "UserID", email, is_admin 
FROM public."userProfile" up
JOIN auth.users au ON au.id = up."UserID"
WHERE au.email = 'your-admin-email@example.com';

-- Set as admin
UPDATE public."userProfile"
SET is_admin = TRUE
WHERE "UserID" = (SELECT id FROM auth.users WHERE email = 'your-admin-email@example.com');
```

