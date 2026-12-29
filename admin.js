(async()=>{
 const $=id=>document.getElementById(id);
 if(!window.supabase||!window.SUPABASE_URL||!window.SUPABASE_PUBLISHABLE_KEY||
    String(window.SUPABASE_URL).includes('PASTE_')||String(window.SUPABASE_PUBLISHABLE_KEY).includes('PASTE_')){
   $('state').textContent='Supabase config.js সেটআপ পাওয়া যায়নি।'; return;
 }
 const db=window.supabase.createClient(window.SUPABASE_URL,window.SUPABASE_PUBLISHABLE_KEY);
 let allOrders=[];
 const backupDialog=$('backupDialog');
 $('backupMenu').addEventListener('click',()=>backupDialog.showModal());
 $('closeBackupDialog').addEventListener('click',()=>backupDialog.close());
 $('logout').onclick=async()=>{await db.auth.signOut();location.href='auth.html';};
 $('refresh').onclick=loadOrders;
 $('search').addEventListener('input',render);
 $('statusFilter').addEventListener('change',render);

 const {data:{user},error:authError}=await db.auth.getUser();
 if(authError||!user){location.href='auth.html';return;}
 const {data:profile,error:profileError}=await db.from('profiles').select('role').eq('id',user.id).single();
 if(profileError||profile?.role!=='admin'){
   $('state').textContent='এই অ্যাকাউন্টের Admin অনুমতি নেই।';
   $('orders').innerHTML='<tr><td colspan="8" class="empty">Access denied — Admin account দিয়ে Login করুন।</td></tr>';
   return;
 }
 $('state').textContent='Admin হিসেবে লগইন: '+user.email;
 const downloadBackupButton=$('downloadLatestBackup');
 if(downloadBackupButton){
   downloadBackupButton.addEventListener('click',downloadLatestBackup);
 }
 const backupHistoryButton=$('backupHistory');
 if(backupHistoryButton){
   backupHistoryButton.addEventListener('click',loadBackupHistory);
 }
 await loadOrders();

 async function downloadLatestBackup(){
   const button=$('downloadLatestBackup');
   button.disabled=true;
   try{
     const {data:{session},error:sessionError}=await db.auth.getSession();
     if(sessionError||!session?.access_token) throw new Error('Admin session পাওয়া যায়নি। আবার Login করুন।');
     const callBackup=async(payload)=>{
       const response=await fetch(`${window.SUPABASE_URL}/functions/v1/admin-latest-backup`,{
         method:'POST',
         headers:{
           'Content-Type':'application/json',
           'Authorization':`Bearer ${session.access_token}`,
           'apikey':window.SUPABASE_PUBLISHABLE_KEY
         },
         body:JSON.stringify(payload)
       });
       const result=await response.json().catch(()=>({}));
       if(!response.ok) throw new Error(result.error||`Backup request failed (${response.status})`);
       return result;
     };

     button.textContent='নতুন Backup শুরু হচ্ছে...';
     $('message').textContent='GitHub Actions-এ নতুন Backup চালু করা হচ্ছে...';
     const started=await callBackup({action:'start'});
     if(!started.success||!started.started_at) throw new Error(started.error||'Backup শুরু করা যায়নি।');

     const startedAt=started.started_at;
     for(let attempt=0;attempt<720;attempt++){
       await new Promise(resolve=>setTimeout(resolve,5000));
       button.textContent='Backup তৈরি হচ্ছে...';
       $('message').textContent='নতুন Backup চলছে। অনুগ্রহ করে অপেক্ষা করুন... ('+Math.floor((attempt+1)*5/60)+' মিনিট)';
       const status=await callBackup({action:'status',started_at:startedAt});
       if(status.status==='success'&&status.download_url){
         $('message').textContent='নতুন Backup সফল হয়েছে। ZIP Download শুরু হচ্ছে...';
         window.location.href=status.download_url;
         return;
       }
       if(status.status==='failed') throw new Error(status.error||'Backup ব্যর্থ হয়েছে।');
     }
     throw new Error('Backup শেষ হতে 60 মিনিটের বেশি সময় লাগছে। GitHub Actions-এ Run Status পরীক্ষা করুন।');
   }catch(error){
     $('message').textContent='Backup হয়নি: '+(error?.message||String(error));
   }finally{
     button.disabled=false;
     button.textContent='⬇ Backup Now & Download';
   }
 }

 async function loadBackupHistory(){
   const button=$('backupHistory');
   const panel=$('backupHistoryResults');
   button.disabled=true;
   button.textContent='History লোড হচ্ছে...';
   panel.textContent='GitHub থেকে Backup History আনা হচ্ছে...';
   try{
     const {data:{session},error:sessionError}=await db.auth.getSession();
     if(sessionError||!session?.access_token) throw new Error('Admin session পাওয়া যায়নি। আবার Login করুন।');
     const response=await fetch(`${window.SUPABASE_URL}/functions/v1/admin-latest-backup`,{
       method:'POST',
       headers:{
         'Content-Type':'application/json',
         'Authorization':`Bearer ${session.access_token}`,
         'apikey':window.SUPABASE_PUBLISHABLE_KEY
       },
       body:JSON.stringify({action:'history'})
     });
     const result=await response.json().catch(()=>({}));
     if(!response.ok) throw new Error(result.error||`History request failed (${response.status})`);
     const runs=Array.isArray(result.runs)?result.runs:[];
     if(!runs.length){panel.textContent='এখনও কোনো Backup History পাওয়া যায়নি।';return;}
     panel.innerHTML=runs.map(run=>{
       const status=String(run.conclusion||run.status||'unknown');
       const good=status==='success';
       const date=run.created_at?new Date(run.created_at).toLocaleString('en-IN'):'তারিখ নেই';
       const duration=run.run_started_at&&run.updated_at
         ? Math.max(0,Math.round((new Date(run.updated_at)-new Date(run.run_started_at))/1000))+' সেকেন্ড'
         : '';
       const url=run.html_url||'';
       return `<div class="backup-history-item">
         <div><b>Backup #${Number(run.run_number)||'—'}</b> · <span class="${good?'history-success':'history-status'}">${esc(status)}</span></div>
         <div class="muted">${esc(date)} ${duration?'· '+esc(duration):''}</div>
         ${url?`<a href="${esc(url)}" target="_blank" rel="noopener">GitHub Run দেখুন</a>`:''}
       </div>`;
     }).join('');
   }catch(error){
     panel.textContent='Backup History লোড হয়নি: '+(error?.message||String(error));
   }finally{
     button.disabled=false;
     button.textContent='↻ Refresh Backup History';
   }
 }

 async function loadOrders(){
   $('message').textContent='অর্ডার লোড হচ্ছে...';
   $('orders').innerHTML='<tr><td colspan="8" class="empty">লোড হচ্ছে...</td></tr>';
   const {data,error}=await db.from('orders')
     .select('id,order_number,customer_id,customer_name,phone,quantity,amount,status,payment_status,payment_transaction_id,details,courier_name,tracking_number,created_at,services(name),order_files(id,file_type,file_name,storage_path)')
     .eq('submission_complete',true).order('created_at',{ascending:false});
   if(error){
     $('message').textContent='অর্ডার লোড করা যায়নি: '+error.message;
     $('orders').innerHTML='<tr><td colspan="8" class="empty">Supabase RLS policy / table relation যাচাই করুন।</td></tr>';return;
   }
   allOrders=data||[];
   $('total').textContent=allOrders.length;
   $('pending').textContent=allOrders.filter(x=>x.status==='pending').length;
   $('processing').textContent=allOrders.filter(x=>x.status==='processing').length;
   $('shipped').textContent=allOrders.filter(x=>x.status==='shipped').length;
   $('completed').textContent=allOrders.filter(x=>x.status==='completed').length;
   $('cancelled').textContent=allOrders.filter(x=>x.status==='cancelled').length;
   $('message').textContent='';
   render();
 }
 function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
 function render(){
   const q=$('search').value.trim().toLowerCase(), st=$('statusFilter').value;
   const rows=allOrders.filter(o=>(!st||o.status===st)&&(!q||[o.order_number,o.customer_name,o.phone].some(v=>String(v??'').toLowerCase().includes(q))));
   if(!rows.length){$('orders').innerHTML='<tr><td colspan="8" class="empty">কোনো অর্ডার পাওয়া যায়নি।</td></tr>';return;}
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
     return `<tr>
       <td><b>#${esc(o.order_number)}</b><div class="muted">${esc(o.id).slice(0,8)}</div></td>
       <td>${esc(o.customer_name||'—')}<div class="muted">${esc(o.phone||'')}</div></td>
       <td>${esc(o.services?.name||'Service')}</td>
       <td>${esc(o.quantity)} / ₹${esc(o.amount)}</td>
       <td class="files">${files}</td>
       <td><select class="status-select" data-id="${esc(o.id)}" aria-label="Order status">
         ${['pending','processing','shipped','completed','cancelled'].map(s=>`<option value="${s}" ${o.status===s?'selected':''}>${s}</option>`).join('')}
       </select>${o.status==='shipped'?`<div class="ship-fields"><input class="courier-input" data-id="${esc(o.id)}" value="${esc(o.courier_name||'')}" placeholder="Courier name"><input class="tracking-input" data-id="${esc(o.id)}" value="${esc(o.tracking_number||'')}" placeholder="Tracking number"><button type="button" class="save-shipping" data-id="${esc(o.id)}">Save Shipping</button></div>`:''}</td><td><b>${esc(o.payment_status||'pending_payment')}</b><div class="muted">UTR: ${esc(o.payment_transaction_id||'—')}</div><select class="payment-select" data-id="${esc(o.id)}"><option value="pending_payment" ${(o.payment_status||'pending_payment')==='pending_payment'?'selected':''}>Pending Payment</option><option value="submitted" ${o.payment_status==='submitted'?'selected':''}>Submitted</option><option value="paid" ${o.payment_status==='paid'?'selected':''}>Paid</option><option value="rejected" ${o.payment_status==='rejected'?'selected':''}>Rejected</option></select><div class="muted">Address: ${esc([o.details?.delivery_address?.address,o.details?.delivery_address?.village,o.details?.delivery_address?.post_office,o.details?.delivery_address?.police_station,o.details?.delivery_address?.district,o.details?.delivery_address?.state,o.details?.delivery_address?.pin_code].filter(Boolean).join(', ')||'Not entered')}</div></td><td>${esc(dt)}</td></tr>`;
   }).join('');
   document.querySelectorAll('.status-select').forEach(el=>el.addEventListener('change',updateStatus));
   document.querySelectorAll('.save-shipping').forEach(el=>el.addEventListener('click',saveShipping));
   document.querySelectorAll('.payment-select').forEach(el=>el.addEventListener('change',async e=>{const el=e.currentTarget,id=el.dataset.id,newStatus=el.value;el.disabled=true;const {data:updated,error}=await db.from('orders').update({payment_status:newStatus,payment_verified_at:newStatus==='paid'?new Date().toISOString():null}).eq('id',id).select('id,payment_status').maybeSingle();el.disabled=false;if(error||!updated){$('message').textContent='Payment Status আপডেট হয়নি: '+(error?.message||'Admin permission পরীক্ষা করুন।');await loadOrders();return;}const found=allOrders.find(o=>String(o.id)===String(id));if(found)found.payment_status=updated.payment_status;$('message').textContent='Payment Status আপডেট হয়েছে।';}));
   document.querySelectorAll('.file-action').forEach(el=>el.addEventListener('click',openFile));
 }

 async function saveShipping(e){
   const id=e.currentTarget.dataset.id;
   const courier=document.querySelector(`.courier-input[data-id="${CSS.escape(id)}"]`)?.value.trim()||'';
   const tracking=document.querySelector(`.tracking-input[data-id="${CSS.escape(id)}"]`)?.value.trim()||'';
   const button=e.currentTarget;button.disabled=true;
   const {data:updated,error}=await db.from('orders').update({courier_name:courier,tracking_number:tracking,updated_at:new Date().toISOString()}).eq('id',id).select('id,courier_name,tracking_number').maybeSingle();
   button.disabled=false;
   if(error||!updated){$('message').textContent='Courier/Tracking সংরক্ষণ হয়নি: '+(error?.message||'Admin permission পরীক্ষা করুন।');return;}
   const found=allOrders.find(o=>String(o.id)===String(id));if(found){found.courier_name=updated.courier_name;found.tracking_number=updated.tracking_number;}
   $('message').textContent='Courier Name ও Tracking Number সংরক্ষিত হয়েছে।';
 }
 async function updateStatus(e){
   const el=e.currentTarget,id=el.dataset.id,newStatus=el.value;
   el.disabled=true;
   const {data:updated,error}=await db.from('orders').update({status:newStatus,updated_at:new Date().toISOString()}).eq('id',id).select('id,status').maybeSingle();
   el.disabled=false;
   if(error){$('message').textContent='Status আপডেট হয়নি: '+error.message;await loadOrders();return;}
   if(!updated){$('message').textContent='Status সংরক্ষিত হয়নি। Admin UPDATE permission পরীক্ষা করুন।';await loadOrders();return;}
   const found=allOrders.find(o=>String(o.id)===String(id));if(found)found.status=updated.status;
   $('message').textContent='অর্ডারের Status আপডেট হয়েছে।';
   $('pending').textContent=allOrders.filter(x=>x.status==='pending').length;
   $('processing').textContent=allOrders.filter(x=>x.status==='processing').length;
   $('shipped').textContent=allOrders.filter(x=>x.status==='shipped').length;
   $('completed').textContent=allOrders.filter(x=>x.status==='completed').length;
   $('cancelled').textContent=allOrders.filter(x=>x.status==='cancelled').length;
   render();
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