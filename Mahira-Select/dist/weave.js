import * as THREE from './assets/three.module.min.js'
import {paintCloth} from './weave-fallback.js'
export function mount(stage,track){
  let renderer;
  try{const can=document.createElement('canvas');const context=can.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});if(!context)return paintCloth(stage,track);renderer=new THREE.WebGLRenderer({canvas:can,context,alpha:true,antialias:true,powerPreference:'low-power'});}
  catch{return paintCloth(stage,track)}
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  if(reduced){renderer.dispose();return ()=>{}}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.55));renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2
  renderer.domElement.setAttribute('aria-hidden','true');stage.prepend(renderer.domElement)
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(38,1,.1,50)
  camera.position.set(0,0,7)
  const sheet=new THREE.Group();scene.add(sheet)
  const geometry=new THREE.PlaneGeometry(2.34,3.16,34,43)
  const attr=geometry.attributes.position,base=attr.array.slice()
  // The cloth is a real surface: the vertices change, not just the camera.
  const texCanvas=document.createElement('canvas');texCanvas.width=640;texCanvas.height=900
  const tx=texCanvas.getContext('2d')
  tx.fillStyle='#641e26';tx.fillRect(0,0,640,900)
  const texture=new THREE.CanvasTexture(texCanvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
  function paint(photo){
    tx.fillStyle='#66242c';tx.fillRect(0,0,640,900)
    if(photo){const k=Math.max(640/photo.width,900/photo.height);tx.drawImage(photo,(640-photo.width*k)/2,(900-photo.height*k)/2,photo.width*k,photo.height*k)}
    tx.strokeStyle='#ebc485'; tx.lineWidth=2;
    for(const d of [11,16,27,34,43])tx.strokeRect(d,d,640-2*d,900-2*d)
    tx.fillStyle='#dcb476'
    for(let y=23;y<889;y+=18)for(const x of [21,619]){tx.beginPath();tx.moveTo(x,y-4);tx.lineTo(x+4,y);tx.lineTo(x,y+4);tx.lineTo(x-4,y);tx.closePath();tx.fill()}
    texture.needsUpdate=true
  }
  const photo=new Image();photo.onload=()=>{if(!disposed)paint(photo)};photo.src='./assets/close-maroon.webp';paint()
  const material=new THREE.MeshPhysicalMaterial({map:texture,side:THREE.DoubleSide,roughness:.87,metalness:.03,sheen:.66,sheenColor:new THREE.Color('#d5a56d'),sheenRoughness:.77})
  const cloth=new THREE.Mesh(geometry,material);sheet.add(cloth)
  scene.add(new THREE.HemisphereLight('#f9dfbd','#2a392e',2.15))
  const light=new THREE.DirectionalLight('#ffe0ae',2.4);light.position.set(1.9,2,2.4);scene.add(light)
  const rim=new THREE.DirectionalLight('#bcdccc',.96);rim.position.set(-3,.6,-2);scene.add(rim)
  let w,h,narrow=false,raf=0,last=0,disposed=false,visible=false,show=false,targetX=0,targetY=0,px=0,py=0,pr=0,speed=0,lamp=false
  const toggle=document.createElement('button');toggle.type='button';toggle.className='plain light-toggle';toggle.setAttribute('aria-pressed','false');toggle.textContent='Raking light';$('.weave-copy',stage)?.append(toggle)
  function toggleLight(){lamp=!lamp;toggle.setAttribute('aria-pressed',String(lamp))}
  toggle.addEventListener('click',toggleLight)
  const clamp=(x)=>Math.max(0,Math.min(1,x)),ease=x=>x*x*(3-2*x)
  function resize(){const r=stage.getBoundingClientRect();w=r.width;h=r.height;if(!w||!h)return;narrow=w<651;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
  function move(e){if(e.pointerType==='touch')return;const r=stage.getBoundingClientRect();targetX=(e.clientX-r.left)/w-.5;targetY=(e.clientY-r.top)/h-.5}
  function reset(){targetX=targetY=0}
  function step(now){
    raf=0;if(!visible||disposed)return
    const dt=Math.min(.034,(now-(last||now-16))/1000);last=now
    let rect=track.getBoundingClientRect(),sr=stage.getBoundingClientRect();
    const desired=clamp((sr.top-rect.top)/Math.max(rect.height-sr.height,1))
    speed+=(desired-pr)*dt*73;speed*=Math.exp(-dt*10.7);pr+=speed*dt
    px+=(targetX-px)*Math.min(1,dt*8);py+=(targetY-py)*Math.min(1,dt*8)
    const p=clamp(pr),land=ease(clamp((p-.69)/.31)),turn=ease(clamp(p/.79)),t=now*.001
    sheet.position.set(narrow?0:.98+.53*land,narrow?.83+.19*land:-.03+.13*land,-.35+.48*Math.sin(Math.PI*p)-.48*land)
    const scale=narrow?.69-.10*land:1.09-.27*land;sheet.scale.setScalar(scale)
    sheet.rotation.set(.08+py*.26-.17*turn,-.57+1.53*turn-.59*land+px*.37,.23-.48*turn+.12*land)
    const A=(.21+.18*Math.sin(p*Math.PI))*(1-.68*land)
    for(let k=0;k<attr.count;k++){
      const j=k*3,x=base[j],y=base[j+1],v=(1.58-y)/3.16
      attr.array[j]=x*(1+.036*Math.sin(y*2.6+p*3.4))+.06*Math.sin(y*2.1+turn*3)
      attr.array[j+1]=y-.079*Math.sin(x*2.6)*v
      attr.array[j+2]=A*(Math.sin(x*5.4+y*.74+turn*2.1)+.41*Math.sin(x*10.5-y*.42+t*.9)*(0.34+v*.67))+.115*v*v*Math.cos(x*2.7+p*4)
    }
    attr.needsUpdate=true;geometry.computeVertexNormals()
    light.position.set((lamp?-3.8:2.1)+px*3+turn*1.2,1.6-py*2, lamp?.7:2.6)
    light.intensity+=( (lamp?4.1:2.4)-light.intensity)*Math.min(dt*5,1)
    camera.position.x=(narrow?0:-.16*Math.sin(p*Math.PI));camera.rotation.z=.013*Math.sin(p*Math.PI)
    renderer.render(scene,camera)
    if(!show){stage.classList.add('weave-ready');show=true}
    raf=requestAnimationFrame(step)
  }
  const watch=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible&&!raf){last=0;raf=requestAnimationFrame(step)}else if(!visible&&raf){cancelAnimationFrame(raf);raf=0}},{rootMargin:'8% 0px'})
  watch.observe(stage);resize();window.addEventListener('resize',resize);stage.addEventListener('pointermove',move);stage.addEventListener('pointerleave',reset)
  return ()=>{disposed=true;watch.disconnect();cancelAnimationFrame(raf);toggle.removeEventListener('click',toggleLight);toggle.remove();window.removeEventListener('resize',resize);stage.removeEventListener('pointermove',move);stage.removeEventListener('pointerleave',reset);stage.classList.remove('weave-ready');renderer.domElement.remove();geometry.dispose();texture.dispose();material.dispose();renderer.dispose()}
}
const $=(s,r)=>r.querySelector(s)
