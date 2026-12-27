(() => {
  const $ = id => document.getElementById(id);
  let mode = 'login';
  let client = null;
  const msg = (text, error=false) => { $('authMessage').textContent=text; $('authMessage').style.color=error?'#b42318':'#187044'; };
  function setMode(next) {
    mode=next;
    $('loginTab').classList.toggle('active',mode==='login');
    $('signupTab').classList.toggle('active',mode==='signup');
    $('nameWrap').hidden=mode!=='signup';
    $('submitBtn').textContent=mode==='login'?'Login':'Create Account';
    $('password').autocomplete=mode==='login'?'current-password':'new-password';
    msg('');
  }
  $('loginTab').addEventListener('click',()=>setMode('login'));
  $('signupTab').addEventListener('click',()=>setMode('signup'));
  if (!window.supabase || !window.SUPABASE_URL || !window.SUPABASE_PUBLISHABLE_KEY ||
      window.SUPABASE_URL.includes('PASTE_') || window.SUPABASE_PUBLISHABLE_KEY.includes('PASTE_')) {
    msg('Supabase configuration এখনও বসানো হয়নি। config.js-এ Project URL এবং Publishable Key বসাতে হবে।', true);
    return;
  }
  client = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_PUBLISHABLE_KEY);
  $('authForm').addEventListener('submit', async e => {
    e.preventDefault();
    const email=$('email').value.trim(), password=$('password').value;
    $('submitBtn').disabled=true; msg('Processing…');
    try {
      if (mode==='signup') {
        const fullName=$('fullName').value.trim();
        if (!fullName) throw new Error('আপনার নাম লিখুন।');
        const {data,error}=await client.auth.signUp({
          email,password,options:{data:{full_name:fullName},emailRedirectTo:window.location.origin+'https://offersonline.github.io/offers-online-website/auth.html'}
        });
        if(error) throw error;
        msg(data.session ? 'Registration সফল হয়েছে। আপনি Login করতে পারবেন।' : 'Registration request সফল। আপনার Email খুলে confirmation link-এ ক্লিক করুন।');
      } else {
        const {data,error}=await client.auth.signInWithPassword({email,password});
        if(error) throw error;
        msg('Login সফল হয়েছে। Customer account তৈরি হয়েছে।');
        window.location.href='my-orders.html';
      }
    } catch(err) { msg(err.message || 'একটি সমস্যা হয়েছে। আবার চেষ্টা করুন।',true); }
    finally { $('submitBtn').disabled=false; }
  });
})();
