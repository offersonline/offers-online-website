(async()=>{
const $=id=>document.getElementById(id);
const show=(id,msg,error=false)=>{const e=$(id);e.textContent=msg;e.style.display='block';e.classList.toggle('error',error)};
if(!window.supabase||!window.SUPABASE_URL||!window.SUPABASE_PUBLISHABLE_KEY){show('profileMsg','Supabase config.js পাওয়া যায়নি।',true);return;}
const db=window.supabase.createClient(window.SUPABASE_URL,window.SUPABASE_PUBLISHABLE_KEY);
const {data:{user},error:authErr}=await db.auth.getUser();
if(authErr||!user){location.href='auth.html?next=%2Fcustomer-dashboard.html';return;}
$('welcomeText').textContent=`স্বাগতম, ${user.email||'Customer'} · ${user.email||''}`;
$('email').value=user.email||'';
$('logout').onclick=async()=>{await db.auth.signOut();location.href='auth.html';};
const statusMap={pending:'pendingOrders',pending_payment:'pendingOrders',processing:'processingOrders',shipped:'shippedOrders',completed:'completedOrders'};
try{
 const {data:orders,error}=await db.from('orders').select('status').eq('customer_id',user.id);
 if(error)throw error;
 const counts={total:(orders||[]).length,pending:0,processing:0,shipped:0,completed:0};
 (orders||[]).forEach(o=>{const s=String(o.status||'pending').toLowerCase();if(s==='pending'||s==='pending_payment')counts.pending++;else if(counts[s]!==undefined)counts[s]++;});
 $('totalOrders').textContent=counts.total;$('pendingOrders').textContent=counts.pending;$('processingOrders').textContent=counts.processing;$('shippedOrders').textContent=counts.shipped;$('completedOrders').textContent=counts.completed;
}catch(e){$('totalOrders').textContent='—';show('profileMsg','অর্ডার সংখ্যা লোড করা যায়নি: '+e.message,true);}
try{
 const {data:p,error}=await db.from('customer_profiles').select('*').eq('user_id',user.id).maybeSingle();
 if(error)throw error;
 if(p){$('fullName').value=p.full_name||'';$('phone').value=p.phone||'';}
}catch(e){show('profileMsg','Profile লোড করা যায়নি। SQL Setup সম্পন্ন হয়েছে কি না দেখুন: '+e.message,true);}
$('profileForm').addEventListener('submit',async e=>{
 e.preventDefault();$('saveProfile').disabled=true;
 try{const payload={user_id:user.id,full_name:$('fullName').value.trim(),phone:$('phone').value.trim(),email:user.email||null,updated_at:new Date().toISOString()};
 const {error}=await db.from('customer_profiles').upsert(payload,{onConflict:'user_id'});if(error)throw error;
 show('profileMsg','Profile সফলভাবে সংরক্ষিত হয়েছে।');
 }catch(x){show('profileMsg','Profile Save হয়নি: '+x.message,true);}finally{$('saveProfile').disabled=false;}
});
function clearAddress(){['addressId','addressTitle','recipientName','addressPhone','street','village','postOffice','policeStation','district','pincode'].forEach(id=>$(id).value='');$('state').value='West Bengal';$('isDefault').checked=false;$('saveAddress').textContent='Address Save';}
$('clearAddress').onclick=()=>{clearAddress();$('addressFormWrap').hidden=true;};
$('addAddressBtn').addEventListener('click',e=>{
 e.preventDefault();
 const wrap=$('addressFormWrap');
 if(!wrap){show('addressMsg','Address form পাওয়া যায়নি। Dashboard HTML ফাইলটি আবার Replace করুন।',true);return;}
 clearAddress();
 wrap.hidden=false;
 wrap.style.display='block';
 $('addressTitle').focus();
 wrap.scrollIntoView({behavior:'smooth',block:'start'});
});
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
let addresses=[];
async function loadAddresses(){const {data,error}=await db.from('customer_addresses').select('*').eq('user_id',user.id).order('is_default',{ascending:false}).order('created_at',{ascending:false});if(error)throw error;addresses=data||[];
 $('addressList').innerHTML=addresses.length?addresses.map(a=>`<article class="address-card"><b>${esc(a.address_title)}</b>${a.is_default?'<span class="tag">Default</span>':''}<p>${esc(a.recipient_name)} · ${esc(a.phone)}<br>${esc(a.street_address)}${a.village?'<br>'+esc(a.village):''}${a.post_office?', PO '+esc(a.post_office):''}${a.police_station?', PS '+esc(a.police_station):''}<br>${esc(a.district)}, ${esc(a.state)} - ${esc(a.pincode)}</p><div class="actions"><button class="secondary" data-edit="${esc(a.id)}">Edit</button><button class="danger" data-delete="${esc(a.id)}">Delete</button></div></article>`).join(''):'<p class="muted">এখনও কোনো Address সংরক্ষণ করা হয়নি।</p>';
}
try{await loadAddresses();}catch(e){show('addressMsg','Address লোড হয়নি। SQL Setup দেখুন: '+e.message,true);}
$('addressList').addEventListener('click',async e=>{
 const edit=e.target.closest('[data-edit]');const del=e.target.closest('[data-delete]');
 if(edit){const a=addresses.find(x=>x.id===edit.dataset.edit);if(!a)return;$('addressFormWrap').hidden=false;
 $('addressId').value=a.id;$('addressTitle').value=a.address_title||'';$('recipientName').value=a.recipient_name||'';$('addressPhone').value=a.phone||'';$('street').value=a.street_address||'';$('village').value=a.village||'';$('postOffice').value=a.post_office||'';$('policeStation').value=a.police_station||'';$('district').value=a.district||'';$('state').value=a.state||'West Bengal';$('pincode').value=a.pincode||'';$('isDefault').checked=!!a.is_default;$('saveAddress').textContent='Update Address';$('addressForm').scrollIntoView({behavior:'smooth',block:'start'});
 }
 if(del&&confirm('এই Address মুছে ফেলবেন?')){try{const {error}=await db.from('customer_addresses').delete().eq('id',del.dataset.delete).eq('user_id',user.id);if(error)throw error;await loadAddresses();show('addressMsg','Address মুছে ফেলা হয়েছে।');}catch(x){show('addressMsg','Delete হয়নি: '+x.message,true);}}
});
$('addressForm').addEventListener('submit',async e=>{
 e.preventDefault();$('saveAddress').disabled=true;
 try{
 const payload={user_id:user.id,address_title:$('addressTitle').value.trim(),recipient_name:$('recipientName').value.trim(),phone:$('addressPhone').value.trim(),street_address:$('street').value.trim(),village:$('village').value.trim(),post_office:$('postOffice').value.trim(),police_station:$('policeStation').value.trim(),district:$('district').value.trim(),state:$('state').value.trim(),pincode:$('pincode').value.trim(),is_default:$('isDefault').checked,updated_at:new Date().toISOString()};
 if(payload.is_default){const {error}=await db.from('customer_addresses').update({is_default:false}).eq('user_id',user.id);if(error)throw error;}
 const id=$('addressId').value;const q=id?db.from('customer_addresses').update(payload).eq('id',id).eq('user_id',user.id):db.from('customer_addresses').insert(payload);
 const {error}=await q;if(error)throw error;clearAddress();$('addressFormWrap').hidden=true;await loadAddresses();show('addressMsg','Address সফলভাবে সংরক্ষিত হয়েছে।');
 }catch(x){show('addressMsg','Address Save হয়নি: '+x.message,true);}finally{$('saveAddress').disabled=false;}
});
})();