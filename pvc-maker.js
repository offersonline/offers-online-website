const $=id=>document.getElementById(id);
if(window.pdfjsLib){pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';}
$('year').textContent=new Date().getFullYear();
$('menuToggle').addEventListener('click',()=>$('nav').classList.toggle('open'));
document.querySelectorAll('.tab').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===btn));$('designerPanel').classList.toggle('active',btn.dataset.tab==='designer');$('uploadPanel').classList.toggle('active',btn.dataset.tab==='upload');}));
let side='front',photo=null,uploaded=[],frontSnapshot=null,backSnapshot=null;
let activeTemplate=$('templateStyle').value||'classic';
const canvas=$('cardCanvas'),ctx=canvas.getContext('2d');
function draw(){
 const w=canvas.width,h=canvas.height,template=activeTemplate;
 let bg=$('bgColor').value,ink='#ffffff',muted='#d9e7f8',accent='#ffffff';
 if(template==='teal'){bg='#075b63';ink='#ffffff';muted='#c7f3ef';}
 if(template==='maroon'){bg='#641f3a';ink='#ffffff';muted='#f6d9e4';}
 if(template==='minimal'){bg='#f4f7fb';ink='#173b69';muted='#526982';accent='#2563eb';}
 ctx.clearRect(0,0,w,h);ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 ctx.globalAlpha=.12;ctx.fillStyle=template==='minimal'?'#2563eb':'#ffffff';ctx.beginPath();ctx.arc(900,100,230,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(60,610,220,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
 const font=$('cardFont')?.value||'Arial';
 ctx.fillStyle=ink;ctx.font=`bold 34px "${font}", sans-serif`;ctx.fillText(($('orgName').value||'YOUR ORGANIZATION').toUpperCase().slice(0,30),54,75);
 ctx.fillStyle=muted;ctx.font=`600 18px "${font}", sans-serif`;ctx.fillText(side==='front'?'MEMBER / CUSTOM CARD':'CONTACT / INFORMATION',56,112);
 if(side==='front'){
   if(photo){ctx.save();ctx.beginPath();ctx.roundRect(60,165,235,290,22);ctx.clip();drawImageFit(ctx,photo,60,165,235,290,'cover');ctx.restore();}
   else{ctx.fillStyle=template==='minimal'?'#dce8f7':'#dce8f7';ctx.beginPath();ctx.roundRect(60,165,235,290,22);ctx.fill();ctx.fillStyle='#55739b';ctx.font='bold 95px Arial';ctx.fillText('＋',125,340);ctx.fillStyle='#28466d';ctx.font='20px Arial';ctx.fillText('PHOTO',122,390);}
   ctx.fillStyle=ink;ctx.font=`bold 43px "${font}", sans-serif`;wrapText(ctx,$('personName').value||'YOUR NAME',340,235,610,54,2);
   ctx.fillStyle=muted;ctx.font=`26px "${font}", sans-serif`;wrapText(ctx,$('designation').value||'MEMBERSHIP CARD',342,330,600,36,2);
   ctx.fillStyle=ink;ctx.font=`bold 23px "${font}", sans-serif`;ctx.fillText('CARD NO.  '+($('cardNumber').value||'—'),342,410);
   ctx.fillStyle=muted;ctx.font=`22px "${font}", sans-serif`;ctx.fillText(($('contact').value||'').slice(0,30),342,465);
 }else{
   ctx.fillStyle=ink;ctx.font=`bold 46px "${font}", sans-serif`;wrapText(ctx,$('orgName').value||'YOUR ORGANIZATION',60,225,880,58,2);
   ctx.fillStyle=muted;ctx.font=`30px "${font}", sans-serif`;wrapText(ctx,$('address').value||'Address / Note',60,320,875,42,3);
   ctx.fillStyle=ink;ctx.font=`bold 30px "${font}", sans-serif`;ctx.fillText('CONTACT: '+($('contact').value||'—').slice(0,28),60,485);
   ctx.fillStyle=muted;ctx.font=`22px "${font}", sans-serif`;ctx.fillText('REFERENCE: '+($('cardNumber').value||'—'),60,540);
 }
 ctx.fillStyle=template==='minimal'?'#49617c':'rgba(255,255,255,.78)';ctx.font=`bold 16px "${font}", sans-serif`;ctx.fillText('CUSTOM CARD · OFFERS ONLINE',58,600);
}
function wrapText(c,text,x,y,maxWidth,lineHeight,maxLines){let words=String(text).split(' '),line='',lines=0;for(let n=0;n<words.length;n++){let test=line+words[n]+' ';if(c.measureText(test).width>maxWidth&&n>0){c.fillText(line,x,y);line=words[n]+' ';y+=lineHeight;lines++;if(lines>=maxLines-1)break;}else line=test;}if(lines<maxLines)c.fillText(line,x,y);}
function drawImageFit(c,img,x,y,w,h,mode='contain'){let iw=img.width||img.naturalWidth,ih=img.height||img.naturalHeight;if(!iw||!ih)return;let scale=mode==='cover'?Math.max(w/iw,h/ih):Math.min(w/iw,h/ih);let dw=iw*scale,dh=ih*scale;c.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);}
['orgName','personName','designation','cardNumber','contact','address','bgColor','cardFont'].forEach(id=>$(id).addEventListener('input',draw));
$('templateStyle').addEventListener('input',e=>{activeTemplate=e.target.value;draw();});
$('templateStyle').addEventListener('change',e=>{activeTemplate=e.target.value;draw();});
$('cardFont').addEventListener('change',draw);
document.querySelectorAll('.side-btn').forEach(btn=>btn.addEventListener('click',()=>{if(side==='front')frontSnapshot=canvasData();else backSnapshot=canvasData();side=btn.dataset.side;document.querySelectorAll('.side-btn').forEach(x=>x.classList.toggle('active',x===btn));$('sideLabel').textContent=side.toUpperCase()+' SIDE';draw();}));
$('personPhoto').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const url=URL.createObjectURL(f);const im=new Image();im.onload=()=>{photo=im;draw();URL.revokeObjectURL(url)};im.src=url;});
function canvasData(){return canvas.toDataURL('image/png');}
$('downloadPng').addEventListener('click',()=>{const a=document.createElement('a');a.href=canvasData();a.download=`offers-online-${side}-card.png`;a.click();});
$('printCurrent').addEventListener('click',()=>{document.body.classList.remove('printing-sheet','printing-both');document.body.classList.add('printing-card');let old=$('singlePrint');if(old)old.remove();let box=document.createElement('div');box.id='singlePrint';const copies=Math.max(1,Math.min(10,Number($('designerCopies').value)||10));for(let i=0;i<copies;i++){let cell=document.createElement('div');cell.className='print-card';let im=document.createElement('img');im.src=canvasData();cell.appendChild(im);box.appendChild(cell);}document.body.appendChild(box);window.print();setTimeout(()=>{document.body.classList.remove('printing-card');box.remove();},1000);});
$('printBothSides').addEventListener('click',()=>{
 const current=canvasData();if(side==='front')frontSnapshot=current;else backSnapshot=current;
 const front=frontSnapshot||current,back=backSnapshot||current;
 const copies=Math.max(1,Math.min(10,Number($('designerCopies').value)||10));
 const area=document.createElement('div');area.id='designerPrintArea';
 for(const [label,src] of [['FRONT',front],['BACK',back]]){
   const page=document.createElement('section');page.className='designer-print-page';page.setAttribute('aria-label',label+' side print sheet');
   for(let i=0;i<10;i++){const cell=document.createElement('div');cell.className='print-card';const im=document.createElement('img');im.src=src;cell.appendChild(im);if(i>=copies)cell.style.display='none';page.appendChild(cell);}
   area.appendChild(page);
 }
 document.body.appendChild(area);document.body.classList.remove('printing-card','printing-sheet');document.body.classList.add('printing-both');
 window.print();setTimeout(()=>{document.body.classList.remove('printing-both');area.remove();},1200);
});
async function fileToImages(file){let out=[];if(file.type==='application/pdf'||file.name.toLowerCase().endsWith('.pdf')){if(!window.pdfjsLib)throw new Error('PDF reader load হয়নি। Internet connection পরীক্ষা করুন।');let data=new Uint8Array(await file.arrayBuffer());let pdf=await pdfjsLib.getDocument({data}).promise;for(let n=1;n<=Math.min(pdf.numPages,20-out.length);n++){let page=await pdf.getPage(n),viewport=page.getViewport({scale:2});let c=document.createElement('canvas');c.width=viewport.width;c.height=viewport.height;await page.render({canvasContext:c.getContext('2d'),viewport}).promise;out.push({name:`${file.name} · page ${n}`,src:c.toDataURL('image/png')});}}else if(file.type.startsWith('image/')){let url=URL.createObjectURL(file);let im=new Image();await new Promise((res,rej)=>{im.onload=res;im.onerror=rej;im.src=url});let c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext('2d').drawImage(im,0,0);out.push({name:file.name,src:c.toDataURL('image/png')});URL.revokeObjectURL(url);}return out;}
$('artworkFiles').addEventListener('change',async e=>{uploaded=[];$('fileList').innerHTML='';$('fileCount').textContent='Reading files…';$('buildSheet').disabled=true;let files=[...e.target.files];try{for(const f of files){if(uploaded.length>=20)break;let arr=await fileToImages(f);uploaded.push(...arr.slice(0,20-uploaded.length));}renderFileList();$('buildSheet').disabled=!uploaded.length;}catch(err){alert(err.message||'ফাইল পড়া যায়নি।');uploaded=[];renderFileList();}});
function renderFileList(){$('fileCount').textContent=uploaded.length?`${uploaded.length} card face(s) ready`:'No files selected';$('fileList').innerHTML='';if(!uploaded.length){$('fileList').innerHTML='<div class="empty-state">এখনও কোনো ফাইল নির্বাচন করা হয়নি।</div>';return;}uploaded.forEach((f,i)=>{let row=document.createElement('div');row.className='file-item';let a=document.createElement('span');a.textContent=`${i+1}. ${f.name}`;let b=document.createElement('span');b.textContent='Ready';row.append(a,b);$('fileList').append(row);});}
$('clearFiles').addEventListener('click',()=>{uploaded=[];$('artworkFiles').value='';$('buildSheet').disabled=true;$('sheetArea').hidden=true;renderFileList();});
$('buildSheet').addEventListener('click',()=>{const grid=$('printGrid');grid.innerHTML='';const copies=Math.max(1,Math.min(10,Number($('copies').value)||1));const fit=$('fitMode').value;uploaded.forEach(f=>{for(let i=0;i<copies;i++){let cell=document.createElement('div');cell.className='print-card';let im=document.createElement('img');im.src=f.src;im.style.objectFit=fit;cell.appendChild(im);grid.appendChild(cell);}});$('sheetArea').hidden=false;$('sheetArea').scrollIntoView({behavior:'smooth'});});
$('printSheet').addEventListener('click',()=>{document.body.classList.add('printing-sheet');window.print();setTimeout(()=>document.body.classList.remove('printing-sheet'),800);});
draw();
