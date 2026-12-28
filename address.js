(async()=>{
"use strict";const $=id=>document.getElementById(id),draftId=new URLSearchParams(location.search).get("draft");
const say=t=>$("msg").textContent=t;
if(!draftId){location.href="card-order.html";return;}
const db=window.supabase.createClient(window.SUPABASE_URL,window.SUPABASE_PUBLISHABLE_KEY);
const {data:{user},error:ae}=await db.auth.getUser();if(ae||!user){location.href="auth.html?next="+encodeURIComponent("address.html?draft="+draftId);return;}
let draft;try{draft=await OrderDrafts.get(draftId);}catch(e){say("Browser draft পড়া যায়নি: "+e.message);return;}
if(!draft||draft.userId!==user.id){say("এই Browser-এ অস্থায়ী Order Draft পাওয়া যায়নি। card-order.html এবং order-drafts.js একই Website Root-এ আপলোড হয়েছে কি না দেখুন; তারপর Ctrl+F5 দিয়ে আবার চেষ্টা করুন।");$("continue").disabled=true;return;}
// The hidden Add Address form must not block Continue when a saved address is selected.
const newAddressFields=$("newAddressBox").querySelectorAll("input,textarea");
newAddressFields.forEach(field=>{field.required=false;field.disabled=true;});
let addresses=[];
const {data:rows,error}=await db.from("customer_addresses").select("id,address_title,recipient_name,phone,street_address,village,post_office,police_station,district,state,pincode,is_default").eq("user_id",user.id).order("is_default",{ascending:false}).order("created_at",{ascending:false});
if(error){say("Address Book লোড হয়নি: "+error.message);return;}addresses=rows||[];
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function display(a){return a?`<b>${esc(a.address_title||"Address")}</b>${a.is_default?" · Default":""}<br>${esc(a.recipient_name)} · ${esc(a.phone)}<br>${esc(a.street_address)}<br>${[a.village,a.post_office,a.police_station,a.district,a.state,a.pincode].filter(Boolean).map(esc).join(", ")}`:"কোনো ঠিকানা নির্বাচন করা হয়নি।";}
function render(){const sel=$("savedAddress");sel.innerHTML="";addresses.forEach(a=>sel.add(new Option((a.address_title||"Address")+(a.is_default?" (Default)":""),a.id)));const a=addresses.find(x=>x.is_default)||addresses[0];if(a){sel.value=a.id;$("addressPreview").innerHTML=display(a);}else $("addressPreview").textContent="নতুন ঠিকানা যোগ করুন।";}
function selected(){return addresses.find(a=>a.id===$("savedAddress").value)||null;}
$("savedAddress").onchange=()=>{$("addressPreview").innerHTML=display(selected());};
$("addAddressBtn").onclick=()=>{$("newAddressBox").hidden=false;newAddressFields.forEach(field=>field.disabled=false);$("title").focus();};
$("cancelAddressBtn").onclick=()=>{$("newAddressBox").hidden=true;newAddressFields.forEach(field=>field.disabled=true);};
$("saveAddressBtn").onclick=async()=>{const b=$("saveAddressBtn");b.disabled=true;try{
const a={user_id:user.id,address_title:$("title").value.trim()||"Home",recipient_name:$("name").value.trim(),phone:$("phone").value.trim(),street_address:$("address").value.trim(),village:$("village").value.trim(),post_office:$("post").value.trim(),police_station:$("ps").value.trim(),district:$("district").value.trim(),state:$("state").value.trim(),pincode:$("pin").value.trim(),is_default:addresses.length===0};
if(!a.recipient_name||!a.phone||!a.street_address||!a.state||!/^\d{6}$/.test(a.pincode))throw Error("সব বাধ্যতামূলক তথ্য এবং সঠিক ৬ সংখ্যার PIN Code দিন।");
const {data,error}=await db.from("customer_addresses").insert(a).select("id,address_title,recipient_name,phone,street_address,village,post_office,police_station,district,state,pincode,is_default").single();if(error)throw error;
addresses.push(data);render();$("savedAddress").value=data.id;$("addressPreview").innerHTML=display(data);$("newAddressBox").hidden=true;newAddressFields.forEach(field=>field.disabled=true);say("নতুন ঠিকানা Address Book-এ সংরক্ষিত হয়েছে।");
}catch(e){say(e.message||"ঠিকানা সংরক্ষণ হয়নি।");}finally{b.disabled=false;}};
$("addressForm").onsubmit=async e=>{e.preventDefault();const a=selected();if(!a){say("আগে একটি Saved Address নির্বাচন করুন অথবা নতুন ঠিকানা যোগ করুন।");return;}
const b=$("continue");b.disabled=true;try{draft.deliveryAddress={address_title:a.address_title,recipient_name:a.recipient_name,phone:a.phone,street_address:a.street_address,village:a.village,post_office:a.post_office,police_station:a.police_station,district:a.district,state:a.state,pincode:a.pincode};
await OrderDrafts.put(draft);location.href="payment.html?draft="+encodeURIComponent(draftId);}catch(err){say(err.message);b.disabled=false;}};
render();
})();