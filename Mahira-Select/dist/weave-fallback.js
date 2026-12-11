export function paintCloth(stage,track){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');if(!ctx)return()=>{}
 canvas.setAttribute('aria-hidden','true');stage.prepend(canvas)
 const image=new Image(), fabric=document.createElement('canvas'),fctx=fabric.getContext('2d')
 fabric.width=480;fabric.height=650; const tw=fabric.width,th=fabric.height
 function mapTex(){
  fctx.fillStyle='#642831';fctx.fillRect(0,0,tw,th);
  if(image.naturalWidth){const fac=Math.max(tw/image.width,th/image.height);fctx.drawImage(image,(tw-image.width*fac)*.5,(th-image.height*fac)*.5,image.width*fac,image.height*fac)}
  fctx.strokeStyle='#dfb374';fctx.lineWidth=1.3;for(const d of [4,8,16,21,26])fctx.strokeRect(d,d,tw-2*d,th-2*d)
  fctx.fillStyle='#e5bb7f';for(let i=17;i<th-15;i+=14)for(let j of [12,tw-12]){fctx.beginPath();fctx.moveTo(j,i-4);fctx.lineTo(j+3,i);fctx.lineTo(j,i+4);fctx.lineTo(j-3,i);fctx.fill()}
 }
 image.onload=mapTex;image.src='./assets/close-maroon.webp';mapTex()
 const toggle=document.createElement('button');toggle.type='button';toggle.className='plain light-toggle';toggle.textContent='Raking light';toggle.setAttribute('aria-pressed','false');stage.querySelector('.weave-copy').append(toggle)
 let raking=false;toggle.onclick=()=>{raking=!raking;toggle.setAttribute('aria-pressed',String(raking))}
 let frame=0,W,H,s,last=0,on=false,P=0,speed=0,look=0,aim=0,G=0,ty=0,glow=0
 function size(){const r=stage.getBoundingClientRect();W=r.width;H=r.height;s=Math.min(window.devicePixelRatio||1,1.55);canvas.width=Math.max(1,Math.round(s*W));canvas.height=Math.max(1,Math.round(s*H))}
 function point(ev){if(ev.pointerType==='touch')return;const r=stage.getBoundingClientRect();aim=(ev.clientX-r.left)/W-.5;ty=(ev.clientY-r.top)/H-.5}
 function reset(){aim=ty=0}
 const clamp=x=>Math.max(0,Math.min(x,1));const ease=n=>n*n*(3-2*n)
 function quad(a,b,c,d){
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.lineTo(d.x,d.y);ctx.closePath();
 }
 function draw(t){
   frame=0;if(!on)return
   const dt=Math.min(.034,(t-(last||t-16))/1000);last=t
   const a=stage.getBoundingClientRect(),b=track.getBoundingClientRect(),target=clamp((a.top-b.top)/Math.max(1,b.height-a.height))
   speed+=(target-P)*dt*73;speed*=Math.exp(-10.7*dt);P+=speed*dt
   look+=(aim-look)*Math.min(1,dt*8);G+=(ty-G)*Math.min(1,dt*8);glow+=((raking?1:0)-glow)*Math.min(1,dt*6)
   const p=clamp(P),turn=ease(clamp(p/.78)),land=ease(clamp((p-.68)/.32));const isN=W<651
   let wi=Math.min(W*(isN?.58:.36),H*(isN?.42:.48))*(1-.22*land)
   let hi=wi*1.36, cx=W*(isN?.52:.71)+(!isN?W*.045*land:0), cy=H*(isN?.34:.50)
   const yaw=-.48+1.42*turn-.77*land+look*.36,roll=.22-.39*turn+.16*land
   const A=(wi*.07+wi*.045*Math.sin(p*Math.PI))*(1-.7*land)
   const cs=Math.cos(yaw),ss=Math.sin(yaw),cr=Math.cos(roll),sr=Math.sin(roll)
   const project=(x,y)=>{
     const n=x/(wi*.5),v=y/hi;
     let z=A*(Math.sin(n*6.1+turn*2.5+v*.53)+.26*Math.sin(n*11.7+.002*t+v*1.8));
     const xx=x*cs+z*ss, zz=z*cs-x*ss;
     const yy=y+(v+.5)*hi*.018*Math.sin(n*3.5+turn*2) + zz*(.1+G*.16);
     let scale=1+zz/(hi*2.8);
     return {x:cx+(xx*cr-yy*sr)*scale,y:cy+(xx*sr+yy*cr)*scale}
   }
   ctx.setTransform(s,0,0,s,0,0);ctx.clearRect(0,0,W,H);
   const shadow=ctx.createRadialGradient(cx+wi*.15,cy+hi*.22,0,cx+wi*.15,cy+hi*.22,hi*.72);
   shadow.addColorStop(0,'#080b08a0');shadow.addColorStop(1,'#080b0800');ctx.fillStyle=shadow;ctx.fillRect(cx-hi,cy-hi,hi*2,hi*2)
   const N=34,sw=tw/N;
   for(let i=0;i<N;i++){
     const x=wi*(i/N-.5), nx=wi*((i+1.05)/N-.5)
     const a=project(x,-hi/2),b=project(nx,-hi/2),c=project(nx,hi/2),d=project(x,hi/2)
     ctx.save();quad(a,b,c,d);ctx.clip()
     ctx.transform((b.x-a.x)/sw,(b.y-a.y)/sw,(d.x-a.x)/th,(d.y-a.y)/th,a.x,a.y)
     ctx.drawImage(fabric,i*sw,0,Math.min(sw+1,tw-i*sw),th,0,0,sw+1,th+3);ctx.restore()
     const stripe=Math.sin(i/N*12.2+turn*2.5-look*2)
     ctx.fillStyle=stripe>=0?'rgba(228,181,111,'+(stripe*(.14+.15*glow))+')':'rgba(12,11,9,'+(-stripe*(.23+.10*glow))+')';quad(a,b,c,d);ctx.fill()
   }
   if(!stage.classList.contains('weave-ready'))stage.classList.add('weave-ready')
   frame=requestAnimationFrame(draw)
 }
 const show=new IntersectionObserver(([v])=>{on=v.isIntersecting;if(on&&!frame){last=0;frame=requestAnimationFrame(draw)}else if(!on&&frame){cancelAnimationFrame(frame);frame=0}},{rootMargin:'8% 0px'})
 size();show.observe(stage);window.addEventListener('resize',size);stage.addEventListener('pointermove',point);stage.addEventListener('pointerleave',reset)
 return()=>{show.disconnect();cancelAnimationFrame(frame);window.removeEventListener('resize',size);stage.removeEventListener('pointermove',point);stage.removeEventListener('pointerleave',reset);toggle.remove();canvas.remove();stage.classList.remove('weave-ready')}
}
