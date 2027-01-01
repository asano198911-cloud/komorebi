/* engine.js WebGL2 の描画。1)立体を描く 2)輪郭のインク線とすき間の影をのせる 3)光のつぶ 4)ギザギザをならす */
'use strict';
const NL=36,GEO_V=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec4 aN;layout(location=2)in vec4 aC;layout(location=3)in vec4 aX;layout(location=4)in vec2 aU;
uniform mat4 uVP,uM,uSM;uniform float uIdAdd;out vec3 vP,vN,vC;out vec2 vU;out vec4 vS;flat out vec2 vX;
void main(){vec4 w=uM*vec4(aP,1.);vP=w.xyz;vN=mat3(uM)*aN.xyz;vC=aC.rgb;vU=aU;vX=vec2(aX.x,mod(aX.y+uIdAdd,254.)+1.);vS=uSM*w;gl_Position=uVP*w;}`,
GEO_F=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;
float bd(float x){return .30*smoothstep(.02,.16,x)+.38*smoothstep(.36,.5,x)+.32*smoothstep(.74,.86,x);}
in vec3 vP,vN,vC;in vec2 vU;in vec4 vS;flat in vec2 vX;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
uniform vec3 uEye,uAmbU,uAmbD,uKeyC,uKeyD,uTint;uniform vec4 uL[${NL}];uniform vec3 uLC[${NL}];uniform int uNL,uDbg;uniform sampler2D uTex;uniform sampler2DShadow uShadow;uniform float uFlash,uSh,uArt;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float ln(float x,float w){float f=fwidth(x);return 1.-smoothstep(w,w+f*1.5,abs(x))*1.;}
void main(){int m=int(vX.x+.5);vec3 N=normalize(vN),E=uArt>0.?uEye:normalize(uEye-vP);if(!gl_FrontFacing)N=-N;vec3 b=vC;vec2 u=vU;float gloss=.12,em=0.,ao=1.,wr=.25;
 float fw=clamp(1.-max(fwidth(u.x),fwidth(u.y))*3.5,0.,1.);
 float w1=ns(vP.xz*.55+vP.y*.5),w2=ns(vP.xy*1.7+vP.z*1.3);
 if(m==1){float y=u.y*3.1+ns(vec2(u.x*.55,u.y*1.7))*1.5,r=floor(y),k=h1(vec2(r,7.)),g=ns(vec2(u.x*.8+r*5.3,r*2.7));b*=.93+.13*k;b*=1.-.42*ln(fract(y)-.5,.012+.022*g)*smoothstep(.5,.62,g)*fw;b*=.94+.1*ns(vec2(u.x*1.2,u.y*6.));gloss=.3;}
 else if(m==2){float r=floor(u.y/.62),x=u.x+h1(vec2(r,3.))*9.,c=floor(x/3.6);vec2 q=vec2(fract(x/3.6)*3.6,fract(u.y/.62)*.62);b*=.84+.28*h1(vec2(r,c));float g=ns(vec2(x*.9,r*3.1)),y=q.y+.07*ns(vec2(x*1.3,r));b*=1.-.34*ln(y-.24,.01+.012*g)*smoothstep(.52,.6,g)*fw;b*=1.-.34*ln(y-.45,.01)*smoothstep(.6,.66,ns(vec2(x*1.1+5.,r*7.)))*fw;b*=1.-.72*max(ln(q.y,.022),ln(q.x,.02));}
 else if(m==3){vec2 q=u*1.15;float a=cos(q.x*6.283)+cos(q.y*6.283),d=cos(q.x*12.566)*cos(q.y*12.566);b=mix(b,b*.55,smoothstep(.55,.75,abs(a)*.6)*.5);b=mix(b,vec3(.8,.46,.26),smoothstep(.84,.9,d)*.5*fw);b*=.9+.16*w2;}
 else if(m==4){float q=abs(fract(u.x/2.3)-.5)*2.3;b*=1.-.3*ln(q-.02,.014);b*=.93+.12*w1;}
 else if(m==5){float r=floor(u.y/.34);vec2 q=vec2(fract(u.x/.74+.5*mod(r,2.)),fract(u.y/.34));float c=floor(u.x/.74+.5*mod(r,2.));b*=.82+.32*h1(vec2(r,c));float e=max(ln((min(q.x,1.-q.x))*.74,.022),ln(min(q.y,1.-q.y)*.34,.022));b*=1.-.6*e;}
 else if(m==6){gloss=1.1;}
 else if(m==7){em=1.;}
 else if(m==8){b=mix(b,vec3(.95,.9,.82),smoothstep(.42,.5,abs(fract(u.y*4.)-.5)*2.));}
 else if(m==9){vec2 q=fract(u*3.2+vec2(step(1.,mod(u.y*3.2,2.))*.5,0.))-.5;b=mix(vec3(.95,.92,.85),b,smoothstep(.2,.26,length(q)));}
 else if(m==10){float a=step(.5,fract(u.x*3.)),c=step(.5,fract(u.y*3.));b=mix(b,vec3(.95,.93,.92),(a+c)*.5);}
 else if(m==12){gloss=1.;}
 else if(m==13){vec4 t=texture(uTex,u);b=mix(b,t.rgb,t.a);}
 else if(m==14){vec4 t=texture(uTex,u);if(t.a<.45)discard;b=t.rgb;wr=.8;em=.3;}
 else if(m==19){b=texture(uTex,u).rgb;em=1.;}
 else if(m==20){vec4 t=texture(uTex,u);if(t.a<.5)discard;b=t.rgb/t.a;em=.4;}
 else if(m==15){vec2 q=u/1.25,c=floor(q);float k=mod(c.x+c.y,2.);b=mix(b,b*.56+vec3(.02,0.,.03),k);b*=.9+.18*h1(c);vec2 g=min(fract(q),1.-fract(q))*1.25;b*=1.-.6*max(ln(g.x,.024),ln(g.y,.024));}
 else if(m==16){b*=.9+.18*ns(vec2(u.x*7.,u.y*14.));}
 else if(m==17){wr=.6;}
 b*=.95+.1*w2;b=pow(b,vec3(1.75));/* 明るさを直線に */
 if(uDbg>0){float v=clamp((vP[uDbg-1]+10.)/64.,0.,.99999);vec3 e=fract(v*vec3(1.,255.,65025.));e-=e.yzz*vec3(1./255.,1./255.,0.);o0=vec4(e,1.);o1=vec4(normalize(N)*.5+.5,1.);return;}
 float sh=1.;if(uSh>0.){vec3 s=vS.xyz*.5+.5;s.z-=.0016+.002*(1.-max(dot(N,uKeyD),0.));if(all(greaterThan(s,vec3(0.)))&&all(lessThan(s,vec3(1.)))){const float e=1./2048.;sh=(texture(uShadow,s+vec3(-e,-.4*e,0))+texture(uShadow,s+vec3(.4*e,-e,0))+texture(uShadow,s+vec3(e,.4*e,0))+texture(uShadow,s+vec3(-.4*e,e,0)))*.25;}}
 float kd=max((dot(N,uKeyD)+wr)/(1.+wr),0.);vec3 L=mix(uAmbD,uAmbU,bd(N.y*.5+.5))+uKeyC*bd(kd*mix(.2,1.,sh));
 vec3 H=normalize(uKeyD+E);float sp=smoothstep(.955,.972,dot(N,H))*gloss*mix(.2,1.,sh);vec3 S=uKeyC*sp*.8,Q=vec3(0.);
 for(int i=0;i<uNL;i++){vec3 d=uL[i].xyz-vP;float q=dot(d,d),r=uL[i].w;if(q>r*r)continue;float a=1.-q/(r*r);a*=a;d*=inversesqrt(q+.0001);float n=max((dot(N,d)+wr+.12)/(1.12+wr),0.);Q+=uLC[i]*a*mix(n,bd(n),.75);S+=uLC[i]*a*smoothstep(.95,.97,dot(normalize(d+E),N))*gloss*.5;}
 L+=Q*(.93+.14*w2);vec3 c=b*L+S*(.3+.7*b);
 if(m==20){float l=dot(L,vec3(.34));c=b*mix(vec3(l),L,.3)*.55+b*.62;}
 if(m==7||m==19){c=b*1.25;ao=0.;}if(m==13||m==14||m==20)ao=.98;if(m==19)ao=.0;
 c*=uTint;
 c=c/(1.+max(max(c.r,c.g),c.b)*.22);c=sqrt(max(c,0.));
 o0=vec4(c,ao);o1=vec4(N*.5+.5,vX.y/255.);}`,
SH_V=`#version 300 es
layout(location=0)in vec3 aP;uniform mat4 uVP,uM;void main(){gl_Position=uVP*uM*vec4(aP,1.);}`,SH_F=`#version 300 es
precision mediump float;void main(){}`,
FS_V=`#version 300 es
out vec2 v;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);v=p*.5+.5;gl_Position=vec4(p,0,1);}`,
COMP_F=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D uC,uN,uD;uniform vec2 uPx,uNF;uniform float uW,uR,uT,uIcon,uWater,uInk,uVig,uDim,uK,uDk,uNite;uniform vec2 uOrg;uniform vec3 uSky0,uSky1,uSky2;uniform vec2 uPar;
float Zd(float d){return uNF.x+d*(uNF.y-uNF.x);}float Z(vec2 p){return Zd(texture(uD,p).r);}
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec3 sky(vec2 p){vec3 c=mix(uSky0,uSky1,smoothstep(.45,.72,p.y));c=mix(c,uSky2,smoothstep(.72,1.05,p.y));if(uWater<=0.)c=uSky0;
 vec2 q=(p+uPar)*vec2(38.,70.),i=floor(q);float s=h1(i);vec2 f=fract(q)-vec2(h1(i+3.),h1(i+8.));vec2 w=uWater>0.?p*vec2(1.6,4.):(gl_FragCoord.xy*uDk+uOrg)*vec2(.05,.13);float k=ns(w*3.)*.55+ns(w*7.)*.3+ns(w*15.)*.15;if(uNite>0.){vec2 g=(gl_FragCoord.xy*uDk+uOrg)*1.1,gi=floor(g),gf=fract(g)-vec2(.2+.6*h1(gi+3.),.2+.6*h1(gi+8.));c=mix(c,uSky2,smoothstep(.46,.53,k)*.8);c=mix(c,uSky2*1.35,smoothstep(.57,.62,k)*.6);float st=h1(gi);c+=step(.8,st)*smoothstep(.1*st,.0,length(gf))*vec3(1.,.95,.75);return c;}c=mix(c,vec3(1.,.99,.96),smoothstep(.5,.56,k)*.75);c=mix(c,vec3(1.,.97,.93),smoothstep(.58,.62,k)*.6);return c;}
vec3 shadeAt(vec2 p){vec4 c=texture(uC,p);float d=texture(uD,p).r;if(d>.99999)return sky(p);return c.rgb;}
vec3 kuwa(vec2 p,float id){vec3 best=vec3(0.);float mv=1e9;for(int s=0;s<4;s++){vec2 g=vec2(s%2==0?1.:-1.,s<2?1.:-1.);vec3 m=vec3(0.),q=vec3(0.);float w=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec2 t=p+g*vec2(float(i),float(j))*uPx*uK;if(abs(texture(uN,t).a-id)>.002)continue;vec3 c=texture(uC,t).rgb;m+=c;q+=c*c;w+=1.;}if(w<3.)continue;m/=w;q=q/w-m*m;float r=q.r+q.g+q.b;if(r<mv){mv=r;best=m;}}return mv>1e8?texture(uC,p).rgb:best;}
void main(){vec2 p=v,wp=(v/uPx)*uDk+uOrg;vec4 c=texture(uC,p),n=texture(uN,p);float d0=texture(uD,p).r;bool bg=d0>.99999;
 if(bg&&uWater>0.&&p.y<uWater){float k=(uWater-p.y);vec2 q=vec2(p.x+(ns(vec2(p.x*9.,p.y*90.-uT*.5))-.5)*.018*(.4+k*4.)+sin(p.y*210.+uT*1.3)*.0022,uWater+k*1.06+.004);vec3 r=shadeAt(q);r=mix(r,shadeAt(q+vec2(0.,.012)),.5);r=mix(r*vec3(.86,.96,1.),vec3(.22,.62,.82),clamp(.12+k*1.3,0.,.8));r+=smoothstep(.72,.9,ns(vec2(p.x*12.,p.y*130.-uT*.35)))*.06;o=vec4(r,1.);return;}
 if(!bg&&uK>0.&&c.a>.99)c.rgb=kuwa(p,n.a);
 float z=bg?1e4:Z(p),e=0.,cov=bg?0.:1.;vec3 N=n.xyz*2.-1.;float wv=uW*(.72+.75*ns(wp*1.9)),eo=0.,ei=0.;vec2 jt=vec2(ns(wp*2.6),ns(wp*2.6+9.))*uPx*uW*.9;
 for(int i=0;i<20;i++){float a=float(i)*.7854+(i>7?.39:0.),rr=i<8?1.:i<16?.55:.28;vec2 o=vec2(cos(a),sin(a))*uPx*wv*rr,q=p+o;vec4 m=texture(uN,q);float dq=texture(uD,q).r;bool qb=dq>.99999;if(bg){if(!qb){eo=1.;cov=1.;}continue;}if(qb){eo=max(eo,1.);continue;}
  float zq=Zd(dq),dz=zq-z;if(abs(m.a-n.a)>.002){if(rr<.6||dz<-.25)eo=max(eo,.8+.2*smoothstep(.1,.5,abs(dz)));}else if(rr<.9){float k=dot(N,m.xyz*2.-1.);ei=max(ei,max(smoothstep(.55,.2,k)*.8,smoothstep(.45,.9,abs(dz))*.9));}}
 e=max(eo,ei)*uInk;vec3 col=bg?sky(p):c.rgb;
 if(!bg){float ao=0.,rot=.4;for(int i=0;i<12;i++){float a=float(i)*2.39996+rot,r=uR*(.12+.88*float(i+1)/12.);vec2 q=vec2(cos(a),sin(a))*uPx*r;float s=(z-min(Z(p+q),z+9.))+(z-min(Z(p-q),z+9.));ao+=clamp((s-.07)*.95,0.,1.)*smoothstep(4.,.9,s);}ao=smoothstep(.05,.42,ao/12.*c.a+.03*(ns(wp*3.)-.5));col*=mix(vec3(1.),mix(vec3(.66,.44,.5),vec3(.42,.3,.5),uNite),ao*.66);}
 vec3 ik=mix(vec3(.24,.11,.1),vec3(.1,.04,.1),uNite),ink=bg?ik:mix(col*.25,ik,.75);col=mix(col,ink,e);
 if(uIcon>0.){o=vec4(col*cov,cov);return;}
 vec2 w=v-.5;col*=1.-uVig*dot(w,w)*1.1;col=mix(col,col*col*(3.-2.*col),.3);float l=dot(col,vec3(.3,.6,.1));col=mix(vec3(l),col,1.02);col=mix(col,vec3(.1,.13,.36),uDim);o=vec4(col,1.);}`,
GL_V=`#version 300 es
layout(location=0)in vec4 aQ;layout(location=1)in vec4 aC;layout(location=2)in vec4 aE;uniform mat4 uVP;uniform vec3 uRt,uUp;out vec2 u;out vec4 c;flat out float k;out vec4 s;out float dt;
const vec2 Q[6]=vec2[6](vec2(-1,-1),vec2(1,-1),vec2(-1,1),vec2(1,-1),vec2(1,1),vec2(-1,1));void main(){vec2 q=Q[gl_VertexID];
 u=q;c=aC;k=aE.x;dt=aE.z;float a=aE.y;vec2 r=mat2(cos(a),sin(a),-sin(a),cos(a))*q*aQ.w;gl_Position=uVP*vec4(aQ.xyz+uRt*r.x+uUp*r.y,1.);s=gl_Position;}`,
GL_F=`#version 300 es
precision highp float;in vec2 u;in vec4 c,s;in float dt;flat in float k;out vec4 o;uniform sampler2D uD;uniform vec2 uNF;
void main(){float l=length(u),a=0.;vec3 col=c.rgb;if(k<.5){a=max(1.-l,0.);a*=a;}else if(k<1.5){vec2 q=abs(u);a=max(0.,1.-(sqrt(q.x)+sqrt(q.y))*1.05)*3.+max(0.,1.-l*3.)*.8;}else if(k<2.5){a=smoothstep(.12,0.,abs(l-.82));}else if(k<3.5){a=smoothstep(1.,.3,l)*.55;}else{float r=smoothstep(.1,0.,abs(l-.88))+smoothstep(1.,.7,l)*.16+smoothstep(.22,.05,length(u-vec2(-.38,.42)))*.9;a=r*step(l,1.);}
 a=clamp(a,0.,1.)*c.a;if(dt>.5){vec2 p=s.xy/s.w*.5+.5;float d=texture(uD,p).r,z=uNF.x+d*(uNF.y-uNF.x),y=uNF.x+(s.z/s.w*.5+.5)*(uNF.y-uNF.x);a*=smoothstep(-.9,.3,z-y+.7);}
 o=vec4(col*a,(k>2.5&&k<3.5)?a:0.);}`,
AA_F=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D uC;uniform vec2 uPx;float L(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){vec3 m=texture(uC,v).rgb;float a=L(texture(uC,v+vec2(-1,-1)*uPx).rgb),b=L(texture(uC,v+vec2(1,-1)*uPx).rgb),c=L(texture(uC,v+vec2(-1,1)*uPx).rgb),d=L(texture(uC,v+uPx).rgb),l=L(m),mn=min(l,min(min(a,b),min(c,d))),mx=max(l,max(max(a,b),max(c,d)));if(mx-mn<.05){o=vec4(m,1);return;}
 vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float r=max((a+b+c+d)*.03,.008),q=1./(min(abs(g.x),abs(g.y))+r);g=clamp(g*q,-6.,6.)*uPx;vec3 A=.5*(texture(uC,v+g*-.1667).rgb+texture(uC,v+g*.1667).rgb),B=A*.5+.25*(texture(uC,v+g*-.5).rgb+texture(uC,v+g*.5).rgb);float k=L(B);o=vec4(k<mn||k>mx?A:B,1);}`;
const HEX=c=>[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255];
class Engine{
 constructor(cv){this.cv=cv;const gl=this.gl=cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance'});if(!gl)throw new Error('webgl2');
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o)+s.slice(0,90));return o},
  pr=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a.replace('[0]','')]=gl.getUniformLocation(p,a)}return{p,u}};
  this.geo=pr(GEO_V,GEO_F);this.shp=pr(SH_V,SH_F);this.comp=pr(FS_V,COMP_F);this.gls=pr(GL_V,GL_F);this.aa=pr(FS_V,AA_F);this.nil=gl.createVertexArray();
  /* 光のつぶ用 */
  this.gv=gl.createVertexArray();this.gb=gl.createBuffer();gl.bindVertexArray(this.gv);gl.bindBuffer(gl.ARRAY_BUFFER,this.gb);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(i,1)}gl.bindVertexArray(null);
  /* 影 */
  this.st=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.st);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,2048,2048);this.par(gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);this.sf=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.sf);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.st,0);gl.drawBuffers([gl.NONE]);
  this.rt={};this.tex=null}
 par(f){const gl=this.gl;for(const[a,b]of[['MIN_FILTER',f],['MAG_FILTER',f],['WRAP_S',gl.CLAMP_TO_EDGE],['WRAP_T',gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+a],b)}
 atlas(c){const gl=this.gl,t=this.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);this.par(gl.LINEAR);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LOD,3)}
 mesh(k){const gl=this.gl,v=gl.createVertexArray();gl.bindVertexArray(v);const B=(l,d,n,t,nm)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,t,nm,0,0);return b},
  bs=[B(0,new Float32Array(k.p),3,gl.FLOAT,false),B(1,new Int8Array(k.n),4,gl.BYTE,true),B(2,new Uint8Array(k.c),4,gl.UNSIGNED_BYTE,true),B(3,new Uint8Array(k.x),4,gl.UNSIGNED_BYTE,false),B(4,new Float32Array(k.u),2,gl.FLOAT,false)],ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(k.i),gl.STATIC_DRAW);gl.bindVertexArray(null);
  let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<k.p.length;i++){const a=i%3;if(k.p[i]<lo[a])lo[a]=k.p[i];if(k.p[i]>hi[a])hi[a]=k.p[i]}return{v,n:k.i.length,bs,ib,lo,hi,m:M4.id(),on:1}}
 target(n,w,h){const o=this.rt[n];if(o&&o.w===w&&o.h===h)return o;const gl=this.gl;if(o){o.t.forEach(t=>gl.deleteTexture(t));gl.deleteTexture(o.d);gl.deleteTexture(o.ct);gl.deleteFramebuffer(o.f);gl.deleteFramebuffer(o.cf)}
  const T=(f,fi)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,f,w,h);this.par(fi);return t},r={w,h,t:[T(gl.RGBA8,gl.LINEAR),T(gl.RGBA8,gl.NEAREST)],d:T(gl.DEPTH_COMPONENT24,gl.NEAREST),ct:T(gl.RGBA8,gl.LINEAR)};
  r.f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,r.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,r.t[0],0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,r.t[1],0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,r.d,0);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);
  r.cf=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,r.cf);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,r.ct,0);return this.rt[n]=r}
 shadow(ms,env){const gl=this.gl,S=env.shBox||[13,6,17,62],c=[S[0],S[1],S[2]],d=V.norm(env.keyD);this.sm=M4.mul(M4.ortho(S[3],S[3],1,120),M4.look(V.add(c,V.mul(d,60)),c));gl.bindFramebuffer(gl.FRAMEBUFFER,this.sf);gl.viewport(0,0,2048,2048);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(this.shp.p);gl.uniformMatrix4fv(this.shp.u.uVP,false,this.sm);for(const m of ms){if(!m.on||m.nosh)continue;gl.uniformMatrix4fv(this.shp.u.uM,false,m.m);gl.bindVertexArray(m.v);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)}}
 /* cam={vp,eye,near,far,rt,up}  o={w,h,line,ao,env,glows,time,icon,dbg} */
 draw(ms,cam,o){const gl=this.gl,e=o.env,R=this.target(o.icon?'icon':'main',o.w,o.h),g=this.geo.u;gl.bindFramebuffer(gl.FRAMEBUFFER,R.f);gl.viewport(0,0,o.w,o.h);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.clearBufferfv(gl.COLOR,0,[0,0,0,0]);gl.clearBufferfv(gl.COLOR,1,[.5,.5,.5,0]);gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.useProgram(this.geo.p);gl.uniformMatrix4fv(g.uVP,false,cam.vp);gl.uniformMatrix4fv(g.uSM,false,this.sm||M4.id());gl.uniform3fv(g.uEye,cam.d||cam.eye);gl.uniform1f(g.uArt,1);gl.uniform3fv(g.uAmbU,e.ambU);gl.uniform3fv(g.uAmbD,e.ambD);gl.uniform3fv(g.uKeyC,e.keyC);gl.uniform3fv(g.uKeyD,V.norm(e.keyD));gl.uniform1i(g.uDbg,o.dbg||0);gl.uniform1f(g.uSh,o.icon?0:1);
  const ls=e.lights||[],n=Math.min(NL,ls.length),A=new Float32Array(NL*4),C=new Float32Array(NL*3),t=o.time||0;for(let i=0;i<n;i++){const l=ls[i],k=1+.07*Math.sin(t*7+l.f*5)+.05*Math.sin(t*12.7+l.f*3);A.set([l.p[0],l.p[1],l.p[2],l.r],i*4);C.set(l.c.map(v=>v*k),i*3)}gl.uniform4fv(g.uL,A);gl.uniform3fv(g.uLC,C);gl.uniform1i(g.uNL,n);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.st);gl.uniform1i(g.uShadow,1);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.tex);gl.uniform1i(g.uTex,0);
  ms.forEach((m,i)=>{if(!m.on)return;gl.uniformMatrix4fv(g.uM,false,m.m);gl.uniform1f(g.uIdAdd,m.add||0);gl.uniform1f(g.uFlash,m.flash||0);gl.uniform3fv(g.uTint,m.tint||[1,1,1]);if(m.tex||this._lt){gl.bindTexture(gl.TEXTURE_2D,m.tex||this.tex);this._lt=m.tex}gl.bindVertexArray(m.v);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)});
  if(o.dbg)return R;
  gl.bindFramebuffer(gl.FRAMEBUFFER,R.cf);gl.disable(gl.DEPTH_TEST);const c=this.comp.u,b=(i,t,u)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u,i)};gl.useProgram(this.comp.p);b(0,R.t[0],c.uC);b(1,R.t[1],c.uN);b(2,R.d,c.uD);gl.uniform2f(c.uPx,1/o.w,1/o.h);gl.uniform2f(c.uNF,cam.near,cam.far);gl.uniform1f(c.uW,o.line);gl.uniform1f(c.uK,o.kuwa??1.5);gl.uniform1f(c.uDk,o.dk||.008);gl.uniform2fv(c.uOrg,o.org||[0,0]);gl.uniform1f(c.uR,o.ao);gl.uniform1f(c.uT,t%1000);gl.uniform1f(c.uIcon,o.icon?1:0);gl.uniform1f(c.uWater,e.water||0);gl.uniform1f(c.uInk,e.ink??1);gl.uniform1f(c.uVig,e.vig??.9);gl.uniform1f(c.uDim,o.dim||0);gl.uniform1f(c.uNite,e.nite||0);gl.uniform2fv(c.uPar,cam.par||[0,0]);gl.uniform3fv(c.uSky0,e.sky[0]);gl.uniform3fv(c.uSky1,e.sky[1]);gl.uniform3fv(c.uSky2,e.sky[2]);gl.bindVertexArray(this.nil);gl.drawArrays(gl.TRIANGLES,0,3);
  if(o.icon)return R;
  const G=o.glows;if(G&&G.length){const q=this.gls.u;gl.useProgram(this.gls.p);gl.uniformMatrix4fv(q.uVP,false,cam.vp);gl.uniform3fv(q.uRt,cam.rt);gl.uniform3fv(q.uUp,cam.up);gl.uniform2f(q.uNF,cam.near,cam.far);b(0,R.d,q.uD);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(this.gv);gl.bindBuffer(gl.ARRAY_BUFFER,this.gb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(G),gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLES,0,6,G.length/12);gl.disable(gl.BLEND)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,this.cv.width,this.cv.height);gl.useProgram(this.aa.p);b(0,R.ct,this.aa.u.uC);gl.uniform2f(this.aa.u.uPx,1/o.w,1/o.h);gl.bindVertexArray(this.nil);gl.drawArrays(gl.TRIANGLES,0,3);return R}
 /* 立体を1つだけ描いて、透明な絵にする（トレイやメニューの絵） */
 icon(ms,px,env,yaw=.45,pitch=.35,zoom=1){const gl=this.gl,S=px*2;let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const m of ms)for(let i=0;i<8;i++){const p=M4.pt(m.m,i&1?m.hi[0]:m.lo[0],i&2?m.hi[1]:m.lo[1],i&4?m.hi[2]:m.lo[2]);for(let a=0;a<3;a++){lo[a]=Math.min(lo[a],p[a]);hi[a]=Math.max(hi[a],p[a])}}
  const c=V.mul(V.add(lo,hi),.5),d=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)],v0=M4.look(V.add(c,d),c);let ex=.01;for(let i=0;i<8;i++){const q=M4.pt(v0,i&1?hi[0]:lo[0],i&2?hi[1]:lo[1],i&4?hi[2]:lo[2]);ex=Math.max(ex,Math.abs(q[0]),Math.abs(q[1]))}
  const H=ex*2.02/zoom,D=H/2/Math.tan(.16),eye=V.add(c,V.mul(d,D)),near=D*.5,far=D*1.6,cam={vp:M4.mul(M4.ortho(H,H,near,far),M4.look(eye,c)),eye,near,far,d};
  const R=this.draw(ms,cam,{w:S,h:S,line:S/110,ao:S/16,env,icon:1,time:0}),a=new Uint8ClampedArray(S*S*4);gl.bindFramebuffer(gl.FRAMEBUFFER,R.cf);gl.readPixels(0,0,S,S,gl.RGBA,gl.UNSIGNED_BYTE,a);
  const A=document.createElement('canvas');A.width=A.height=S;const x=A.getContext('2d'),im=x.createImageData(S,S);for(let y=0;y<S;y++)im.data.set(a.subarray((S-1-y)*S*4,(S-y)*S*4),y*S*4);x.putImageData(im,0,0);const B=document.createElement('canvas');B.width=B.height=px;const z=B.getContext('2d');z.imageSmoothingQuality='high';z.drawImage(A,0,0,px,px);return B.toDataURL()}
}
/* 光のつぶを1つ足す。形 0:ぼんやり 1:十字の星 2:輪 3:けむり 4:シャボン玉 */
const spark=(G,p,s,c,a=1,k=0,r=0,z=1)=>{G.push(p[0],p[1],p[2],s,(c>>16&255)/255,(c>>8&255)/255,(c&255)/255,a,k,r,z,0)};
