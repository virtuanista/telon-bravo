// Sonido sintetizado con WebAudio: roce de tela, golpes de cartón y aplausos.
'use strict';

const Sonido = {
  activo: true, ctx: null,
  despertar() {
    if (!this.activo) return;
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const c = this.ctx = new A();
    this.sal = c.createGain(); this.sal.gain.value = .7; this.sal.connect(c.destination);
    const b = this.ruido = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const f = c.createBufferSource(); f.buffer = b; f.loop = true;
    this.filtro = c.createBiquadFilter(); this.filtro.type = 'bandpass'; this.filtro.Q.value = .6; this.filtro.frequency.value = 500;
    this.roce = c.createGain(); this.roce.gain.value = 0;
    f.connect(this.filtro).connect(this.roce).connect(this.sal); f.start();
  },
  alternar(si) { this.activo = si; if (this.sal) this.sal.gain.value = si ? .7 : 0; if (si) this.despertar(); },
  tela(velocidad) {
    if (!this.ctx) return; const v = Math.min(1, velocidad / 700), t = this.ctx.currentTime;
    this.roce.gain.setTargetAtTime(v * .3, t, .06); this.filtro.frequency.setTargetAtTime(380 + v * 1500, t, .08);
  },
  golpe(tono = 90, fuerza = .4) {
    if (!this.ctx || !this.activo) return; const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(tono * 1.8, t); o.frequency.exponentialRampToValueAtTime(tono, t + .07);
    g.gain.setValueAtTime(fuerza, t); g.gain.exponentialRampToValueAtTime(.001, t + .24); o.connect(g).connect(this.sal); o.start(t); o.stop(t + .26);
  },
  aplauso() {
    if (!this.ctx || !this.activo) return; const c = this.ctx, t = c.currentTime;
    for (let i = 0; i < 150; i++) {
      const q = Math.random() ** 1.3 * 3.4, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = this.ruido; f.type = 'bandpass'; f.frequency.value = 900 + Math.random() * 1500; f.Q.value = 1.4;
      g.gain.setValueAtTime(.12 * (1 - q / 4), t + q); g.gain.exponentialRampToValueAtTime(.001, t + q + .06);
      s.connect(f).connect(g).connect(this.sal); s.start(t + q, Math.random() * 1.8, .07);
    }
  },
};
