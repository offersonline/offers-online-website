/* Smart PVC PDF Maker - local browser processing */
pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
const input=document.getElementById('pdfFiles'),processBtn=document.getElementById('processBtn'),clearBtn=document.getElementById('clearBtn'),statusBox=document.getElementById('status'),fileList=document.getElementById('fileList'),results=document.getElementById('results');
let selected=[],frontUrl=null,backUrl=null;
function isPdfFile(f){return f.type==='application/pdf'||f.name.toLowerCase().endsWith('.pdf');}
function addSelectedFiles(files){const incoming=[...files].filter(isPdfFile);for(const f of incoming){const exists=selected.some(x=>x.name===f.name&&x.size===f.size&&x.lastModified===f.lastModified);if(!exists)selected.push(f);}renderFiles();}
input.addEventListener('change',()=>{addSelectedFiles(input.files);input.value='';});
document.getElementById('dropZone').addEventListener('dragover',e=>{e.preventDefault();});
document.getElementById('dropZone').addEventListener('drop',e=>{e.preventDefault();addSelectedFiles(e.dataTransfer.files);});
function renderFiles(){fileList.innerHTML='';selected.forEach(f=>{const d=document.createElement('div');d.className='file';d.innerHTML='<b></b><small></small>';d.querySelector('b').textContent=f.name;d.querySelector('small').textContent=(f.size/1024/1024).toFixed(2)+' MB';fileList.append(d);});processBtn.disabled=!selected.length;clearBtn.disabled=!selected.length;statusBox.textContent=selected.length?selected.length+'টি PDF নির্বাচন করা হয়েছে।':'প্রথমে PDF ফাইল নির্বাচন করুন।';results.hidden=true;}
clearBtn.onclick=()=>{selected=[];input.value='';renderFiles();};
async function detectType(text,pdf){
 const t=text.toLowerCase();
 if(/permanent account number|income tax department|e-pan|pan application/.test(t))return'pan';
 if(/unique identification authority of india|aadhaar|aadhar|enrolment no/.test(t))return'aadhaar';
 if(/ayushman bharat health account|@abdm/.test(t)&&/instructions|toll-free number|1800\s*114\s*477/.test(t))return'abha2';
 if(/ayushman bharat health account|@abdm/.test(t))return'abha';
 if(/election commission of india|e-?electors photo identity|epic no/.test(t))return'voter';
 if(/ayushman card|pradhan mantri jan aarogya|pm-jay|abpm-jay|mmsby/.test(t))return'ayushman';
 if(/ration card|fare price shop|scheme name/.test(t))return'ration';
 // Scanned PDFs may have no searchable text. Identify the supplied formats by page count and page geometry.
 const page=await pdf.getPage(1),v=page.getViewport({scale:1}),ratio=v.width/v.height;
 if(pdf.numPages===1 && ratio>1.2 && ratio<1.4)return'abha2';
 if(pdf.numPages===1 && ratio>1.7 && ratio<2.2)return'abha2';
 if(pdf.numPages===1 && ratio>0.62 && ratio<0.82){
  const check=await pdf.getPage(1),vp=check.getViewport({scale:.8}),canvas=document.createElement('canvas');
  canvas.width=Math.ceil(vp.width);canvas.height=Math.ceil(vp.height);
  const ctx=canvas.getContext('2d',{willReadFrequently:true});await check.render({canvasContext:ctx,viewport:vp}).promise;
  const bands=[],pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
  for(let y=0;y<canvas.height;y++){
   let blue=0;for(let x=0;x<canvas.width;x++){const k=(y*canvas.width+x)*4,r=pixels[k],g=pixels[k+1],b=pixels[k+2];if(b>95&&b>r*1.55&&g>r*1.15)blue++;}
   if(blue/canvas.width>.30)bands.push(y/canvas.height);
  }
  const topBand=bands.some(y=>y>.015&&y<.20),bottomBand=bands.some(y=>y>.43&&y<.72);
  if(topBand&&bottomBand)return'abha2';
 }
 if(pdf.numPages===2 && ratio>1.7 && ratio<2.2)return'ayushman';
 if(pdf.numPages===2 && ratio>0.65 && ratio<1.1)return'ration';
 if(pdf.numPages===1 && ratio<1.1)return'voter';
 return'unknown';
}
async function openPdfWithPassword(file){
 const data=await file.arrayBuffer();
 const ext=file.name.toLowerCase().lastIndexOf('.pdf');
 const filenamePassword=ext>0?file.name.slice(0,ext):'';
 let prompted=false;
 return await new Promise((resolve,reject)=>{
  const task=pdfjsLib.getDocument({data:data.slice(0),password:filenamePassword||undefined,onPassword:(updatePassword,reason)=>{
   const message=reason===pdfjsLib.PasswordResponses.INCORRECT_PASSWORD?'Password মেলেনি। আবার সঠিক Password দিন:':'PDF-টির Password দিন:';
   const entered=window.prompt(message,prompted?'':filenamePassword);
   prompted=true;
   if(entered===null){task.destroy();reject(new Error('Password দেওয়া বাতিল করা হয়েছে।'));return;}
   updatePassword(entered);
  }});
  task.promise.then(resolve).catch(error=>{
   if(error.name==='PasswordException')reject(new Error('Password সঠিক নয় বা PDF খোলা যায়নি।'));
   else reject(error);
  });
 });
}
async function renderPage(pdf,n){const page=await pdf.getPage(n);const viewport=page.getViewport({scale:4.2});const canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);const ctx=canvas.getContext('2d',{alpha:false});await page.render({canvasContext:ctx,viewport}).promise;return canvas;}
function cropCanvas(source,rect){const c=document.createElement('canvas');c.width=Math.round(source.width*rect.xw);c.height=Math.round(source.height*rect.yh);c.getContext('2d').drawImage(source,Math.round(source.width*rect.x),Math.round(source.height*rect.y),c.width,c.height,0,0,c.width,c.height);return c;}
function pngBytes(canvas){return new Promise((resolve,reject)=>canvas.toBlob(async b=>{if(!b)return reject(new Error('Image conversion failed'));resolve(new Uint8Array(await b.arrayBuffer()));},'image/png'));}
async function pageText(pdf,n){const p=await pdf.getPage(n),c=await p.getTextContent();return c.items.map(x=>x.str).join(' ');}
async function processOne(file){const pdf=await openPdfWithPassword(file);let texts=[];for(let n=1;n<=Math.min(pdf.numPages,3);n++)texts.push(await pageText(pdf,n));const type=await detectType(texts.join(' '),pdf);if(type==='unknown')throw new Error('PDF-এর ধরন বোঝা যায়নি (PAN/Aadhaar/ABHA Type 2/ABHA/Ayushman/Voter/Ration text পাওয়া যায়নি)।');const renderScale=type==='voter'?4.2:600/72;let front,back;
 if(type==='pan'){const c=await renderPage(pdf,1,renderScale);/* PAN e-PAN source: take only the two finished PVC card panels at the bottom of the page, excluding the dotted guide/border outside each card. */front=cropCanvas(c,{x:.112,y:.774,xw:.396,yh:.174});back=cropCanvas(c,{x:.515,y:.774,xw:.396,yh:.174});}
 else if(type==='aadhaar'){const c=await renderPage(pdf,1,renderScale);/* Source Aadhaar PDF has the printable PVC front at the lower-left and back at the lower-right. Crop those two complete panels, not the upper enrolment/information area. */front=cropCanvas(c,{x:.081,y:.725,xw:.410,yh:.199});back=cropCanvas(c,{x:.509,y:.725,xw:.412,yh:.199});}
 else if(type==='abha2'){if(pdf.numPages<1)throw new Error('ABHA Type 2 PDF-এর পৃষ্ঠা পাওয়া যায়নি।');const c=await renderPage(pdf,1,renderScale);/* ABHA Type 2: both card panels are centered vertically on the source page. Crop the actual printed panel boundaries, excluding the large outer page margins. */front=cropCanvas(c,{x:.278,y:.144,xw:.444,yh:.350});back=cropCanvas(c,{x:.278,y:.506,xw:.444,yh:.351});}
 else if(type==='abha'){if(pdf.numPages<1)throw new Error('ABHA PDF-এর পৃষ্ঠা পাওয়া যায়নি।');const c=await renderPage(pdf,1,renderScale);/* Original ABHA source is a single portrait page with the complete Front in the upper half and complete Back in the lower half. Keep the two full-width panels separate; do not crop only the header/QR area. */front=cropCanvas(c,{x:.02,y:.015,xw:.96,yh:.478});back=cropCanvas(c,{x:.02,y:.507,xw:.96,yh:.478});}
 else if(type==='voter'){const c=await renderPage(pdf,1,renderScale);/* Trim the thin printed frame just outside each e-EPIC card while retaining the full card content. */front=cropCanvas(c,{x:.052,y:.112,xw:.416,yh:.184});back=cropCanvas(c,{x:.548,y:.112,xw:.416,yh:.184});}
 else if(type==='ayushman'){if(pdf.numPages<2)throw new Error('Ayushman PDF-তে Back পৃষ্ঠা পাওয়া যায়নি।');front=await renderPage(pdf,1,renderScale);back=await renderPage(pdf,2,renderScale);}
 else{if(pdf.numPages<2)throw new Error('Ration PDF-তে সদস্য তালিকার Back পৃষ্ঠা পাওয়া যায়নি।');front=await renderPage(pdf,1,renderScale);back=await renderPage(pdf,2,renderScale);}
 return{front:await pngBytes(front),back:await pngBytes(back),type};
}

function drawCutMarks(page,x,y,w,h,mm){if(!document.getElementById('cutMarks')?.checked)return;const len=2*mm,off=.6*mm,thickness=.35;const line=(x1,y1,x2,y2)=>page.drawLine({start:{x:x1,y:y1},end:{x:x2,y:y2},thickness,color:PDFLib.rgb(.12,.12,.12)});/* PDF coordinates use bottom-left origin. Marks sit just outside each card corner. */line(x-off-len,y-off,x-off,y-off);line(x-off,y-off-len,x-off,y-off);line(x+w+off,y-off,x+w+off+len,y-off);line(x+w+off,y-off-len,x+w+off,y-off);line(x-off-len,y+h+off,x-off,y+h+off);line(x-off,y+h+off,x-off,y+h+off+len);line(x+w+off,y+h+off,x+w+off+len,y+h+off);line(x+w+off,y+h+off,x+w+off,y+h+off+len);}
async function makeA4(cards,mirrorForDuplex=false){const out=await PDFLib.PDFDocument.create(),W=595.276,H=841.89,mm=72/25.4,cw=86*mm,ch=54*mm,gx=12*mm,gy=4*mm,left=(W-(2*cw+gx))/2,top=3.5*mm;for(let i=0;i<cards.length;i++){if(i%10===0)out.addPage([W,H]);const page=out.getPage(out.getPageCount()-1),normalCol=i%2,col=mirrorForDuplex?1-normalCol:normalCol,row=Math.floor((i%10)/2),x=left+col*(cw+gx),y=H-top-ch-row*(ch+gy),img=await out.embedPng(cards[i]);page.drawImage(img,{x,y,width:cw,height:ch});drawCutMarks(page,x,y,cw,ch,mm);}return await out.save();}
async function make4x6(cards,backShiftMm=0){const out=await PDFLib.PDFDocument.create(),mm=72/25.4,W=101.6*mm,H=152.4*mm,cw=86*mm,ch=54*mm,gap=8*mm,groupH=2*ch+gap,top=(H-groupH)/2,baseX=(W-cw)/2,x=baseX+backShiftMm*mm;for(let i=0;i<cards.length;i++){if(i%2===0)out.addPage([W,H]);const page=out.getPage(out.getPageCount()-1),slot=i%2,y=H-top-ch-slot*(ch+gap),img=await out.embedPng(cards[i]);page.drawImage(img,{x,y,width:cw,height:ch});drawCutMarks(page,x,y,cw,ch,mm);}return await out.save();}

processBtn.onclick=async()=>{processBtn.disabled=true;clearBtn.disabled=true;results.hidden=true;const fronts=[],backs=[],errors=[];for(let i=0;i<selected.length;i++){const f=selected[i];statusBox.textContent='Processing '+(i+1)+' / '+selected.length+': '+f.name;try{const card=await processOne(f);fronts.push(card.front);backs.push(card.back); }catch(e){errors.push(f.name+': '+e.message);}}
 if(!fronts.length){statusBox.textContent='কোনো PDF তৈরি করা যায়নি.\n'+errors.join('\n');processBtn.disabled=false;clearBtn.disabled=false;return;}
 try{const [fa,ba,f6,b6]=await Promise.all([makeA4(fronts,false),makeA4(backs,true),make4x6(fronts),make4x6(backs,0.5)]);if(frontUrl)URL.revokeObjectURL(frontUrl);if(backUrl)URL.revokeObjectURL(backUrl);frontUrl=URL.createObjectURL(new Blob([fa],{type:'application/pdf'}));backUrl=URL.createObjectURL(new Blob([ba],{type:'application/pdf'}));const front6Url=URL.createObjectURL(new Blob([f6],{type:'application/pdf'})),back6Url=URL.createObjectURL(new Blob([b6],{type:'application/pdf'}));document.getElementById('frontDownload').href=frontUrl;document.getElementById('backDownload').href=backUrl;document.getElementById('front4x6Download').href=front6Url;document.getElementById('back4x6Download').href=back6Url;document.getElementById('frontCount').textContent=fronts.length+' cards · '+Math.ceil(fronts.length/10)+' A4 page(s)';document.getElementById('backCount').textContent=backs.length+' cards · '+Math.ceil(backs.length/10)+' A4 page(s)';document.getElementById('front4x6Count').textContent=fronts.length+' cards · '+Math.ceil(fronts.length/2)+' 4×6 page(s), 2 per page';document.getElementById('back4x6Count').textContent=backs.length+' cards · '+Math.ceil(backs.length/2)+' 4×6 page(s), 2 per page';results.hidden=false;statusBox.textContent=fronts.length+'টি PDF সফলভাবে প্রসেস হয়েছে।'+(errors.length?'\n\nযেগুলি বাদ গেছে:\n'+errors.join('\n'):'');results.scrollIntoView({behavior:'smooth'});}catch(e){statusBox.textContent='PDF তৈরি করতে সমস্যা হয়েছে: '+e.message;}processBtn.disabled=false;clearBtn.disabled=false;};
