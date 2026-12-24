export const WORD = "ZTC labs";
export const WIND_CAP = 4;

export function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}

export function damp(cur, target, dt, tau) {
  const d = Math.min(dt, 0.1);
  return target + (cur - target) * Math.exp(-d / tau);
}

export function isEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
}

export function stageHeight(w) {
  return Math.round(Math.max(220, w * 0.28));
}

export function wordLayout(w, h, measured100) {
  const fs = (w * 0.84 * 100) / measured100;
  return { fs, x: w / 2, base: h - w * 0.032 };
}

export function grids(w, h) {
  const asp = w / h;
  const vh = 128;
  const dh = Math.min(420, Math.max(160, Math.round(h)));
  return {
    vw: Math.max(8, Math.round(vh * asp)),
    vh,
    dw: Math.max(8, Math.round(dh * asp)),
    dh,
  };
}

const VERT =
  "precision highp float;attribute vec2 p;uniform vec2 px;varying vec2 v,vL,vR,vT,vB;" +
  "void main(){v=p*.5+.5;vL=v-vec2(px.x,0.);vR=v+vec2(px.x,0.);vT=v+vec2(0.,px.y);vB=v-vec2(0.,px.y);gl_Position=vec4(p,0.,1.);}";
const HEAD =
  "precision highp float;precision highp sampler2D;varying vec2 v,vL,vR,vT,vB;\n";
const NOISE =
  "float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n" +
  "float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}\n" +
  "float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}\n";

const SH = {
  curl:
    HEAD +
    "uniform sampler2D u;void main(){float L=texture2D(u,vL).y,R=texture2D(u,vR).y,T=texture2D(u,vT).x,B=texture2D(u,vB).x;" +
    "gl_FragColor=vec4(.5*(R-L-T+B),0.,0.,1.);}",
  vort:
    HEAD +
    "uniform sampler2D u,c;uniform float k,dt;void main(){" +
    "float L=texture2D(c,vL).x,R=texture2D(c,vR).x,T=texture2D(c,vT).x,B=texture2D(c,vB).x,C=texture2D(c,v).x;" +
    "vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L));f/=length(f)+1e-4;f*=k*C;f.y*=-1.;" +
    "vec2 w=texture2D(u,v).xy+f*dt;gl_FragColor=vec4(clamp(w,-1000.,1000.),0.,1.);}",
  force:
    HEAD +
    NOISE +
    "uniform sampler2D u,d,m;uniform float dt,t,asp,buoy,rad;uniform vec2 a,b,force;void main(){" +
    "vec2 w=texture2D(u,v).xy;float den=texture2D(d,v).r;float mk=texture2D(m,v).r;vec2 q=vec2(v.x*asp,v.y);" +
    "w.y+=den*(1.-mk)*buoy*dt;" +
    "vec2 nz=vec2(fbm(q*5.+vec2(t*.4,0.))-.5,fbm(q*5.+vec2(5.,t*.4))-.5);" +
    "w+=nz*mk*(1.-mk)*4.*380.*dt+vec2(0.,mk*(1.-mk)*4.*260.*dt);" +
    "w*=exp(-dt*2.5*smoothstep(.5,1.,mk));" +
    "vec2 pa=(v-a)*vec2(asp,1.),ba=(b-a)*vec2(asp,1.);" +
    "float s=clamp(dot(pa,ba)/max(dot(ba,ba),1e-6),0.,1.);float e=length(pa-ba*s);" +
    "w+=force*exp(-e*e/(rad*rad));" +
    "gl_FragColor=vec4(w,0.,1.);}",
  div:
    HEAD +
    "uniform sampler2D u;void main(){float L=texture2D(u,vL).x,R=texture2D(u,vR).x,T=texture2D(u,vT).y,B=texture2D(u,vB).y;" +
    "vec2 C=texture2D(u,v).xy;if(vL.x<0.)L=-C.x;if(vR.x>1.)R=-C.x;if(vT.y>1.)T=-C.y;if(vB.y<0.)B=-C.y;" +
    "gl_FragColor=vec4(.5*(R-L+T-B),0.,0.,1.);}",
  clr: HEAD + "uniform sampler2D p;uniform float k;void main(){gl_FragColor=k*texture2D(p,v);}",
  pres:
    HEAD +
    "uniform sampler2D p,dv;void main(){float L=texture2D(p,vL).x,R=texture2D(p,vR).x,T=texture2D(p,vT).x,B=texture2D(p,vB).x;" +
    "gl_FragColor=vec4((L+R+B+T-texture2D(dv,v).x)*.25,0.,0.,1.);}",
  grad:
    HEAD +
    "uniform sampler2D p,u;void main(){float L=texture2D(p,vL).x,R=texture2D(p,vR).x,T=texture2D(p,vT).x,B=texture2D(p,vB).x;" +
    "gl_FragColor=vec4(texture2D(u,v).xy-vec2(R-L,T-B),0.,1.);}",
  adv:
    HEAD +
    "uniform sampler2D u,s;uniform vec2 vpx;uniform float dt,diss;void main(){" +
    "vec2 c=v-dt*texture2D(u,v).xy*vpx;gl_FragColor=texture2D(s,c)/(1.+diss*dt);}",
  src:
    HEAD +
    NOISE +
    "uniform sampler2D d,m;uniform float t,asp,feed,inn;void main(){" +
    "vec2 q=vec2(v.x*asp,v.y);float den=texture2D(d,v).r;float mk=texture2D(m,v).r;" +
    "float b0=fbm(q*5.+vec2(t*.05,-t*.2));float target=mk*(.35+.9*b0*b0)*inn;" +
    "gl_FragColor=vec4(mix(den,max(den,target),feed),0.,0.,1.);}",
  show:
    HEAD +
    "uniform sampler2D d;uniform vec2 dpx;uniform vec3 bg;void main(){" +
    "float D=texture2D(d,v).r;" +
    "float dx=texture2D(d,v+vec2(dpx.x,0.)).r-texture2D(d,v-vec2(dpx.x,0.)).r;" +
    "float dy=texture2D(d,v+vec2(0.,dpx.y)).r-texture2D(d,v-vec2(0.,dpx.y)).r;" +
    "vec3 nrm=normalize(vec3(-dx,-dy,.12));float lit=clamp(dot(nrm,normalize(vec3(-.3,.6,.75)))*.25+.8,.62,1.08);" +
    "float a=1.-exp(-D*2.6);gl_FragColor=vec4(bg+vec3(.94,.95,.97)*a*lit,1.);}",
};

export function initSmokeFooter() {
  const stage = document.getElementById("smStage");
  const canvas = document.getElementById("smCanvas");
  const form = document.getElementById("smForm");
  const emailInput = document.getElementById("sm-email");
  const pill = document.getElementById("smPill");
  const msg = document.getElementById("sm-msg");

  if (form && emailInput && pill && msg) {
    emailInput.addEventListener("input", () => {
      pill.classList.remove("is-err");
      msg.classList.remove("is-err");
      if (msg.textContent) msg.textContent = "";
      emailInput.removeAttribute("aria-invalid");
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = emailInput.value;
      if (!isEmail(val)) {
        const errText = val.trim()
          ? "That doesn't look like an email address."
          : "Enter your email address.";
        pill.classList.add("is-err");
        msg.classList.add("is-err");
        msg.setAttribute("role", "alert");
        msg.textContent = errText;
        emailInput.setAttribute("aria-invalid", "true");
        return;
      }
      pill.classList.remove("is-err");
      msg.classList.remove("is-err");
      msg.setAttribute("role", "status");
      msg.textContent = "You're on the list.";
      emailInput.value = "";
    });
  }

  if (!stage || !canvas) return;

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mask2d = document.createElement("canvas");
  const mctx = mask2d.getContext("2d");
  if (!mctx) return;

  const opts = { antialias: false, alpha: false, depth: false, stencil: false };
  let gl = canvas.getContext("webgl2", opts);
  let internal = 0;
  let ftype = 0;
  let filter = 0;
  if (gl) {
    if (gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float")) {
      internal = gl.RGBA16F;
      ftype = gl.HALF_FLOAT;
      filter = gl.LINEAR;
    } else {
      gl = null;
    }
  }
  if (!gl) {
    const g1 = canvas.getContext("webgl", opts);
    const hf = g1 && g1.getExtension("OES_texture_half_float");
    if (g1 && hf) {
      gl = g1;
      internal = g1.RGBA;
      ftype = hf.HALF_FLOAT_OES;
      filter = g1.getExtension("OES_texture_half_float_linear") ? g1.LINEAR : g1.NEAREST;
    }
  }

  let W = 0;
  let H = 0;
  let raf = 0;
  let visible = false;
  let last = 0;
  let time = 0;
  let inn = 0;
  let seen = false;
  let hasPrev = false;
  let prevX = 0;
  let prevY = 0;
  let prevT = 0;
  let pending = false;
  let sa = [0, 0];
  let sb = [0, 0];
  let sf = [0, 0];

  const FONT = '900 100px "Arial Black", "Helvetica Neue", Impact, Arial, sans-serif';
  function bake(tw, th) {
    mask2d.width = tw;
    mask2d.height = th;
    const s = tw / W;
    mctx.setTransform(s, 0, 0, s, 0, 0);
    mctx.fillStyle = "#000";
    mctx.fillRect(0, 0, W, H);
    mctx.font = FONT;
    const L = wordLayout(W, H, mctx.measureText(WORD).width);
    mctx.font = FONT.replace("100px", L.fs.toFixed(1) + "px");
    mctx.textAlign = "center";
    mctx.textBaseline = "alphabetic";
    mctx.fillStyle = "#fff";
    mctx.shadowColor = "#fff";
    mctx.shadowBlur = L.fs * 0.05 * s;
    mctx.fillText(WORD, L.x, L.base);
  }

  const progs = {};
  let ok = false;
  let maskTex = null;
  let vel = null;
  let dye = null;
  let prs = null;
  let curlF = null;
  let divF = null;
  const made = [];

  if (gl) {
    const g = gl;
    const mk = (type, src) => {
      const s = g.createShader(type);
      g.shaderSource(s, src);
      g.compileShader(s);
      return s;
    };
    ok = true;
    for (const k of Object.keys(SH)) {
      const p = g.createProgram();
      g.attachShader(p, mk(g.VERTEX_SHADER, VERT));
      g.attachShader(p, mk(g.FRAGMENT_SHADER, SH[k]));
      g.linkProgram(p);
      if (!g.getProgramParameter(p, g.LINK_STATUS)) {
        ok = false;
        break;
      }
      const cache = {};
      progs[k] = {
        p,
        a: g.getAttribLocation(p, "p"),
        u: (n) => (n in cache ? cache[n] : (cache[n] = g.getUniformLocation(p, n))),
      };
    }
    if (ok) {
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
      maskTex = g.createTexture();
    }
  }

  function fbo(w, h) {
    const g = gl;
    const t = g.createTexture();
    g.bindTexture(g.TEXTURE_2D, t);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, filter);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, filter);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    g.texImage2D(g.TEXTURE_2D, 0, internal, w, h, 0, g.RGBA, ftype, null);
    const f = g.createFramebuffer();
    g.bindFramebuffer(g.FRAMEBUFFER, f);
    g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0);
    if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) ok = false;
    g.viewport(0, 0, w, h);
    g.clearColor(0, 0, 0, 1);
    g.clear(g.COLOR_BUFFER_BIT);
    const o = { t, f, w, h };
    made.push(o);
    return o;
  }

  function pair(w, h) {
    const o = { r: fbo(w, h), w: fbo(w, h), swap: () => ([o.r, o.w] = [o.w, o.r]) };
    return o;
  }

  function drop() {
    for (const o of made.splice(0)) {
      gl.deleteTexture(o.t);
      gl.deleteFramebuffer(o.f);
    }
  }

  function run(name, out, w, h, tex, num) {
    const g = gl;
    const pr = progs[name];
    g.bindFramebuffer(g.FRAMEBUFFER, out ? out.f : null);
    g.viewport(0, 0, w, h);
    g.useProgram(pr.p);
    g.enableVertexAttribArray(pr.a);
    g.vertexAttribPointer(pr.a, 2, g.FLOAT, false, 0, 0);
    g.uniform2f(pr.u("px"), 1 / w, 1 / h);
    let i = 0;
    for (const k in tex) {
      g.activeTexture(g.TEXTURE0 + i);
      g.bindTexture(g.TEXTURE_2D, tex[k]);
      g.uniform1i(pr.u(k), i++);
    }
    for (const k in num) {
      const x = num[k];
      if (typeof x === "number") g.uniform1f(pr.u(k), x);
      else if (x.length === 2) g.uniform2f(pr.u(k), x[0], x[1]);
      else g.uniform3f(pr.u(k), x[0], x[1], x[2]);
    }
    g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
  }

  function step(dt) {
    if (!gl || !ok || !vel || !dye || !prs || !curlF || !divF || !maskTex) return;
    const vw = vel.r.w;
    const vh = vel.r.h;
    const asp = vw / vh;
    const f = pending ? sf : [0, 0];
    pending = false;
    run("curl", curlF, vw, vh, { u: vel.r.t }, {});
    run("vort", vel.w, vw, vh, { u: vel.r.t, c: curlF.t }, { k: 9, dt });
    vel.swap();
    run(
      "force",
      vel.w,
      vw,
      vh,
      { u: vel.r.t, d: dye.r.t, m: maskTex },
      { dt, t: time, asp, buoy: 110, rad: 0.09, a: sa, b: sb, force: [f[0] * vw * 1.6, f[1] * vh * 1.6] },
    );
    vel.swap();
    run("div", divF, vw, vh, { u: vel.r.t }, {});
    run("clr", prs.w, vw, vh, { p: prs.r.t }, { k: 0.8 });
    prs.swap();
    for (let i = 0; i < 20; i++) {
      run("pres", prs.w, vw, vh, { p: prs.r.t, dv: divF.t }, {});
      prs.swap();
    }
    run("grad", vel.w, vw, vh, { p: prs.r.t, u: vel.r.t }, {});
    vel.swap();
    run("adv", vel.w, vw, vh, { u: vel.r.t, s: vel.r.t }, { vpx: [1 / vw, 1 / vh], dt, diss: 0.35 });
    vel.swap();
    run("adv", dye.w, dye.r.w, dye.r.h, { u: vel.r.t, s: dye.r.t }, { vpx: [1 / vw, 1 / vh], dt, diss: 1.3 });
    dye.swap();
    run(
      "src",
      dye.w,
      dye.r.w,
      dye.r.h,
      { d: dye.r.t, m: maskTex },
      { t: time, asp, feed: 1 - Math.exp(-dt / 0.45), inn },
    );
    dye.swap();
  }

  function settle() {
    inn = 1;
    for (let i = 0; i < 180; i++) {
      time += 1 / 60;
      step(1 / 60);
    }
  }

  function draw() {
    if (gl && ok && dye) {
      run("show", null, canvas.width, canvas.height, { d: dye.r.t }, {
        dpx: [1 / dye.r.w, 1 / dye.r.h],
        bg: [0, 0, 0],
      });
      return;
    }
    const c = canvas.getContext("2d");
    if (c) {
      c.fillStyle = "#000000";
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.filter = "blur(" + Math.round(canvas.width / 300) + "px)";
      c.globalAlpha = 0.85;
      c.drawImage(mask2d, 0, 0, canvas.width, canvas.height);
      c.globalAlpha = 1;
      c.filter = "none";
    }
  }

  function resize() {
    const rect = stage.getBoundingClientRect();
    W = Math.max(1, Math.round(rect.width));
    stage.style.minHeight = stageHeight(W) + "px";
    H = Math.max(stageHeight(W), Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    const gs = grids(W, H);
    if (gl && ok && maskTex) {
      const g = gl;
      bake(gs.dw, gs.dh);
      g.bindTexture(g.TEXTURE_2D, maskTex);
      g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, mask2d);
      g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      drop();
      vel = pair(gs.vw, gs.vh);
      prs = pair(gs.vw, gs.vh);
      dye = pair(gs.dw, gs.dh);
      curlF = fbo(gs.vw, gs.vh);
      divF = fbo(gs.vw, gs.vh);
      if (still) settle();
    } else {
      bake(canvas.width, canvas.height);
    }
    draw();
  }

  function frame(now) {
    raf = 0;
    if (!visible) return;
    const dt = last ? Math.min((now - last) / 1000, 1 / 40) : 1 / 60;
    last = now;
    time += dt;
    inn = damp(inn, seen ? 1 : 0, dt, 0.9);
    step(dt);
    draw();
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (raf || still) return;
    last = 0;
    raf = requestAnimationFrame(frame);
  }

  function move(e) {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = 1 - (e.clientY - r.top) / r.height;
    const now = performance.now();
    if (hasPrev) {
      const dtm = Math.max((now - prevT) / 1000, 1 / 120);
      let fx = (x - prevX) / dtm;
      let fy = (y - prevY) / dtm;
      const m = Math.hypot(fx * (r.width / r.height), fy);
      if (m > WIND_CAP) {
        fx *= WIND_CAP / m;
        fy *= WIND_CAP / m;
      }
      if (!pending) sa = [prevX, prevY];
      sb = [x, y];
      sf = [fx, fy];
      pending = true;
    }
    prevX = x;
    prevY = y;
    prevT = now;
    hasPrev = true;
  }

  function leave() {
    hasPrev = false;
  }

  const io = new IntersectionObserver(
    (es) => {
      for (const e of es) {
        visible = e.isIntersecting;
        if (visible) {
          seen = true;
          if (still) draw();
          else start();
        }
      }
    },
    { threshold: 0.15 },
  );
  io.observe(stage);
  const ro = new ResizeObserver(resize);
  ro.observe(stage);
  resize();
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerleave", leave);
  canvas.addEventListener("pointercancel", leave);
}
