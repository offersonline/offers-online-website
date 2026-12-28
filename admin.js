(async()=>{
 const $=id=>document.getElementById(id);
 if(!window.supabase||!window.SUPABASE_URL||!window.SUPABASE_PUBLISHABLE_KEY||
    String(window.SUPABASE_URL).includes('PASTE_')||String(window.SUPABASE_PUBLISHABLE_KEY).includes('PASTE_')){
   $('state').textContent='Supabase config.js সেটআপ পাওয়া যায়নি।'; return;
 }
 const db=window.supabase.createClient(window.SUPABASE_URL,window.SUPABASE_PUBLISHABLE_KEY);
 let allOrders=[], paymentsByOrder={};
 $('logout').onclick=async()=>{await db.auth.signOut();location.href='auth.html';};
 $('refresh').onclick=loadOrders;
 $('search').addEventListener('input',render);
 $('statusFilter').addEventListener('change',render);

 const {data:{user},error:authError}=await db.auth.getUser();
 if(authError||!user){location.href='auth.html';return;}
 const {data:profile,error:profileError}=await db.from('profiles').select('role').eq('id',user.id).single();
 if(profileError||profile?.role!=='admin'){
   $('state').textContent='এই অ্যাকাউন্টের Admin অনুমতি নেই।';
   $('orders').innerHTML='<tr><td colspan="7" class="empty">Access denied — Admin account দিয়ে Login করুন।</td></tr>';
   return;
 }
 $('state').textContent='Admin হিসেবে লগইন: '+user.email;
 await loadOrders();

 async function loadOrders(){
   $('message').textContent='অর্ডার লোড হচ্ছে...';
   $('orders').innerHTML='<tr><td colspan="7" class="empty">লোড হচ্ছে...</td></tr>';
   const {data,error}=await db.from('orders')
     .select('id,order_number,customer_id,customer_name,phone,quantity,amount,status,payment_status,delivery_address,village,post_office,police_station,district,state,pincode,created_at,services(name),order_files(id,file_type,file_name,storage_path)')
     .order('created_at',{ascending:false});
   if(error){
     $('message').textContent='অর্ডার লোড করা যায়নি: '+error.message;
     $('orders').innerHTML='<tr><td colspan="7" class="empty">Supabase RLS policy / table relation যাচাই করুন।</td></tr>';return;
   }
   allOrders=data||[];
   const {data:payments,error:pError}=await db.from('payment_submissions').select('id,order_id,transaction_id,proof_path,status,submitted_at').order('submitted_at',{ascending:false});
   if(pError){$('message').textContent='Payment proof লোড হয়নি: '+pError.message;return;}
   paymentsByOrder={};(payments||[]).forEach(p=>(paymentsByOrder[p.order_id]??=[]).push(p));
   $('total').textContent=allOrders.length;
   $('pending').textContent=allOrders.filter(x=>x.status==='pending').length;
   $('processing').textContent=allOrders.filter(x=>x.status==='processing').length;
   $('completed').textContent=allOrders.filter(x=>x.status==='completed').length;
   $('cancelled').textContent=allOrders.filter(x=>x.status==='cancelled').length;
   $('message').textContent='';
   render();
 }
 function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
 function render(){
   const q=$('search').value.trim().toLowerCase(), st=$('statusFilter').value;
   const rows=allOrders.filter(o=>(!st||o.status===st)&&(!q||[o.order_number,o.customer_name,o.phone].some(v=>String(v??'').toLowerCase().includes(q))));
   if(!rows.length){$('orders').innerHTML='<tr><td colspan="7" class="empty">কোনো অর্ডার পাওয়া যায়নি।</td></tr>';return;}
   $('orders').innerHTML=rows.map(o=>{
     const files=(o.order_files||[]).map(f=>{
       const kind=String(f.file_type||'file').toLowerCase();
       const label=kind==='front'?'Front Side':kind==='back'?'Back Side':kind==='pdf'?'Additional PDF':'Document';
       return `<div class="file-item">
         <span class="file-kind">${label}</span>
         <span class="file-name">${esc(f.file_name||'ফাইল')}</span>
         <button type="button" class="file-action preview" data-action="preview" data-path="${esc(f.storage_path)}" data-name="${esc(f.file_name||'file')}">Preview</button>
         <button type="button" class="file-action download" data-action="download" data-path="${esc(f.storage_path)}" data-name="${esc(f.file_name||'file')}">Download</button>
       </div>`;
     }).join('')||'—';
     const dt=o.created_at?new Date(o.created_at).toLocaleString('en-IN'):'—';
     const address=[o.delivery_address,o.village,o.post_office,o.police_station,o.district,o.state,o.pincode].filter(Boolean).join(', ');
     const payment=(paymentsByOrder[o.id]||[]).map(p=>`<div class="file-item"><b>UTR: ${esc(p.transaction_id)}</b><span class="muted">${esc(p.status)}</span><button type="button" class="file-action preview" data-action="preview" data-path="${esc(p.proof_path)}" data-name="payment-proof.jpg">Payment Proof</button></div>`).join('')||'<span class="muted">No payment proof submitted</span>';
     const payStatus=o.payment_status||'pending_payment';
     return `<tr>
       <td><b>#${esc(o.order_number)}</b><div class="muted">${esc(o.id).slice(0,8)}</div></td>
       <td>${esc(o.customer_name||'—')}<div class="muted">${esc(o.phone||'')}</div><div class="muted"><b>Address:</b> ${esc(address||'—')}</div></td>
       <td>${esc(o.services?.name||'Service')}</td>
       <td>${esc(o.quantity)} / ₹${esc(o.amount)}</td>
       <td class="files">${files}</td>
       <td><select class="status-select" data-id="${esc(o.id)}" aria-label="Order status">
         ${['pending','processing','completed','cancelled'].map(s=>`<option value="${s}" ${o.status===s?'selected':''}>${s}</option>`).join('')}
       </select><div class="muted" style="margin-top:7px">Payment: <b>${esc(payStatus)}</b></div><div class="files">${payment}</div><select class="payment-select" data-id="${esc(o.id)}"><option value="pending_payment" ${payStatus==='pending_payment'?'selected':''}>Pending Payment</option><option value="paid" ${payStatus==='paid'?'selected':''}>Paid</option><option value="rejected" ${payStatus==='rejected'?'selected':''}>Rejected</option></select></td><td>${esc(dt)}</td></tr>`;
   }).join('');
   document.querySelectorAll('.status-select').forEach(el=>el.addEventListener('change',updateStatus));
   document.querySelectorAll('.payment-select').forEach(el=>el.addEventListener('change',updatePaymentStatus));
   document.querySelectorAll('.file-action').forEach(el=>el.addEventListener('click',openFile));
 }
 async function updateStatus(e){
   const el=e.currentTarget,id=el.dataset.id,newStatus=el.value;
   const current=allOrders.find(o=>String(o.id)===String(id));
   if(['processing','completed'].includes(newStatus)&&(current?.payment_status||'pending_payment')!=='paid'){
     $('message').textContent='Payment Paid না হওয়া পর্যন্ত Processing / Completed করা যাবে না। আগে Payment Status Paid করুন।';
     await loadOrders();return;
   }
   el.disabled=true;
   const {data:updated,error}=await db.from('orders').update({status:newStatus,updated_at:new Date().toISOString()}).eq('id',id).select('id,status').maybeSingle();
   el.disabled=false;
   if(error){$('message').textContent='Status আপডেট হয়নি: '+error.message;await loadOrders();return;}
   if(!updated){$('message').textContent='Status সংরক্ষিত হয়নি। Admin UPDATE permission পরীক্ষা করুন।';await loadOrders();return;}
   const found=allOrders.find(o=>String(o.id)===String(id));if(found)found.status=updated.status;
   $('message').textContent='অর্ডারের Status আপডেট হয়েছে।';
   $('pending').textContent=allOrders.filter(x=>x.status==='pending').length;
   $('processing').textContent=allOrders.filter(x=>x.status==='processing').length;
   $('completed').textContent=allOrders.filter(x=>x.status==='completed').length;
   $('cancelled').textContent=allOrders.filter(x=>x.status==='cancelled').length;
   $('cancelled').textContent=allOrders.filter(x=>x.status==='cancelled').length;
 }
 async function updatePaymentStatus(e){
   const el=e.currentTarget,id=el.dataset.id,newStatus=el.value;el.disabled=true;
   const {data:updated,error}=await db.from('orders').update({payment_status:newStatus,updated_at:new Date().toISOString()}).eq('id',id).select('id,payment_status').maybeSingle();
   el.disabled=false;
   if(error||!updated){$('message').textContent='Payment status update হয়নি: '+(error?.message||'Admin permission পরীক্ষা করুন।');await loadOrders();return;}
   const {error:pe}=await db.from('payment_submissions').update({status:newStatus==='paid'?'approved':newStatus==='rejected'?'rejected':'submitted'}).eq('order_id',id).eq('status','submitted');
   if(pe){$('message').textContent='Order payment status হয়েছে, কিন্তু proof status update হয়নি: '+pe.message;}
   else $('message').textContent='Payment status update হয়েছে।';
   await loadOrders();
 }
 async function openFile(e){
   const button=e.currentTarget;
   const path=button.dataset.path;
   const filename=button.dataset.name||'download';
   const action=button.dataset.action;
   button.disabled=true;
   $('message').textContent=action==='download'?'ডাউনলোড লিংক তৈরি হচ্ছে...':'Preview তৈরি হচ্ছে...';
   const options=action==='download'?{download:filename}:{};
   const {data,error}=await db.storage.from('order-files').createSignedUrl(path,300,options);
   button.disabled=false;
   if(error){$('message').textContent='ফাইল খোলা যায়নি: '+error.message;return;}
   const opened=window.open(data.signedUrl,'_blank','noopener');
   if(!opened && action==='preview') $('message').textContent='Popup blocked হয়েছে। Browser-এ pop-up allow করে আবার Preview চাপুন।';
   else $('message').textContent=action==='download'?'Download শুরু হয়েছে।':'ফাইল Preview খোলা হয়েছে।';
 }
})();