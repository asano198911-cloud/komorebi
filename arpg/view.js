/* 描画とカメラ（WebGL）。座標は CSS px。世界は x=右 y=上 z=奥 */
(() => {
const D = LS.D, cl = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
const V = LS.view = { W: 390, VH: 844, H: 693, y0: 75, dpr: 2, t: 0, cam: { x: 0, y: 5.6, z: -14, p: .36, f: .7, hc: .3 }, sh: 0, zoom: 1, sky: 0, skyC: [1, 1, 1], skyA: 1, night: 0, sun: [-.16, .2], sunA: 1, flash: null, calm: 1 };
let gl, pb, pf, buf, N = 0, tex = null, data, MAX = 5200, uB, uF, T = {}, FM, SM, vbF, ok = true;
const VS = 'attribute vec2 p;attribute vec2 u;attribute vec4 c;attribute float w;uniform vec2 r;varying vec2 U;varying vec4 K;varying float F;void main(){U=u;K=c;F=w;gl_Position=vec4(p.x/r.x*2.-1.,1.-p.y/r.y*2.,0.,1.);}';
const FS = 'precision mediump float;varying vec2 U;varying vec4 K;varying float F;uniform sampler2D t;void main(){vec4 a=texture2D(t,U);gl_FragColor=vec4(mix(a.rgb*K.rgb,a.aaa,F)*1.,a.a)*vec4(1.,1.,1.,K.a);}';
const BVS = 'attribute vec2 p;varying vec2 q;void main(){q=p;gl_Position=vec4(p,0.,1.);}';
/* 背景：0=砂漠 1=宇宙 2=光の放射 3=横の一閃 4=砂漠を見下ろす青い空間 */
const BFS = `precision highp float;varying vec2 q;uniform vec2 r;uniform vec3 C;uniform vec4 P;uniform float m,t,sa,ng;uniform vec2 sun;uniform vec3 col;uniform sampler2D n;
float N(vec2 p){return texture2D(n,p).r;}
float dune(float a,float s,float o){return .5+.28*sin(a*s+o)+.16*sin(a*s*2.3+o*1.7)+.06*sin(a*s*5.1+o*3.);}
void main(){vec2 s=vec2((q.x*.5+.5)*r.x,(.5-q.y*.5)*r.y);vec3 o;
if(m<.5){vec2 d=vec2(s.x-P.x,P.y-s.y)/P.z;float cp=cos(P.w),sp=sin(P.w);vec3 R=normalize(vec3(d.x,d.y*cp-sp,d.y*sp+cp));float az=atan(R.x,R.z)+C.x*.012;
 float up=R.y;vec3 sky=mix(vec3(.45,.56,.86),vec3(.05,.13,.62),smoothstep(0.,.2,up));sky=mix(sky,vec3(.015,.03,.3),smoothstep(.12,.75,up));
 vec2 sd=vec2(atan(R.x,R.z)-sun.x,asin(clamp(R.y,-1.,1.))-sun.y);float sl=length(sd),an=atan(sd.y,sd.x);float ray=pow(abs(sin(an*4.+.4)),26.)*.55+pow(abs(sin(an*3.)),60.)*.4;
 sky+=sa*(vec3(1.,.96,.85)*(.0016/(sl*sl+.0006))+vec3(.5,.7,1.)*ray*.05/(sl+.05)+vec3(.35,.5,1.)*exp(-sl*6.)*.5);
 float h2=.012+.055*dune(az,3.1,1.2),h1=-.01+.05*dune(az,2.2,4.);
 o=sky;if(up<h2){float l=smoothstep(h2-.05,h2,up);o=mix(vec3(.5,.24,.13),vec3(.93,.6,.33),l*(.55+.45*sin(az*9.+up*60.)));o=mix(o,vec3(.72,.5,.52),.3);}
 if(up<h1){float l=(h1-up)*16.;o=mix(vec3(.95,.58,.24),vec3(.56,.25,.1),clamp(l+.25*sin(az*14.+up*90.),0.,1.));}
 if(up<-.012){float k=-C.y/R.y;vec2 w=C.xz+R.xz*k;float a=N(w*.018),b=N(w*.071+.3),big=N(w*.0065+.1);float fade=exp(-k*.028);
  float rip=sin(w.y*5.2+a*17.+w.x*.7+b*3.)*.5+.5;float l=.42+(a-.5)*.75+(big-.5)*.9+(rip-.5)*.34*fade+(b-.5)*.4*fade;
  vec3 g=mix(vec3(.47,.2,.07),vec3(.9,.49,.18),clamp(l,0.,1.));g=mix(g,vec3(1.,.74,.4),smoothstep(.72,1.15,l)*.8);g+=vec3(1.,.8,.5)*pow(rip,9.)*.09*fade;
  float hz=1.-exp(-max(k-14.,0.)*.02);g=mix(g,vec3(.92,.56,.28),clamp(hz,0.,.85));o=mix(g,o,smoothstep(-.035,-.012,up));}
 if(ng>0.){if(up<h2){float lm=dot(o,vec3(.35,.5,.15));o=mix(o,mix(vec3(.05,.08,.22),vec3(.5,.62,1.),smoothstep(.16,.86,lm)),ng);}else{vec2 sp=vec2(az*26.,up*34.),c=floor(sp),h=fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*437.585);float e=fract(h.x*7.+h.y*13.);
  vec3 nk=mix(vec3(.12,.2,.46),vec3(.012,.02,.1),smoothstep(0.,.55,up))+step(.6,e)*smoothstep(.1,0.,length(fract(sp)-.2-h*.6))*(.3+e)*vec3(.8,.9,1.);nk+=vec3(.12,.08,.3)*N(vec2(az*.3,up*.5+az*.1))*.6;
  vec2 md=sd*vec2(cos(asin(clamp(R.y,-1.,1.))),1.);float ml=length(md),mr=.06;float cr=N(md*2.6+.37),c2=N(md*7.+.1);vec3 mo=mix(vec3(.62,.68,.84),vec3(1.,.99,.94),smoothstep(.34,.62,cr*.7+c2*.3))*(1.-.45*smoothstep(-.02,.07,dot(md,vec2(.7,-.7))))*(1.-.25*smoothstep(.6,1.,ml/mr));nk=mix(nk,mo,sa*smoothstep(mr,mr-.004,ml));nk+=sa*vec3(.35,.5,1.)*exp(-sl*6.)*.5*smoothstep(mr-.004,mr+.004,ml);o=mix(o,nk,ng);}}
}else if(m<1.5){vec2 u=(s-vec2(r.x*.5,r.y*.3))/r.x;float st=0.;for(int i=0;i<2;i++){float k=i==0?26.:60.;vec2 g=u*k,c=floor(g),h=fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*437.585);float e=fract(h.x*7.+h.y*13.);st+=step(.72,e)*smoothstep(.13,0.,length(fract(g)-.2-h*.6))*(.35+e)*(.7+.3*sin(t*3.+e*90.));}o=vec3(.005,.008,.03)+st*vec3(.8,.9,1.);o+=vec3(.1,.06,.3)*N(u*.6+t*.004)*.7;
 float d=length(u-vec2(0.,1.55))-1.32;o=mix(vec3(.02,.1,.3)+vec3(.1,.4,.7)*N(u*1.5+vec2(t*.01,0.))*.9,o,smoothstep(-.01,.01,d));o+=vec3(.2,.65,1.)*exp(-abs(d)*13.)*1.1;
}else if(m<2.5){vec2 u=(s-vec2(r.x*.5,r.y*.3))/r.x;float a=atan(u.y,u.x),l=length(u);float k=N(vec2(a*.9549*.5,t*.35-l*.12)),j=N(vec2(a*.9549*1.5+.3,t*.6-l*.2));o=col*(.16+.5*k*k+pow(j,5.)*2.6*smoothstep(.05,.7,l))+vec3(1.)*.05/(l*l*3.+.06);o*=sa;
}else if(m<3.5){float y=(s.y-r.y*.33)/r.y;float w=sa;float band=smoothstep(w,w*.55,abs(y+.012*N(vec2(s.x/r.x*.3+t*3.,.2))));float ln=pow(N(vec2(s.x/r.x*.12+t*2.6,y*3.4)),6.)*5.;o=vec3(clamp(band+ln*.5,0.,1.));
}else{vec2 u=(s-vec2(r.x*.5,r.y*.52))/r.x;float l=length(u*vec2(1.,1.9));o=mix(vec3(.35,.8,1.),vec3(.02,.06,.32),clamp(l*1.1,0.,1.));float c=N(u*.8+vec2(t*.05,-t*.16))*N(u*2.1-vec2(0.,t*.2));o+=vec3(.5,.85,1.)*c*1.1*col;}
gl_FragColor=vec4(o,1.);}`;
function prog(v, f) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); return p; }
function texture(src, near, rep) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); const f = near ? gl.NEAREST : gl.LINEAR, w = rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); return { t, w: src.width, h: src.height }; }
function noise() {   // つなぎ目のない模様
  const S = 256, a = new Float32Array(S * S); let amp = 1, tot = 0;
  for (let c = 8; c <= 128; c *= 2) { const g = Array.from({ length: c * c }, Math.random), at = (x, y) => g[(y % c) * c + x % c], sm = t => t * t * (3 - 2 * t); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const fx = x * c / S, fy = y * c / S, ix = fx | 0, iy = fy | 0, u = sm(fx - ix), v = sm(fy - iy); a[y * S + x] += amp * mix(mix(at(ix, iy), at(ix + 1, iy), u), mix(at(ix, iy + 1), at(ix + 1, iy + 1), u), v); } tot += amp; amp *= .55; }
  const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), d = x.createImageData(S, S); for (let i = 0; i < S * S; i++) { const v = cl((a[i] / tot - .5) * 1.7 + .5, 0, 1) * 255; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; } x.putImageData(d, 0, 0); return c;
}
let src = null;
function setup() {
  pb = prog(BVS, BFS); pf = prog(VS, FS); buf = gl.createBuffer(); vbF = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbF); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const ib = gl.createBuffer(), ix = new Uint16Array(MAX * 6); for (let i = 0; i < MAX; i++) ix.set([0, 1, 2, 2, 1, 3].map(k => k + i * 4), i * 6); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, MAX * 4 * 9 * 4, gl.DYNAMIC_DRAW); data = new Float32Array(MAX * 4 * 9);
  uB = {}; for (const k of ['r', 'C', 'P', 'm', 't', 'sa', 'sun', 'col', 'n', 'ng']) uB[k] = gl.getUniformLocation(pb, k); uF = { r: gl.getUniformLocation(pf, 'r'), t: gl.getUniformLocation(pf, 't') };
  T.spr = texture(src.s.cv, 1); T.bg = {}; if (src.s.soft) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); if (src.s.ult) { T.ult = texture(src.s.ult, 1); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); } for (const k in src.s.map) { const p = src.s.map[k].pic; if (p && LS.pic[p] && !T.bg[p] && !p.startsWith('c-')) T.bg[p] = texture(LS.pic[p], 0); } T.fx = texture(src.f.cv, 0); T.n = texture(src.n, 0, 1); SM = src.s.map; FM = src.f.map; gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
}
V.init = cv => { V.cv = cv; gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw Error('WebGLが使えません'); src = { s: LS.buildSprites(), f: LS.fx.build(), n: noise() }; setup(); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); ok = false; }); cv.addEventListener('webglcontextrestored', () => { setup(); ok = true; }); V.sprites = src.s; };
/* 必殺技の i コマめ。絵がなければ alt を使う */
/* 8コマの絵があれば n 番め、なければ前の4コマ */ V.ult8 = (id, n, alt) => SM[id + 'U' + n] ? 'U' + n : alt;
V.ultPose = (id, i, alt) => SM[id + 'ult' + i] ? 'ult' + i : alt;
V.size = (W, VH, H, y0, dpr) => { Object.assign(V, { W, VH, H, y0, dpr }); V.cv.width = Math.round(W * dpr); V.cv.height = Math.round(VH * dpr); };
function flush() { if (!N) return; gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, N * 36)); gl.bindTexture(gl.TEXTURE_2D, tex.t); gl.drawElements(gl.TRIANGLES, N * 6, gl.UNSIGNED_SHORT, 0); N = 0; }
V.flush = flush;
/* 4すみを直接わたす。add=1 で光を足す描き方 */
function quad(t, m, x0, y0, x1, y1, x2, y2, x3, y3, r, g, b, a, add, fl, flip) {
  if (t !== tex || N >= MAX) { flush(); tex = t; } const i = N++ * 36, u0 = m.x / t.w, u1 = (m.x + m.w) / t.w, v0 = m.y / t.h, v1 = (m.y + m.h) / t.h, A = add ? 0 : a; r *= a; g *= a; b *= a; fl = fl || 0; if (fl) { r = mix(r, a, 0); } const L = flip ? u1 : u0, Rr = flip ? u0 : u1;
  data.set([x0, y0, L, v0, r, g, b, A, fl, x1, y1, Rr, v0, r, g, b, A, fl, x2, y2, L, v1, r, g, b, A, fl, x3, y3, Rr, v1, r, g, b, A, fl], i);
}
/* 中心・大きさ・回転で置く。ax, ay は絵の中の基準点(0〜1) */
V.spr = (name, x, y, w, h, o = {}) => { const fx = FM[name], m = fx || SM[name]; if (!m || m.pic && !T.bg[m.pic] && !LS.pic[m.pic]) return; const ax = o.ax ?? .5, ay = o.ay ?? .5, c = Math.cos(o.rot || 0), s = Math.sin(o.rot || 0), l = -w * ax, r = w * (1 - ax), t = -h * ay, b = h * (1 - ay), K = o.c || [1, 1, 1];
  quad(fx ? T.fx : m.pic ? T.bg[m.pic] || (T.bg[m.pic] = texture(LS.pic[m.pic], 0)) : m.ult ? T.ult : T.spr, m, x + l * c - t * s, y + l * s + t * c, x + r * c - t * s, y + r * s + t * c, x + l * c - b * s, y + l * s + b * c, x + r * c - b * s, y + r * s + b * c, K[0], K[1], K[2], o.a ?? 1, o.add, o.fl, o.flip); };
/* 駒：基準点は足元 */
V.pix = (name, x, y, s, o = {}) => { const m = SM[name]; if (!m) return; let ax = m.ax / m.w; if (m.k) { s *= m.k; const fp = !!o.flip !== !!m.fl, r = (o.rot || 0) + (o.flip ? -m.rot : m.rot); return V.spr(name, x, y - m.dy * s, m.w * s * m.sx, m.h * s * m.sy, { ...o, flip: fp, rot: r, ax: fp ? 1 - ax : ax, ay: m.ay / m.h }); } V.spr(name, x, y, m.w * s, m.h * s, { ...o, ax: o.flip ? 1 - ax : ax, ay: m.ay / m.h }); };
V.line = (name, x0, y0, x1, y1, w, c, a, add = 1) => { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2, m = FM[name]; quad(T.fx, m, x0 + nx, y0 + ny, x1 + nx, y1 + ny, x0 - nx, y0 - ny, x1 - nx, y1 - ny, c[0], c[1], c[2], a, add); };
V.rect = (x, y, w, h, c, a = 1, add) => V.spr('dot', x, y, w, h, { ax: 0, ay: 0, c, a, add });
/* 世界 → 画面。返り値の s は 1単位の px */
let cp = 1, sp = 0, shx = 0, shy = 0;
V.proj = (x, y, z) => { const c = V.cam, dx = x - c.x, dy = y - c.y, dz = z - c.z, zc = Math.max(.4, dz * cp - dy * sp), yc = dy * cp + dz * sp, s = c.f * V.H * V.zoom / zc; return { x: V.W / 2 + dx * s + shx, y: V.y0 + c.hc * V.H - yc * s + shy, s, d: zc }; };
/* 床にはりついた絵 */
V.flat = (name, x, z, r, o = {}) => { const a = o.rot || 0, c = Math.cos(a) * r, s = Math.sin(a) * r, rz = o.rz || 1, p = [[-c - s, (c - s)], [c - s, (c + s)], [-c + s, (-c - s)], [c + s, (s - c)]].map(q => V.proj(x + q[0], o.y || 0, z + q[1] * rz)), K = o.c || [1, 1, 1]; quad(T.fx, FM[name], p[0].x, p[0].y, p[1].x, p[1].y, p[2].x, p[2].y, p[3].x, p[3].y, K[0], K[1], K[2], o.a ?? 1, o.add); };
V.begin = dt => {
  if (!ok) return false; V.t += dt; const c = V.cam; cp = Math.cos(c.p); sp = Math.sin(c.p); V.sh = Math.max(0, V.sh - dt * (V.sh * 5 + 4)); shx = (Math.random() - .5) * V.sh * V.calm; shy = (Math.random() - .5) * V.sh * V.calm;
  gl.viewport(0, 0, V.cv.width, V.cv.height); gl.useProgram(pb); gl.bindBuffer(gl.ARRAY_BUFFER, vbF); for (let i = 1; i < 4; i++) gl.disableVertexAttribArray(i); const l = gl.getAttribLocation(pb, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  gl.uniform2f(uB.r, V.W, V.VH); gl.uniform3f(uB.C, c.x, c.y, c.z); gl.uniform4f(uB.P, V.W / 2 + shx, V.y0 + c.hc * V.H + shy, c.f * V.H * V.zoom, c.p); gl.uniform1f(uB.m, V.sky); gl.uniform1f(uB.t, V.t % 1000); gl.uniform1f(uB.sa, V.sky ? V.skyA : V.sunA); gl.uniform1f(uB.ng, V.night); gl.uniform2f(uB.sun, ...V.sun); gl.uniform3f(uB.col, ...V.skyC); gl.bindTexture(gl.TEXTURE_2D, T.n.t); gl.uniform1i(uB.n, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.useProgram(pf); gl.bindBuffer(gl.ARRAY_BUFFER, buf); [['p', 2, 0], ['u', 2, 8], ['c', 4, 16], ['w', 1, 32]].forEach(([k, n, o]) => { const a = gl.getAttribLocation(pf, k); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, n, gl.FLOAT, false, 36, o); }); gl.uniform2f(uF.r, V.W, V.VH); gl.uniform1i(uF.t, 0); N = 0; tex = T.fx; return true;
};
/* その場所の1枚絵の名前。まだ絵がない場所は、夜なら月の絵、昼なら砂漠の絵（それもなければ、プログラムの景色のまま） */
V.place = (p, night) => ['bg-' + p, night ? 'bg-moon' : 'bg-sand'].find(n => LS.pic[n]);
/* 1枚絵の背景。画面いっぱいに広げ、pan(0〜1)で横にゆっくり動かす */
V.photo = (n, pan = .5) => { const i = LS.pic[n]; if (!i) return; const t = T.bg[n] || (T.bg[n] = texture(i, 0)), k = Math.min(i.width / V.W, i.height / V.VH), w = V.W * k, h = V.VH * k; quad(t, { x: (i.width - w) * pan, y: (i.height - h) / 2, w, h }, 0, 0, V.W, 0, 0, V.VH, V.W, V.VH, 1, 1, 1, 1); };
/* 面をこまかく分けて、立体の上にはる。f(u,v) は世界の位置 */
V.mesh = (key, cv, nx, ny, f, a = 1, k = 1) => { const t = T.bg[key] || (T.bg[key] = texture(cv, 0)), P = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) P.push(V.proj(...f(i / nx, j / ny))); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = j * (nx + 1) + i, p = [P[q], P[q + 1], P[q + nx + 1], P[q + nx + 2]]; if (p.some(e => e.d <= .41)) continue; quad(t, { x: i / nx * t.w, y: j / ny * t.h, w: t.w / nx, h: t.h / ny }, p[0].x, p[0].y, p[1].x, p[1].y, p[2].x, p[2].y, p[3].x, p[3].y, k, k, k, a); } };
V.end = () => { if (V.flash) { const f = V.flash; V.rect(0, 0, V.W, V.VH, f.c, cl(f.a, 0, 1) * (V.calm < 1 ? .3 : 1)); } flush(); };

/* ---- 戦場を描く ---- */
const PXU = .0385, GLOW = { solfe: [1, .88, .3], dolce: [1, .38, .16], aria: [1, .95, .66], grave: [.45, .8, 1] }; for (const id of D.CAST) GLOW[id] = LS.hex(D.EL[D.UNITS[id].el].c).map(v => v / 255);
const SIDE = [[1, .3, .2], [.25, .55, 1]], glow = V.glow = (b, u) => b.duel ? SIDE[b.isMine(u) !== b.def ? 0 : 1] : GLOW[u.id];   // 対戦では、攻撃側が赤、防衛側が青
V.follow = (b, dt, snap) => { if (b.duel) return LS.arena.cam(b, dt, snap); const c = V.cam, u = b.me, t = b.target(u) || b.boss, big = t && t.boss, k = snap ? 1 : 1 - Math.exp(-dt * 4.5); const tx = cl(mix(u.x, t ? t.x : u.x, big ? .3 : .3), -7.5, 7.5), tz = mix(u.z, 1.5, .4) - 13.2; c.x = mix(c.x, tx, k); c.z = mix(c.z, tz, k); c.y = mix(c.y, 5.5, k); c.p = mix(c.p, .36, k); c.f = .7; c.hc = mix(c.hc, .375, k); V.zoom = mix(V.zoom, 1, k); };
/* ボスの絵の名前と色。data.js の art で変える */
const ART = { b: 'boss', m: 'bossm', h: 'hand', f: 'fist', core: 74, eye: 1 }, art = V.art = f => f.d.art || (f.boss ? ART : { b: f.id + 'idle0', m: f.id + 'idle0', h: 'dot', f: 'dot', core: 0, eye: 0, k: 2.5 });
const mul = (a, b) => b ? a.map((v, i) => v * b[i]) : a;
function drawBoss(b, f, o) {
  const at = art(f), t = V.t, down = f.down > 0, dead = f.hp <= 0, by = (o.by || 0) + (down ? 2.7 : 4.7 + Math.sin(t * 1.3) * .22), a = f.act, tilt = down ? .16 : Math.sin(t * .8) * .02, c = mul(down ? [.62, .62, .74] : at.mad && f.ulted ? [1.25, .72, .72] : [1, 1, 1], at.tint), fl = f.flash > 0 ? .42 : 0, al = o.a ?? 1, sx = f.flash > 0 ? (Math.random() - .5) * .14 : 0, p = V.proj(f.x + sx, by, f.z), s = p.s * .0355;
  V.flat('glow', f.x, f.z, 4.2, { c: [0, 0, 0], a: .5 * al, rz: .5 });
  if (!down && !dead) { V.spr('glow', p.x, p.y, p.s * 13, p.s * 13, { c: f.ulted ? [1, .25, .15] : [.25, .6, 1], a: .32 * al, add: 1 }); if (a && a.k === 'pipe') V.spr('glow', p.x, p.y - p.s * 2, p.s * 14, p.s * 10, { c: [1, .7, .2], a: .5 * Math.sin(cl(a.t, 0, 1) * 3.1), add: 1 }); }
  V.pix(f.ulted ? at.m : at.b, p.x, p.y, s, { rot: tilt, fl, c, a: al }); if (!down && !dead) { const e = .5 + .3 * Math.sin(t * 5), q = s * 1, O = SM[at.b].core || [at.core, 20, -2]; V.spr('glow', p.x, p.y + O[0] * q, 60 * q, 60 * q, { c: f.ulted ? [1, .3, .2] : [.3, .9, 1], a: e, add: 1 }); if (at.eye) for (const k of [-1, 1]) V.spr('glow', p.x + k * O[1] * q, p.y + O[2] * q, 44 * q * (O[1] / 20), 26 * q * (O[1] / 20), { c: f.ulted ? [1, .3, .2] : [.3, .9, 1], a: e, add: 1 }); }
  f.hands.forEach((h, i) => { const sd = i ? 1 : -1; let hx = f.x + sd * 4.9, hy = (o.by || 0) + 3.4 + Math.sin(t * 1.6 + i * 2) * .3, hz = f.z - .8, fist = 0, rot = sd * -.12; if (down) { hy = 1.9; rot = sd * .5; } if (a && a.k === 'slam' && a.i === i) { const q = a.t; fist = 1; rot = 0; if (q < .85) { const k = 1 - Math.pow(1 - q / .85, 3); hx = mix(hx, a.x, k); hy = mix(hy, 5.6, k); hz = mix(hz, a.z, k); } else if (q < 1.05) { hx = a.x; hz = a.z; hy = mix(5.6, 1.1, Math.pow((q - .85) / .2, 2)); } else if (q < 1.4) { hx = a.x; hz = a.z; hy = 1.1; } else { const k = (q - 1.4) / .3; hx = mix(a.x, hx, k); hy = mix(1.1, hy, k); hz = mix(a.z, hz, k); } } else if (a && a.k === 'call') { hy += Math.sin(a.t * 2.6) * 2.4; rot = sd * .5; } else if (a && a.k === 'line') { hy += 1; rot = sd * 1.1; }
    h.fz = hz; h.draw = () => { const p = V.proj(hx, hy, hz); V.flat('glow', hx, hz, 1.5, { c: [0, 0, 0], a: .4 * al, rz: .6 }); V.pix(fist ? at.f : at.h, p.x, p.y, p.s * .03, { flip: i === 1, rot, fl, c, a: al }); }; });
}
/* 特技のコマ：ためる→出る→当たり→もどる。連続で切る技（rush）は、当たるたびにコマを変える */
const skillCel = a => { const s = a.sk, t = a.t / a.dur * s.dur; if (s.an === 'call') return t < s.from * .4 ? 0 : t < s.from ? 1 : t < s.from + (s.to - s.from) * .6 ? 2 : 3; if (t < s.from - .1) return 0; if (s.an === 'rush') return t > s.to ? 3 : 1 + (t * 11 | 0) % 3; return t < s.from + .02 ? 1 : t < s.to ? 2 : 3; };
V.unit = (b, u) => {
  const p = V.proj(u.x, u.y || 0, u.z), s = p.s * PXU;
  if (u.ally) { const n = LS.ANIM[u.an] || 1; let a = u.an; const sp = a === 'idle' ? 5 : a === 'run' ? 12 : a === 'spin' ? 18 : a === 'cast' ? 5 : 0; let i = sp ? (u.anT * sp | 0) % n : 0; if (a.startsWith('atk')) i = u.st === 'atk' ? cl(u.act.t / u.act.c[1] * 5.6 | 0, 0, 4) : u.act ? cl((u.act.t * 14 | 0) % 7, 1, 4) : 4; else if (a === 'skill') i = cl(u.act ? u.act.t * 12 | 0 : 0, 0, 3); else if (a === 'win') i = cl(u.anT * 3 | 0, 0, 2); if (u.st === 'atk' && a !== 'spin' && SM[u.id + a + 2]?.pic) { const t = u.act.t, H = u.act.c[2], h = H[0], e = H[2] ? H[1] : H.at(-1) + .07; i = t < h * .4 ? 0 : t < h * .85 ? 1 : t < e ? 2 : t < H.at(-1) + .13 ? 3 : 4; } /* コマの多い絵は、当たる瞬間に当たりのコマを出す */ if (u.st === 'skill' && u.act?.sk) { const k = 'sk' + (u.d.sk.indexOf(u.act.sk.fx) + 1); if (SM[u.id + k + 0]) { a = k; i = skillCel(u.act); const s = u.act.sk; if (s.an === 'call' && i === 1) p.y -= Math.sin(cl((u.act.t / u.act.dur * s.dur / s.from - .4) / .6, 0, 1) * Math.PI) * 1.1 * p.s; } } const g = glow(b, u); /* 受けた直後は身を守り、HPが少ないと膝をつく（見た目だけ） */ if (a === 'idle' && !b.over && !b.cut) { if (V.t - (u.gT || -9) < .38 && SM[u.id + 'guard0']) { a = 'guard'; i = 0; } else if (u.hp > 0 && u.hp < u.mhp * .3 && u.anT > .25 && SM[u.id + 'weak0']) { a = 'weak'; i = (V.t * 4 | 0) % 4; } }
    if (u.hp > 0) { const q = V.proj(u.x, .9 + (u.y || 0), u.z), f = .8 + .2 * Math.sin(V.t * 6 + u.i); V.spr('flame', p.x, p.y + 5, p.s * 2.5, p.s * 2.5 * f, { ay: .93, c: g, a: .3, add: 1 }); V.spr('glow', q.x, q.y, p.s * 3.2, p.s * 3.2, { c: g, a: .26, add: 1 }); }
    const sw = u.st === 'atk' && u.d.reach < 4 && i > 1 && i < 4, gh = sw || u.st === 'skill' && u.act && u.act.sk.mv !== 'stay'; if (gh) { u.tr = (u.tr || []).slice(-4); u.tr.push([u.x, u.y, u.z, a + i, u.f]); u.tr.forEach((q, k) => { const r = V.proj(q[0], q[1], q[2]); V.pix(u.id + q[3], r.x, r.y, r.s * PXU, { flip: q[4] < 0, c: g, a: (sw ? .05 : .1) + k * (sw ? .04 : .07), add: 1 }); }); } else u.tr = null;
    V.pix(u.id + (b.cut && u.pose || a + i), p.x, p.y, s, { flip: u.f < 0, fl: u.flash > 0 ? .75 : 0, c: u.hp > 0 ? [1, 1, 1] : [.6, .55, .7] });
    if (b.duel && u.hp > 0 && b.playing && !b.cut) { const w = 40, y = p.y - p.s * 2.2, c = glow(b, u); V.rect(p.x - w / 2 - 1, y, w + 2, 6, [0, 0, 0], .85); V.rect(p.x - w / 2, y + 1, w * u.hp / u.mhp, 4, c[0] > .5 ? [1, .36, .2] : [.3, .66, 1]); }
    if (u === b.me && u.hp > 0 && !b.cut) V.spr('mark', p.x, p.y - p.s * 2.35 + Math.sin(V.t * 5) * 2 - (b.duel ? 5 : 0), 15, 12, { c: [1, .86, .36] });
  } else { const k = u.hp <= 0 ? 'ko' : u.st === 'atk' ? 'atk' : 'idle', i = k === 'ko' ? 0 : k === 'atk' ? cl(u.anT * 7 | 0, 0, 3) : (u.anT * 7 | 0) % 4, a = u.hp <= 0 ? cl(1 - u.stT / .7, 0, 1) : 1, hv = u.id === 'metro' && u.hp > 0 ? .5 + Math.sin(V.t * 3 + u.u) * .15 : 0, q = V.proj(u.x + (u.flash > 0 ? (Math.random() - .5) * .16 : 0), hv, u.z);
    V.pix(u.id + k + i, q.x, q.y, s, { flip: u.f < 0, fl: u.flash > 0 ? .8 : 0, a }); if (u.hp > 0) { const w = 46, y = p.y - p.s * 2.9 - hv * p.s; V.spr('n_' + u.id, p.x, y - 6, 62, 12, {}); V.rect(p.x - w / 2 - 1, y, w + 2, 5, [0, 0, 0], .8); V.rect(p.x - w / 2, y + 1, w * u.hp / u.mhp, 3, [.95, .2, .16]); } }
};
V.field = (b, o = {}) => {
  const F = LS.fx, L = [...b.allies, ...b.foes.filter(f => !f.boss)]; if (b.boss && b.boss.boss && !o.noBoss && !(b.boss.hp <= 0 && b.boss.goneFx)) drawBoss(b, b.boss, o);
  for (const u of L) { V.flat('glow', u.x, u.z, .62, { c: [0, 0, 0], a: .62 * (u.hp > 0 ? 1 : .5), rz: .7 }); if (u.ally && u.hp > 0) { V.flat('ring', u.x, u.z, .9 + .06 * Math.sin(V.t * 4 + u.i), { c: glow(b, u), a: u === b.me ? .95 : b.duel ? .6 : .42, add: 1, rz: .8 }); V.flat('glow', u.x, u.z, 1.25, { c: glow(b, u), a: .42, add: 1, rz: .8 }); } }
  F.floor(b); const tg = b.playing && !b.cut && !b.over && b.target(b.me); if (tg) V.flat('target', tg.x, tg.boss ? tg.z - tg.rz : tg.z, tg.boss ? 1.9 : 1.1, { c: b.lock === tg ? [1, .3, .2] : [1, .55, .4], a: .6, add: 1, rot: V.t * 1.2, rz: .8 });
  const hs = b.boss && b.boss.boss && !o.noBoss && !b.boss.goneFx ? b.boss.hands : []; for (const e of [...L.map(u => ({ z: u.z, d: () => V.unit(b, u) })), ...hs.map(h => ({ z: h.fz, d: h.draw }))].sort((a, b) => b.z - a.z)) e.d();
};
V.GLOW = GLOW; V.boss = drawBoss; V.PXU = PXU;
})();
