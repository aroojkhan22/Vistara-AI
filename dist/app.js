(()=>{
const $=s=>document.querySelector(s),out=$('#content'),dialog=$('dialog')
const icon=n=>n?`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${glyphs[n].map(([t,a])=>'<'+t+' '+Object.entries(a).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')}</svg>`:''
const btn=(id,t,i='',c='')=>`<button class="${c}" data-id="${id}">${icon(i)}${t}</button>`
const tabs={lab:['Vision lab','ScanLine'],compare:['Compare','Split'],history:['History','History'],models:['Models','ChartColumn']}
let mode='fashion',tab='lab',model,labels,current,bank,group,logs,toast,frame,flat=false,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
const groups={fashion:[],digits:[]},last={},cache={},memory={}
function init(){
 model=mode==='fashion'?fashion:digits
 labels=model===fashion?['T-shirt/top','Trouser','Pullover','Dress','Coat','Sandal','Shirt','Sneaker','Bag','Ankle boot']:Array.from('0123456789')
 bank=cache[mode]??=model.samples.map(([y,raw],i)=>analyze(raw,'Sample '+String(i+1).padStart(2,'0')))
 current=last[mode]||bank[model===fashion?58:56]
 group=groups[mode]
 logs=memory[mode]??=[]
 try{if(!logs.length)logs.push(...JSON.parse(localStorage.getItem('vistara-'+mode)||'[]').filter(o=>typeof o.raw==='string'&&o.raw.length===1048&&/^[A-Za-z0-9+/]+=*$/.test(o.raw)&&Number.isFinite(o.time)))}catch{}
}
function analyze(raw,title){return {raw,title,...classify(bytes(raw),model)}}
function tell(t){clearTimeout(toast);$('#toast').hidden=false;$('#toast').textContent=t;toast=setTimeout(()=>$('#toast').hidden=true,2900)}
function save(){try{localStorage.setItem('vistara-'+mode,JSON.stringify(logs))}catch{tell('History is only available in this tab.')}}
function record(o){logs.unshift({raw:o.raw,time:Date.now()});logs.splice(30);save()}
function choose(o){current=last[mode]=o;record(o);render('lab');scrollTo(0,0)}
function paint(canvas,raw){
 canvas.width=canvas.height=28
 const c=canvas.getContext('2d')
 bytes(raw).forEach((v,i)=>{c.fillStyle=`rgb(${v},${v},${v})`;c.fillRect(i%28,i/28|0,1,1)})
}
const thumb=o=>`<canvas class="thumb" data-pix="${o.raw}"></canvas>`
function fill(){document.querySelectorAll('[data-pix]').forEach(c=>paint(c,c.dataset.pix))}
const pct=n=>Math.min(n*100,100).toFixed(2)+'%',best=o=>labels[o.scores[0][0]],conf=o=>pct(o.scores[0][1])
const bar=(l,n,i)=>`<div class="score ${i?'':'top'}"><span>${l}</span><div class="track"><div style="width:${pct(n)}"></div></div><b>${pct(n)}</b></div>`
const bars=(o,n=5)=>`<div class="scores">${o.scores.slice(0,n).map(([k,v],i)=>bar(labels[k],v,i)).join('')}</div>`
const sample=(o,s)=>btn('pick'+bank.indexOf(o),thumb(o)+labels[model.samples[bank.indexOf(o)][0]]+'<small>'+s+'</small>')
const upload=()=>btn('upload','Upload image','Upload','primary')+btn('samples','Samples','Layers')
function lab(){
 const o=current,neighbors=bank.filter(v=>v.raw!==o.raw).map(v=>[v,cosine(v.emb,o.emb)]).sort((a,b)=>b[1]-a[1]).slice(0,6)
 out.innerHTML=`<div class="grid"><section class="panel"><div class="row"><h2 class="line">${icon('ScanLine')}Image studio</h2><small>${o.title}</small></div>
 <div class="stage"><canvas id="scene"></canvas><span class="tag">28 × 28 px</span><div class="mode line">${btn('depth','3D','',flat?'':'on')+btn('flat','2D','',flat?'on':'')+(flat?'':btn('pause',paused?'Play':'Pause'))}</div><small>${flat?'Model input':'Drag to rotate'} &nbsp; · &nbsp; Drop images here</small></div>
 <div class="actions line">${upload()+btn('draw','Draw digit','Pencil')}</div></section>
 <section class="panel predict"><div class="row"><h2>Prediction</h2><span class="badge">${model===fashion?'Fashion-MNIST':'MNIST'} · CNN</span></div>
 <div class="result"><div><small>Top prediction</small><strong>${best(o)}</strong><small>${conf(o).startsWith('100')?'Rounded model score':o.scores[0][1]<.6?'Low confidence':'1 of 10 classes'}</small></div><div class="ring" style="--score:${conf(o)}"><div>${conf(o)}<small>Confidence</small></div></div></div>
 ${bars(o)}<div class="line actions">${btn('add','Compare','Split')+btn('report','Save report','Download')}</div></section></div>
 <section class="panel bottom"><div class="row"><h2 class="line">${icon('Layers')}Similar images</h2><small>Cosine similarity · 80 reference images</small></div><div class="gallery">${neighbors.map(([v,n])=>sample(v,pct(n))).join('')}</div></section>
 <p class="note">The 3D view shows pixel brightness as height. Select 2D to see the input. Scores can be high even for unrelated images. Supported classes — ${labels.join(', ')}.</p>`
 scene(o)
}
function scene(o){
 const el=$('#scene'),ctx=el.getContext('2d'),pix=bytes(o.raw),image=document.createElement('canvas')
 paint(image,o.raw)
 let angle=-.36,start=null,base=0,t0=performance.now(),dirty=true
 el.onpointerdown=e=>{start=e.clientX;el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{if(start!==null){angle+=(e.clientX-start)*.012;start=e.clientX;dirty=true}}
 el.onlostpointercapture=()=>start=null
 new ResizeObserver(()=>{dirty=true}).observe(el)
 function loop(t){
 if(!el.isConnected)return
 frame=requestAnimationFrame(loop)
 if(flat||paused||start!==null){if(!dirty)return}
 else if(t-base<32)return
 dirty=false;base=t
 const w=el.clientWidth,h=el.clientHeight,d=Math.min(devicePixelRatio,2)
 el.width=w*d;el.height=h*d;ctx.scale(d,d);ctx.translate(w/2,h/2)
 let size=Math.min(w*.82,h*.75)*(model===fashion&&[5,7,9].includes(o.scores[0][0])?1.36:1)
 if(flat){size=h*.70;ctx.imageSmoothingEnabled=false;ctx.drawImage(image,-size/2,-size/2,size,size);return}
 const a=angle+(paused?0:.36*Math.sin((t-t0)/1900)),c=Math.cos(a),s=Math.sin(a),u=size/28
 ctx.fillStyle='#36546177';for(let x=-w/2;x<w/2;x+=18)for(let y=-h/2;y<h/2;y+=18)ctx.fillRect(x,y,1,1)
 ctx.strokeStyle='#68efd333';for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(0,h*.293,h*(.36+i*.09),7+i*4,0,0,7);ctx.stroke()}
 const points=[]
 pix.forEach((v,i)=>{if(v<20)return
 let x=i%28-13.5,y=(i/28|0)-13.5
 for(let z=-2;z<=2;z++){
 const depth=z*v/255,b=depth*c-x*s,k=75/(75-b),light=.4+.6*v/255
 points.push([b,(x*c+depth*s)*u*k,(y+b*.17)*u*k,u*k,light,z])
 }})
 for(const [,x,y,r,l,z] of points.sort((a,b)=>a[0]-b[0])){
 ctx.fillStyle=Math.abs(z)===2?`rgb(${(150+y*.55)*l},${(224-y*.45)*l},${255*l})`:'#326675'
 ctx.fillRect(x-r*.46,y-r*.46,r*.92,r*.92)
 }
 }
 loop(performance.now()+35)
}

function compare(){
 out.innerHTML=`<div class="row"><h2>${group.length} of 4 images</h2><div class="line">${upload()}</div></div><div class="compare">${group.map((o,i)=>`<section class="panel"><div class="row"><small>${o.title}</small>${btn('remove'+i,'Remove','X','bare')}</div>${thumb(o)}<h2>${best(o)}</h2>${bars(o,3)}${btn('open'+i,'Inspect','ScanLine')}</section>`).join('')}</div>`
 if(group.length<2)out.innerHTML+=`<div class="empty">Choose ${group.length?'one more image':'two images'} to compare predictions.${btn('samples','Browse samples','Plus')}</div>`
 else out.innerHTML+=`<section class="panel bottom"><h2>Similarity to the first image</h2><p>Cosine similarity between 64-dimensional feature vectors</p><div class="scores bottom">${group.slice(1).map((o,i)=>bar('Image '+(i+2),cosine(group[0].emb,o.emb),i)).join('')}</div></section>`
}
function past(){
 out.innerHTML=logs.length?`<section class="panel"><div class="row" style="margin-bottom:18px"><h2>Recent analyses</h2>${btn('clear','Clear history','Trash2','bare')}</div>${logs.map(({raw,time},i)=>{
 const o=analyze(raw,'History')
 return `<div class="row log"><div class="line">${thumb(o)}<div><h3>${best(o)} · ${conf(o)}</h3><small>${new Date(time).toLocaleString()}</small></div></div><div class="line">${btn('save'+i,'Report','Download','bare')+btn('load'+i,'Open','ArrowRight')}</div></div>`}).join('')}</section>`:`<div class="panel empty">No saved analyses for this model.${btn('samples','Try a sample','Layers')}</div>`
}
function metrics(){
 out.innerHTML=`<div class="metrics">${[['Test accuracy',pct(model.acc)],['Macro F1',model.f1.toFixed(3)],['Test images','10,000'],['Version','v'+model.version]].map(([k,v])=>`<div class="panel"><small>${k}</small><strong>${v}</strong></div>`).join('')}</div>
 <div class="grid"><section class="panel"><h2>Confusion matrix</h2><p>Rows show actual classes. Columns show predictions.</p><div class="matrix"><table><tr><th></th>${labels.map((l,i)=>`<th title="${l}">${i}</th>`).join('')}</tr>${model.cm.map((r,i)=>`<tr><th>${model===fashion?i+' · ':''}${labels[i]}</th>${r.map((n,j)=>`<td title="${labels[i]} → ${labels[j]} · ${n}" style="background:rgba(${i===j?'55,190,155':'167,129,242'},${.04+Math.min(.74,n/(i===j?1250:180))})">${n}</td>`).join('')}</tr>`).join('')}</table></div></section>
 <section class="panel training"><div class="row"><h2>Validation accuracy</h2><span class="badge">PyTorch</span></div>${model.history.map((h,i)=>bar('Epoch '+(i+1),h.val_accuracy,5-i)).join('')}<p>55,000 training images · 5,000 validation images<br>MLflow run <small style="overflow-wrap:anywhere">${model.run}</small></p><div class="bottom">${btn('metrics','Export metrics','Download')}</div></section></div>`
}
function render(next=tab){
 tab=next;cancelAnimationFrame(frame)
 $('nav').innerHTML=Object.entries(tabs).map(([id,[t,i]])=>btn(id,t,i,id===tab?'active':'')).join('')
 document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode))
 $('h1').textContent=tabs[tab][0]
 $('#sub').textContent={lab:model===fashion?'Classify a single fashion item on a plain background.':'Draw or upload a single handwritten digit from 0 to 9.',history:'Last 30 inputs per model, stored at 28 × 28 in this browser.',compare:'Compare up to four images using the same model.',models:(model===fashion?'Fashion-MNIST':'MNIST')+' results on the held-out test set.'}[tab]
 ;({lab,compare,history:past,models:metrics})[tab]();fill()
}
function download(filename,content,type){
 let a=document.createElement('a');a.download='Vistara-'+mode+'-'+filename;a.href=URL.createObjectURL(new Blob([content],{type}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function report(o){
 const c=document.createElement('canvas');paint(c,o.raw)
 download('report.html',`<!doctype html><meta charset="utf-8"><title>Vistara AI analysis</title><style>body{font:16px/1.65 system-ui;max-width:640px;margin:5vh auto;padding:20px;color:#182135}img{float:right;width:128px;image-rendering:pixelated}b{float:right}div{height:6px;background:#138671;margin-bottom:10px}</style><img src="${c.toDataURL()}" alt="Model input">Vistara AI · ${mode} CNN v${model.version}<h1>${best(o)} · ${conf(o)}</h1>${new Date().toLocaleString()}<hr>${o.scores.map(([i,v])=>`${labels[i]}<b>${pct(v)}</b><div style="width:${pct(v)}"></div>`).join('')}<p>Scores are relative to these ten classes. Unrelated images may receive confident predictions.</p>Run ${model.run}`,'text/html')
}
function modal(title,body){
 $('#dt').textContent=title;$('#inside').innerHTML=body;fill();dialog.showModal()
}
function normalize(src,digit){
 const c=document.createElement('canvas'),p=c.getContext('2d')
 let scale=240/Math.max(src.width,src.height),w=c.width=Math.max(1,Math.round(src.width*scale)),h=c.height=Math.max(1,Math.round(src.height*scale))
 p.fillStyle=digit?'black':'white';if(src!==$('#draw'))p.fillStyle='white'
 p.fillRect(0,0,w,h);p.drawImage(src,0,0,w,h)
 const im=p.getImageData(0,0,w,h),d=im.data,gray=i=>d[i]*.299+d[i+1]*.587+d[i+2]*.114
 let bg=[0,w-1,w*(h-1),w*h-1].reduce((s,i)=>s+gray(4*i),0)/4
 let l=w,r=0,t=h,b=0
 for(let i=0;i<d.length;i+=4){
 const x=i/4%w,y=i/4/w|0,v=Math.abs(gray(i)-bg)
 if(v>38){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
 d[i]=d[i+1]=d[i+2]=v
 }
 if(r<=l||b<=t)throw Error('Try a clearer image with a contrasting background.')
 p.putImageData(im,0,0)
 const dst=document.createElement('canvas');dst.width=dst.height=28
 const ctx=dst.getContext('2d'),a=r-l+1,m=b-t+1,k=(digit?20:26)/Math.max(a,m)
 ctx.imageSmoothingQuality='high';ctx.drawImage(c,l,t,a,m,14-a*k/2,14-m*k/2,a*k,m*k)
 return btoa(String.fromCharCode(...ctx.getImageData(0,0,28,28).data.filter((_,i)=>i%4===0)))
}
function draw(){
 modal('Draw one digit',`<p>Use the full square. This switches to Digits.</p><canvas width="330" height="330" id="draw"></canvas><div class="actions line">${btn('reset','Clear','RotateCcw')+btn('run','Classify','ScanLine','primary')}</div><p id="err"></p>`)
 const c=$('#draw'),p=c.getContext('2d')
 p.lineWidth=26;p.strokeStyle='white';p.lineCap='round';p.lineJoin='round'
 function line(e){let r=c.getBoundingClientRect();p.lineTo((e.clientX-r.left)*330/r.width,(e.clientY-r.top)*330/r.height);p.stroke()}
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);p.beginPath();line(e)}
 c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId))line(e)}
}

function append(o){
 if(group.some(x=>x.raw===o.raw)){tell('Already in comparison');return}
 if(group.length>=4){tell('Remove an image to make space.');return}
 group.push(o);record(o)
}
async function files(list){
 const original=mode,items=Array.from(list)
 if(!items.length)return
 const results=[]
 try{
 if(items.length>4)throw Error('Select up to four images.')
 for(const f of items){
 if(!/^image\/(jpeg|png|webp)$/.test(f.type))throw Error('Choose PNG, JPEG or WebP.')
 const image=await createImageBitmap(f)
 try{results.push(analyze(normalize(image,model===digits),'Upload '+(results.length+1)))}finally{image.close()}
 }
 if(mode!==original)return
 if(tab==='compare'||results.length>1){
 if(group.length+items.length>4)throw Error('Remove an image to make space in Compare.')
 results.forEach(append);render('compare')
 }else choose(results[0])
 }catch(e){tell(e.message)}
}
$('#upload').onchange=e=>{files(e.target.files);e.target.value=''}
for(let type of ['dragover','dragleave','drop'])document.addEventListener(type,e=>{
 e.preventDefault();$('.stage')?.classList.toggle('hover',type==='dragover')
 if(type==='drop'&&!dialog.open)files(e.dataTransfer.files)
})
$('.logo').onclick=e=>{e.preventDefault();render('lab')}
document.onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.id==='close')return dialog.close()
 if(b.dataset.mode){mode=b.dataset.mode;init();render();return}
 const id=b.dataset.id;if(!id)return
 if(tabs[id])return render(id)
 if(id==='samples')return modal('Choose a sample',`<div class="gallery" style="grid-template-columns:repeat(3,1fr)">${bank.map((o,i)=>sample(o,'#'+(i+1))).join('')}</div>`)
 let i=Number(id.match(/\d+/)?.[0])
 if(id.startsWith('pick')){
 dialog.close();if(tab==='compare'){append(bank[i]);render()}else choose(bank[i]);return
 }
 if(id.startsWith('remove')){group.splice(i,1);render();return}
 if(id.startsWith('open'))return choose(group[i])
 if(id.startsWith('load'))return choose(analyze(logs[i].raw,'History'))
 if(id.startsWith('save'))return report(analyze(logs[i].raw,'History'))
 switch(id){
 case 'upload':$('#upload').click();break
 case 'draw':draw();break
 case 'reset':$('#draw').getContext('2d').clearRect(0,0,330,330);break
 case 'run':try{
 let raw=normalize($('#draw'),true);dialog.close();mode='digits';init();choose(analyze(raw,'Drawing'))
 }catch(e){$('#err').textContent=e.message}break
 case 'flat':case 'depth':flat=id==='flat';render();break
 case 'pause':paused=!paused;render();break
 case 'add':append(current);render('compare');break
 case 'report':report(current);break
 case 'clear':if(confirm('Clear this model’s saved history?')){logs.length=0;save();render()}break
 case 'metrics':let {version,run,acc,f1,cm,history,sha256}=model
 download('metrics.json',JSON.stringify({version,run,labels,acc,f1,cm,history,sha256},null,2),'application/json')
 }
}
init();render()
})()

