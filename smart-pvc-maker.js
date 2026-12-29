/* Smart PVC PDF Maker - local browser processing */
pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
const input=document.getElementById('pdfFiles'),processBtn=document.getElementById('processBtn'),clearBtn=document.getElementById('clearBtn'),statusBox=document.getElementById('status'),fileList=document.getElementById('fileList'),results=document.getElementById('results');
let selected=[],frontUrl=null,backUrl=null;
input.addEventListener('change',()=>{selected=[...input.files].filter(f=>f.type==='application/pdf'||f.name.toLowerCase().endsWith('.pdf'));renderFiles();});
document.getElementById('dropZone').addEventListener('dragover',e=>{e.preventDefault();});
document.getElementById('dropZone').addEventListener('drop',e=>{e.preventDefault();selected=[...e.dataTransfer.files].filter(f=>f.type==='application/pdf'||f.name.toLowerCase().endsWith('.pdf'));renderFiles();});
function renderFiles(){fileList.innerHTML='';selected.forEach(f=>{const d=document.createElement('div');d.className='file';d.innerHTML='<b></b><small></small>';d.querySelector('b').textContent=f.name;d.querySelector('small').textContent=(f.size/1024/1024).toFixed(2)+' MB';fileList.append(d);});processBtn.disabled=!selected.length;clearBtn.disabled=!selected.length;statusBox.textContent=selected.length?selected.length+'টি PDF নির্বাচন করা হয়েছে।':'প্রথমে PDF ফাইল নির্বাচন করুন।';results.hidden=true;}
clearBtn.onclick=()=>{selected=[];input.value='';renderFiles();};
async function detectType(text,pdf){
 const t=text.toLowerCase();
 if(/ayushman bharat health account|@abdm/.test(t))return'abha';
 if(/election commission of india|e-?electors photo identity|epic no/.test(t))return'voter';
 if(/ayushman card|pradhan mantri jan aarogya|pm-jay|abpm-jay|mmsby/.test(t))return'ayushman';
 if(/ration card|fare price shop|scheme name/.test(t))return'ration';
 // Scanned PDFs may have no searchable text. Identify the supplied formats by page count and page geometry.
 const page=await pdf.getPage(1),v=page.getViewport({scale:1}),ratio=v.width/v.height;
 if(pdf.numPages===2 && ratio>1.7 && ratio<2.2)return'ayushman';
 if(pdf.numPages===2 && ratio>0.65 && ratio<1.1)return'ration';
 if(pdf.numPages===1 && ratio<1.1)return'voter';
 return'unknown';
}
async function renderPage(pdf,n){const page=await pdf.getPage(n),viewport=page.getViewport({scale:2.5}),canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);const ctx=canvas.getContext('2d');await page.render({canvasContext:ctx,viewport}).promise;return canvas;}
function cropCanvas(source,rect){const c=document.createElement('canvas');c.width=Math.round(source.width*rect.xw);c.height=Math.round(source.height*rect.yh);c.getContext('2d').drawImage(source,Math.round(source.width*rect.x),Math.round(source.height*rect.y),c.width,c.height,0,0,c.width,c.height);return c;}
function pngBytes(canvas){return new Promise((resolve,reject)=>canvas.toBlob(async b=>{if(!b)return reject(new Error('Image conversion failed'));resolve(new Uint8Array(await b.arrayBuffer()));},'image/png'));}
// Add identical outside-corner rotary-cutter guides to every card on both sides.
function drawCropMarks(page,x,y,w,h,mm){const offset=.5*mm,len=1.2*mm,thickness=.35,color=PDFLib.rgb(0,0,0);const line=(x1,y1,x2,y2)=>page.drawLine({start:{x:x1,y:y1},end:{x:x2,y:y2},thickness,color});for(const side of [0,1]){const cx=side?x+w:x;const hx1=side?cx+offset:cx-offset-len;const hx2=side?cx+offset+len:cx-offset;const vx1=side?cx+offset:cx-offset-len;const vx2=side?cx+offset+len:cx-offset;for(const topSide of [0,1]){const cy=topSide?y+h:y;const hy1=topSide?cy+offset:cy-offset-len;const hy2=topSide?cy+offset+len:cy-offset;line(hx1,cy+(topSide?offset:-offset),hx2,cy+(topSide?offset:-offset));line(cx+(side?offset:-offset),hy1,cx+(side?offset:-offset),hy2);}}}
async function pageText(pdf,n){const p=await pdf.getPage(n),c=await p.getTextContent();return c.items.map(x=>x.str).join(' ');}
async function processOne(file){const pdf=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;let texts=[];for(let n=1;n<=Math.min(pdf.numPages,3);n++)texts.push(await pageText(pdf,n));const type=await detectType(texts.join(' '),pdf);if(type==='unknown')throw new Error('PDF-এর ধরন বোঝা যায়নি (ABHA/Ayushman/Voter/Ration text পাওয়া যায়নি)।');let front,back;
 if(type==='abha'){if(pdf.numPages<1)throw new Error('ABHA PDF-এর পৃষ্ঠা পাওয়া যায়নি।');const c=await renderPage(pdf,1);/* Original ABHA source is a single portrait page with the complete Front in the upper half and complete Back in the lower half. Keep the two full-width panels separate; do not crop only the header/QR area. */front=cropCanvas(c,{x:.02,y:.015,xw:.96,yh:.478});back=cropCanvas(c,{x:.02,y:.507,xw:.96,yh:.478});}
 else if(type==='voter'){const c=await renderPage(pdf,1);front=cropCanvas(c,{x:.052,y:.112,xw:.416,yh:.188});back=cropCanvas(c,{x:.548,y:.112,xw:.416,yh:.188});}
 else if(type==='ayushman'){if(pdf.numPages<2)throw new Error('Ayushman PDF-তে Back পৃষ্ঠা পাওয়া যায়নি।');front=await renderPage(pdf,1);back=await renderPage(pdf,2);}
 else{if(pdf.numPages<2)throw new Error('Ration PDF-তে সদস্য তালিকার Back পৃষ্ঠা পাওয়া যায়নি।');front=await renderPage(pdf,1);back=await renderPage(pdf,2);}
 return{front:await pngBytes(front),back:await pngBytes(back),type};
}
async function makeA4(cards){const out=await PDFLib.PDFDocument.create(),W=595.276,H=841.89,mm=72/25.4,cw=86*mm,ch=54*mm,gx=12*mm,gy=4*mm,left=(W-(2*cw+gx))/2,top=5.5*mm;for(let i=0;i<cards.length;i++){if(i%10===0)out.addPage([W,H]);const page=out.getPage(out.getPageCount()-1),col=i%2,row=Math.floor((i%10)/2),x=left+col*(cw+gx),y=H-top-ch-row*(ch+gy),img=await out.embedPng(cards[i]);page.drawImage(img,{x,y,width:cw,height:ch});drawCropMarks(page,x,y,cw,ch,mm);}return await out.save();}
processBtn.onclick=async()=>{processBtn.disabled=true;clearBtn.disabled=true;results.hidden=true;const fronts=[],backs=[],errors=[];for(let i=0;i<selected.length;i++){const f=selected[i];statusBox.textContent='Processing '+(i+1)+' / '+selected.length+': '+f.name;try{const card=await processOne(f);fronts.push(card.front);backs.push(card.back); }catch(e){errors.push(f.name+': '+e.message);}}
 if(!fronts.length){statusBox.textContent='কোনো PDF তৈরি করা যায়নি.\n'+errors.join('\n');processBtn.disabled=false;clearBtn.disabled=false;return;}
 try{const [fa,ba]=await Promise.all([makeA4(fronts),makeA4(backs)]);if(frontUrl)URL.revokeObjectURL(frontUrl);if(backUrl)URL.revokeObjectURL(backUrl);frontUrl=URL.createObjectURL(new Blob([fa],{type:'application/pdf'}));backUrl=URL.createObjectURL(new Blob([ba],{type:'application/pdf'}));document.getElementById('frontDownload').href=frontUrl;document.getElementById('backDownload').href=backUrl;document.getElementById('frontCount').textContent=fronts.length+' cards · '+Math.ceil(fronts.length/10)+' A4 page(s)';document.getElementById('backCount').textContent=backs.length+' cards · '+Math.ceil(backs.length/10)+' A4 page(s)';results.hidden=false;statusBox.textContent=fronts.length+'টি PDF সফলভাবে প্রসেস হয়েছে।'+(errors.length?'\n\nযেগুলি বাদ গেছে:\n'+errors.join('\n'):'');results.scrollIntoView({behavior:'smooth'});}catch(e){statusBox.textContent='PDF তৈরি করতে সমস্যা হয়েছে: '+e.message;}processBtn.disabled=false;clearBtn.disabled=false;};
