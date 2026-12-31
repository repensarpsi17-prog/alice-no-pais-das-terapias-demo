'use strict';
(()=>{
 const $=id=>document.getElementById(id),source=$('comic-source'),canvas=$('comic-canvas');
 if(!source||!canvas)return;
 const ctx=canvas.getContext('2d'),W=1254,H=1254;
 const paint=document.createElement('canvas');paint.width=W;paint.height=H;const pc=paint.getContext('2d',{willReadFrequently:true});
 const base=document.createElement('canvas');base.width=W;base.height=H;const bc=base.getContext('2d',{willReadFrequently:true});
 const status=$('comic-status'),undo=$('comic-undo'),reset=$('comic-reset'),confirmation=$('comic-confirm');
 if(!ctx||!pc||!bc){status.textContent='Seu navegador não tem suporte ao desenho digital.';return}
 const scenes=[
  ['A descoberta','Lili encontrou uma flor sem cor. “Que tal inventarmos um jardim do nosso jeito?”'],
  ['As cores','O coelhinho trouxe lápis. “Eu posso escolher uma cor diferente da sua?” “Claro!”, respondeu Lili.'],
  ['A surpresa','Uma borboleta chegou. As flores ganharam muitas formas e cores, cada uma do seu jeito.'],
  ['O jardim','Lili sorriu: “As nossas ideias podem florescer juntas!” E convidou os amigos para continuar a aventura.']
 ];
 const colors=[['Rosa','#d17b9c'],['Lavanda','#8f73b4'],['Azul','#589acb'],['Verde','#6aa57e'],['Amarelo','#eac94e'],['Coral','#e17d65'],['Marrom','#8c6448'],['Roxo','#654589'],['Preto','#353333'],['Verde claro','#a9c87b']];
 let view='0',tool='pen',color='#d17b9c',ready=false,outline=null,commands=[],active=null,pointer=null,keyboardCursor=null;
 const range=()=>view==='all'?{x:0,y:0,w:W,h:H}:{x:Number(view)%2*(W/2),y:Math.floor(Number(view)/2)*(H/2),w:W/2,h:H/2};
 const setStatus=m=>status.textContent=m;
 const sync=()=>{undo.disabled=!ready||!commands.length;reset.disabled=!ready||!commands.length;$('comic-download').disabled=!ready;$('comic-print').disabled=!ready};
 function render(){
  if(!ready)return;
  const r=range();ctx.save();ctx.globalCompositeOperation='source-over';ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(base,r.x,r.y,r.w,r.h,0,0,canvas.width,canvas.height);
  ctx.globalCompositeOperation='multiply';ctx.drawImage(paint,r.x,r.y,r.w,r.h,0,0,canvas.width,canvas.height);
  ctx.globalCompositeOperation='source-over';
  if(keyboardCursor){const x=(keyboardCursor.x-r.x)/r.w*canvas.width,y=(keyboardCursor.y-r.y)/r.h*canvas.height;ctx.beginPath();ctx.strokeStyle='#0c6145';ctx.lineWidth=3;ctx.arc(x,y,12,0,2*Math.PI);ctx.stroke();ctx.beginPath();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.arc(x,y,9,0,2*Math.PI);ctx.stroke()}
  ctx.restore();sync()
 }
 function setView(v){view=v;keyboardCursor=null;document.querySelectorAll('[data-comic-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.comicView===v)));const s=v==='all'?['A história completa','Você pode colorir a página inteira ou ampliar um quadrinho para pintar os detalhes.']:scenes[Number(v)];$('comic-scene-title').textContent=s[0];$('comic-scene-text').textContent=s[1];render()}
 document.querySelectorAll('[data-comic-view]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.comicView)));
 document.querySelectorAll('[data-comic-tool]').forEach(b=>b.addEventListener('click',()=>{tool=b.dataset.comicTool;document.querySelectorAll('[data-comic-tool]').forEach(n=>n.setAttribute('aria-pressed',String(n===b)));setStatus(tool==='bucket'?'Toque dentro de uma região clara do desenho para preenchê-la.':tool==='eraser'?'A borracha apaga apenas a sua tinta.':'Escolha uma cor e desenhe no quadrinho.');canvas.style.cursor=tool==='bucket'?'cell':'crosshair'}));
 const palette=$('comic-palette'),custom=$('comic-custom');
 function refreshColors(){palette.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.color===color)))}
 colors.forEach(([name,value])=>{const b=document.createElement('button');b.type='button';b.className='garden-color';b.dataset.color=value;b.setAttribute('aria-label',name);
 const chip=document.createElement('i');chip.setAttribute('aria-hidden','true');chip.style.setProperty('--chip',value);const label=document.createElement('span');label.textContent=name;b.append(chip,label);b.addEventListener('click',()=>{color=value;custom.value=value;refreshColors()});palette.append(b)});
 custom.addEventListener('input',()=>{color=custom.value;refreshColors()});refreshColors();
 function line(command,a,b){
  pc.save();pc.globalCompositeOperation=command.type==='eraser'?'destination-out':'source-over';pc.strokeStyle=command.color;pc.fillStyle=command.color;pc.lineWidth=command.size;pc.lineCap='round';pc.lineJoin='round';pc.beginPath();
  if(b){pc.moveTo(a.x,a.y);pc.lineTo(b.x,b.y);pc.stroke()}else{pc.arc(a.x,a.y,command.size/2,0,Math.PI*2);pc.fill()}pc.restore()
 }
 // Fill connected light paper regions of the original line drawing. All processing remains local.
 function fillRegion(command){
  const x=Math.floor(command.x),y=Math.floor(command.y),r=command.range;
  const minX=r.x,minY=r.y,maxX=r.x+r.w-1,maxY=r.y+r.h-1;
  if(x<minX||x>maxX||y<minY||y>maxY)return false;
  const isLight=i=>outline[i*4]>168&&outline[i*4+1]>168&&outline[i*4+2]>168;
  const seed=y*W+x;if(!isLight(seed))return false;
  const buffer=pc.getImageData(0,0,W,H),data=buffer.data,seen=new Uint8Array(W*H),queue=new Int32Array(W*H);
  const rgb=[parseInt(command.color.slice(1,3),16),parseInt(command.color.slice(3,5),16),parseInt(command.color.slice(5,7),16)];let head=0,tail=0;
  function push(i){if(!seen[i]&&isLight(i)){seen[i]=1;queue[tail++]=i}}
  push(seed);
  while(head<tail){const i=queue[head++],px=i%W,py=(i-px)/W,j=i*4;data[j]=rgb[0];data[j+1]=rgb[1];data[j+2]=rgb[2];data[j+3]=255;if(px>minX)push(i-1);if(px<maxX)push(i+1);if(py>minY)push(i-W);if(py<maxY)push(i+W)}
  pc.putImageData(buffer,0,0);return true
 }
 function replay(command){if(command.type==='bucket'){fillRegion(command);return}if(!command.points.length)return;line(command,command.points[0]);for(let i=1;i<command.points.length;i++)line(command,command.points[i-1],command.points[i])}
 function rebuild(){pc.clearRect(0,0,W,H);commands.forEach(replay);render()}
 function storeCommand(c){commands.push(c);confirmation.hidden=true;sync()}
 function canDraw(){if(!ready)return false;if(commands.length>=240){setStatus('Sua história já tem muitos traços. Baixe seu desenho ou limpe a pintura para continuar.');return false}return true}
 function point(e){const rect=canvas.getBoundingClientRect(),r=range();return {x:Math.min(r.x+r.w-.01,Math.max(r.x,r.x+(e.clientX-rect.left)/rect.width*r.w)),y:Math.min(r.y+r.h-.01,Math.max(r.y,r.y+(e.clientY-rect.top)/rect.height*r.h))}}
 function paintAt(p,hold,e){
   if(!canDraw())return;
   if(tool==='bucket'){const c={type:'bucket',...p,color,range:range()};if(fillRegion(c)){storeCommand(c);setStatus('Região preenchida com a cor escolhida.')}else setStatus('Escolha uma região clara dentro do contorno.');render();return}
   const c={type:tool,color,size:Number($('comic-size').value),points:[p]};line(c,p);if(hold){active=c;pointer=e.pointerId;canvas.setPointerCapture(e.pointerId)}else{storeCommand(c);setStatus('Marca adicionada ao quadrinho.')}render()
 }
 canvas.addEventListener('pointerdown',e=>{if(pointer!==null||e.button!==0)return;e.preventDefault();keyboardCursor=null;paintAt(point(e),true,e)});
 canvas.addEventListener('pointermove',e=>{if(!active||pointer!==e.pointerId)return;e.preventDefault();if(active.points.length<1600){const p=point(e),previous=active.points[active.points.length-1];line(active,previous,p);active.points.push(p);render()}});
 function finish(e){if(!active||pointer!==e.pointerId)return;const c=active;active=null;pointer=null;if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);storeCommand(c);render();setStatus(c.type==='eraser'?'Tinta apagada. O contorno continua intacto.':'Sua cor ganhou vida no quadrinho.')}
 canvas.addEventListener('pointerup',finish);canvas.addEventListener('pointercancel',finish);canvas.addEventListener('lostpointercapture',finish);
 canvas.tabIndex=0;canvas.setAttribute('aria-label','Quadrinho para colorir. Use toque ou mouse; pelo teclado, setas posicionam o cursor e Enter ou espaço coloca uma marca.');
 canvas.addEventListener('keydown',e=>{const keys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '];if(!keys.includes(e.key)||!ready)return;e.preventDefault();const r=range();if(!keyboardCursor)keyboardCursor={x:r.x+r.w/2,y:r.y+r.h/2};let step=r.w/18;if(e.key==='ArrowLeft')keyboardCursor.x=Math.max(r.x+1,keyboardCursor.x-step);if(e.key==='ArrowRight')keyboardCursor.x=Math.min(r.x+r.w-1,keyboardCursor.x+step);if(e.key==='ArrowUp')keyboardCursor.y=Math.max(r.y+1,keyboardCursor.y-step);if(e.key==='ArrowDown')keyboardCursor.y=Math.min(r.y+r.h-1,keyboardCursor.y+step);if(e.key==='Enter'||e.key===' '){let p={...keyboardCursor};paintAt(p,false,null)}render()});
 canvas.addEventListener('blur',()=>{keyboardCursor=null;render()});
 undo.addEventListener('click',()=>{if(!commands.length)return;commands.pop();confirmation.hidden=true;rebuild();setStatus('Última pintura desfeita.')});
 reset.addEventListener('click',()=>{confirmation.hidden=false;$('comic-reset-no').focus()});
 $('comic-reset-no').addEventListener('click',()=>{confirmation.hidden=true;reset.focus()});
 $('comic-reset-yes').addEventListener('click',()=>{commands=[];confirmation.hidden=true;rebuild();setStatus('As quatro cenas estão prontas para colorir novamente.');document.querySelector('[data-comic-tool="pen"]').focus()});
 function wrap(c,text,width){const lines=[];let line='';for(const word of text.split(' ')){const next=line?line+' '+word:word;if(line&&c.measureText(next).width>width){lines.push(line);line=word}else line=next}if(line)lines.push(line);return lines}
 function compose(colored){
  const out=document.createElement('canvas');out.width=W+64;out.height=H+64+340;const c=out.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,out.width,out.height);c.fillStyle='#354b3d';c.textAlign='center';c.font='bold 29px Georgia';c.fillText('Lili e a flor sem cor',out.width/2,38);
  c.drawImage(base,32,55);if(colored){c.globalCompositeOperation='multiply';c.drawImage(paint,32,55);c.globalCompositeOperation='source-over'}
  c.textAlign='left';const colW=(W-30)/2;scenes.forEach((s,i)=>{const x=32+(i%2)*(colW+30),y=H+95+Math.floor(i/2)*122;c.font='bold 22px Arial';c.fillStyle='#354b3d';c.fillText((i+1)+'. '+s[0],x,y);c.font='20px Arial';wrap(c,s[1],colW).forEach((row,j)=>c.fillText(row,x,y+27+j*25))});
  c.textAlign='center';c.font='17px Arial';c.fillStyle='#53664d';c.fillText('Alice no País das Terapias · Dra. Alice Marques · Psicóloga · CRP 01/29578',out.width/2,out.height-25);return out;
 }
 $('comic-download').addEventListener('click',()=>{if(!ready)return;compose(true).toBlob(blob=>{if(!blob){setStatus('Não foi possível criar o arquivo.');return}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='lili-e-a-flor-sem-cor-minha-historia.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);setStatus('A história completa foi gerada em PNG. Confira seus downloads.')},'image/png')});
 $('comic-print').addEventListener('click',()=>{if(!ready)return;const sheet=document.createElement('section');sheet.id='comic-print-sheet';const img=document.createElement('img');img.alt='Folha de quadrinhos para colorir, com a história completa de Lili';img.src=compose(false).toDataURL('image/png');sheet.append(img);document.body.append(sheet);document.documentElement.classList.add('printing-comic');function clearSheet(){document.documentElement.classList.remove('printing-comic');sheet.remove();window.removeEventListener('afterprint',clearSheet)}window.addEventListener('afterprint',clearSheet,{once:true});img.decode().catch(()=>{}).then(()=>{try{window.print()}finally{clearSheet()}})});
 function start(){if(ready||!source.naturalWidth)return;bc.fillStyle='#fff';bc.fillRect(0,0,W,H);bc.drawImage(source,0,0,W,H);outline=bc.getImageData(0,0,W,H).data;ready=true;render()}
 source.addEventListener('load',start,{once:true});source.addEventListener('error',()=>setStatus('A ilustração não carregou. Reabra a página para tentar novamente.'),{once:true});sync();if(source.complete)start()
})();
