OFFERS ONLINE - CUSTOMER PREVIEW / DOWNLOAD BUTTON FIX

Replace my-orders.html and my-orders.js in GitHub.
Keep config.js unchanged. No SQL changes required for this JavaScript fix.

This fixes the missing click handler and opens the preview tab before requesting
the signed URL so browser popup blockers do not silently block Preview.
Download uses a signed URL from the existing private order-files bucket.

After publishing, hard refresh My Orders with Ctrl+Shift+R.
If a permission error appears, share the exact error text; do not make the bucket public.
