(async()=>{
const $=id=>document.getElementById(id);
if(!window.supabase||!window.SUPABASE_URL||!window.SUPABASE_PUBLISHABLE_KEY){$('message').textContent='Supabase config.js পাওয়া যায়নি।';return;}
const db=window.supabase.createClient(window.SUPABASE_URL,window.SUPABASE_PUBLISHABLE_KEY);
const {data:{user},error:authError}=await db.auth.getUser();
if(authError||!user){location.href='auth.html?next=%2Fmy-orders.html';return;}
$('userState').textContent='লগইন: '+(user.email||'Customer');
$('logout').onclick=async()=>{await db.auth.signOut();location.href='auth.html';};
const statusLabel={pending:'Pending',processing:'Processing',shipped:'Shipped',completed:'Completed',cancelled:'Cancelled'};
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function date(v){return v?new Date(v).toLocaleString('en-IN'):'—';}
try{
 const {data:orders,error}=await db.from('orders').select('id,order_number,customer_name,quantity,amount,status,payment_status,courier_name,tracking_number,created_at,services(name)').eq('customer_id',user.id).eq('submission_complete',true).order('created_at',{ascending:false});
 if(error)throw error;
 if(!orders?.length){$('message').textContent='এখনও কোনো অর্ডার নেই।';return;}
 $('message').textContent=`মোট ${orders.length}টি অর্ডার`;
 const ids=orders.map(o=>o.id);
 const {data:history,error:he}=await db.from('order_status_history').select('order_id,old_status,new_status,changed_at').in('order_id',ids).order('changed_at',{ascending:false});
 if(he)throw he;
 const {data:uploadedFiles,error:fe}=await db.from('order_files').select('id,order_id,file_type,file_name,storage_path').in('order_id',ids);
 if(fe)throw fe;
 const filesByOrder={};(uploadedFiles||[]).forEach(f=>(filesByOrder[f.order_id]??=[]).push(f));
 const grouped={};(history||[]).forEach(h=>(grouped[h.order_id]??=[]).push(h));
 $('orders').innerHTML=orders.map(o=>{
  const events=grouped[o.id]||[];
  const timeline=events.length?events.map(h=>`<div class="event"><b>${esc(statusLabel[h.new_status]||h.new_status)}</b><small>${esc(date(h.changed_at))}${h.old_status?` · ${esc(statusLabel[h.old_status]||h.old_status)} → `:''}</small></div>`).join(''):'<div class="muted">Status history পাওয়া যায়নি।</div>';
  const files=(filesByOrder[o.id]||[]).map(f=>{
   const kind=String(f.file_type||'file').toLowerCase();
   const label=kind==='front'?'Front Side':kind==='back'?'Back Side':kind==='pdf'?'Additional PDF':'Uploaded Document';
   return `<div class="file-row"><div><div class="file-title">${esc(label)}</div><div class="file-meta">তোমার আপলোড করা ফাইল</div></div><div class="file-actions"><button type="button" class="preview" data-action="preview" data-path="${esc(f.storage_path)}">Preview</button><button type="button" class="download" data-action="download" data-path="${esc(f.storage_path)}" data-name="${esc(f.file_name||'download')}">Download</button></div></div>`;
  }).join('')||'<div class="muted">এই অর্ডারে কোনো আপলোড করা ফাইল পাওয়া যায়নি।</div>';
  const pay=o.payment_status||'pending_payment';
  const payLabel=pay==='paid'?'Paid':pay==='submitted'?'Verification Pending':pay==='rejected'?'Payment Rejected':'Pending Payment';
  const payButton=pay==='paid'?'':`<a class="btn" style="display:inline-block;margin:12px 0;background:#0f766e" href="payment.html?order=${encodeURIComponent(o.id)}">Pay Now</a>`;
  const shipping=(o.courier_name||o.tracking_number)?`<div class="shipping-box"><div class="section-title">Courier & Tracking Details</div><div class="shipping-grid">${o.courier_name?`<div><small>Courier Name</small><b>${esc(o.courier_name)}</b></div>`:''}${o.tracking_number?`<div><small>Tracking Number</small><b>${esc(o.tracking_number)}</b></div>`:''}</div></div>`:'';
  return `<article class="order status-${esc(String(o.status||'pending').toLowerCase())}"><div class="orderhead"><div><b>Order #${esc(o.order_number||o.id.slice(0,8))}</b><div class="muted">${esc(o.services?.name||'Service')} · ${esc(o.quantity)} item(s) · ₹${esc(o.amount)}</div><div class="muted">Order date: ${esc(date(o.created_at))}</div><div class="muted"><b>Payment:</b> ${esc(payLabel)}</div>${payButton}${shipping}</div><span class="status ${esc(o.status)}">${esc(statusLabel[o.status]||o.status)}</span></div><h3 style="font-size:14px;margin:16px 0 8px">তোমার Upload করা Files</h3><div class="files">${files}</div><h3 style="font-size:14px;margin:16px 0 8px">Status History</h3><div class="history">${timeline}</div></article>`;
 }).join('');

 $('orders').addEventListener('click',async e=>{
  const button=e.target.closest('button[data-action]');
  if(!button)return;
  const path=button.dataset.path, action=button.dataset.action;
  const filename=button.dataset.name||'download';
  const previewTab=action==='preview'?window.open('about:blank','_blank'):null;
  if(action==='preview'&&!previewTab){
   $('message').className='error';
   $('message').textContent='Preview blocked: এই সাইটের জন্য browser pop-up allow করে আবার চাপুন।';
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
    a.href=data.signedUrl;a.download=filename;a.rel='noopener';
    document.body.appendChild(a);a.click();a.remove();
    $('message').textContent='Download শুরু হয়েছে।';
   }
  }catch(fileError){
   if(previewTab)previewTab.close();
   $('message').className='error';
   $('message').textContent='ফাইল খোলা/ডাউনলোড করা যায়নি: '+(fileError.message||fileError);
  }finally{button.disabled=false;}
 });
}catch(err){$('message').className='error';$('message').textContent='Order History / Files লোড হয়নি: '+(err.message||err);}
})();