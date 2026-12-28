CUSTOMER MY ORDERS - RESTORE FILE PREVIEW AND DOWNLOAD

Replace BOTH my-orders.html and my-orders.js in GitHub with these files.
This package explicitly restores the uploaded-files section and its Preview
and Download buttons, while keeping the order status history section.

No SQL change is required if the order_files table, owner SELECT policy,
private order-files bucket, and signed URL storage policies already work.
The file list is loaded for the signed-in customer's own orders only.

After publishing, hard refresh with Ctrl+Shift+R. If the section says no files
or shows a permission error, share the exact message; do not make storage public.
