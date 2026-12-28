Upload the three files to the same GitHub folder as index.html, replacing card-order.html, card-order.css and card-order.js. Keep config.js unchanged.

Uses existing Supabase objects: services, orders, order_files and private bucket order-files. order_files.file_type values: front, back, pdf. No SQL changes are included.

IMPORTANT: The existing demo rates (₹70/65/60/55/50/45 and ₹55 delivery) are retained. Confirm actual prices before accepting live orders. If an upload/database step fails, uploaded storage objects are removed where possible; the created order row is intentionally retained for admin recovery.
