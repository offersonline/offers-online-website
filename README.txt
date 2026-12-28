OFFERS ONLINE - CUSTOMER DASHBOARD (STEP 1)

Files:
- customer-dashboard.html
- customer-dashboard.js
- CUSTOMER_DASHBOARD_SETUP.sql
- README.txt

INSTALL:
1. Supabase Dashboard > SQL Editor. Run CUSTOMER_DASHBOARD_SETUP.sql once.
2. Upload customer-dashboard.html and customer-dashboard.js to the root of the existing GitHub repository (same folder as index.html, config.js, my-orders.html).
3. Keep config.js unchanged. Do not expose or replace any secret/service_role key.
4. Open https://offersonline.github.io/offers-online-website/customer-dashboard.html after login.
5. Test profile save, add/edit/delete addresses, and order counters.

SECURITY:
- New tables have Row Level Security. A customer can access only their own profile and addresses.
- Email is read-only and sourced from the authenticated account.
- No changes to orders, order_files, storage bucket, existing My Orders files, or Admin Panel.
- Existing PVC order form is not modified in this step. Address book auto-fill into checkout can be integrated as a separate next step after this dashboard is verified.

UPDATE: Address form is collapsed by default. Click Add Address to open it; Edit opens the same form; Save or Cancel closes it.
