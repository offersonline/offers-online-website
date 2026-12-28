OFFERS ONLINE ADMIN PANEL - FILE PREVIEW & DOWNLOAD UPDATE

Replace admin.html and admin.js in your GitHub repository with the files in this ZIP.
Keep config.js unchanged. No new SQL changes are required.

Admin order rows now show each uploaded file separately:
- Front Side
- Back Side
- Additional PDF
Each file has Preview and Download controls. Both use short-lived signed URLs
from the existing private `order-files` bucket; the bucket remains private.

The dashboard also includes a Cancelled count, and status updates verify that
Supabase returned the updated order row.

After GitHub Pages publishes the update, open admin.html and press Ctrl+Shift+R.
