PVC CARD ORDER UPDATE
1) Replace existing card-order.html and card-order.js with the two files in this ZIP. Keep your existing card-order.css.
2) Supabase Dashboard > SQL Editor: run SUPABASE_STORAGE_SETUP.sql once. It creates a PRIVATE bucket named order-files and owner-only upload/read/delete policies. It also adds PVC Card service if missing.
3) Confirm your existing RLS policies allow authenticated customers to INSERT their own orders and INSERT order_files for their own orders. Do not disable RLS.
4) Test using a customer account with one small sample JPG/PDF. The current unit prices and delivery fee in card-order.js are DEMO values (₹70 etc. and ₹55); change them to your real prices before accepting live orders.
5) After successful submission, check Supabase Table Editor > orders and order_files. Order status starts as pending. Payment is NOT integrated.
