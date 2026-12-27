const $=id=>document.getElementById(id);
let items=[];
if(window.pdfjsLib){pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';}
const status=t=>$('fileStatus').textContent=t;
$('fileInput').addEventListener('change',e=>loadFiles([...e.target.files]));
const dz=$('dropZone');
dz.addEventListener('dragover',e=>{e.preventDefault();dz.style.background='#edf5ff'});
dz.addEventListener('dragleave',()=>dz.style.background='#f8fbff');
dz.addEventListener('drop',e=>{e.preventDefault();dz.style.background='#f8fbff';loadFiles([...e.dataTransfer.files])});
async function loadFiles(files){
  const valid=files.filter(f=>/image\/(jpeg|png)|application\/pdf/.test(f.type)||/\.(jpg|jpeg|png|pdf)$/i.test(f.name));
  if(!valid.length){status('JPG, PNG অথবা PDF ফাইল নির্বাচন করুন।');return;}
  status('ফাইল পড়া হচ্ছে…');
  for(const file of valid){
    try{
      if(file.type==='application/pdf'||/\.pdf$/i.test(file.name)){
        if(!window.pdfjsLib)throw new Error('PDF reader load হয়নি। Internet connection পরীক্ষা করুন।');
        const data=new Uint8Array(await file.arrayBuffer()),doc=await pdfjsLib.getDocument({data}).promise;
        for(let n=1;n<=doc.numPages;n++){
          const page=await doc.getPage(n),vp=page.getViewport({scale:2});
          const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;
          await page.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;
          items.push({name:`${file.name} · Page ${n}`,data:c.toDataURL('image/jpeg',.95)});
        }
      }else{
        const url=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file)});
        const img=await loadImage(url);items.push({name:file.name,data:url,width:img.naturalWidth,height:img.naturalHeight});
      }
    }catch(err){status(`সমস্যা: ${file.name} — ${err.message}`);return;}
  }
  status(`${valid.length}টি ফাইল থেকে মোট ${items.length}টি image/page প্রস্তুত। Preview তৈরি করুন।`);
  $('count').textContent=`${items.length} source`;
}
function loadImage(src){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src=src})}
$('buildBtn').addEventListener('click',async()=>{
  if(!items.length){status('আগে অন্তত একটি ফাইল Upload করুন।');return;}
  const copies=Math.max(1,Math.min(100,parseInt($('copies').value)||1));
  const expanded=items.flatMap(x=>Array(copies).fill(x));
  $('previews').innerHTML='';
  for(let i=0;i<expanded.length;i++){
    const div=document.createElement('div');div.className='preview-card';
    const im=document.createElement('img');im.src=expanded[i].data;
    const label=document.createElement('small');label.textContent=`Card ${i+1} · ${expanded[i].name}`;
    div.append(im,label);$('previews').append(div);
  }
  $('count').textContent=`${expanded.length} cards`;
  $('downloadBtn').disabled=false;
  window.printItems=expanded;
});
$('downloadBtn').addEventListener('click',async()=>{
  const cards=window.printItems||[];if(!cards.length)return;
  if(!window.jspdf){alert('PDF library load হয়নি। Internet connection পরীক্ষা করুন।');return;}
  const {jsPDF}=window.jspdf,land=$('paper').value==='a4l';
  const pdf=new jsPDF({orientation:land?'landscape':'portrait',unit:'mm',format:'a4',compress:true});
  const pageW=land?297:210,pageH=land?210:297;
  const cw=Math.max(20,Number($('cardW').value)||85.6),ch=Math.max(20,Number($('cardH').value)||54),gap=Math.max(0,Number($('gap').value)||0);
  const margin=5,fit=$('fitMode').value,cut=$('cutLines').checked,rotate=$('autoRotate').checked;
  let x=margin,y=margin,rowH=0;
  for(let i=0;i<cards.length;i++){
    const im=await loadImage(cards[i].data);
    let w=cw,h=ch,rot=false;
    const fits=(ww,hh)=>ww<=pageW-2*margin+0.01&&hh<=pageH-2*margin+0.01;
    if(rotate&& !fits(w,h) && fits(ch,cw)){w=ch;h=cw;rot=true;}
    if(x+w>pageW-margin+0.01){x=margin;y+=rowH+gap;rowH=0;}
    if(y+h>pageH-margin+0.01){pdf.addPage('a4',land?'landscape':'portrait');x=margin;y=margin;rowH=0;}
    if(rot){
      const c=document.createElement('canvas');c.width=im.height;c.height=im.width;
      const ctx=c.getContext('2d');ctx.translate(c.width/2,c.height/2);ctx.rotate(Math.PI/2);ctx.drawImage(im,-im.width/2,-im.height/2);
      pdf.addImage(c.toDataURL('image/jpeg',.96),'JPEG',x,y,w,h,undefined,'FAST');
    }else{
      // jsPDF supports contain/cover using image dimensions and clipping through canvas.
      const c=document.createElement('canvas');c.width=1200;c.height=800;
      const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);
      const scale=fit==='cover'?Math.max(c.width/im.width,c.height/im.height):Math.min(c.width/im.width,c.height/im.height);
      const dw=im.width*scale,dh=im.height*scale;
      ctx.drawImage(im,(c.width-dw)/2,(c.height-dh)/2,dw,dh);
      pdf.addImage(c.toDataURL('image/jpeg',.96),'JPEG',x,y,w,h,undefined,'FAST');
    }
    if(cut){pdf.setDrawColor(130);pdf.setLineWidth(.15);pdf.rect(x,y,w,h);}
    x+=w+gap;rowH=Math.max(rowH,h);
  }
  pdf.save('offers-online-pvc-print.pdf');
});
$('clearBtn').addEventListener('click',()=>{items=[];window.printItems=[];$('fileInput').value='';$('previews').innerHTML='<div class="empty">ফাইল আপলোড করে Preview তৈরি করুন।</div>';$('count').textContent='0 cards';$('downloadBtn').disabled=true;status('এখনও কোনো ফাইল নির্বাচন করা হয়নি।')});
