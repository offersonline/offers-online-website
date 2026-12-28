(async()=>{
"use strict";const $=id=>document.getElementById(id),UPI="8900443165@okbizicici",draftId=new URLSearchParams(location.search).get("draft");
if(!draftId){location.href="card-order.html";return;}
const db=window.supabase.createClient(window.SUPABASE_URL,window.SUPABASE_PUBLISHABLE_KEY);
const {data:{user},error:ae}=await db.auth.getUser();if(ae||!user){location.href="auth.html?next="+encodeURIComponent("payment.html?draft="+draftId);return;}
let d=await OrderDrafts.get(draftId);if(!d||d.userId!==user.id||!d.deliveryAddress){$("msg").textContent="Order draft বা Delivery Address পাওয়া যায়নি।";return;}
const amount=Number(d.amount),ref="OO-"+draftId.replaceAll("-","").slice(0,12).toUpperCase(),note="Offers Online "+ref;
const upiUrl=`upi://pay?pa=${encodeURIComponent(UPI)}&pn=${encodeURIComponent("Offers Online")}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(note)}`;
$("orderInfo").textContent="Payment Reference: "+ref;$("amount").textContent="₹"+amount.toFixed(2);$("upi").textContent=UPI;$("upiLink").href=upiUrl;$("qr").src="https://api.qrserver.com/v1/create-qr-code/?size=260x260&data="+encodeURIComponent(upiUrl);
$("copy").onclick=async()=>{try{await navigator.clipboard.writeText(UPI);$("copy").textContent="Copied";}catch(e){$("msg").textContent="UPI ID কপি করা যায়নি।";}};
async function upload(file,type,orderId,index){if(!file)return null;const safe=file.name.replace(/[^a-zA-Z0-9._-]/g,"_"),path=`${user.id}/${orderId}/${Date.now()}_${index}_${safe}`;
const {error}=await db.storage.from("order-files").upload(path,file,{contentType:file.type,upsert:false});if(error)throw error;return {order_id:orderId,file_type:type,file_name:file.name,storage_path:path};}
$("paymentForm").onsubmit=async e=>{e.preventDefault();const btn=$("submit"),utr=$("utr").value.trim();if(!/^[A-Za-z0-9]{8,40}$/.test(utr)){$("msg").textContent="সঠিক Transaction ID / UTR Number দিন।";return;}
btn.disabled=true;$("msg").textContent="UTR যাচাইয়ের জন্য জমা হচ্ছে; Order ও File তৈরি হচ্ছে...";
let orderId=null,paths=[];
try{
const {data:services,error:se}=await db.from("services").select("id,name").eq("is_active",true);if(se)throw se;
const service=(services||[]).find(x=>/pvc/i.test(x.name));if(!service)throw Error("Active PVC Card service পাওয়া যায়নি।");
const details={card_type:d.cardType,rate_per_card:d.ratePerCard,delivery_charge:d.deliveryCharge,source:"PVC Card Portal",delivery_address:d.deliveryAddress,payment_reference:ref,uploaded_files:{front:d.files.front?.name||null,back:d.files.back?.name||null,additional_pdf:d.files.extraPdf?.name||null}};
const {data:o,error:oe}=await db.from("orders").insert({customer_id:user.id,service_id:service.id,customer_name:d.deliveryAddress.recipient_name,phone:d.deliveryAddress.phone,quantity:d.quantity,amount:d.amount,details,status:"pending",payment_status:"submitted",payment_transaction_id:utr,payment_submitted_at:new Date().toISOString(),submission_complete:false}).select("id,order_number").single();if(oe)throw oe;orderId=o.id;
const rows=[];for(const [file,type,index] of [[d.files.front,"front",0],[d.files.back,"back",1],[d.files.extraPdf,"pdf",2]]){if(file){const r=await upload(file,type,orderId,index);rows.push(r);paths.push(r.storage_path);}}
if(rows.length){const {error:fe}=await db.from("order_files").insert(rows);if(fe)throw fe;}
const {error:ce}=await db.from("orders").update({submission_complete:true}).eq("id",orderId).eq("customer_id",user.id);if(ce)throw ce;
await OrderDrafts.del(draftId);location.href="order-success.html?order="+encodeURIComponent(orderId);
}catch(err){if(paths.length)await db.storage.from("order-files").remove(paths);if(orderId)await db.from("orders").delete().eq("id",orderId).eq("customer_id",user.id);$("msg").textContent="Order submit হয়নি: "+(err.message||err)+". Draft ফাইল Browser-এ রাখা আছে; আবার চেষ্টা করুন।";btn.disabled=false;}
};
})();