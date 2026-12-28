(() => {
"use strict";
const $ = id => document.getElementById(id);
const cards = ["Ayushman Card","ABHA PVC Card","Your Design","APAAR PVC Card","NSDL PAN PVC Card","UTI PAN PVC Card","Voter ID PVC Card","CKYC PVC Card","EPFO / UAN PVC Card","Vaccination Certificate PVC Card","UDID PVC Card","Driving Licence PVC Card","Vehicle RC PVC Card","Ration Card (SPHH)","Ration Card (PHH)","Ration Card (GEN)","Ration Card (AAY)","Ration Card (RKSY-I)","Ration Card (RKSY-II)"];
const MAX_SIZE = 10 * 1024 * 1024;
const TYPES = ["image/jpeg","image/png","application/pdf"];
let selected="", side="front", db=null, user=null, frontFile=null, backFile=null, extraPdf=null, objectUrls=[];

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
async function init(){
  if(!window.supabase||!window.SUPABASE_URL||!window.SUPABASE_PUBLISHABLE_KEY){msg("Supabase config.js পরীক্ষা করুন।",true);return;}
  db=window.supabase.createClient(window.SUPABASE_URL,window.SUPABASE_PUBLISHABLE_KEY);
  const {data,error}=await db.auth.getUser();
  if(error||!data.user){location.href="auth.html?next=%2Fcard-order.html";return;}
  user=data.user;msg("Login সফল। ফাইল বেছে নিয়ে Continue করুন।");buttonState();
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
 const btn=$("orderBtn");btn.disabled=true;
 try{
  if(!db||!user)throw Error("Login session পাওয়া যায়নি। আবার Login করুন।");
  if(!selected)throw Error("আগে একটি PVC Card বেছে নিন।");
  if(!frontFile)throw Error("Front / Main Document আপলোড করা বাধ্যতামূলক।");
  checkFile(frontFile,"Front file");checkFile(backFile,"Back file");checkFile(extraPdf,"Additional PDF");
  if(extraPdf&&extraPdf.type!=="application/pdf")throw Error("Additional document হিসেবে শুধু PDF দিন।");
  const q=qty(),rate=unitRate(q),delivery=55,amount=q*rate+delivery;
  const draftId=crypto.randomUUID();
  const draft={id:draftId,userId:user.id,cardType:selected,quantity:q,ratePerCard:rate,deliveryCharge:delivery,amount,
    customerName:user.user_metadata?.full_name||"",phone:user.user_metadata?.phone||"",
    files:{front:frontFile,back:backFile,extraPdf:extraPdf},createdAt:Date.now()};
  await window.OrderDrafts.put(draft);
  msg("ফাইলগুলি সাময়িকভাবে এই Browser-এ রাখা হয়েছে। এখন Delivery Address দিন।");
  location.href="address.html?draft="+encodeURIComponent(draftId);
 }catch(err){msg(err.message||"পরবর্তী ধাপে যাওয়া যায়নি।",true);buttonState();}
});
render();draw();price();init();
window.addEventListener("beforeunload",()=>objectUrls.forEach(URL.revokeObjectURL));
})();