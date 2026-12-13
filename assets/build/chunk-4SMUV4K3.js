import{b as zn,d as gn,f as Tn,g as An,i as hn,l as V,n as vn,o as Ln,p as Nn,u as Cn,v as dn,w as Hn,x as qn,z as In}from"./chunk-3HASXCMI.js";import{d as D,l as $n,m as pn}from"./chunk-66KOUCYN.js";import"./chunk-EK7ODJWE.js";var P=1e-6,Vn=1e-12,v=Math.PI,z=v/2,Fn=v/4,_=v*2,rn=180/v,I=v/180,L=Math.abs,nn=Math.atan,b=Math.atan2,p=Math.cos;var Jn=Math.exp;var Kn=Math.log;var l=Math.sin,it=Math.sign||function(n){return n>0?1:n<0?-1:0},k=Math.sqrt,Qn=Math.tan;function ot(n){return n>1?0:n<-1?v:Math.acos(n)}function W(n){return n>1?z:n<-1?-z:Math.asin(n)}function Gn(n){return(n=l(n/2))*n}function X(){}function cn(n,t){n&&Xn.hasOwnProperty(n.type)&&Xn[n.type](n,t)}var Dn={Feature:function(n,t){cn(n.geometry,t)},FeatureCollection:function(n,t){for(var r=n.features,e=-1,i=r.length;++e<i;)cn(r[e].geometry,t)}},Xn={Sphere:function(n,t){t.sphere()},Point:function(n,t){n=n.coordinates,t.point(n[0],n[1],n[2])},MultiPoint:function(n,t){for(var r=n.coordinates,e=-1,i=r.length;++e<i;)n=r[e],t.point(n[0],n[1],n[2])},LineString:function(n,t){mn(n.coordinates,t,0)},MultiLineString:function(n,t){for(var r=n.coordinates,e=-1,i=r.length;++e<i;)mn(r[e],t,0)},Polygon:function(n,t){Yn(n.coordinates,t)},MultiPolygon:function(n,t){for(var r=n.coordinates,e=-1,i=r.length;++e<i;)Yn(r[e],t)},GeometryCollection:function(n,t){for(var r=n.geometries,e=-1,i=r.length;++e<i;)cn(r[e],t)}};function mn(n,t,r){var e=-1,i=n.length-r,o;for(t.lineStart();++e<i;)o=n[e],t.point(o[0],o[1],o[2]);t.lineEnd()}function Yn(n,t){var r=-1,e=n.length;for(t.polygonStart();++r<e;)mn(n[r],t,1);t.polygonEnd()}function ut(n,t){n&&Dn.hasOwnProperty(n.type)?Dn[n.type](n,t):cn(n,t)}var Bt=new D,Zt=new D;function On(n){var t=n[0],r=n[1],e=p(r);return[e*p(t),e*l(t),l(r)]}function kn(n,t){return[n[1]*t[2]-n[2]*t[1],n[2]*t[0]-n[0]*t[2],n[0]*t[1]-n[1]*t[0]]}function Wn(n){var t=k(n[0]*n[0]+n[1]*n[1]+n[2]*n[2]);n[0]/=t,n[1]/=t,n[2]/=t}function Bn(n,t){return L(n)>v&&(n-=Math.round(n/_)*_),[n,t]}Bn.invert=Bn;function at(){var n=[],t;return{point:function(r,e,i){t.push([r,e,i])},lineStart:function(){n.push(t=[])},lineEnd:X,rejoin:function(){n.length>1&&n.push(n.pop().concat(n.shift()))},result:function(){var r=n;return n=[],t=null,r}}}function ct(n,t){return L(n[0]-t[0])<P&&L(n[1]-t[1])<P}function on(n,t,r,e){this.x=n,this.z=t,this.o=r,this.e=e,this.v=!1,this.n=this.p=null}function lt(n,t,r,e,i){var o=[],c=[],u,f;if(n.forEach(function(w){if(!((x=w.length-1)<=0)){var x,M=w[0],m=w[x],y;if(ct(M,m)){if(!M[2]&&!m[2]){for(i.lineStart(),u=0;u<x;++u)i.point((M=w[u])[0],M[1]);i.lineEnd();return}m[0]+=2*P}o.push(y=new on(M,w,null,!0)),c.push(y.o=new on(M,null,y,!1)),o.push(y=new on(m,w,null,!1)),c.push(y.o=new on(m,null,y,!0))}}),!!o.length){for(c.sort(t),Zn(o),Zn(c),u=0,f=c.length;u<f;++u)c[u].e=r=!r;for(var S=o[0],s,E;;){for(var a=S,R=!0;a.v;)if((a=a.n)===S)return;s=a.z,i.lineStart();do{if(a.v=a.o.v=!0,a.e){if(R)for(u=0,f=s.length;u<f;++u)i.point((E=s[u])[0],E[1]);else e(a.x,a.n.x,1,i);a=a.n}else{if(R)for(s=a.p.z,u=s.length-1;u>=0;--u)i.point((E=s[u])[0],E[1]);else e(a.x,a.p.x,-1,i);a=a.p}a=a.o,s=a.z,R=!R}while(!a.v);i.lineEnd()}}}function Zn(n){if(t=n.length){for(var t,r=0,e=n[0],i;++r<t;)e.n=i=n[r],i.p=e,e=i;e.n=i=n[0],i.p=e}}function En(n){return L(n[0])<=v?n[0]:it(n[0])*((L(n[0])+v)%_-v)}function ft(n,t){var r=En(t),e=t[1],i=l(e),o=[l(r),-p(r),0],c=0,u=0,f=new D;i===1?e=z+P:i===-1&&(e=-z-P);for(var S=0,s=n.length;S<s;++S)if(a=(E=n[S]).length)for(var E,a,R=E[a-1],w=En(R),x=R[1]/2+Fn,M=l(x),m=p(x),y=0;y<a;++y,w=g,M=N,m=F,R=T){var T=E[y],g=En(T),d=T[1]/2+Fn,N=l(d),F=p(d),$=g-w,q=$>=0?1:-1,H=q*$,Y=H>v,Z=M*N;if(f.add(b(Z*q*l(H),m*F+Z*p(H))),c+=Y?$+q*_:$,Y^w>=r^g>=r){var O=kn(On(R),On(T));Wn(O);var U=kn(o,O);Wn(U);var h=(Y^$>=0?-1:1)*W(U[2]);(e>h||e===h&&(O[0]||O[1]))&&(u+=Y^$>=0?1:-1)}}return(c<-P||c<P&&f<-Vn)^u&1}function st(n,t,r,e){return function(i){var o=t(i),c=at(),u=t(c),f=!1,S,s,E,a={point:R,lineStart:x,lineEnd:M,polygonStart:function(){a.point=m,a.lineStart=y,a.lineEnd=T,s=[],S=[]},polygonEnd:function(){a.point=R,a.lineStart=x,a.lineEnd=M,s=$n(s);var g=ft(S,e);s.length?(f||(i.polygonStart(),f=!0),lt(s,gt,g,r,i)):g&&(f||(i.polygonStart(),f=!0),i.lineStart(),r(null,null,1,i),i.lineEnd()),f&&(i.polygonEnd(),f=!1),s=S=null},sphere:function(){i.polygonStart(),i.lineStart(),r(null,null,1,i),i.lineEnd(),i.polygonEnd()}};function R(g,d){n(g,d)&&i.point(g,d)}function w(g,d){o.point(g,d)}function x(){a.point=w,o.lineStart()}function M(){a.point=R,o.lineEnd()}function m(g,d){E.push([g,d]),u.point(g,d)}function y(){u.lineStart(),E=[]}function T(){m(E[0][0],E[0][1]),u.lineEnd();var g=u.clean(),d=c.result(),N,F=d.length,$,q,H;if(E.pop(),S.push(E),E=null,!!F){if(g&1){if(q=d[0],($=q.length-1)>0){for(f||(i.polygonStart(),f=!0),i.lineStart(),N=0;N<$;++N)i.point((H=q[N])[0],H[1]);i.lineEnd()}return}F>1&&g&2&&d.push(d.pop().concat(d.shift())),s.push(d.filter(pt))}}return a}}function pt(n){return n.length>1}function gt(n,t){return((n=n.x)[0]<0?n[1]-z-P:z-n[1])-((t=t.x)[0]<0?t[1]-z-P:z-t[1])}var Ut=st(function(){return!0},ht,dt,[-v,-z]);function ht(n){var t=NaN,r=NaN,e=NaN,i;return{lineStart:function(){n.lineStart(),i=1},point:function(o,c){var u=o>0?v:-v,f=L(o-t);L(f-v)<P?(n.point(t,r=(r+c)/2>0?z:-z),n.point(e,r),n.lineEnd(),n.lineStart(),n.point(u,r),n.point(o,r),i=0):e!==u&&f>=v&&(L(t-e)<P&&(t-=e*P),L(o-u)<P&&(o-=u*P),r=vt(t,r,o,c),n.point(e,r),n.lineEnd(),n.lineStart(),n.point(u,r),i=0),n.point(t=o,r=c),e=u},lineEnd:function(){n.lineEnd(),t=r=NaN},clean:function(){return 2-i}}}function vt(n,t,r,e){var i,o,c=l(n-r);return L(c)>P?nn((l(t)*(o=p(e))*l(r)-l(e)*(i=p(t))*l(n))/(i*o*c)):(t+e)/2}function dt(n,t,r,e){var i;if(n==null)i=r*z,e.point(-v,i),e.point(0,i),e.point(v,i),e.point(v,0),e.point(v,-i),e.point(0,-i),e.point(-v,-i),e.point(-v,0),e.point(-v,i);else if(L(n[0]-t[0])>P){var o=n[0]<t[0]?v:-v;i=r*o/2,e.point(-o,i),e.point(0,i),e.point(o,i)}else e.point(t[0],t[1])}var Et=1e9,Vt=-Et;var Sn,wn,un,an,B={sphere:X,point:X,lineStart:mt,lineEnd:X,polygonStart:X,polygonEnd:X};function mt(){B.point=wt,B.lineEnd=St}function St(){B.point=B.lineEnd=X}function wt(n,t){n*=I,t*=I,wn=n,un=l(t),an=p(t),B.point=yt}function yt(n,t){n*=I,t*=I;var r=l(t),e=p(t),i=L(n-wn),o=p(i),c=l(i),u=e*c,f=an*r-un*e*o,S=un*r+an*e*o;Sn.add(b(k(u*u+f*f),S)),wn=n,un=r,an=e}function Rt(n){return Sn=new D,ut(n,B),+Sn}var yn=[null,null],Mt={type:"LineString",coordinates:yn};function jn(n,t){return yn[0]=n,yn[1]=t,Rt(Mt)}function _n(n,t){var r=n[0]*I,e=n[1]*I,i=t[0]*I,o=t[1]*I,c=p(e),u=l(e),f=p(o),S=l(o),s=c*p(r),E=c*l(r),a=f*p(i),R=f*l(i),w=2*W(k(Gn(o-e)+c*f*Gn(i-r))),x=l(w),M=w?function(m){var y=l(m*=w)/x,T=l(w-m)/x,g=T*s+y*a,d=T*E+y*R,N=T*u+y*S;return[b(d,g)*rn,b(N,k(g*g+d*d))*rn]}:function(){return[r*rn,e*rn]};return M.distance=w,M}var Jt=new D,Kt=new D;var Pt=1/0;var Qt=-Pt;function xt(n){this._context=n}xt.prototype={_radius:4.5,pointRadius:function(n){return this._radius=n,this},polygonStart:function(){this._line=0},polygonEnd:function(){this._line=NaN},lineStart:function(){this._point=0},lineEnd:function(){this._line===0&&this._context.closePath(),this._point=NaN},point:function(n,t){switch(this._point){case 0:{this._context.moveTo(n,t),this._point=1;break}case 1:{this._context.lineTo(n,t);break}default:{this._context.moveTo(n+this._radius,t),this._context.arc(n,t,this._radius,0,_);break}}},result:X};var jt=new D;function $t(n){return function(t){var r=new Rn;for(var e in n)r[e]=n[e];return r.stream=t,r}}function Rn(){}Rn.prototype={constructor:Rn,point:function(n,t){this.stream.point(n,t)},sphere:function(){this.stream.sphere()},lineStart:function(){this.stream.lineStart()},lineEnd:function(){this.stream.lineEnd()},polygonStart:function(){this.stream.polygonStart()},polygonEnd:function(){this.stream.polygonEnd()}};var _t=p(30*I);var bt=$t({point:function(n,t){this.stream.point(n*I,t*I)}});function bn(n){return function(t,r){var e=p(t),i=p(r),o=n(e*i);return o===1/0?[2,0]:[o*i*l(t),o*l(r)]}}function tn(n){return function(t,r){var e=k(t*t+r*r),i=n(e),o=l(i),c=p(i);return[b(t*o,e*c),W(e&&r*o/e)]}}var zt=bn(function(n){return k(2/(1+n))});zt.invert=tn(function(n){return 2*W(n/2)});var Tt=bn(function(n){return(n=ot(n))&&n/l(n)});Tt.invert=tn(function(n){return n});function At(n,t){return[n,Kn(Qn((z+t)/2))]}At.invert=function(n,t){return[n,2*nn(Jn(t))-z]};function Un(n,t){return[n,t]}Un.invert=Un;var J=1.340264,K=-.081106,Q=893e-6,j=.003796,ln=k(3)/2,Lt=12;function Nt(n,t){var r=W(ln*l(t)),e=r*r,i=e*e*e;return[n*p(r)/(ln*(J+3*K*e+i*(7*Q+9*j*e))),r*(J+K*e+i*(Q+j*e))]}Nt.invert=function(n,t){for(var r=t,e=r*r,i=e*e*e,o=0,c,u,f;o<Lt&&(u=r*(J+K*e+i*(Q+j*e))-t,f=J+3*K*e+i*(7*Q+9*j*e),r-=c=u/f,e=r*r,i=e*e*e,!(L(c)<Vn));++o);return[ln*n*(J+3*K*e+i*(7*Q+9*j*e))/p(r),W(l(r)/ln)]};function Ct(n,t){var r=p(t),e=p(n)*r;return[r*l(n)/e,l(t)/e]}Ct.invert=tn(nn);function Ht(n,t){var r=t*t,e=r*r;return[n*(.8707-.131979*r+e*(-.013791+e*(.003971*r-.001529*e))),t*(1.007226+r*(.015085+e*(-.044475+.028874*r-.005916*e)))]}Ht.invert=function(n,t){var r=t,e=25,i;do{var o=r*r,c=o*o;r-=i=(r*(1.007226+o*(.015085+c*(-.044475+.028874*o-.005916*c)))-t)/(1.007226+o*(.015085*3+c*(-.044475*7+.028874*9*o-.005916*11*c)))}while(L(i)>P&&--e>0);return[n/(.8707+(o=r*r)*(-.131979+o*(-.013791+o*o*o*(.003971-.001529*o)))),r]};function qt(n,t){return[p(t)*l(n),l(t)]}qt.invert=tn(W);function It(n,t){var r=p(t),e=1+p(n)*r;return[r*l(n)/e,l(t)/e]}It.invert=tn(function(n){return 2*nn(n)});function Ft(n,t){return[Kn(Qn((z+t)/2)),-n]}Ft.invert=function(n,t){return[-t,2*nn(Jn(n))-z]};var sn=Math.PI/180,fn=2.86;function nt([n,t]){return new Tn().setFromSphericalCoords(1,(90-t)*sn,n*sn)}var Gt={vertexShader:`
    varying vec2 atlas;
    varying vec3 face;
    void main() {
      atlas = uv + vec2(.25, 0.);
      face = normalMatrix * normal;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    }`,fragmentShader:`
    uniform sampler2D land;
    uniform float night;
    varying vec2 atlas;
    varying vec3 face;
    float light(vec3 n, vec3 direction, float power) {
      return pow(max(0.,dot(n,normalize(direction))), power);
    }
    float band(float x, float peak, float width) {
      float d = (x-peak)/width;
      return exp(-d*d);
    }
    void main() {
      vec3 n = normalize(face);
      float z = max(n.z,0.);
      float side = .5 + dot(n.xy,vec2(.32,-.38));
      float coast = texture2D(land,atlas).r;
      vec2 grid = atlas*vec2(24.,12.);
      vec2 cell = abs(fract(grid+.5)-.5) / max(fwidth(grid),vec2(.00001));
      float net = 1.-smoothstep(.08,1.05,min(cell.x,cell.y));

      // A hexagonal grid with shorter rows near the poles.
      float row = floor(atlas.y*186.);
      float cols = max(1.,floor(322.*sin(3.14159*(row+.5)/186.)+.5));
      vec2 pixel = vec2(atlas.x*cols+mod(row,2.)*.5, atlas.y*186.);
      vec2 center = floor(pixel)+.5;
      vec2 sampleAt = vec2((center.x-mod(row,2.)*.5)/cols,center.y/186.);
      float dry = texture2D(land,sampleAt,-2.).r;
      float d = length((fract(pixel)-.5)*vec2(1.,.865));
      float aa = min(.23, .45 * fwidth(d));
      float dotMask = (1.-smoothstep(.308-aa,.308+aa,d))*smoothstep(.16,.78,dry);
      float detail = smoothstep(.13,.5,z);
      dotMask = mix(.3*coast,dotMask,detail);

      // Transmitted blue light, a cool shadow and a bright lower caustic.
      vec3 ice = mix(vec3(.99,1.,1.),vec3(.46,.70,1.),side);
      vec3 deep = mix(vec3(.09,.28,.53),vec3(.009,.04,.135),side);
      vec3 sea = mix(ice,deep,night);
      sea += vec3(.07,.11,.15)*light(n,vec3(-.4,.45,.73),5.);
      sea -= vec3(.13,.1,.045)*band(z,.42,.27)*(.25+.75*side)*(1.-.78*night);
      sea += vec3(.05,.19,.21)*light(n,vec3(.23,-.86,.56),14.);
      sea += mix(vec3(.32,.27,.15),vec3(.05,.13,.23),night)*band(z,.31,.16)*(1.-n.y)*.52;
      sea = mix(sea,mix(vec3(.24,.48,.93),vec3(.17,.45,.82),night),coast*.23);
      sea = mix(sea,mix(vec3(.21,.45,.88),vec3(.44,.78,1.),night),net*(.23-.07*night));
      vec3 pigment = mix(vec3(.035,.23,.64),vec3(.18,.56,.99),.5+.5*n.y);
      pigment = mix(pigment,mix(vec3(.16,.5,.99),vec3(.75,.98,1.),.5+.5*n.y),night);
      vec3 c = mix(sea,pigment,dotMask*.98);

      // Fresnel edge, a narrow blue bevel and broad softbox reflections.
      float top = .5+dot(n.xy,vec2(-.24,.42));
      c = mix(c,vec3(.08,.36,.95),(.51+.22*night)*band(z,.18,.10));
      c += vec3(.7,.85,1.)*(.44+.36*top)*band(z,.11,.06);
      c += vec3(.77,.92,1.)*.65*band(z,.255,.024)*pow(top,3.);
      c += vec3(.63,.78,1.)*.62*band(z,.34,.055)*pow(1.-top,4.);
      c += vec3(.78,.9,1.)*light(n,vec3(-.49,.65,.55),22.)*.24;
      c += vec3(.8,.92,1.)*light(n,vec3(-.54,.68,.47),85.)*.38;
      c += vec3(.9,.98,1.)*light(n,vec3(.65,-.68,.35),48.)*.74;
      c += vec3(.3,.59,1.)*pow(1.-z,9.)*.7;
      gl_FragColor = vec4(c,1.);
    }`},Dt={vertexShader:`
    varying vec3 face;
    void main(){
      face = normalMatrix * normal;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
    }`,fragmentShader:`
    varying vec3 face;
    uniform float night;
    void main(){
      vec3 n = normalize(face);
      float gloss = pow(max(dot(n,normalize(vec3(-.41,.53,.71))),0.),15.);
      vec3 c = mix(vec3(.0,.16,.78),vec3(.17,.65,1.),.5+.5*n.y);
      c += pow(1.-n.z,2.)*vec3(.84,.91,1.) + gloss + vec3(.15,.36,.7)*night;
      gl_FragColor = vec4(c,1.);
    }`},Xt=[-97.13,33.21],Yt=[-.12,51.5],Ot=[-46.63,-23.55],Mn=[Xt,Yt,Ot,[-74,40.71],[-122.4,37.78],[-99.13,19.43],[3.4,6.5],[139.7,35.7],[151.2,-33.9],[77.2,28.6],[36.82,-1.29],[103.82,1.35]],kt=[[0,1],[0,2],[3,6],[4,3],[5,2],[1,6],[4,7],[1,9],[7,11],[8,11],[9,10],[6,10],[2,10]];function re(n,t,r,e){let i=new An(r);i.wrapS=zn,i.needsUpdate=!0;let o=new In({canvas:n,context:t,alpha:!0,antialias:!0}),c=!1;o.debug.onShaderError=()=>{c=!0};let u=new Nn,f=new qn(-fn/2,fn/2,fn/2,-fn/2,.1,10);f.position.z=5;let S={value:0},s=new Ln;u.add(s),s.add(new V(new dn(1,128,96),new vn({...Gt,uniforms:{land:{value:i},night:S}})));let E=new hn({transparent:!0,opacity:.75}),a=new hn({color:16777215,transparent:!0,opacity:.9}),R=new vn({...Dt,uniforms:{night:S}}),w=new dn(1,20,14);function x(h,C,A){let G=new V(w,C);return G.scale.setScalar(h),A.add(G),G}for(let h of Mn){let C=nt(h);x(.032,a,s).position.copy(C),x(.022,R,s).position.copy(C).multiplyScalar(1.022)}let M=kt.map(([h,C],A)=>{let G=Mn[h],en=Mn[C],tt=_n(G,en),et=.13+.075*jn(G,en),Pn=new Cn(pn(49).map(rt=>{let xn=rt/48;return nt(tt(xn)).multiplyScalar(1.014+Math.sin(Math.PI*xn)*et)}));return s.add(new V(new Hn(Pn,64,.003,6,!1),A%3===0?a:E)),{curve:Pn,dot:x(.012,A%3===0?R:a,s)}}),m=0,y=0,T=0,g=!0,d=!1,N=53,F=21,$=0;function q(h,C=!1){if(m=0,!(!g||document.hidden||e.aborted)){if(d){if(m=requestAnimationFrame(q),!C&&h-y<32)return;T+=Math.min(64,h-y)/1e3}y=h,$&&n.width!==$&&o.setSize($,$,!1),s.rotation.set(F*sn,(N+Math.sin(T*.17)*6)*sn,-.18,"ZXY"),M.forEach(({curve:A,dot:G},en)=>A.getPoint((.17+en*.382+T*.09)%1,G.position)),o.render(u,f)}}function H(){!m&&g&&!e.aborted&&(m=requestAnimationFrame(q))}function Y(){S.value=+(document.documentElement.dataset.theme==="dark"),E.color.set(S.value?"#72cdff":"#2767eb"),H()}function Z(){let h=Math.min(Math.round(n.clientWidth*gn.clamp(devicePixelRatio,1.5,2)),1440);!h||h===$||($=h,cancelAnimationFrame(m),q(performance.now(),!0))}let O=new ResizeObserver(Z);O.observe(n);let U=new IntersectionObserver(([h])=>{g=h.isIntersecting,H()});if(U.observe(n),document.addEventListener("visibilitychange",H,{signal:e}),window.addEventListener("themechange",Y,{signal:e}),e.addEventListener("abort",()=>{O.disconnect(),U.disconnect(),cancelAnimationFrame(m);let h=new Set,C=new Set;u.traverse(A=>{A instanceof V&&(h.add(A.geometry),C.add(A.material))});for(let A of h)A.dispose();for(let A of C)A.dispose();i.dispose(),o.dispose()},{once:!0}),Y(),Z(),c)throw Error("Unsupported globe shader");return{move(h,C){N=(N+h)%360,F=gn.clamp(F+C,-72,72),H()},play(h){d=h,H()}}}export{re as createGlobe};
