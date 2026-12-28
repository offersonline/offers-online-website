OFFERS ONLINE - SHIPPED STATUS & COURIER TRACKING UPDATE

Files in this package:
- admin.html
- admin.js
- my-orders.html
- my-orders.js
- SHIPPING_SETUP.sql

WHAT THIS UPDATE DOES
1. Adds Shipped to the Admin Order Status list and filter.
2. Admin can enter Courier Name and Tracking Number for each order and click Save Shipping.
3. Customer sees Courier Name and Tracking Number in My Orders when the details are saved.
4. Customer sees the Shipped status badge.
5. Existing order file Preview/Download, payment status, Pay Now, and status history features are retained.

INSTALLATION
1. Backup the current admin.html, admin.js, my-orders.html, and my-orders.js.
2. Open Supabase Dashboard > SQL Editor.
3. Run SHIPPING_SETUP.sql once.
4. Upload/replace the four HTML/JS files in the GitHub repository root.
5. Keep config.js unchanged.
6. Open the site and press Ctrl+F5 to clear cached scripts.

ADMIN USE
- Change Order Status to Shipped.
- Enter Courier Name and Tracking Number in the same order row.
- Click Save Shipping.
- Customer can see these details on My Orders.

NOTE
This displays the courier and tracking number entered by the admin. It does not automatically fetch live courier scans/status updates. Existing RLS policies must continue to allow customers to SELECT their own orders and admins to UPDATE orders.
