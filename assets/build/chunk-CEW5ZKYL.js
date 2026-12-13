import{a as h,c as g,g as A,h as C,i as F,k as u,l as L,q as k,r as B,s as _,u as V}from"./chunk-XBWP6ZIG.js";import"./chunk-EK7ODJWE.js";function O(o){let p=o.getContext("webgl2",{alpha:!0,antialias:!1,powerPreference:"low-power"});if(!p)throw Error("WebGL unavailable");let n=new V({canvas:o,context:p,alpha:!0}),a=new L,w=new _(0,1983,793,0,.1,1500);w.position.z=1e3;let s={value:0},l={value:new g(-300,-300)},E=new g(-300,-300),x=new B(1420,196,172,78),y=new u({uniforms:{t:s,mouse:l},transparent:!0,depthWrite:!1,blending:h,vertexShader:`
      uniform float t;
      varying vec2 p;
      void main(){
        vec3 v=position;
        float f=1.-uv.y;
        float z=log(1.+f*5.)*152.;
        v.z=sin(v.x*.043+z*.65+t*1.3)+cos(v.x*.065-z*.29+t*.95);
        v.y+=v.z*(.2+f*.9);
        p=v.xy+vec2(1273.,98.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
      }`,fragmentShader:`
      varying vec2 p;
      uniform float t;
      uniform vec2 mouse;
      float glow(float x, float center, float width){
        float d=(x-center)/width;
        return exp(-d*d);
      }
      void main(){
        float f=clamp((193.-p.y)/193.,0.,1.);
        float z=log(1.+f*5.)*163.;
        float x=p.x;
        float w=sin(z*.88+sin(x*.048+t*.48)+t*.98)+.54*sin(x*.12-z*1.52+t*1.35)
          +.38*sin(x*.034+z*2.06+t*1.6)+.26*sin(z*3.5+t*.86+x*.23);
        float light=smoothstep(.68,1.96,w);
        float shimmer=x+17.*sin(z*.37+t*1.25)+4.*cos(z*1.3+t);
        float warm=glow(shimmer,1354.,81.+f*66.);
        float pink=glow(shimmer,1050.,36.)+glow(shimmer,1709.,43.)+glow(shimmer,1836.,19.)+glow(shimmer,863.,27.)+.45*glow(shimmer,1294.,237.);
        float teal=glow(shimmer,1576.,14.)+glow(shimmer,1793.,13.)+glow(shimmer,985.,14.)+glow(shimmer,907.,9.);
        vec3 color=vec3(1.,.7,.34)*warm+vec3(1.,.12,.24)*pink+vec3(.19,.97,.96)*teal;
        float d=length((p-mouse)*vec2(.33,1.));
        color+=.35*exp(-d*.019)*vec3(.75,.92,1.)*(.5+.5*sin(d*.42-t*3.));
        float edge=smoothstep(0.,.08,f)*(1.-smoothstep(.59,1.,f))*(1.-smoothstep(1915.-160.*f,1950.-160.*f,x));
        gl_FragColor=vec4(color,edge*(.025+light*.76));
      }`}),z=new F(x,y);z.position.set(1273,98,0),a.add(z);let c=175,m=()=>(c=c*48271%2147483647,c/2147483647),f=[];for(let e=0;e<248;e++){let t=m()*1750,W=793-m()*(t>1110?156:360);f.push(t,W,m()*25)}for(let[e,t]of[[1112,447],[1757,312],[1641,392],[955,486],[1480,468],[1838,352],[1575,440]])f.push(e,793-t,46);let d=new C;d.setAttribute("position",new A(f,3));let R=new u({transparent:!0,depthWrite:!1,blending:h,uniforms:{t:s,mouse:l},vertexShader:`
      uniform float t;
      uniform vec2 mouse;
      varying float a;
      varying float roof;
      void main(){
        vec3 v=position;
        roof=step(40.,v.z);
        a=.52+.47*sin(t*(.65+fract(v.x))+v.x);
        float dist=length(mouse-v.xy);
        a+=.8*exp(-dist*.009);
        if(roof==0.)v.x+=sin(t*.19+v.z)*1.75;
        gl_PointSize=roof==1.?10.:1.4+a*2.6;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
      }`,fragmentShader:`
      varying float a;
      varying float roof;
      void main(){
        float d=length(gl_PointCoord-.5);
        float k=pow(max(0.,1.-2.*d),2.);
        gl_FragColor=roof==1.?vec4(1.,.35,.36,k*smoothstep(.64,.94,a)):vec4(.75,.9,1.,k*a*.97);
      }`});a.add(new k(d,R));let i=0,v=0,b=!0;function H(){let e=Math.min(2048,Math.round(o.clientWidth*Math.min(devicePixelRatio,1.45)));n.setSize(e,Math.round(e*793/1983),!1)}let T=new ResizeObserver(H);T.observe(o),H();function M(e){i=requestAnimationFrame(M),!(e-v<1e3/30-1)&&(s.value+=Math.min(65,e-v)/1e3,v=e,l.value.lerp(E,.12),n.render(a,w))}function r(){cancelAnimationFrame(i),b&&!document.hidden&&(i=requestAnimationFrame(M))}let P=new IntersectionObserver(([e])=>{b=e.isIntersecting,r()});P.observe(o);function S(e){let t=o.getBoundingClientRect();E.set((e.clientX-t.left)*1983/t.width,(t.bottom-e.clientY)*793/t.height)}return addEventListener("pointermove",S,{passive:!0}),document.addEventListener("visibilitychange",r),r(),()=>{P.disconnect(),T.disconnect(),cancelAnimationFrame(i),document.removeEventListener("visibilitychange",r),removeEventListener("pointermove",S),n.clear(),d.dispose(),R.dispose(),x.dispose(),y.dispose(),n.dispose()}}export{O as lightBay};
