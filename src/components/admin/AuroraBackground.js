'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';

// Adjust these two colors to change the normal aurora palette.
const COLOR_A = '#8356fb';
const COLOR_B = '#c1a3ff';
const vertex = `varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position,1.);}`;
const fragment = `
uniform float uTime,uIntensity,uIntro,uSuccess,uMobile; uniform vec2 uResolution,uMouse; uniform vec3 uColorA,uColorB; varying vec2 vUv;
float hash(float n){return fract(sin(n)*43758.5453123);} float noise(float x){float i=floor(x);float f=fract(x);return mix(hash(i),hash(i+1.),f*f*(3.-2.*f));}
float fbm(float x){return noise(x)*.55+noise(x*2.03)*.25+noise(x*4.11)*.13+noise(x*8.17)*.07;}
float peak(float x,float c,float w,float h){float t=max(0.,1.-abs(x-c)/w);return h*pow(t,.72);}
float ridge(float x,float shift){return .395+shift+max(max(peak(x,.08,.12,.075),peak(x,.31,.13,.14)),max(max(peak(x,.47,.13,.095),peak(x,.62,.09,.20)),max(peak(x,.82,.13,.13),peak(x,.98,.10,.08))));}
vec3 scene(vec2 p){
 float horizon=.40; vec3 col=mix(vec3(.025,.018,.055),vec3(.055,.035,.12),p.y);
 float stars=0.; vec2 grid=vec2(50.,31.); vec2 id=floor(p*grid); vec2 f=fract(p*grid)-.5; float h=hash(id.x+id.y*129.); float point=smoothstep(.09,.0,length(f)) * step(.83,h); stars+=point*(.35+.65*abs(sin(uTime*.65+h*30.))); col+=stars*vec3(.65,.78,1.)*smoothstep(horizon,.42,p.y);
 vec2 q=p; float reflected=step(p.y,horizon); if(reflected>.5){q.y=horizon+(horizon-p.y)*.95;q.x+=sin(p.y*90.+uTime*1.2)*.003+sin(p.y*170.-uTime)*.0015;}
 q.x+=uMouse.x*.012; float light=0.;
 for(int i=0;i<3;i++){float layer=float(i); if(layer<2. || uMobile<.5){float x=q.x*4.7+layer*4.3+uTime*.035;float sway=fbm(x*.54+uTime*.025);float curtains=pow(max(0.,sin(x*9.+sway*5.)*.5+.5),2.)*.45+fbm(x*3.4)*.55;float band=.58+layer*.07+.06*sin(x*.65+uTime*.10)+sway*.08;float envelope=exp(-abs(q.y-band)*2.8)*smoothstep(horizon,.48,q.y)*smoothstep(1.08,.73,q.y);light+=curtains*envelope*(.7-layer*.1);}}
 vec3 aurora=mix(uColorA,uColorB,smoothstep(.32,.85,q.y));aurora+=vec3(.28,.12,.28)*uIntro;col+=aurora*light*uIntensity*(reflected>.5?.4:1.);
 float land1=ridge(p.x,0.),land2=ridge(p.x+.18,-.015); float land=max(land1,land2); if(p.y>horizon && p.y<land){float snow=smoothstep(.065,.0,land-p.y);float face=.5+.5*sin(p.x*38.);col=mix(vec3(.055,.071,.10),vec3(.43,.49,.53),snow*(.45+.3*face));}
 if(p.y<horizon){float mirroredY=horizon+(horizon-p.y);float waterLand=max(ridge(p.x+sin(p.y*60.+uTime)*.004,0.),ridge(p.x+.18,-.015));if(mirroredY<waterLand)col=mix(col,vec3(.09,.11,.15),.55);col*=.65+.08*sin(p.y*210.+uTime);col+=vec3(.15,.24,.29)*.08;}
 col+=vec3(1.,.86,.95)*uIntro*.18+vec3(.8,.95,1.)*uSuccess*.38;return col;
}
void main(){gl_FragColor=vec4(scene(vUv),1.);}`;

export default function AuroraBackground({ sceneRef, phase }) {
  const host = useRef(null);
  useEffect(() => {
    let renderer, frame, points, geometry, pointsMaterial;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobile = matchMedia('(max-width: 640px)').matches;
    try { renderer = new THREE.WebGLRenderer({ alpha: false, antialias: false, powerPreference: 'high-performance' }); }
    catch { return; }
    const element = host.current; element.appendChild(renderer.domElement);
    const scene = new THREE.Scene(); const camera = new THREE.Camera();
    const uniforms = { uTime:{value:0},uIntensity:{value:1},uIntro:{value:reduced?0:1},uSuccess:{value:0},uMobile:{value:mobile?1:0},uResolution:{value:new THREE.Vector2()},uMouse:{value:new THREE.Vector2()},uColorA:{value:new THREE.Color(COLOR_A)},uColorB:{value:new THREE.Color(COLOR_B)} };
    const material = new THREE.ShaderMaterial({ uniforms, vertexShader:vertex, fragmentShader:fragment, depthWrite:false });
    const plane = new THREE.PlaneGeometry(2,2); scene.add(new THREE.Mesh(plane,material));
    if (!reduced) {
      const count=mobile?40:90, positions=new Float32Array(count*3);
      for(let i=0;i<count;i++){positions[i*3]=(Math.random()-.5)*1.8;positions[i*3+1]=(Math.random()-.5)*1.8;positions[i*3+2]=0;}
      geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
      pointsMaterial=new THREE.PointsMaterial({color:0xc9fff4,size:.008,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthTest:false});points=new THREE.Points(geometry,pointsMaterial);scene.add(points);
      gsap.to(pointsMaterial,{opacity:0,duration:2.5,ease:'power2.inOut'});gsap.to(points.scale,{x:.24,y:.32,duration:2.4,ease:'power2.inOut'});gsap.to(uniforms.uIntro,{value:0,duration:3,ease:'power2.out'});
    }
    const resize=()=>{renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1:1.25));renderer.setSize(element.clientWidth,element.clientHeight);uniforms.uResolution.value.set(element.clientWidth,element.clientHeight);};resize();window.addEventListener('resize',resize);
    const pointer=e=>{gsap.to(uniforms.uMouse.value,{x:e.clientX/innerWidth-.5,y:e.clientY/innerHeight-.5,duration:1,overwrite:true});}; if(!reduced)window.addEventListener('pointermove',pointer);
    const clock=new THREE.Clock();const draw=()=>{uniforms.uTime.value=clock.getElapsedTime();renderer.render(scene,camera);if(!reduced)frame=requestAnimationFrame(draw);};draw();
    sceneRef.current={uniforms, reduced};
    return ()=>{sceneRef.current=null;cancelAnimationFrame(frame);window.removeEventListener('resize',resize);window.removeEventListener('pointermove',pointer);gsap.killTweensOf(uniforms.uMouse.value);gsap.killTweensOf(uniforms.uIntro);gsap.killTweensOf(uniforms.uIntensity);gsap.killTweensOf(uniforms.uSuccess);gsap.killTweensOf(uniforms.uColorA.value);gsap.killTweensOf(uniforms.uColorB.value);if(points){gsap.killTweensOf(points.scale);gsap.killTweensOf(pointsMaterial);geometry.dispose();pointsMaterial.dispose();}plane.dispose();material.dispose();renderer.dispose();renderer.domElement.remove();};
  }, [sceneRef]);
  useEffect(()=>{const scene=sceneRef.current;if(!scene)return;const {uniforms,reduced}=scene;const duration=reduced?0:.6;const warm=phase==='error';gsap.to(uniforms.uColorA.value,{...new THREE.Color(warm?'#ff4d6d':COLOR_A),duration,overwrite:true});gsap.to(uniforms.uColorB.value,{...new THREE.Color(warm?'#ff9a4d':COLOR_B),duration,overwrite:true});gsap.to(uniforms.uIntensity,{value:phase==='focus'?1.55:phase==='success'?2.6:1,duration,overwrite:true});gsap.to(uniforms.uSuccess,{value:phase==='success'?1:0,duration,overwrite:true});},[phase,sceneRef]);
  return <div ref={host} className="aurora-background" aria-hidden="true" />;
}
