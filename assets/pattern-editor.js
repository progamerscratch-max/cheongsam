/* 繪製／修改花紋 — Master Create pattern editor (integrated).
   Adapted from the user's Master Create 4.2 app: brush library,
   layers, colour wheel, smudge, eraser modes, pressure, undo/redo,
   gallery import/export. Rebuilt vanilla (no Tailwind/Lucide/ag-psd/
   jsPDF) in museum dark/gold, TC+EN, with seamless-tile wrap drawing,
   3x3 repeat + garment previews. Shared by simulator + workshop.
   API: CheongsamPatternEditor.open({baseColor, initialImage,
     patternName, onApply(dataURL), onCancel}) */
(function(){
'use strict';
const SIZE=512;
const BRUSHES=[
 {id:'studio',label:'工作室筆',en:'Studio Pen',desc:'尖頭墨線',soft:0,noise:0,taper:1,stream:.55,spacing:.18,alpha:1},
 {id:'monoline',label:'等寬筆',en:'Monoline',desc:'粗幼一致',soft:0,noise:0,taper:0,stream:.8,spacing:.18,alpha:1},
 {id:'airbrush',label:'柔邊噴筆',en:'Soft Airbrush',desc:'霧化漸層',soft:1,noise:0,taper:1,stream:.9,spacing:.25,alpha:.16},
 {id:'pencil',label:'6B 鉛筆',en:'6B Pencil',desc:'粗糙筆觸',soft:.25,noise:.55,taper:1,stream:.75,spacing:.22,alpha:.75},
 {id:'marker',label:'麥克筆',en:'Marker',desc:'半透明平頭',soft:.1,noise:0,taper:0,stream:.7,spacing:.3,alpha:.45,square:1},
 {id:'water',label:'水彩',en:'Watercolour',desc:'濕潤暈染',soft:.8,noise:.15,taper:1,stream:.85,spacing:.3,alpha:.12},
 {id:'chalk',label:'粉筆',en:'Chalk',desc:'乾粉質感',soft:.4,noise:.9,taper:0,stream:.6,spacing:.3,alpha:.8},
 {id:'gold',label:'金線',en:'Gold Thread',desc:'發光繡線',soft:.15,noise:0,taper:1,stream:.65,spacing:.16,alpha:1,glow:1},
 {id:'stitch',label:'刺繡針步',en:'Embroidery Stitch',desc:'虛線針步',soft:0,noise:0,taper:0,stream:.5,spacing:.5,alpha:1,dash:1},
 {id:'stamp',label:'花印章',en:'Flower Stamp',desc:'一下一朵花',soft:0,noise:0,taper:0,stream:0,spacing:1.5,alpha:.95,stamp:1}
];
const BLENDS=[['source-over','正常 Normal'],['multiply','正片疊底 Multiply'],
 ['screen','濾色 Screen'],['overlay','覆蓋 Overlay'],['soft-light','柔光 Soft Light']];
let root=null,els={},opts=null;
let layers=[],active=0,tool='brush',brush=BRUSHES[0],eraseMode='std';
let color='#c9a45c',hsv={h:42,s:.57,v:.79},size=14,opacity=1,mirror=false;
let showBg=true,includeBg=false,history=[],undoStack=[],redoStack=[];
let view={scale:1,x:0,y:0},drawing=null,pointers=new Map(),pinch=null;
let smoothPt=null,lastStamp=null,stampDist=0,shapeStart=null,previewTimer=0;

const el=(tag,cls,html)=>{const e=document.createElement(tag);
 if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function mkCanvas(){const c=document.createElement('canvas');
 c.width=c.height=SIZE;return c;}
function hexToHsv(hex){const n=parseInt(hex.slice(1),16);
 const r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255;
 const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=0;
 if(d){if(mx===r)h=((g-b)/d)%6;else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;
  h*=60;if(h<0)h+=360;}
 return{h,s:mx?d/mx:0,v:mx};}
function hsvToHex(h,s,v){const c=v*s,x=c*(1-Math.abs((h/60)%2-1)),m=v-c;
 let r=0,g=0,b=0;const seg=Math.floor(h/60)%6;
 [[c,x,0],[x,c,0],[0,c,x],[0,x,c],[x,0,c],[c,0,x]][seg].forEach((n,i)=>{
  if(i===0)r=n;else if(i===1)g=n;else b=n;});
 const to=n=>Math.round((n+m)*255).toString(16).padStart(2,'0');
 return'#'+to(r)+to(g)+to(b);}
function rgba(hex,a){const n=parseInt(hex.slice(1),16);
 return`rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;}

function build(){
 root=el('div','mcpe');root.hidden=true;
 root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
 root.setAttribute('aria-label','繪製修改花紋 Master Create pattern editor');
 root.innerHTML=`
 <div class="mcpeTop">
  <div class="mcpeTitle">繪製／修改花紋 · Master Create
   <small>無縫花紋編輯器 Seamless Pattern Editor — 畫出邊界會自動繞到對邊</small></div>
  <button data-a="undo" title="復原 Ctrl+Z">↩ 復原</button>
  <button data-a="redo" title="重做 Ctrl+Y">↪ 重做</button>
  <button data-a="zoomOut">－</button><button data-a="zoomFit">全圖</button>
  <button data-a="zoomIn">＋</button>
  <button data-a="import">匯入圖片</button>
  <button data-a="export">匯出 PNG</button>
  <button data-a="cancel">取消 Cancel</button>
  <button data-a="apply" class="mcpeApply">套用到布料 Apply</button>
  <input type="file" accept="image/*" hidden data-a="file">
 </div>
 <div class="mcpeBody">
  <div class="mcpeTools" role="toolbar" aria-label="工具 Tools">
   ${[['brush','畫筆','Brush'],['erase','橡皮擦','Eraser'],['smudge','塗抹','Smudge'],
      ['fill','填滿','Fill'],['line','直線','Line'],['rect','矩形','Rect'],
      ['circle','圓形','Circle'],['hand','移動','Hand']]
     .map(t=>`<button data-tool="${t[0]}">${t[1]}<small>${t[2]}</small></button>`).join('')}
  </div>
  <div class="mcpeStageWrap">
   <canvas class="mcpeStage" aria-label="花紋畫布 Pattern canvas"></canvas>
   <div class="mcpeHint"></div>
  </div>
  <div class="mcpeSide">
   <div class="mcpeTabs">
    <button data-tab="brush" class="on">筆刷</button><button data-tab="color">顏色</button>
    <button data-tab="layers">圖層</button><button data-tab="preview">預覽</button>
   </div>
   <section class="mcpePanel on" data-panel="brush">
    <h3>筆刷庫 Brush Library</h3>
    <div class="mcpeBrushGrid">${BRUSHES.map(b=>
     `<button data-brush="${b.id}">${b.label}<small>${b.en} · ${b.desc}</small></button>`).join('')}</div>
    <h3>橡皮擦模式 Eraser Modes</h3>
    <div class="mcpeRow">
     <button data-erase="std">像素擦<br><small>全清</small></button>
     <button data-erase="ghost">幽靈擦<br><small>半清柔邊</small></button>
     <button data-erase="obj">物件擦<br><small>點走一筆</small></button>
    </div>
    <label>筆寬 Size <span data-v="size"></span>
     <input type="range" min="1" max="90" value="14" data-a="size"></label>
    <label>不透明度 Opacity <span data-v="opacity"></span>
     <input type="range" min="5" max="100" value="100" data-a="opacity"></label>
    <label class="mcpeCheck"><input type="checkbox" data-a="mirror"> 鏡像對稱 Mirror</label>
    <div class="mcpeRow"><button data-a="clearLayer">清除本圖層 Clear Layer</button></div>
   </section>
   <section class="mcpePanel" data-panel="color">
    <h3>顏色 Color</h3>
    <canvas class="mcpeWheel" width="190" height="190" aria-label="色輪 Colour wheel"></canvas>
    <label>明暗 Value <input type="range" min="0" max="100" value="79" data-a="value"></label>
    <div class="mcpeRow">
     <input type="color" data-a="picker" value="#c9a45c" aria-label="顏色選擇器">
     <input type="text" data-a="hex" value="#C9A45C" maxlength="7" aria-label="Hex 色碼">
    </div>
    <label>最近用色 History</label>
    <div class="mcpeSwatches" data-a="history"></div>
    <label>傳統配色 Traditional</label>
    <div class="mcpeSwatches">${['#c9a45c','#a31621','#7a1f2b','#17594a','#1b3a6b',
     '#8fc7f2','#dda7b5','#f5ead6','#2b231c','#7fb3a3','#e5c15c','#5d3a7a']
     .map(c=>`<button class="mcpeSw" data-sw="${c}" style="background:${c}" title="${c}"></button>`).join('')}</div>
    <h3>背景 Background</h3>
    <label class="mcpeCheck"><input type="checkbox" data-a="showBg" checked>
     以布色預覽 Preview on fabric colour</label>
    <label class="mcpeCheck"><input type="checkbox" data-a="includeBg">
     套用時包含布色底 Include background when applying</label>
   </section>
   <section class="mcpePanel" data-panel="layers">
    <h3>圖層 Layers</h3>
    <div data-a="layerList"></div>
    <div class="mcpeRow"><button data-a="addLayer">＋ 新增圖層</button>
     <button data-a="dupLayer">複製圖層</button></div>
    <div class="mcpeLayerCtl">
     <label>本圖層不透明度 Layer opacity <span data-v="layerOpacity"></span>
      <input type="range" min="5" max="100" value="100" data-a="layerOpacity"></label>
     <label>混合模式 Blend
      <select data-a="layerBlend">${BLENDS.map(b=>
       `<option value="${b[0]}">${b[1]}</option>`).join('')}</select></label>
    </div>
   </section>
   <section class="mcpePanel" data-panel="preview">
    <h3>即時預覽 Live Preview</h3>
    <div class="mcpePreviews">
     <figure><canvas data-a="repeat" width="192" height="192"></canvas>
      <figcaption>3×3 無縫重複 Repeat</figcaption></figure>
     <figure><canvas data-a="garment" width="150" height="210"></canvas>
      <figcaption>上身效果 Garment</figcaption></figure>
    </div>
    <p style="color:#c9b8a3;font-size:.92rem;line-height:1.7">
     筆觸畫出畫布邊界會自動繞到對邊，令花紋平鋪時無縫接合。
     套用後花紋會即刻上到布料，儲存設計時一齊保存。</p>
    <div class="mcpeCredit">編輯器整合自 Master Create 4.2
     （Mastery within Creation）：筆刷庫、圖層、色輪、塗抹、
     橡皮擦模式與壓感筆觸，並加入無縫平鋪與布料預覽。</div>
   </section>
  </div>
 </div>`;
 document.body.appendChild(root);
 const q=s=>root.querySelector(s),qa=s=>[...root.querySelectorAll(s)];
 els={stage:q('.mcpeStage'),hint:q('.mcpeHint'),wheel:q('.mcpeWheel'),
  repeat:q('[data-a=repeat]'),garment:q('[data-a=garment]'),
  layerList:q('[data-a=layerList]'),file:q('[data-a=file]')};
 qa('[data-tool]').forEach(b=>b.onclick=()=>setTool(b.dataset.tool));
 qa('[data-brush]').forEach(b=>b.onclick=()=>{
  brush=BRUSHES.find(x=>x.id===b.dataset.brush);setTool('brush');syncUI();});
 qa('[data-erase]').forEach(b=>b.onclick=()=>{
  eraseMode=b.dataset.erase;setTool('erase');syncUI();});
 qa('[data-tab]').forEach(b=>b.onclick=()=>{
  qa('[data-tab]').forEach(x=>x.classList.toggle('on',x===b));
  qa('[data-panel]').forEach(p=>p.classList.toggle('on',p.dataset.panel===b.dataset.tab));});
 qa('[data-sw]').forEach(b=>b.onclick=()=>setColor(b.dataset.sw,true));
 q('[data-a=size]').oninput=e=>{size=+e.target.value;syncUI();};
 q('[data-a=opacity]').oninput=e=>{opacity=+e.target.value/100;syncUI();};
 q('[data-a=mirror]').onchange=e=>mirror=e.target.checked;
 q('[data-a=showBg]').onchange=e=>{showBg=e.target.checked;render();schedulePreview();};
 q('[data-a=includeBg]').onchange=e=>includeBg=e.target.checked;
 q('[data-a=value]').oninput=e=>{hsv.v=+e.target.value/100;
  color=hsvToHex(hsv.h,hsv.s,hsv.v);drawWheel();syncColorInputs();};
 q('[data-a=picker]').oninput=e=>setColor(e.target.value,false);
 q('[data-a=hex]').onchange=e=>{let v=e.target.value.trim();
  if(v&&v[0]!=='#')v='#'+v;
  if(/^#[0-9a-f]{6}$/i.test(v))setColor(v.toLowerCase(),true);else syncColorInputs();};
 q('[data-a=undo]').onclick=undo;q('[data-a=redo]').onclick=redo;
 q('[data-a=zoomIn]').onclick=()=>zoomBy(1.25);
 q('[data-a=zoomOut]').onclick=()=>zoomBy(.8);
 q('[data-a=zoomFit]').onclick=fitView;
 q('[data-a=import]').onclick=()=>els.file.click();
 els.file.onchange=()=>{importImage(els.file.files[0]);els.file.value='';};
 q('[data-a=export]').onclick=exportPng;
 q('[data-a=cancel]').onclick=close;
 q('[data-a=apply]').onclick=apply;
 q('[data-a=clearLayer]').onclick=()=>{pushUndo();
  const L=layers[active];L.ctx.clearRect(0,0,SIZE,SIZE);
  L.origin.getContext('2d').clearRect(0,0,SIZE,SIZE);L.strokes=[];
  render();schedulePreview();hint('已清除本圖層');};
 q('[data-a=addLayer]').onclick=()=>{pushUndo();
  layers.splice(active+1,0,newLayer('圖層 '+(layers.length+1)));
  active++;renderLayers();render();schedulePreview();};
 q('[data-a=dupLayer]').onclick=()=>{pushUndo();
  const src=layers[active],L=newLayer(src.name+' 複本');
  L.origin.getContext('2d').drawImage(src.canvas,0,0);
  L.ctx.drawImage(src.canvas,0,0);L.opacity=src.opacity;L.blend=src.blend;
  layers.splice(active+1,0,L);active++;
  renderLayers();render();schedulePreview();};
 q('[data-a=layerOpacity]').oninput=e=>{
  layers[active].opacity=+e.target.value/100;syncUI();render();schedulePreview();};
 q('[data-a=layerBlend]').onchange=e=>{
  layers[active].blend=e.target.value;render();schedulePreview();};
 els.stage.addEventListener('pointerdown',onDown);
 els.stage.addEventListener('pointermove',onMove);
 els.stage.addEventListener('pointerup',onUp);
 els.stage.addEventListener('pointercancel',onUp);
 els.stage.addEventListener('wheel',e=>{e.preventDefault();
  zoomBy(e.deltaY<0?1.12:.89,e);},{passive:false});
 els.wheel.addEventListener('pointerdown',wheelPick);
 els.wheel.addEventListener('pointermove',e=>{
  if(e.buttons)wheelPick(e);});
 addEventListener('resize',()=>{if(!root.hidden)render();});
 addEventListener('keydown',e=>{
  if(root.hidden)return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){
   e.preventDefault();e.shiftKey?redo():undo();}
  else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){
   e.preventDefault();redo();}
  else if(e.key==='Escape')close();
  else if(!/input|textarea|select/i.test(document.activeElement.tagName)){
   const k=e.key.toLowerCase();
   if(k==='b')setTool('brush');else if(k==='e')setTool('erase');
   else if(k==='g')setTool('smudge');else if(k==='h')setTool('hand');
   else if(k==='['||k===']'){size=clamp(size+(k===']'?3:-3),1,90);
    root.querySelector('[data-a=size]').value=size;syncUI();}}});
}
function hint(t){els.hint.textContent=t;}
function setTool(t){tool=t;
 root.querySelectorAll('[data-tool]').forEach(b=>
  b.classList.toggle('on',b.dataset.tool===t));
 els.stage.classList.toggle('hand',t==='hand');
 hint({brush:brush.label+' — 拖動繪畫，畫出邊界自動繞邊（壓感支援）',
  erase:eraseMode==='obj'?'物件擦 — 點一筆即可成筆清除':
   eraseMode==='ghost'?'幽靈擦 — 半透明柔邊擦除':'像素擦 — 完全擦除',
  smudge:'塗抹 — 拖動推開顏料',fill:'填滿 — 點畫布填滿本圖層',
  line:'直線 — 拖動拉線',rect:'矩形 — 拖動畫框',
  circle:'圓形 — 拖動畫圓',hand:'移動 — 拖動平移，滾輪／雙指縮放'}[t]||'');}
function syncUI(){
 root.querySelectorAll('[data-brush]').forEach(b=>
  b.classList.toggle('on',b.dataset.brush===brush.id));
 root.querySelectorAll('[data-erase]').forEach(b=>
  b.classList.toggle('on',b.dataset.erase===eraseMode));
 root.querySelector('[data-v=size]').textContent=size+' px';
 root.querySelector('[data-v=opacity]').textContent=Math.round(opacity*100)+'%';
 const L=layers[active];
 if(L){root.querySelector('[data-a=layerOpacity]').value=Math.round(L.opacity*100);
  root.querySelector('[data-v=layerOpacity]').textContent=Math.round(L.opacity*100)+'%';
  root.querySelector('[data-a=layerBlend]').value=L.blend;}
 root.querySelector('[data-a=undo]').disabled=!undoStack.length;
 root.querySelector('[data-a=redo]').disabled=!redoStack.length;
 setTool(tool);}
function syncColorInputs(){
 root.querySelector('[data-a=picker]').value=color;
 root.querySelector('[data-a=hex]').value=color.toUpperCase();
 root.querySelector('[data-a=value]').value=Math.round(hsv.v*100);}
function setColor(hex,record){color=hex;hsv=hexToHsv(hex);
 drawWheel();syncColorInputs();
 if(record){history=[hex,...history.filter(c=>c!==hex)].slice(0,14);
  const box=root.querySelector('[data-a=history]');box.innerHTML='';
  history.forEach(c=>{const b=el('button','mcpeSw');
   b.style.background=c;b.title=c;b.onclick=()=>setColor(c,true);
   box.appendChild(b);});}}
function drawWheel(){const c=els.wheel,ctx=c.getContext('2d'),R=92,cx=95,cy=95;
 const img=ctx.createImageData(190,190);
 for(let y=0;y<190;y++)for(let x=0;x<190;x++){
  const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy),i=(y*190+x)*4;
  if(d>R){img.data[i+3]=0;continue;}
  const h=(Math.atan2(dy,dx)*180/Math.PI+360)%360;
  const hex=hsvToHex(h,d/R,hsv.v),n=parseInt(hex.slice(1),16);
  img.data[i]=n>>16&255;img.data[i+1]=n>>8&255;img.data[i+2]=n&255;
  img.data[i+3]=255;}
 ctx.putImageData(img,0,0);
 const a=hsv.h*Math.PI/180,rr=hsv.s*R;
 ctx.beginPath();ctx.arc(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr,8,0,7);
 ctx.fillStyle=color;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.stroke();}
function wheelPick(e){const r=els.wheel.getBoundingClientRect();
 const x=(e.clientX-r.left)*190/r.width-95,y=(e.clientY-r.top)*190/r.height-95;
 const d=Math.hypot(x,y);if(d>96)return;
 hsv.h=(Math.atan2(y,x)*180/Math.PI+360)%360;hsv.s=clamp(d/92,0,1);
 color=hsvToHex(hsv.h,hsv.s,hsv.v);drawWheel();syncColorInputs();
 clearTimeout(wheelPick._t);
 wheelPick._t=setTimeout(()=>setColor(color,true),350);}

function newLayer(name){const canvas=mkCanvas(),origin=mkCanvas();
 return{name,canvas,ctx:canvas.getContext('2d'),origin,
  visible:true,opacity:1,blend:'source-over',strokes:[]};}
function renderLayers(){els.layerList.innerHTML='';
 [...layers].reverse().forEach(L=>{const i=layers.indexOf(L);
  const row=el('div','mcpeLayer'+(i===active?' on':''));
  const eye=el('button',null,L.visible?'◉':'◎');
  eye.title='顯示／隱藏 Visibility';
  eye.onclick=ev=>{ev.stopPropagation();L.visible=!L.visible;
   renderLayers();render();schedulePreview();};
  const nm=el('span','nm',L.name);nm.title=L.name;
  nm.onclick=()=>{active=i;renderLayers();syncUI();};
  const up=el('button',null,'↑');up.title='上移';
  up.disabled=i===layers.length-1;
  up.onclick=ev=>{ev.stopPropagation();pushUndo();
   [layers[i],layers[i+1]]=[layers[i+1],layers[i]];active=i+1;
   renderLayers();render();schedulePreview();};
  const dn=el('button',null,'↓');dn.title='下移';dn.disabled=i===0;
  dn.onclick=ev=>{ev.stopPropagation();pushUndo();
   [layers[i],layers[i-1]]=[layers[i-1],layers[i]];active=i-1;
   renderLayers();render();schedulePreview();};
  const del=el('button',null,'✕');del.title='刪除圖層';
  del.disabled=layers.length<2;
  del.onclick=ev=>{ev.stopPropagation();pushUndo();
   layers.splice(i,1);active=clamp(active,0,layers.length-1);
   renderLayers();syncUI();render();schedulePreview();};
  row.append(eye,nm,up,dn,del);els.layerList.appendChild(row);});}
function flatten(withBg){const c=mkCanvas(),x=c.getContext('2d');
 if(withBg){x.fillStyle=opts.baseColor||'#7a1f2b';x.fillRect(0,0,SIZE,SIZE);}
 for(const L of layers){if(!L.visible)continue;
  x.save();x.globalAlpha=L.opacity;
  x.globalCompositeOperation=L.blend;x.drawImage(L.canvas,0,0);x.restore();}
 return c;}
function fitView(){const r=els.stage.getBoundingClientRect();
 const s=Math.min(r.width,r.height)*.94/SIZE;
 view={scale:s,x:(r.width-SIZE*s)/2,y:(r.height-SIZE*s)/2};render();}
function zoomBy(f,e){const r=els.stage.getBoundingClientRect();
 const cx=e?e.clientX-r.left:r.width/2,cy=e?e.clientY-r.top:r.height/2;
 const ns=clamp(view.scale*f,.15,6),k=ns/view.scale;
 view.x=cx-(cx-view.x)*k;view.y=cy-(cy-view.y)*k;view.scale=ns;render();}
function render(){if(!root||root.hidden)return;
 const c=els.stage,r=c.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
 const W=Math.max(2,Math.round(r.width*dpr)),H=Math.max(2,Math.round(r.height*dpr));
 if(c.width!==W||c.height!==H){c.width=W;c.height=H;}
 const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);
 x.clearRect(0,0,r.width,r.height);
 x.save();x.translate(view.x,view.y);x.scale(view.scale,view.scale);
 x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=24/view.scale;
 if(showBg){x.fillStyle=opts.baseColor||'#7a1f2b';x.fillRect(0,0,SIZE,SIZE);}
 else{const s=16;for(let j=0;j<SIZE/s;j++)for(let i=0;i<SIZE/s;i++){
  x.fillStyle=(i+j)%2?'#3a332c':'#554a3e';x.fillRect(i*s,j*s,s,s);}}
 x.shadowBlur=0;
 x.save();x.beginPath();x.rect(0,0,SIZE,SIZE);x.clip();
 for(const L of layers){if(!L.visible)continue;
  x.save();x.globalAlpha=L.opacity;x.globalCompositeOperation=L.blend;
  x.drawImage(L.canvas,0,0);x.restore();}
 if(drawing&&drawing.shape)drawShapePreview(x);
 x.restore();
 x.strokeStyle='#c9a45c';x.lineWidth=2/view.scale;
 x.strokeRect(0,0,SIZE,SIZE);
 x.strokeStyle='rgba(201,164,92,.35)';x.lineWidth=1/view.scale;
 x.setLineDash([8/view.scale,8/view.scale]);
 x.beginPath();
 x.moveTo(SIZE/3,0);x.lineTo(SIZE/3,SIZE);
 x.moveTo(SIZE*2/3,0);x.lineTo(SIZE*2/3,SIZE);
 x.moveTo(0,SIZE/3);x.lineTo(SIZE,SIZE/3);
 x.moveTo(0,SIZE*2/3);x.lineTo(SIZE,SIZE*2/3);x.stroke();
 x.restore();}
function schedulePreview(){clearTimeout(previewTimer);
 previewTimer=setTimeout(drawPreviews,60);}
function drawPreviews(){const flat=flatten(true);
 const rc=els.repeat,rx=rc.getContext('2d'),t=rc.width/3;
 rx.clearRect(0,0,rc.width,rc.height);
 for(let j=0;j<3;j++)for(let i=0;i<3;i++)
  rx.drawImage(flat,i*t,j*t,t,t);
 const gc=els.garment,gx=gc.getContext('2d');
 gx.clearRect(0,0,gc.width,gc.height);
 gx.fillStyle='#241c16';gx.fillRect(0,0,gc.width,gc.height);
 const path=new Path2D('M55 12 Q75 24 95 12 L112 20 L128 58 L112 66 '+
  'Q106 92 108 118 L116 198 L34 198 L42 118 Q44 92 38 66 L22 58 '+
  'L38 20 Z');
 gx.save();gx.clip(path);
 gx.fillStyle=opts.baseColor||'#7a1f2b';gx.fillRect(0,0,150,210);
 const pat=gx.createPattern(flat,'repeat');
 gx.save();gx.scale(.34,.34);gx.fillStyle=pat;
 gx.fillRect(0,0,150/.34,210/.34);gx.restore();
 const grad=gx.createLinearGradient(0,0,150,0);
 grad.addColorStop(0,'rgba(0,0,0,.32)');grad.addColorStop(.5,'rgba(255,255,255,.10)');
 grad.addColorStop(1,'rgba(0,0,0,.32)');gx.fillStyle=grad;
 gx.fillRect(0,0,150,210);gx.restore();
 gx.strokeStyle='#c9a45c';gx.lineWidth=2.4;gx.stroke(path);
 gx.beginPath();gx.moveTo(55,12);gx.quadraticCurveTo(75,24,95,12);
 gx.lineTo(93,30);gx.quadraticCurveTo(75,40,57,30);gx.closePath();
 gx.fillStyle=opts.baseColor||'#7a1f2b';gx.fill();gx.stroke();
 gx.beginPath();gx.moveTo(75,30);gx.quadraticCurveTo(70,58,46,76);
 gx.strokeStyle='#c9a45c';gx.stroke();
 [[75,34],[66,52],[52,68]].forEach(p=>{gx.beginPath();
  gx.arc(p[0],p[1],3.4,0,7);gx.fillStyle='#c9a45c';gx.fill();});}

/* ---------- drawing engine (seamless wrap) ---------- */
function offsetsFor(x,y,r){const xs=[0],ys=[0];
 if(x<r)xs.push(SIZE);if(x>SIZE-r)xs.push(-SIZE);
 if(y<r)ys.push(SIZE);if(y>SIZE-r)ys.push(-SIZE);
 const out=[];for(const dx of xs)for(const dy of ys)out.push([dx,dy]);
 return out;}
function stamp(ctx,b,x,y,sz,col,alpha,angle){
 const draw=(X,Y)=>{
  ctx.save();ctx.translate(X,Y);ctx.rotate(angle||0);
  if(b.stamp){const r=sz*.9;
   for(let i=0;i<6;i++){ctx.save();ctx.rotate(i*Math.PI/3);
    ctx.beginPath();ctx.ellipse(0,-r*.55,r*.34,r*.62,0,0,7);
    ctx.fillStyle=rgba(col,alpha*.75);ctx.fill();ctx.restore();}
   ctx.beginPath();ctx.arc(0,0,r*.2,0,7);
   ctx.fillStyle=rgba('#e5c15c',alpha);ctx.fill();}
  else if(b.square){ctx.fillStyle=rgba(col,alpha);
   ctx.fillRect(-sz/2,-sz*.32,sz,sz*.64);}
  else if(b.soft>.05){const g=ctx.createRadialGradient(0,0,0,0,0,sz/2);
   g.addColorStop(0,rgba(col,alpha));
   g.addColorStop(1-b.soft*.55,rgba(col,alpha*.55));
   g.addColorStop(1,rgba(col,0));ctx.fillStyle=g;
   ctx.beginPath();ctx.arc(0,0,sz/2,0,7);ctx.fill();}
  else{ctx.fillStyle=rgba(col,alpha);
   ctx.beginPath();ctx.arc(0,0,sz/2,0,7);ctx.fill();}
  if(b.noise){ctx.fillStyle=rgba(col,alpha*.8);
   const n=Math.round(sz*b.noise*1.6);
   for(let i=0;i<n;i++){const a=Math.random()*7,rr=Math.random()*sz/2;
    ctx.fillRect(Math.cos(a)*rr,Math.sin(a)*rr,1.6,1.6);}}
  ctx.restore();};
 if(b.glow){ctx.save();ctx.shadowColor=col;ctx.shadowBlur=sz*.7;}
 for(const[dx,dy]of offsetsFor(x,y,sz))draw(x+dx,y+dy);
 if(mirror)for(const[dx,dy]of offsetsFor(SIZE-x,y,sz))draw(SIZE-x+dx,y+dy);
 if(b.glow)ctx.restore();}
function strokeSegment(L,rec,p0,p1){
 const b=BRUSHES.find(x=>x.id===rec.brush)||BRUSHES[0];
 const dist=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]);
 const step=Math.max(1,rec.size*b.spacing);
 const n=Math.max(1,Math.ceil(dist/step));
 const angle=Math.atan2(p1[1]-p0[1],p1[0]-p0[0]);
 for(let i=1;i<=n;i++){const t=i/n;
  const x=p0[0]+(p1[0]-p0[0])*t,y=p0[1]+(p1[1]-p0[1])*t;
  const pr=p0[2]+(p1[2]-p0[2])*t;
  stampDist+=dist/n;
  if(b.dash&&Math.floor(stampDist/(rec.size*1.1))%2)continue;
  let sz=rec.size,al=rec.opacity*b.alpha;
  if(b.taper)sz*=clamp(.35+pr*1.15,.3,1.5);
  if(rec.tool==='erase'){
   L.ctx.save();L.ctx.globalCompositeOperation='destination-out';
   const eb={soft:rec.eraseMode==='ghost'?.85:.05,noise:0};
   const ea=rec.eraseMode==='ghost'?.35:1;
   const keepMirror=mirror;mirror=rec.mirror;
   stamp(L.ctx,eb,x,y,sz,'#000000',ea,angle);mirror=keepMirror;
   L.ctx.restore();}
  else{const keepMirror=mirror;mirror=rec.mirror;
   stamp(L.ctx,b,x,y,sz,rec.color,al,angle);mirror=keepMirror;}}}
function smudgeSegment(L,rec,p0,p1){
 const r=rec.size/2,dist=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]);
 const n=Math.max(1,Math.ceil(dist/Math.max(2,r*.35)));
 for(let i=1;i<=n;i++){const t=i/n;
  const x=p0[0]+(p1[0]-p0[0])*t,y=p0[1]+(p1[1]-p0[1])*t;
  const px=p0[0]+(p1[0]-p0[0])*(i-1)/n,py=p0[1]+(p1[1]-p0[1])*(i-1)/n;
  for(const[dx,dy]of offsetsFor(x,y,r)){
   L.ctx.save();L.ctx.globalAlpha=.55*rec.opacity;
   L.ctx.beginPath();L.ctx.arc(x+dx,y+dy,r,0,7);L.ctx.clip();
   L.ctx.drawImage(L.canvas,px-x,py-y);L.ctx.restore();}}}
function replayLayer(L){L.ctx.clearRect(0,0,SIZE,SIZE);
 L.ctx.drawImage(L.origin,0,0);stampDist=0;
 const keepMirror=mirror;
 for(const rec of L.strokes){mirror=rec.mirror;
  if(rec.tool==='shape'){drawShape(L.ctx,rec);continue;}
  if(rec.tool==='fill'){L.ctx.fillStyle=rec.color;
   L.ctx.fillRect(0,0,SIZE,SIZE);continue;}
  for(let i=1;i<rec.points.length;i++){
   if(rec.tool==='smudge')smudgeSegment(L,rec,rec.points[i-1],rec.points[i]);
   else strokeSegment(L,rec,rec.points[i-1],rec.points[i]);}
  if(rec.points.length===1){
   const p=rec.points[0];
   if(rec.tool==='smudge')smudgeSegment(L,rec,p,[p[0]+.1,p[1]+.1,p[2]]);
   else strokeSegment(L,rec,p,[p[0]+.1,p[1]+.1,p[2]]);}}
 mirror=keepMirror;}
function drawShape(ctx,rec){const[x0,y0]=rec.points[0],[x1,y1]=rec.points[1];
 ctx.save();ctx.strokeStyle=rgba(rec.color,rec.opacity);
 ctx.lineWidth=rec.size;ctx.lineCap='round';
 const one=(ox,oy,mir)=>{ctx.beginPath();
  const ax=mir?SIZE-x0:x0,bx=mir?SIZE-x1:x1;
  if(rec.shape==='line'){ctx.moveTo(ax+ox,y0+oy);ctx.lineTo(bx+ox,y1+oy);}
  else if(rec.shape==='rect')ctx.rect(Math.min(ax,bx)+ox,Math.min(y0,y1)+oy,
   Math.abs(x1-x0),Math.abs(y1-y0));
  else ctx.arc(ax+ox,y0+oy,Math.hypot(x1-x0,y1-y0),0,7);
  ctx.stroke();};
 for(const[dx,dy]of offsetsFor(x0,y0,rec.size*2))one(dx,dy,false);
 if(rec.mirror)for(const[dx,dy]of offsetsFor(SIZE-x0,y0,rec.size*2))one(dx,dy,true);
 ctx.restore();}
function drawShapePreview(x){const rec=drawing.shape;
 drawShape(x,{...rec,points:[rec.points[0],drawing.cur]});}
function distToSeg(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1];
 const L2=dx*dx+dy*dy||1;
 const t=clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L2,0,1);
 return Math.hypot(p[0]-(a[0]+dx*t),p[1]-(a[1]+dy*t));}
function objectErase(pt){const L=layers[active];
 for(let i=L.strokes.length-1;i>=0;i--){const rec=L.strokes[i];
  if(rec.tool==='fill')continue;
  let hit=false;
  if(rec.tool==='shape')hit=distToSeg(pt,rec.points[0],rec.points[1])<Math.max(14,rec.size);
  else for(let j=1;j<rec.points.length&&!hit;j++)
   hit=distToSeg(pt,rec.points[j-1],rec.points[j])<Math.max(12,rec.size*.7);
  if(!hit&&rec.points.length===1)
   hit=Math.hypot(pt[0]-rec.points[0][0],pt[1]-rec.points[0][1])<16;
  if(hit){pushUndo();L.strokes.splice(i,1);replayLayer(L);
   render();schedulePreview();hint('已清除一筆 Stroke removed');return;}}
 hint('嗰度冇筆觸 — 點中一筆先清除到');}

function snapshot(){return JSON.stringify(layers.map(L=>({
 name:L.name,visible:L.visible,opacity:L.opacity,blend:L.blend,
 origin:L.origin.toDataURL(),strokes:L.strokes})))+'|'+active;}
function restore(snap){const[json,act]=snap.split('|');
 const data=JSON.parse(json);let pending=data.length;
 layers=data.map(d=>{const L=newLayer(d.name);
  L.visible=d.visible;L.opacity=d.opacity;L.blend=d.blend;L.strokes=d.strokes;
  const img=new Image();img.onload=()=>{L.origin.getContext('2d')
   .drawImage(img,0,0);replayLayer(L);render();schedulePreview();};
  img.src=d.origin;return L;});
 active=clamp(+act||0,0,layers.length-1);
 renderLayers();syncUI();render();schedulePreview();}
function pushUndo(){undoStack.push(snapshot());
 if(undoStack.length>40)undoStack.shift();redoStack=[];syncUI();}
function undo(){if(!undoStack.length)return;
 redoStack.push(snapshot());restore(undoStack.pop());syncUI();}
function redo(){if(!redoStack.length)return;
 undoStack.push(snapshot());restore(redoStack.pop());syncUI();}
function stagePt(e){const r=els.stage.getBoundingClientRect();
 return[(e.clientX-r.left-view.x)/view.scale,
        (e.clientY-r.top-view.y)/view.scale,
        e.pressure&&e.pressure>0?e.pressure:.55];}
function onDown(e){els.stage.setPointerCapture&&
  els.stage.setPointerCapture(e.pointerId);
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pointers.size===2){const p=[...pointers.values()];
  pinch={d:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y),
   cx:(p[0].x+p[1].x)/2,cy:(p[0].y+p[1].y)/2,
   view:{...view}};drawing=null;return;}
 const pt=stagePt(e);
 if(tool==='hand'){drawing={hand:true,sx:e.clientX,sy:e.clientY,
   vx:view.x,vy:view.y};return;}
 if(pt[0]<-40||pt[1]<-40||pt[0]>SIZE+40||pt[1]>SIZE+40)return;
 if(tool==='erase'&&eraseMode==='obj'){objectErase(pt);return;}
 pushUndo();
 const L=layers[active];
 if(tool==='fill'){const rec={tool:'fill',color,points:[pt],mirror};
  L.strokes.push(rec);L.ctx.fillStyle=rgba(color,opacity);
  L.ctx.fillRect(0,0,SIZE,SIZE);render();schedulePreview();return;}
 if(['line','rect','circle'].includes(tool)){
  drawing={shape:{tool:'shape',shape:tool,color,size,opacity,mirror,
   points:[pt,pt]},cur:pt};return;}
 const rec={tool:tool==='erase'?'erase':tool,brush:brush.id,
  eraseMode,color,size,opacity,mirror,points:[pt]};
 L.strokes.push(rec);stampDist=0;smoothPt=pt;
 drawing={rec,last:pt};
 if(tool==='smudge')smudgeSegment(L,rec,pt,[pt[0]+.1,pt[1]+.1,pt[2]]);
 else strokeSegment(L,rec,pt,[pt[0]+.1,pt[1]+.1,pt[2]]);
 render();}
function onMove(e){if(pointers.has(e.pointerId))
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pinch&&pointers.size>=2){const p=[...pointers.values()];
  const d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);
  const cx=(p[0].x+p[1].x)/2,cy=(p[0].y+p[1].y)/2;
  const r=els.stage.getBoundingClientRect();
  const ns=clamp(pinch.view.scale*d/Math.max(1,pinch.d),.15,6);
  const k=ns/pinch.view.scale;
  view.scale=ns;
  view.x=(cx-r.left)-((pinch.cx-r.left)-pinch.view.x)*k;
  view.y=(cy-r.top)-((pinch.cy-r.top)-pinch.view.y)*k;
  render();return;}
 if(!drawing)return;
 if(drawing.hand){view.x=drawing.vx+(e.clientX-drawing.sx);
  view.y=drawing.vy+(e.clientY-drawing.sy);render();return;}
 const raw=stagePt(e);
 if(drawing.shape){drawing.cur=raw;render();return;}
 const b=BRUSHES.find(x=>x.id===drawing.rec.brush)||brush;
 const k=1-(b.stream||0)*.72;
 const pt=[smoothPt[0]+(raw[0]-smoothPt[0])*k,
           smoothPt[1]+(raw[1]-smoothPt[1])*k,raw[2]];
 smoothPt=pt;
 const L=layers[active];
 if(drawing.rec.tool==='smudge')smudgeSegment(L,drawing.rec,drawing.last,pt);
 else strokeSegment(L,drawing.rec,drawing.last,pt);
 drawing.rec.points.push(pt);drawing.last=pt;render();}
function onUp(e){pointers.delete(e.pointerId);
 if(pointers.size<2)pinch=null;
 if(!drawing)return;
 if(drawing.shape){const rec=drawing.shape;
  rec.points[1]=drawing.cur;layers[active].strokes.push(rec);
  drawShape(layers[active].ctx,rec);}
 drawing=null;render();schedulePreview();syncUI();}
function importImage(file){if(!file)return;
 if(file.type&&!file.type.startsWith('image/')){
  hint('所選檔案不是圖片');return;}
 const img=new Image();
 img.onload=()=>{pushUndo();const L=newLayer('匯入圖片 Imported');
  const sc=Math.max(SIZE/img.width,SIZE/img.height);
  const w=img.width*sc,h=img.height*sc;
  L.origin.getContext('2d').drawImage(img,(SIZE-w)/2,(SIZE-h)/2,w,h);
  L.ctx.drawImage(L.origin,0,0);
  layers.splice(active+1,0,L);active++;
  URL.revokeObjectURL(img.src);
  renderLayers();syncUI();render();schedulePreview();
  hint('已匯入做新圖層，可用橡皮擦修邊令佢無縫');};
 img.onerror=()=>hint('圖片未能讀取');
 img.src=URL.createObjectURL(file);}
function exportPng(){const a=document.createElement('a');
 a.download='cheongsam-pattern-master-create.png';
 a.href=flatten(includeBg||showBg).toDataURL('image/png');a.click();
 hint('已匯出 PNG');}
function close(){root.hidden=true;document.body.style.overflow='';
 if(opts&&opts.onCancel)opts.onCancel();}
function apply(){const url=flatten(includeBg).toDataURL('image/png');
 root.hidden=true;document.body.style.overflow='';
 if(opts&&opts.onApply)opts.onApply(url);}
function open(o){if(!root)build();opts=o||{};
 if(!opts.baseColor)opts.baseColor='#7a1f2b';
 layers=[newLayer('花紋圖層 Pattern')];active=0;
 undoStack=[];redoStack=[];drawing=null;pointers.clear();pinch=null;
 const start=()=>{root.hidden=false;
  document.body.style.overflow='hidden';
  setColor(color,false);renderLayers();syncUI();
  requestAnimationFrame(()=>{fitView();drawPreviews();});
  hint('揀筆刷同顏色，喺布面落筆 — 畫出邊界自動繞邊');};
 if(opts.initialImage){const img=new Image();
  img.onload=()=>{const L=layers[0];
   L.name='現有花紋 Current';
   L.origin.getContext('2d').drawImage(img,0,0,SIZE,SIZE);
   L.ctx.drawImage(img,0,0,SIZE,SIZE);
   const top=newLayer('新筆觸 New Strokes');
   layers.push(top);active=1;start();};
  img.onerror=start;img.src=opts.initialImage;}
 else start();}
window.CheongsamPatternEditor={open,BRUSHES};
})();
