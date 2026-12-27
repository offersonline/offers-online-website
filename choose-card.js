const cards = [
 {id:"ayushman",name:"Ayushman Card",sub:"আয়ুষ্মান কার্ড",group:"identity",icon:"✚"},
 {id:"abha",name:"ABHA PVC Card",sub:"ABHA Health ID",group:"identity",icon:"✚"},
 {id:"custom",name:"Your Design",sub:"নিজের ডিজাইন / ফাইল",group:"service",icon:"✎"},
 {id:"apaar",name:"APAAR PVC Card",sub:"APAAR ID",group:"identity",icon:"▤"},
 {id:"nsdl-pan",name:"NSDL PAN Card",sub:"PAN Card",group:"identity",icon:"▣"},
 {id:"uti-pan",name:"UTI PAN Card",sub:"PAN Card",group:"identity",icon:"▣"},
 {id:"voter",name:"Voter ID Card",sub:"ভোটার কার্ড",group:"identity",icon:"▤"},
 {id:"ckyc",name:"CKYC Card",sub:"Central KYC",group:"identity",icon:"▤"},
 {id:"epfo",name:"EPFO / UAN Card",sub:"UAN Details",group:"service",icon:"▤"},
 {id:"vaccination",name:"Vaccination Certificate",sub:"ভ্যাকসিন সার্টিফিকেট",group:"service",icon:"＋"},
 {id:"udid",name:"UDID Card",sub:"Disability ID",group:"identity",icon:"▤"},
 {id:"dl",name:"Driving Licence",sub:"ড্রাইভিং লাইসেন্স",group:"identity",icon:"▣"},
 {id:"rc",name:"Vehicle RC Card",sub:"Registration Certificate",group:"identity",icon:"▣"},
 {id:"ration-sphh",name:"Ration Card (SPHH)",sub:"রেশন কার্ড",group:"identity",icon:"▤"},
 {id:"ration-phh",name:"Ration Card (PHH)",sub:"রেশন কার্ড",group:"identity",icon:"▤"},
 {id:"ration-gen",name:"Ration Card (GEN)",sub:"রেশন কার্ড",group:"identity",icon:"▤"},
 {id:"ration-aay",name:"Ration Card (AAY)",sub:"রেশন কার্ড",group:"identity",icon:"▤"},
 {id:"ration-rksy1",name:"Ration Card (RKSY-I)",sub:"রেশন কার্ড",group:"identity",icon:"▤"},
 {id:"ration-rksy2",name:"Ration Card (RKSY-II)",sub:"রেশন কার্ড",group:"identity",icon:"▤"}
];

const list = document.getElementById("cardList");
const search = document.getElementById("searchInput");
const noResults = document.getElementById("noResults");
const countLabel = document.getElementById("countLabel");
const selectedName = document.getElementById("selectedName");
const selectedSub = document.getElementById("selectedSub");
const orderBtn = document.getElementById("orderBtn");
const sampleCard = document.getElementById("sampleCard");
const emptyHint = document.getElementById("emptyHint");
let selected = null, filter = "all", side = "front";

function render(){
 const q = search.value.trim().toLowerCase();
 const shown = cards.filter(c => (filter==="all" || c.group===filter) && (c.name+" "+c.sub+" "+c.id).toLowerCase().includes(q));
 list.innerHTML = "";
 shown.forEach(c => {
  const btn = document.createElement("button");
  btn.type = "button"; btn.className = "card-option"+(selected?.id===c.id?" selected":"");
  btn.innerHTML = `<span class="card-icon">${c.icon}</span><span><b>${c.name}</b><small>${c.sub}</small></span>`;
  btn.addEventListener("click",()=>choose(c));
  list.appendChild(btn);
 });
 countLabel.textContent = `${shown.length} Cards`;
 noResults.hidden = shown.length!==0;
}
function choose(card){
 selected=card;
 selectedName.textContent=card.name;
 selectedSub.textContent=card.sub+" · Preview selected";
 orderBtn.disabled=false;
 document.getElementById("sampleTitle").textContent=card.name.toUpperCase();
 document.getElementById("sampleOrg").textContent="OFFERS ONLINE · SAMPLE";
 document.getElementById("sampleNumber").textContent="XXXX XXXX XXXX";
 sampleCard.style.display="block"; emptyHint.style.display="none";
 updateSide(); render();
}
function updateSide(){
 document.getElementById("frontBtn").classList.toggle("active",side==="front");
 document.getElementById("backBtn").classList.toggle("active",side==="back");
 sampleCard.classList.toggle("back",side==="back");
 document.getElementById("sampleTitle").textContent=side==="front"?selected?.name.toUpperCase()||"SAMPLE CARD":"CARD DETAILS / QR AREA";
 document.getElementById("sampleName").textContent=side==="front"?"Your Name":"Address / Instructions";
 document.getElementById("sampleNumber").textContent=side==="front"?"XXXX XXXX XXXX":"Scan / Details";
}
document.getElementById("frontBtn").addEventListener("click",()=>{side="front";updateSide()});
document.getElementById("backBtn").addEventListener("click",()=>{side="back";updateSide()});
document.querySelectorAll(".filter").forEach(btn=>btn.addEventListener("click",()=>{
 document.querySelectorAll(".filter").forEach(b=>b.classList.remove("active"));
 btn.classList.add("active");filter=btn.dataset.filter;render();
}));
search.addEventListener("input",render);
document.addEventListener("keydown",e=>{if(e.key==="/" && document.activeElement!==search){e.preventDefault();search.focus()}});
orderBtn.addEventListener("click",()=>{
 if(!selected)return;
 // Opens the existing Offers Online PVC Print Studio and passes the selected card.
 window.location.href=`pvc-maker.html?card=${encodeURIComponent(selected.id)}&name=${encodeURIComponent(selected.name)}`;
});
render();
