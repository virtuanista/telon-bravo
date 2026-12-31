// El telón: dos paños simulados como una malla de muelles con masa y pintados con WebGL.
'use strict';

const COLS = 18, FILAS = 24;
const acota = (x, a, b) => Math.min(b, Math.max(a, x));

class Pano {
  constructor(lado) {
    this.lado = lado; // 0 izquierdo, 1 derecho; ambos se calculan desde su pilar hacia el centro
    this.o = 0; this.vo = 0; this.agarre = null; this.energia = 0;
    const n = COLS * FILAS;
    this.x = new Float32Array(n); this.y = new Float32Array(n); this.vx = new Float32Array(n); this.vy = new Float32Array(n);
  }
  medir(ancho, alto) {
    this.ancho = ancho; this.alto = alto;
    for (let j = 0; j < FILAS; j++) for (let i = 0; i < COLS; i++) { const n = j * COLS + i; this.x[n] = this.base(i); this.y[n] = this.vx[n] = this.vy[n] = 0; }
  }
  base(i) { return i / (COLS - 1) * (this.ancho * (1 - this.o) + 12); }
  /** Borde interior de la tela a una altura dada (0 arriba, 1 abajo). */
  borde(v) { return this.x[Math.round(acota(v, 0, 1) * (FILAS - 1)) * COLS + COLS - 1]; }

  paso(dt, meta, rigidez, freno, t, brisa, soplo) {
    this.vo += ((meta - this.o) * rigidez - this.vo * freno) * dt; this.o += this.vo * dt;
    if (this.o < -.015) { this.o = -.015; this.vo *= -.3; }
    const { x, y, vx, vy, alto, agarre: g } = this; let e = 0;
    for (let i = 0; i < COLS; i++) { x[i] = this.base(i); y[i] = 0; }
    for (let j = 1; j < FILAS; j++) {
      const v = j / (FILAS - 1), cuelgue = 30 - 17 * v;
      for (let i = 0; i < COLS; i++) {
        const n = j * COLS + i, u = i / (COLS - 1), b = this.base(i), d = x[n] - b;
        const ab = j < FILAS - 1 ? n + COLS : n, iz = i ? n - 1 : n, de = i < COLS - 1 ? n + 1 : n;
        let ax = -d * cuelgue + 420 * (x[n - COLS] + x[ab] - 2 * x[n]) + 150 * ((x[iz] - (i ? this.base(i - 1) : b)) + (x[de] - (i < COLS - 1 ? this.base(i + 1) : b)) - 2 * d) - vx[n] * 1.900;
        let ay = -y[n] * 46 + 260 * (y[n - COLS] + y[ab] - 2 * y[n] + y[iz] + y[de] - 2 * y[n]) - vy[n] * 4.500;
        ax += brisa * v * 26 * Math.sin(t * 1.1 + u * 5 + this.lado * 2 + v * 2);
        if (g) { const p = Math.exp(-(((u - g.u) * 5) ** 2 + ((v - g.v) * 4.500) ** 2)); ax += p * (520 * (g.x + (u - g.u) * this.ancho * (1 - this.o) - x[n]) - 34 * vx[n]); ay += p * (520 * (g.y - y[n]) - 34 * vy[n]); }
        if (soplo) { const dx = (x[n] - soplo.x) / 95, dy = (v * alto - soplo.y) / 120; ax += soplo.vx * 1.500 * Math.exp(-dx * dx - dy * dy); }
        vx[n] += ax * dt; vy[n] += ay * dt; e += Math.abs(vx[n]);
      }
    }
    for (let n = COLS; n < COLS * FILAS; n++) {
      if (n % COLS === 0) { x[n] = 0; vx[n] = 0; } else { x[n] += vx[n] * dt; if (x[n] < x[n - 1] + 1) { x[n] = x[n - 1] + 1; vx[n] *= .5; } }
      y[n] = acota(y[n] + vy[n] * dt, -alto * .3, alto * .05);
    }
    this.energia = e / (COLS * FILAS);
  }
}

const VERT = `attribute vec2 p; attribute vec3 q; uniform vec2 t; varying vec2 xy; varying vec3 m;
void main(){ xy=p; m=q; gl_Position=vec4(p.x/t.x*2.-1., 1.-p.y/t.y*2., 0., 1.); }`;
const FRAG = `precision highp float; varying vec2 xy; varying vec3 m; uniform vec2 t; uniform vec3 luz; uniform float n, lado;
const float TAU=6.2831853;
float azar(vec2 v){ return fract(sin(dot(v,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  float u=m.x, v=m.y, r=max(m.z,.05);
  float f=TAU*(n*u+.17*sin(u*17.+lado*2.)+.07*sin(v*3.6+u*13.+lado))+.35*sin(v*7.+u*31.)*v;
  float cresta=.5+.5*cos(f);
  float hem=.972+.014*cresta;
  float px=1./t.y, alfa=1.-smoothstep(hem-px,hem+px,v);
  if(alfa<=0.) discard;
  float aprieta=min(1./r,3.4);
  float s=sin(f)*.95*aprieta+.28*sin(f*2.+1.3+v*2.)*min(aprieta,1.6);
  if(lado>.5) s=-s;
  vec3 N=normalize(vec3(s,.10,1.));
  vec3 L=normalize(vec3(-.42,.38,.82));
  float dif=max(dot(N,L),0.);
  float hueco=mix(.30,1.,smoothstep(0.,.75,cresta));
  vec3 granate=vec3(.150,.014,.040), berm=vec3(.800,.130,.070);
  vec3 c=mix(granate,berm,pow(dif,1.25)*hueco);
  float pelo=pow(1.-N.z,2.2)*hueco;                       // el terciopelo brilla de canto
  c+=vec3(.55,.13,.09)*pelo*.55;
  c*=.90+.10*azar(floor(xy*1.5))+.05*sin(v*46.+u*90.)*(.4+.6*v);
  float d=length((xy-luz.xy)/(t.y*.52));
  c*=.80+luz.z*.42*exp(-d*d*1.7);
  float hilo=.62+.38*sin(u*n*TAU*17.);
  vec3 laton=vec3(.78,.60,.29);
  float galon=smoothstep(.885,.888,v)*(1.-smoothstep(.905,.908,v)), fleco=smoothstep(.918,.921,v);
  c=mix(c,laton*(.32+.75*dif*hueco),galon);
  c=mix(c,laton*(.22+.80*dif*hueco)*hilo,fleco);
  c=mix(c,laton*(.35+.7*dif*hueco),smoothstep(.987,.989,u)*(1.-fleco));
  c*=mix(.50,1.,smoothstep(0.,.20,v))*mix(1.,.80,smoothstep(.55,1.,v));
  gl_FragColor=vec4(c*alfa,alfa);
}`;

class Pintor {
  constructor(lienzo) {
    this.l = lienzo;
    this.gl = lienzo.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (this.gl) {
      this.preparar();
      lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); this.perdido = true; });
      lienzo.addEventListener('webglcontextrestored', () => { this.preparar(); this.perdido = false; });
    } else this.c = lienzo.getContext('2d');
  }
  preparar() {
    const g = this.gl, prog = this.prog = g.createProgram();
    [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, FRAG]].forEach(([tipo, texto]) => { const s = g.createShader(tipo); g.shaderSource(s, texto); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(s)); g.attachShader(prog, s); });
    g.linkProgram(prog); g.useProgram(prog);
    this.datos = new Float32Array(COLS * FILAS * 5);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, this.datos.byteLength, g.DYNAMIC_DRAW);
    const ind = []; for (let j = 0; j < FILAS - 1; j++) for (let i = 0; i < COLS - 1; i++) { const a = j * COLS + i; ind.push(a, a + 1, a + COLS, a + 1, a + COLS + 1, a + COLS); }
    this.n = ind.length; g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(ind), g.STATIC_DRAW);
    [['p', 2, 0], ['q', 3, 8]].forEach(([k, tam, off]) => { const a = g.getAttribLocation(prog, k); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, tam, g.FLOAT, false, 20, off); });
    this.u = {}; ['t', 'luz', 'n', 'lado'].forEach(k => this.u[k] = g.getUniformLocation(prog, k));
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  }
  pintar(panos, W, H, luz) {
    if (this.perdido) return;
    const pliegues = Math.max(4, Math.round(W / 2 / 72));
    if (!this.gl) return this.pintarSimple(panos, W, H, pliegues);
    const g = this.gl, D = this.datos;
    g.viewport(0, 0, this.l.width, this.l.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    g.uniform2f(this.u.t, W, H); g.uniform3f(this.u.luz, luz.x, luz.y, luz.f); g.uniform1f(this.u.n, pliegues);
    for (const p of panos) {
      for (let j = 0, k = 0; j < FILAS; j++) for (let i = 0; i < COLS; i++) {
        const n = j * COLS + i, a = i ? n - 1 : n, b = i < COLS - 1 ? n + 1 : n, v = j / (FILAS - 1);
        D[k++] = p.lado ? W - p.x[n] : p.x[n]; D[k++] = v * (H - 4) + p.y[n];
        D[k++] = i / (COLS - 1); D[k++] = v; D[k++] = (p.x[b] - p.x[a]) / (b - a) * (COLS - 1) / p.ancho;
      }
      g.uniform1f(this.u.lado, p.lado); g.bufferSubData(g.ARRAY_BUFFER, 0, D); g.drawElements(g.TRIANGLES, this.n, g.UNSIGNED_SHORT, 0);
    }
  }
  // Sin WebGL el telón se dibuja con franjas planas: menos vistoso, igual de manejable.
  pintarSimple(panos, W, H, pliegues) {
    const c = this.c, s = this.l.width / W; c.setTransform(s, 0, 0, s, 0, 0); c.clearRect(0, 0, W, H);
    for (const p of panos) for (let i = 0; i < pliegues * 6; i++) {
      const X = (q, v) => { const u = q / (pliegues * 6) * (COLS - 1), a = Math.min(COLS - 2, Math.floor(u)), n = v * (FILAS - 1) * COLS + a, x = p.x[n] + (p.x[n + 1] - p.x[n]) * (u - a); return p.lado ? W - x : x; };
      c.fillStyle = ['#c8321f', '#a32519', '#6d1220', '#4a0b16', '#7d1720', '#b32a1b'][i % 6];
      c.beginPath(); c.moveTo(X(i, 0), 0); c.lineTo(X(i + 1.100, 0), 0); c.lineTo(X(i + 1.100, 1), H - 8); c.lineTo(X(i, 1), H - 8); c.fill();
    }
  }
}
