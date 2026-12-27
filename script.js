const menuToggle=document.getElementById('menuToggle');
const nav=document.getElementById('nav');
menuToggle.addEventListener('click',()=>nav.classList.toggle('open'));
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));
document.getElementById('year').textContent=new Date().getFullYear();

document.querySelectorAll('.choose-service').forEach(button=>{
  button.addEventListener('click',()=>{
    document.getElementById('serviceSelect').value=button.dataset.service;
    document.getElementById('order').scrollIntoView({behavior:'smooth'});
  });
});

let currentSummary='';
document.getElementById('orderForm').addEventListener('submit',event=>{
  event.preventDefault();
  const name=document.getElementById('customerName').value.trim();
  const phone=document.getElementById('customerPhone').value.trim();
  const service=document.getElementById('serviceSelect').value;
  const details=document.getElementById('orderDetails').value.trim()||'Not provided';
  if(!/^[0-9+\-\s]{10,15}$/.test(phone)){alert('অনুগ্রহ করে সঠিক মোবাইল নম্বর লিখুন।');return;}
  currentSummary=`OFFERS ONLINE - ORDER ENQUIRY\nName: ${name}\nMobile: ${phone}\nService: ${service}\nDetails: ${details}`;
  document.getElementById('summaryText').textContent=currentSummary;
  document.getElementById('orderResult').hidden=false;
  document.getElementById('orderResult').scrollIntoView({behavior:'smooth',block:'center'});
});
document.getElementById('copySummary').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(currentSummary);document.getElementById('copySummary').textContent='Copied ✓';}
  catch(e){alert(currentSummary);}
});
