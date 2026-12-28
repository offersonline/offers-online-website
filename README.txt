OFFERS ONLINE - MULTI-PAGE PVC ORDER + MANUAL UPI PAYMENT

FLOW
1. card-order.html: customer selects PVC card, uploads front/back/extra PDF, sets quantity.
2. address.html: customer enters name, mobile and full delivery address.
3. payment.html: displays order amount, UPI ID and amount-filled UPI QR / UPI app link.
4. Customer pays and enters UPI Transaction ID / UTR only. No screenshot upload.
5. order-success.html confirms that the reference was submitted for admin verification; it does NOT claim the money is automatically verified.
6. My Orders shows Pending Payment / Verification Pending and Pay Now until Admin marks the payment Paid.
7. Admin Panel displays the UTR and delivery address; Admin checks the bank/UPI account and changes Payment Status to Paid or Rejected.

UPI ID: 8900443165@okbizicici

IMPORTANT SETUP
A. FIRST: Supabase Dashboard > SQL Editor > run ADDRESS_PAYMENT_SETUP.sql once.
B. Upload/replace these files in the same GitHub Pages root folder:
   card-order.html
   card-order.js
   address.html, address.js
   payment.html, payment.js
   order-success.html, order-success.js
   my-orders.html, my-orders.js
   admin.html, admin.js
C. Keep the existing card-order.css and config.js. Do NOT replace config.js.
D. Do not make the order-files Storage bucket public.

IMPORTANT PAYMENT LIMITATION
This is ordinary UPI collect-by-QR / UPI intent, not a payment gateway. The website cannot automatically confirm that the bank transfer succeeded. Customer enters UTR; Admin must verify the credit in the bank/UPI app before setting Payment Status = Paid. A submitted UTR is not proof of payment by itself.

PRICING
This package keeps the current demo PVC pricing in card-order.js (unit price tiers and ₹55 delivery). Confirm/change prices before live use.

NOTES
- Payment QR is only displayed on payment.html, never on My Orders.
- Pay Now opens the same order's payment page; it does not create another order.
- Existing orders will receive the new payment_status default of pending_payment after SQL runs. Admin should mark previously paid orders as Paid after checking records.
- QR image is rendered through an external QR image service and therefore requires internet access on the payment page.
- config.js stays unchanged; do not expose any Supabase secret/service_role key in browser files.
