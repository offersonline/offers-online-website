OFFERS ONLINE — ADDRESS + UPI PAYMENT UPDATE

Files to replace in your GitHub website:
- card-order.html
- card-order.css
- card-order.js
- my-orders.html
- my-orders.js
- admin.html
- admin.js

IMPORTANT: Before uploading the files, open Supabase Dashboard > SQL Editor and run PAYMENT_ADDRESS_SETUP.sql once.
Keep config.js unchanged. Do not make the order-files Storage bucket public.

What this update adds:
1. Required delivery address fields on the PVC order page.
2. UPI ID: 8900443165@okbizicici and amount-specific UPI QR / Pay Now link.
3. Every new order is created with payment_status = pending_payment. If UPI payment fails or the customer leaves the payment app, the order remains saved and Pay Now remains available in My Orders.
4. Customer submits UPI Transaction ID / UTR and payment screenshot from My Orders.
5. Admin can preview payment proof and set Payment Status to Paid / Rejected.
6. Admin cannot move an order to Processing or Completed until Payment Status is Paid.

Payment is not automatically confirmed by opening the UPI app or scanning the QR. Admin must verify the UTR and screenshot before marking Paid.

Existing demo prices in card-order.js remain unchanged and should be confirmed before accepting live orders.
