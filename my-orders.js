(async()=>{
const $=id=>document.getElementById(id);
if(!window.supabase||!window.SUPABASE_URL||!window.SUPABASE_PUBLISHABLE_KEY){$('message').textContent='Supabase config.js পাওয়া যায়নি।';return;}
const db=window.supabase.createClient(window.SUPABASE_URL,window.SUPABASE_PUBLISHABLE_KEY);
const {data:{user},error:authError}=await db.auth.getUser();
if(authError||!user){location.href='auth.html?next=%2Fmy-orders.html';return;}
$('userState').textContent='লগইন: '+(user.email||'Customer');
$('logout').onclick=async()=>{await db.auth.signOut();location.href='auth.html';};
const statusLabel={pending:'Pending',processing:'Processing',completed:'Completed',cancelled:'Cancelled'};
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function date(v){return v?new Date(v).toLocaleString('en-IN'):'—';}
try{
 const {data:orders,error}=await db.from('orders').select('id,order_number,customer_name,quantity,amount,status,created_at,services(name)').eq('customer_id',user.id).order('created_at',{ascending:false});
 if(error)throw error;
 if(!orders?.length){$('message').textContent='এখনও কোনো অর্ডার নেই।';return;}
 $('message').textContent=`মোট ${orders.length}টি অর্ডার`;
 const ids=orders.map(o=>o.id);
 const {data:history,error:he}=await db.from('order_status_history').select('order_id,old_status,new_status,changed_at').in('order_id',ids).order('changed_at',{ascending:false});
 if(he)throw he;
 const grouped={};(history||[]).forEach(h=>(grouped[h.order_id]??=[]).push(h));
 $('orders').innerHTML=orders.map(o=>{
  const events=grouped[o.id]||[];
  const timeline=events.length?events.map(h=>`<div class="event"><b>${esc(statusLabel[h.new_status]||h.new_status)}</b><small>${esc(date(h.changed_at))}${h.old_status?` · ${esc(statusLabel[h.old_status]||h.old_status)} → `:''}</small></div>`).join(''):'<div class="muted">Status history পাওয়া যায়নি।</div>';
  return `<article class="order"><div class="orderhead"><div><b>Order #${esc(o.order_number||o.id.slice(0,8))}</b><div class="muted">${esc(o.services?.name||'Service')} · ${esc(o.quantity)} item(s) · ₹${esc(o.amount)}</div><div class="muted">Order date: ${esc(date(o.created_at))}</div></div><span class="status ${esc(o.status)}">${esc(statusLabel[o.status]||o.status)}</span></div><h3 style="font-size:14px;margin:16px 0 8px">Status History</h3><div class="history">${timeline}</div></article>`;
 }).join('');

 // Handle Preview / Download clicks. Open preview tab synchronously so
 // browsers do not block it as a popup after the signed-URL request.
 $('orders').addEventListener('click',async e=>{
  const button=e.target.closest('button[data-action]');
  if(!button)return;
  const path=button.dataset.path;
  const action=button.dataset.action;
  const filename=button.dataset.name||'download';
  const previewTab=action==='preview'?window.open('about:blank','_blank'):null;
  if(action==='preview'&&!previewTab){
    $('message').className='error';
    $('message').textContent='Browser popup blocked করেছে। এই সাইটের জন্য Pop-ups allow করে আবার Preview চাপুন।';
    return;
  }
  button.disabled=true;
  $('message').className='muted';
  $('message').textContent=action==='download'?'Download link তৈরি হচ্ছে...':'Preview link তৈরি হচ্ছে...';
  try{
    const opts=action==='download'?{download:filename}:{};
    const {data,error}=await db.storage.from('order-files').createSignedUrl(path,300,opts);
    if(error)throw error;
    if(action==='preview'){
      previewTab.location.href=data.signedUrl;
      $('message').textContent='Preview খোলা হয়েছে।';
    }else{
      const a=document.createElement('a');
      a.href=data.signedUrl;
      a.download=filename;
      a.rel='noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
      $('message').textContent='Download শুরু হয়েছে।';
    }
  }catch(fileError){
    if(previewTab)previewTab.close();
    $('message').className='error';
    $('message').textContent='ফাইল খোলা/ডাউনলোড করা যায়নি: '+(fileError.message||fileError);
  }finally{button.disabled=false;}
 });
}catch(err){$('message').className='error';$('message').textContent='Order History লোড হয়নি: '+(err.message||err);}
})();