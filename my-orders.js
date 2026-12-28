
(async () => {
  const $ = (id) => document.getElementById(id);

  // Check Supabase configuration
  if (
    !window.supabase ||
    !window.SUPABASE_URL ||
    !window.SUPABASE_URL.includes('supabase.co') ||
    !window.SUPABASE_PUBLISHABLE_KEY
  ) {
    $('state').textContent = 'Supabase config.js সেটআপ যাচাই করুন';
    return;
  }

  // Connect Supabase
  const db = window.supabase.createClient(
    window.SUPABASE_URL,
    window.SUPABASE_PUBLISHABLE_KEY
  );

  // Logout
  $('logout').onclick = async () => {
    await db.auth.signOut();
    location.href = 'auth.html';
  };

  // Verify logged-in customer
  const {
    data: { user },
    error: userError
  } = await db.auth.getUser();

  if (userError || !user) {
    location.href = 'auth.html';
    return;
  }

  // Show logged-in email
  $('state').textContent = 'Logged in as ' + user.email;

  // Load only this customer's orders
  const {
    data,
    error
  } = await db
    .from('orders')
    .select(
      'id,order_number,status,quantity,amount,created_at,services(name)'
    )
    .eq('customer_id', user.id)
    .order('created_at', { ascending: false });

  // Handle errors
  if (error) {
    $('list').textContent =
      'অর্ডার লোড করা যায়নি: ' + error.message;
    return;
  }

  // No orders
  if (!data || data.length === 0) {
    $('list').innerHTML =
      '<div class="orderbox">এখনও কোনো অর্ডার নেই।</div>';
    return;
  }

  // Display orders
  for (const o of data) {
    const d = document.createElement('div');

    d.className = 'orderbox';

    d.textContent =
      `Order #${o.order_number} · ` +
      `${o.services?.name || 'Service'} · ` +
      `${o.status} · ` +
      `Quantity: ${o.quantity} · ` +
      `₹${o.amount}`;

    $('list').append(d);
  }

})();
