(() => {
"use strict";
const $ = id => document.getElementById(id);
const cards = ["Ayushman Card","ABHA PVC Card","Your Design","APAAR PVC Card","NSDL PAN PVC Card","UTI PAN PVC Card","Voter ID PVC Card","CKYC PVC Card","EPFO / UAN PVC Card","Vaccination Certificate PVC Card","UDID PVC Card","Driving Licence PVC Card","Vehicle RC PVC Card","Ration Card (SPHH)","Ration Card (PHH)","Ration Card (GEN)","Ration Card (AAY)","Ration Card (RKSY-I)","Ration Card (RKSY-II)"];
const MAX_SIZE = 10 * 1024 * 1024;
const TYPES = ["image/jpeg","image/png","application/pdf"];
let selected="", side="front", db=null, user=null, frontFile=null, backFile=null, extraPdf=null, objectUrls=[], savedAddresses=[];

function msg(text,bad=false){$("orderMessage").textContent=text;$("orderMessage").style.color=bad?"#b42318":"#187044";}
function sizeText(n){return n<1048576?`${(n/1024).toFixed(1)} KB`:`${(n/1048576).toFixed(2)} MB`;}
function checkFile(file,label){if(!file)return;if(!TYPES.includes(file.type))throw Error(`${label}: শুধু JPG, PNG অথবা PDF দিন।`);if(file.size>MAX_SIZE)throw Error(`${label}: ফাইল ১০ MB-এর বেশি।`);}
function preview(file,infoId,previewId,emptyText){
  $(previewId).innerHTML="";
  if(!file){$(infoId).textContent=emptyText;return;}
  $(infoId).textContent=`${file.name} · ${sizeText(file.size)}`;
  if(file.type==="application/pdf"){const el=document.createElement("span");el.className="pdf-chip";el.textContent="PDF DOCUMENT · "+file.name;$(previewId).appendChild(el);}
  else{const url=URL.createObjectURL(file);objectUrls.push(url);const img=document.createElement("img");img.src=url;img.alt="Selected document preview";$(previewId).appendChild(img);}
}
function unitRate(q){return q===1?70:q<=3?65:q<=6?60:q<=10?55:q<=20?50:45;}
function qty(){const n=parseInt($("qty").value,10);return Math.max(1,Math.min(100,Number.isFinite(n)?n:1));}
function price(){const q=qty(),u=unitRate(q);$("qty").value=q;$("unitPrice").textContent=`₹${u}`;$("totalPrice").textContent=`₹${q*u+55}`;}
function buttonState(){$("orderBtn").disabled=!(selected&&frontFile&&user&&db);}
function render(q=""){
  const matches=cards.filter(c=>c.toLowerCase().includes(q.toLowerCase()));$("cardList").innerHTML="";
  matches.forEach(c=>{const b=document.createElement("button");b.type="button";b.className="carditem"+(selected===c?" selected":"");b.textContent=c;const s=document.createElement("small");s.textContent="Front & Back document supported";b.appendChild(s);b.onclick=()=>{selected=c;$("selectedLabel").textContent=c;render($("search").value);draw();buttonState();};$("cardList").appendChild(b);});
  $("cardCount").textContent=`${matches.length} Cards`;$("noResult").hidden=matches.length>0;
}
function draw(){
  $("cardMock").classList.toggle("back",side==="back");
  $("cardMock").querySelector(".mockcenter").innerHTML=`${selected||"PVC CARD"}<small>${side==="front"?"Front Side Preview":"Back Side Preview"}</small>`;
  $("cardMock").querySelector(".mockfoot").textContent=selected?"Sample preview · Upload your own document":"Select a card from the list";
  document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t.dataset.side===side));
}
function addressText(a){return `${a.recipient_name||""} · ${a.phone||""}\n${a.street_address||""}${a.village?"\n"+a.village:""}${a.post_office?", PO "+a.post_office:""}${a.police_station?", PS "+a.police_station:""}\n${a.district||""}, ${a.state||""} - ${a.pincode||""}`;}
function selectedAddress(){return savedAddresses.find(a=>a.id===$("savedAddressSelect").value)||null;}
function applyAddress(a){if(!a)return;$("customer").value=a.recipient_name||"";$("phone").value=a.phone||"";$("selectedAddressPreview").textContent=addressText(a);}
async function loadCheckoutAddresses(){
 const select=$("savedAddressSelect");
 try{const {data,error}=await db.from("customer_addresses").select("*").eq("user_id",user.id).order("is_default",{ascending:false}).order("created_at",{ascending:false});if(error)throw error;savedAddresses=data||[];
 select.innerHTML="";
 if(!savedAddresses.length){select.add(new Option("কোনো Saved Address নেই — নতুন ঠিকানা যোগ করুন",""));$("selectedAddressPreview").textContent="অর্ডার জমা দেওয়ার আগে Delivery Address যোগ করুন।";$("newAddressToggle").click();return;}
 savedAddresses.forEach(a=>select.add(new Option(`${a.address_title||"Address"}${a.is_default?" (Default)":""} — ${a.district||""}`,a.id)));
 const chosen=savedAddresses.find(a=>a.is_default)||savedAddresses[0];select.value=chosen.id;applyAddress(chosen);
 }catch(e){select.innerHTML='<option value="">Address লোড করা যায়নি</option>';$("selectedAddressPreview").textContent="Address Book লোড হয়নি: "+e.message;msg("Address লোড করতে সমস্যা হয়েছে। Customer Dashboard-এর SQL setup এবং login পরীক্ষা করুন।",true);}
}
$("savedAddressSelect").addEventListener("change",()=>applyAddress(selectedAddress()));
$("newAddressToggle").addEventListener("click",()=>{$("checkoutAddressForm").hidden=false;$("newAddressTitle").focus();});
$("cancelCheckoutAddress").addEventListener("click",()=>{$("checkoutAddressForm").hidden=true;});
$("saveCheckoutAddress").addEventListener("click",async()=>{
 const btn=$("saveCheckoutAddress"),message=$("addressFormMessage");btn.disabled=true;message.textContent="";
 try{
 const payload={user_id:user.id,address_title:$("newAddressTitle").value.trim()||"Checkout Address",recipient_name:$("newRecipientName").value.trim(),phone:$("newAddressPhone").value.trim(),street_address:$("newStreet").value.trim(),village:$("newVillage").value.trim(),post_office:$("newPostOffice").value.trim(),police_station:$("newPoliceStation").value.trim(),district:$("newDistrict").value.trim(),state:$("newState").value.trim()||"West Bengal",pincode:$("newPincode").value.trim(),is_default:$("newIsDefault").checked,updated_at:new Date().toISOString()};
 if(!payload.recipient_name||!payload.phone||!payload.street_address||!payload.district||!payload.pincode)throw Error("প্রাপকের নাম, মোবাইল, সম্পূর্ণ ঠিকানা, জেলা ও PIN Code পূরণ করুন।");
 if(!/^[0-9+\-\s]{10,15}$/.test(payload.phone))throw Error("সঠিক মোবাইল নম্বর দিন।");
 if(payload.is_default){const {error}=await db.from("customer_addresses").update({is_default:false}).eq("user_id",user.id);if(error)throw error;}
 const {data,error}=await db.from("customer_addresses").insert(payload).select("id").single();if(error)throw error;
 await loadCheckoutAddresses();$("savedAddressSelect").value=data.id;applyAddress(selectedAddress());$("checkoutAddressForm").hidden=true;message.textContent="Address সংরক্ষিত হয়েছে।";
 }catch(e){message.textContent=e.message||"Address সংরক্ষণ করা যায়নি।";}finally{btn.disabled=false;}
});
async function init(){
  if(!window.supabase||!window.SUPABASE_URL||!window.SUPABASE_PUBLISHABLE_KEY){msg("Supabase config.js পরীক্ষা করুন।",true);return;}
  db=window.supabase.createClient(window.SUPABASE_URL,window.SUPABASE_PUBLISHABLE_KEY);
  const {data,error}=await db.auth.getUser();
  if(error||!data.user){location.href="auth.html?next=%2Fcard-order.html";return;}
  user=data.user;$("customer").value=user.user_metadata?.full_name||"";await loadCheckoutAddresses();msg("Login সফল। Saved Address নির্বাচন করে Front document আপলোড করুন।");buttonState();
}
$("search").addEventListener("input",()=>render($("search").value));
document.querySelectorAll(".tab").forEach(t=>t.addEventListener("click",()=>{side=t.dataset.side;draw();}));
$("frontFile").addEventListener("change",e=>{frontFile=e.target.files[0]||null;try{checkFile(frontFile,"Front file");preview(frontFile,"frontInfo","frontPreview","কোনো ফাইল নির্বাচন করা হয়নি");}catch(err){frontFile=null;e.target.value="";preview(null,"frontInfo","frontPreview","কোনো ফাইল নির্বাচন করা হয়নি");msg(err.message,true);}buttonState();});
$("backFile").addEventListener("change",e=>{backFile=e.target.files[0]||null;try{checkFile(backFile,"Back file");preview(backFile,"backInfo","backPreview","কোনো ফাইল নির্বাচন করা হয়নি");}catch(err){backFile=null;e.target.value="";preview(null,"backInfo","backPreview","কোনো ফাইল নির্বাচন করা হয়নি");msg(err.message,true);}});
$("extraPdf").addEventListener("change",e=>{extraPdf=e.target.files[0]||null;try{if(extraPdf&&extraPdf.type!=="application/pdf")throw Error("Additional document হিসেবে শুধু PDF দিন।");checkFile(extraPdf,"Additional PDF");$("pdfInfo").textContent=extraPdf?`${extraPdf.name} · ${sizeText(extraPdf.size)}`:"কোনো PDF নির্বাচন করা হয়নি";}catch(err){extraPdf=null;e.target.value="";$("pdfInfo").textContent="কোনো PDF নির্বাচন করা হয়নি";msg(err.message,true);}});
$("qtyMinus").onclick=()=>{$("qty").value=Math.max(1,qty()-1);price();};
$("qtyPlus").onclick=()=>{$("qty").value=Math.min(100,qty()+1);price();};
$("qty").addEventListener("input",price);
$("qty").addEventListener("change",price);

async function upload(file,type,orderId,index){
  const safe=file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
  const path=`${user.id}/${orderId}/${Date.now()}_${index}_${safe}`;
  const {error}=await db.storage.from("order-files").upload(path,file,{contentType:file.type,upsert:false});
  if(error)throw error;
  return {order_id:orderId,file_type:type,file_name:file.name,storage_path:path};
}
$("orderBtn").addEventListener("click",async()=>{
  const btn=$("orderBtn"),paths=[];btn.disabled=true;
  try{
    if(!db||!user)throw Error("Login session পাওয়া যায়নি। আবার Login করুন।");
    if(!selected)throw Error("আগে একটি PVC Card বেছে নিন।");
    if(!frontFile)throw Error("Front / Main Document আপলোড করা বাধ্যতামূলক।");
    checkFile(frontFile,"Front file");checkFile(backFile,"Back file");checkFile(extraPdf,"Additional PDF");
    if(extraPdf&&extraPdf.type!=="application/pdf")throw Error("Additional document হিসেবে শুধু PDF দিন।");
    const address=selectedAddress();
    if(!address)throw Error("Delivery Address নির্বাচন করুন অথবা নতুন ঠিকানা যোগ করুন।");
    const name=$("customer").value.trim(),phone=$("phone").value.trim();
    if(!name||!phone)throw Error("আপনার নাম ও মোবাইল নম্বর দিন।");
    if(!/^[0-9+\\-\\s]{10,15}$/.test(phone))throw Error("সঠিক মোবাইল নম্বর দিন।");
    const q=qty(),rate=unitRate(q),delivery=55,amount=q*rate+delivery;
    msg("অর্ডার তৈরি হচ্ছে…");
    const {data:services,error:se}=await db.from("services").select("id,name").eq("is_active",true);
    if(se)throw se;
    const service=(services||[]).find(s=>/pvc/i.test(s.name));
    if(!service)throw Error("services টেবিলে active PVC Card service পাওয়া যায়নি।");
    const details={card_type:selected,rate_per_card:rate,delivery_charge:delivery,source:"PVC Card Portal",shipping_address:{address_title:address.address_title,recipient_name:address.recipient_name,phone:address.phone,street_address:address.street_address,village:address.village,post_office:address.post_office,police_station:address.police_station,district:address.district,state:address.state,pincode:address.pincode},uploaded_files:{front:frontFile.name,back:backFile?.name||null,additional_pdf:extraPdf?.name||null}};
    const {data:order,error:oe}=await db.from("orders").insert({customer_id:user.id,service_id:service.id,customer_name:name,phone,quantity:q,amount,details,status:"pending"}).select("id,order_number").single();
    if(oe)throw oe;
    const rows=[await upload(frontFile,"front",order.id,0)];paths.push(rows[0].storage_path);
    if(backFile){const r=await upload(backFile,"back",order.id,1);rows.push(r);paths.push(r.storage_path);}
    if(extraPdf){const r=await upload(extraPdf,"pdf",order.id,2);rows.push(r);paths.push(r.storage_path);}
    const {error:fe}=await db.from("order_files").insert(rows);
    if(fe)throw fe;
    $("summary").hidden=false;
    $("summary").textContent=`অর্ডার সফলভাবে জমা হয়েছে!\\nOrder ID: ${order.order_number}\\nCard: ${selected}\\nQuantity: ${q}\\nFront: ${frontFile.name}\\nBack: ${backFile?.name||"Not supplied"}\\nAdditional PDF: ${extraPdf?.name||"Not supplied"}\\nEstimated total: ₹${amount}\\nStatus: Pending`;
    msg("অর্ডার জমা হয়েছে। My Orders পেজে অর্ডারের অবস্থা দেখতে পারবেন।");btn.textContent="ORDER SUBMITTED";btn.disabled=true;
  }catch(err){
    if(paths.length&&db)await db.storage.from("order-files").remove(paths);
    msg(err.message||"অর্ডার জমা হয়নি। আবার চেষ্টা করুন।",true);
    buttonState();
  }
});
render();draw();price();init();
window.addEventListener("beforeunload",()=>objectUrls.forEach(URL.revokeObjectURL));
})();