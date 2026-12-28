Offers Online Admin Panel - Cancelled Status Fix

Replace admin.html and admin.js in your GitHub repository.
Keep config.js unchanged.

The status update now verifies that Supabase actually returned the updated row.
If RLS blocks the update or the database rejects the cancelled status, the
Admin Panel will show the actual error instead of silently claiming success.
A Cancelled count has also been added to the dashboard.

If the message reports a permission/RLS issue, run ADMIN_PANEL_SETUP.sql
in Supabase SQL Editor using the same admin policies already supplied.
If Supabase reports a check constraint or invalid enum value, share that
exact error before changing the database schema.
After publishing, open admin.html and press Ctrl+Shift+R.
