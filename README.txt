OFFERS ONLINE - UTR FINAL SUBMIT GATED ORDER FLOW

IMPORTANT BEHAVIOR
- Before final UTR submit, there is NO row in public.orders, NO object in order-files Storage, and nothing appears in Admin or My Orders.
- Selected card, quantity, address and file blobs are held temporarily in this browser's IndexedDB only.
- After customer enters and submits UTR, the system creates the order with payment_status='submitted', uploads selected files, inserts order_files rows, and only then sets submission_complete=true.
- Admin and My Orders query only submission_complete=true rows.
- If upload fails, the script attempts to remove uploaded objects and delete the incomplete order. The browser draft remains for retry.
- Customer should keep the same browser/device/tab session until UTR is submitted; clearing browser site data can remove the temporary draft.

FLOW
1. card-order.html: select card, files and quantity. No order insert or upload.
2. address.html: select/add saved address. No order insert or upload.
3. payment.html: QR/UPI; submit UTR to create order and upload files.
4. order-success.html confirms UTR submitted; Admin verifies bank credit manually.

UPI ID: 8900443165@okbizicici
No screenshot upload. Ordinary UPI is not automatically verified. Admin must check bank/UPI statement and mark Paid/Rejected.

INSTALL
1. Run ADDRESS_PAYMENT_SETUP.sql once in Supabase SQL Editor.
2. Replace the matching files in GitHub Pages root from this folder:
   card-order.html, card-order.css, card-order.js,
   address.html, address.js,
   payment.html, payment.js,
   order-drafts.js,
   order-success.html, order-success.js,
   my-orders.html, my-orders.js,
   admin.html, admin.js.
3. Keep config.js unchanged. Keep order-files bucket private.
4. Test with a small test order and a test UTR; then verify it appears in Admin/My Orders only after final submit.

PRICING
Current demo PVC rates and ₹55 delivery charge remain in card-order.js. Confirm before going live.

REPAIR NOTE: This package preserves the latest status-coloured My Orders page (including hidden filenames, Preview/Download, status history and courier details). Upload order-drafts.js alongside card-order.html, address.html and payment.html into the same GitHub Pages root folder. All three pages load it with cache-busting versions.
