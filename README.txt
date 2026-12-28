OFFERS ONLINE - CUSTOMER FILE PREVIEW & DOWNLOAD

Replace my-orders.html and my-orders.js in your GitHub repository.
Keep config.js and admin files unchanged.

Customers can preview and download the Front Side, Back Side and Additional PDF
files they uploaded for each of their own orders. The files are served through
short-lived signed URLs from the existing private `order-files` bucket.

The existing Order Status History feature is retained. No new SQL is required
if ORDER_STATUS_HISTORY_SETUP.sql was already run successfully.

IMPORTANT: The customer must have SELECT permission on their own rows in
public.order_files, and the private Storage bucket must permit the owner to
create signed URLs for their own files. If the page shows a permission error,
send the exact error message; do not make the bucket public.

After GitHub Pages publishes, sign in as a customer and open My Orders.
