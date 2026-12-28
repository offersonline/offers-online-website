const menuToggle=document.getElementById('menuToggle');
const nav=document.getElementById('nav');
menuToggle.addEventListener('click',()=>nav.classList.toggle('open'));
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));
document.getElementById('year').textContent=new Date().getFullYear();

document.querySelectorAll('.choose-service').forEach(button=>{
  button.addEventListener('click',()=>{
    document.getElementById('serviceSelect').value=button.dataset.service;
    document.getElementById('order').scrollIntoView({behavior:'smooth'});
  });
});

let currentSummary='';
document.getElementById('orderForm').addEventListener('submit',event=>{
  event.preventDefault();
  const name=document.getElementById('customerName').value.trim();
  const phone=document.getElementById('customerPhone').value.trim();
  const service=document.getElementById('serviceSelect').value;
  const details=document.getElementById('orderDetails').value.trim()||'Not provided';
  if(!/^[0-9+\-\s]{10,15}$/.test(phone)){alert('অনুগ্রহ করে সঠিক মোবাইল নম্বর লিখুন।');return;}
  currentSummary=`OFFERS ONLINE - ORDER ENQUIRY\nName: ${name}\nMobile: ${phone}\nService: ${service}\nDetails: ${details}`;
  document.getElementById('summaryText').textContent=currentSummary;
  document.getElementById('orderResult').hidden=false;
  document.getElementById('orderResult').scrollIntoView({behavior:'smooth',block:'center'});
});
document.getElementById('copySummary').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(currentSummary);document.getElementById('copySummary').textContent='Copied ✓';}
  catch(e){alert(currentSummary);}
});


// Customer session and account dropdown.
(async () => {
  const loginLink = document.getElementById('loginNav');
  const menu = document.getElementById('customerMenu');
  const trigger = document.getElementById('customerNameNav');
  const panel = document.getElementById('customerMenuPanel');
  const logoutLink = document.getElementById('logoutNav');

  if (!window.supabase || !window.SUPABASE_URL || !window.SUPABASE_PUBLISHABLE_KEY ||
      window.SUPABASE_URL.includes('PASTE_') || window.SUPABASE_PUBLISHABLE_KEY.includes('PASTE_')) {
    return;
  }

  const supabaseClient = window.supabase.createClient(
    window.SUPABASE_URL,
    window.SUPABASE_PUBLISHABLE_KEY
  );

  function closeMenu() {
    panel.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
  }
  function showSignedIn(user) {
    const signedIn = !!user;
    loginLink.hidden = signedIn;
    menu.hidden = !signedIn;
    loginLink.style.display = signedIn ? 'none' : '';
    menu.style.display = signedIn ? 'inline-flex' : 'none';
    if (signedIn) {
      const fullName = user.user_metadata?.full_name;
      const emailName = user.email ? user.email.split('@')[0] : 'Customer';
      trigger.textContent = `Hi, ${fullName || emailName} ▾`;
    } else {
      trigger.textContent = 'Hi, Customer ▾';
      closeMenu();
    }
  }

  trigger.addEventListener('click', () => {
    const opening = panel.hidden;
    panel.hidden = !opening;
    trigger.setAttribute('aria-expanded', String(opening));
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
  });

  const { data: { session } } = await supabaseClient.auth.getSession();
  showSignedIn(session?.user || null);
  supabaseClient.auth.onAuthStateChange((_event, newSession) => {
    showSignedIn(newSession?.user || null);
  });

  logoutLink.addEventListener('click', async event => {
    event.preventDefault();
    logoutLink.textContent = 'Logging out…';
    logoutLink.style.pointerEvents = 'none';
    const { error } = await supabaseClient.auth.signOut();
    if (error) {
      alert('Logout করা যায়নি: ' + error.message);
      logoutLink.textContent = 'Logout';
      logoutLink.style.pointerEvents = '';
      return;
    }
    showSignedIn(null);
    window.location.href = 'index.html';
  });
})();
