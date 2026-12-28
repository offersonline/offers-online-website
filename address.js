(async()=>{
"use strict";
const $=id=>document.getElementById(id);
const orderId=new URLSearchParams(location.search).get("order");
const say=t=>$("msg").textContent=t;
if(!orderId){location.href="card-order.html";return;}
if(!window.supabase||!window.SUPABASE_URL||!window.SUPABASE_PUBLISHABLE_KEY){say("Supabase config.js পাওয়া যায়নি।");return;}
const db=window.supabase.createClient(window.SUPABASE_URL,window.SUPABASE_PUBLISHABLE_KEY);
const {data:{user},error:authError}=await db.auth.getUser();
if(authError||!user){location.href="auth.html?next="+encodeURIComponent("address.html?order="+orderId);return;}
const {data:order,error:orderError}=await db.from("orders").select("id,customer_id,customer_name,phone,details,payment_status").eq("id",orderId).single();
if(orderError||!order||order.customer_id!==user.id){say("অর্ডার পাওয়া যায়নি।");return;}
let addresses=[];
const {data:rows,error:addrError}=await db.from("customer_addresses").select("id,address_title,recipient_name,phone,street_address,village,post_office,police_station,district,state,pincode,is_default").eq("user_id",user.id).order("is_default",{ascending:false}).order("created_at",{ascending:false});
if(addrError){say("Address Book লোড হয়নি: "+addrError.message);return;}
addresses=rows||[];
function display(a){if(!a)return "ঠিকানা নির্বাচন করুন।";return `<strong>${escapeHtml(a.address_title||"Address")}</strong>${a.is_default?'<span class="pill">Default</span>':""}<br>${escapeHtml(a.recipient_name)} · ${escapeHtml(a.phone)}<br>${escapeHtml(a.street_address)}<br>${[a.village,a.post_office,a.police_station,a.district,a.state,a.pincode].filter(Boolean).map(escapeHtml).join(", ")}`;}
function escapeHtml(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function render(){const sel=$("savedAddress");sel.innerHTML="";if(!addresses.length){sel.add(new Option("কোনো Saved Address নেই",""));$("addressPreview").textContent="নতুন ঠিকানা যোগ করুন।";$("addAddressBtn").focus();return;}addresses.forEach(a=>sel.add(new Option((a.address_title||"Address")+(a.is_default?" (Default)":""),a.id)));const chosen=addresses.find(a=>a.is_default)||addresses[0];sel.value=chosen.id;$("addressPreview").innerHTML=display(chosen);}
function selected(){return addresses.find(a=>a.id===$("savedAddress").value)||null;}
$("savedAddress").addEventListener("change",()=>{$("addressPreview").innerHTML=display(selected());});
$("addAddressBtn").addEventListener("click",()=>{$("newAddressBox").hidden=false;$("title").focus();});
$("cancelAddressBtn").addEventListener("click",()=>{$("newAddressBox").hidden=true;});
$("saveAddressBtn").addEventListener("click",async()=>{
 const btn=$("saveAddressBtn");btn.disabled=true;
 try{
 const payload={user_id:user.id,address_title:$("title").value.trim()||"Home",recipient_name:$("name").value.trim(),phone:$("phone").value.trim(),street_address:$("address").value.trim(),village:$("village").value.trim(),post_office:$("post").value.trim(),police_station:$("ps").value.trim(),district:$("district").value.trim(),state:$("state").value.trim(),pincode:$("pin").value.trim(),is_default:addresses.length===0};
 if(!payload.recipient_name||!payload.phone||!payload.street_address||!payload.state||!/^\d{6}$/.test(payload.pincode))throw Error("সব বাধ্যতামূলক তথ্য এবং সঠিক ৬ সংখ্যার PIN Code দিন।");
 const {data,error}=await db.from("customer_addresses").insert(payload).select("id,address_title,recipient_name,phone,street_address,village,post_office,police_station,district,state,pincode,is_default").single();if(error)throw error;
 addresses.push(data);render();$("savedAddress").value=data.id;$("addressPreview").innerHTML=display(data);$("newAddressBox").hidden=true;say("নতুন ঠিকানা Address Book-এ সংরক্ষিত হয়েছে।");
 }catch(e){say(e.message||"ঠিকানা সংরক্ষণ হয়নি।");}finally{btn.disabled=false;}
});
$("addressForm").addEventListener("submit",async e=>{
 e.preventDefault();const btn=$("continue"),a=selected();if(!a){say("আগে একটি Saved Address নির্বাচন করুন অথবা নতুন ঠিকানা যোগ করুন।");return;}
 btn.disabled=true;say("অর্ডারে ঠিকানা সংরক্ষণ হচ্ছে...");
 try{
 const delivery_address={address_title:a.address_title,recipient_name:a.recipient_name,phone:a.phone,street_address:a.street_address,village:a.village,post_office:a.post_office,police_station:a.police_station,district:a.district,state:a.state,pincode:a.pincode};
 const details={...(order.details||{}),delivery_address};
 const {error}=await db.from("orders").update({customer_name:a.recipient_name,phone:a.phone,details}).eq("id",orderId).eq("customer_id",user.id);if(error)throw error;
 location.href="payment.html?order="+encodeURIComponent(orderId);
 }catch(err){say(err.message||"ঠিকানা সংরক্ষণ হয়নি।");btn.disabled=false;}
});
render();
})();