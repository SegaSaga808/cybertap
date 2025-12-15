# Admin Dashboard Troubleshooting Guide

## Common Issues and Solutions

### Issue: Dashboard shows loading spinner forever
**Possible causes:**
1. AdminRoute is stuck checking admin status
2. Data fetching is failing silently
3. User doesn't have admin privileges

**Solutions:**
1. Check browser console for errors
2. Verify user has `is_admin = TRUE` in userProfile:
   ```sql
   SELECT "UserID", is_admin FROM public."userProfile" WHERE "UserID" = 'your-user-id';
   ```
3. Run the database migration: `20250102000000_fix_admin_policies.sql`
4. Check if RLS policies are blocking access

### Issue: "Access Denied" or redirect to home
**Solutions:**
1. Set user as admin:
   ```sql
   UPDATE public."userProfile"
   SET is_admin = TRUE
   WHERE "UserID" = 'your-user-id-here';
   ```
2. Verify the migration has been run
3. Refresh the page after making changes

### Issue: Dashboard loads but shows 0 for all stats
**Possible causes:**
1. No incidents in database
2. RLS policies blocking data access
3. Database query failing

**Solutions:**
1. Check if there are incidents:
   ```sql
   SELECT COUNT(*) FROM public."incidentProfile";
   ```
2. Verify admin can see all incidents:
   ```sql
   -- Test as admin user
   SELECT * FROM public."incidentProfile" LIMIT 5;
   ```
3. Check browser console for error messages

### Issue: Error fetching incidents
**Solutions:**
1. Run the migration to fix RLS policies
2. Check that admin policies are created
3. Verify user has admin privileges

## Quick Diagnostic Steps

1. **Check admin status:**
   ```sql
   SELECT "UserID", "First Name", "Last Name", is_admin 
   FROM public."userProfile" 
   WHERE "UserID" = 'your-user-uuid';
   ```

2. **Test RLS policies:**
   - The migration should have created policies that allow admins to view all incidents
   - Verify policies exist in Supabase Dashboard → Database → Policies

3. **Check console logs:**
   - Open browser DevTools (F12)
   - Check Console tab for error messages
   - Look for specific database errors

4. **Verify migration ran:**
   - Check Supabase Dashboard → Database → Migrations
   - Ensure `20250102000000_fix_admin_policies.sql` is listed

## Reset Admin Status

If you need to reset admin status:
```sql
-- Remove admin status
UPDATE public."userProfile"
SET is_admin = FALSE
WHERE "UserID" = 'user-id';

-- Add admin status
UPDATE public."userProfile"
SET is_admin = TRUE
WHERE "UserID" = 'user-id';
```

## Testing

After applying fixes:
1. Clear browser cache
2. Log out and log back in
3. Try accessing `/admin/dashboard`
4. Check browser console for any errors
5. Verify data loads correctly

