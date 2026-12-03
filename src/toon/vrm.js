/* PERSONAJE DEL ARCHIVO .GLB (VRoid / anime): carga avatars/asistente.glb y lo anima con la misma interfaz que Asistente3D.
   Usa las expresiones del modelo (A, I, U, E, O, parpadeo, alegría…) para la boca y la cara. */
import * as THREE from 'three';
import { GLTFLoader } from '../../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { LipsyncEs } from '../../modules/lipsync-es.mjs';

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const suave = (cur, obj, k, dt) => lerp(cur, obj, 1 - Math.exp(-k * dt));

// Qué expresiones del modelo se usan para cada visema (boca)
const VIS = { aa: { A: .9 }, E: { E: .8 }, I: { I: .8 }, O: { O: .85 }, U: { U: .8 }, PP: { Close: .6 }, FF: { Small: .5, I: .2 }, DD: { A: .22, I: .15 }, nn: { A: .18, I: .1 },
  kk: { A: .25 }, SS: { I: .3, Small: .2 }, RR: { O: .25, A: .15 }, CH: { O: .3, I: .15 } };
const MOODS = {
  neutral:  { Fcl_MTH_Fun: .45, Fcl_ALL_Fun: .12 },
  sorpresa: { Fcl_ALL_Surprised: .55, Fcl_MTH_Small: .1 },
  feliz:    { Fcl_MTH_Joy: .55, Fcl_ALL_Fun: .5, Fcl_EYE_Fun: .25 },
  pensando: { Fcl_BRW_Surprised: .35, Fcl_MTH_Small: .25, Fcl_ALL_Fun: .0 },
};

export class AsistenteVRM {
  constructor(cont, opc = {}) {
    this.cont = cont; this.opc = opc; this.lip = new LipsyncEs(); this.t = 0; this.activo = false; this.listo = false; this.visible = true;
    const w = cont.clientWidth || 340, h = cont.clientHeight || 400;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, opc.calidad || 2)); this.renderer.setSize(w, h); this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; cont.appendChild(this.renderer.domElement);
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(opc.fov || 20, w / h, .05, 30);
    this.scene.add(new THREE.AmbientLight(0xffffff, 1.45));
    const key = new THREE.DirectionalLight(0xffffff, .45); key.position.set(-1.5, 2, 3); this.scene.add(key);
    const fill = new THREE.DirectionalLight(0xdfeeff, .5); fill.position.set(2, 0, 2); this.scene.add(fill);
    this.mood = 'neutral'; this.cur = {}; this.pesos = {}; this.pista = null; this.parp = { t: -1, prox: 1.5, v: 0 }; this.puntero = { x: 0, y: 0, t: -99 }; this.azar = { x: 0, y: 0, t: 0 };
    this.estado = { mx: 0, my: 0, habla: 0, saludo: 0 }; this.saludoT = -1; this.ultimo = performance.now(); this.morphs = []; this.huesos = {};
    this._mv = e => { const r = this.renderer.domElement.getBoundingClientRect(); this.puntero.x = clamp((e.clientX - (r.left + r.width / 2)) / (innerWidth * .5), -1, 1); this.puntero.y = clamp((e.clientY - (r.top + r.height * .35)) / (innerHeight * .5), -1, 1); this.puntero.t = this.t; };
    addEventListener('pointermove', this._mv, { passive: true });
    this._ro = new ResizeObserver(() => this.resize()); this._ro.observe(cont);
    this._io = new IntersectionObserver(([en]) => { this.visible = en.isIntersecting; }); this._io.observe(cont);
    this._vc = () => { this.pausa = document.hidden; }; document.addEventListener('visibilitychange', this._vc);
    this.carga = this._cargar(opc.url || 'avatars/asistente.glb');
  }

  async _cargar(url) {
    const gltf = await new GLTFLoader().loadAsync(url); this.modelo = gltf.scene; this.scene.add(this.modelo);
    // El modelo VRoid usa materiales "MToon": se pasan a materiales de caricatura de three.js
    const conv = m => { if (!m.map) return m; const n = new THREE.MeshToonMaterial({ map: m.map, color: m.color, alphaTest: m.alphaTest, transparent: m.transparent, side: m.side, opacity: m.opacity, depthWrite: m.depthWrite }); m.dispose(); return n; };
    this.modelo.traverse(o => {
      if (o.isMesh || o.isSkinnedMesh) { o.frustumCulled = false; if (/Onepiece/.test([].concat(o.material).map(m => m.name).join())) o.visible = false;   // anillos del modelo: se ven como manchas negras en la mano
      o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material); }
      if (o.isMesh && o.morphTargetDictionary) this.morphs.push(o);
      if (o.isBone || /^J_(Bip|Adj)/.test(o.name)) this.huesos[o.name] = o;
    });
    const H = this.huesos;
    // El modelo viene con los brazos en cruz (T): se bajan a los costados
    this.base = {}; for (const k in H) this.base[k] = H[k].quaternion.clone();
    this.pose = { L: H.J_Bip_L_UpperArm, R: H.J_Bip_R_UpperArm, LL: H.J_Bip_L_LowerArm, RL: H.J_Bip_R_LowerArm };
    this.modelo.updateMatrixWorld(true);
    const cab = new THREE.Vector3(); (H.J_Bip_C_Head || this.modelo).getWorldPosition(cab); this.cabPos = cab;
    this.resize(); this.listo = true; this.cam.lookAt(this.objetivo);
  }

  resize() {
    const w = this.cont.clientWidth, h = this.cont.clientHeight; if (!w || !h) return;
    this.renderer.setSize(w, h, false); this.cam.aspect = w / h;
    if (this.cabPos) {   // encuadre: busto, con la cabeza arriba
      const altoVisible = (this.opc.encuadre ?? .46) / Math.min(1, (w / h) / .8), dist = altoVisible / 2 / Math.tan(THREE.MathUtils.degToRad(this.cam.fov / 2));
      this.objetivo = new THREE.Vector3(this.cabPos.x, this.cabPos.y - (this.opc.baja ?? -.0), 0);
      this.dist = dist; this._camara(this.estado ? this.estado.saludo : 0);
    }
    this.cam.updateProjectionMatrix(); this.render();
  }

  _camara(s) {   // al saludar la cámara se aleja un poco para que se vea la mano, y vuelve
    if (!this.objetivo) return; const k = 1 + (this.opc.saludoZoom ?? .5) * s;
    const px = this.objetivo.x - (this.opc.saludoPan ?? .12) * s, py = this.objetivo.y + (this.opc.saludoY ?? .05) * s; this.cam.position.set(px, py, this.cabPos.z + this.dist * k + .02); this.cam.lookAt(px, py, 0);
  }

  setMood(n) { this.mood = MOODS[n] ? n : 'neutral'; }
  vestir() {}
  saludar() { this.saludoT = this.t; }
  reaccionar() { this.guino = 0; this.mood = 'feliz'; this.saludar(); }   // clic en el avatar: guiño y sonrisa
  hablar({ palabras, tiempos, duraciones }) {
    const pista = [];
    palabras.forEach((w, i) => {
      const r = this.lip.wordsToVisemes(this.lip.preProcessText(w.replace(/[¿¡?!.,;:()"]/g, '')) || ''); if (!r.visemes.length) return;
      const total = r.times[r.times.length - 1] + r.durations[r.durations.length - 1], k = duraciones[i] / total;
      r.visemes.forEach((v, j) => pista.push({ v, t0: tiempos[i] + r.times[j] * k, t1: tiempos[i] + (r.times[j] + r.durations[j]) * k }));
    });
    this.pista = { lista: pista, inicio: performance.now(), tiempos, fin: Math.max(...pista.map(p => p.t1), 0) + 250 };
    if (this.saludoT < 0 || this.t - this.saludoT > 5) this.saludar();
  }
  palabra(i) { if (this.pista && this.pista.tiempos[i] != null) this.pista.inicio = performance.now() - this.pista.tiempos[i]; }
  detener() { this.pista = null; }
  get hablando() { return !!this.pista; }

  start() { if (this.activo) return; this.activo = true; this.ultimo = performance.now(); const f = n => { if (!this.activo) return; this._raf = requestAnimationFrame(f); if (this.visible && !this.pausa && this.listo) this.frame(n); }; this._raf = requestAnimationFrame(f); }
  stop() { this.activo = false; cancelAnimationFrame(this._raf); }
  dispose() { this.stop(); removeEventListener('pointermove', this._mv); this._ro.disconnect(); this._io.disconnect(); document.removeEventListener('visibilitychange', this._vc); this.renderer.dispose(); this.renderer.domElement.remove(); }
  render() { this.renderer.render(this.scene, this.cam); }

  _rot(nombre, x = 0, y = 0, z = 0) {   // gira un hueso desde su pose original
    const h = this.huesos[nombre]; if (!h) return; const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)); h.quaternion.copy(this.base[nombre]).multiply(q);
  }
  _poner(nombre, v) { for (const m of this.morphs) { const i = m.morphTargetDictionary[nombre]; if (i !== undefined) m.morphTargetInfluences[i] = clamp(v, 0, 1); } }

  frame(now) {
    const dt = Math.min(.05, (now - this.ultimo) / 1000); this.ultimo = now; this.t += dt; const t = this.t, e = this.estado;
    // --- expresiones: se mezclan suavemente hacia el ánimo actual ---
    const meta = {}; const M = MOODS[this.mood]; for (const k in M) meta[k] = M[k];
    let v = null; const P = this.pista;
    if (P) { const ms = now - P.inicio; if (ms > P.fin) this.pista = null; else for (const p of P.lista) { if (ms >= p.t0 && ms < p.t1) { v = p; break; } if (p.t0 > ms) break; } }
    e.habla = suave(e.habla, this.pista ? 1 : 0, 6, dt);
    if (e.habla > .01) { meta.Fcl_MTH_Fun = (meta.Fcl_MTH_Fun || 0) * (1 - e.habla * .85); meta.Fcl_MTH_Joy = (meta.Fcl_MTH_Joy || 0) * (1 - e.habla * .85); }
    if (v) { const w = VIS[v.v] || { A: .25 }; for (const k in w) meta['Fcl_MTH_' + k] = w[k] * (.9 + .1 * Math.sin(t * 17)); }
    if (this.parp.t < 0 && t > this.parp.prox) { this.parp.t = 0; this.parp.prox = t + 2.2 + Math.random() * 3.2; }
    let cierra = 0; if (this.parp.t >= 0) { this.parp.t += dt; const p = this.parp.t / .2; cierra = p < .4 ? p / .4 : Math.max(0, 1 - (p - .4) / .6); if (p >= 1) this.parp.t = -1; }
    meta.Fcl_EYE_Close = Math.max(meta.Fcl_EYE_Close || 0, cierra);
    // gestos espontáneos: de vez en cuando levanta las cejas o sonríe más; el clic provoca un guiño
    if (this.micro === undefined) { this.micro = -1; this.proxMicro = t + 5; }
    if (this.micro < 0 && t > this.proxMicro && !this.pista) { this.micro = 0; this.tipoMicro = Math.random() < .5; this.proxMicro = t + 6 + Math.random() * 5; }
    if (this.micro >= 0) { this.micro += dt; const q = Math.sin(clamp(this.micro / 1.6, 0, 1) * Math.PI); if (this.tipoMicro) { meta.Fcl_BRW_Fun = .7 * q; } else { meta.Fcl_MTH_Joy = (meta.Fcl_MTH_Joy || 0) + .35 * q; meta.Fcl_EYE_Fun = .3 * q; } if (this.micro > 1.6) this.micro = -1; }
    if (this.guino !== undefined && this.guino >= 0) { this.guino += dt; const q = Math.sin(clamp(this.guino / .9, 0, 1) * Math.PI); meta.Fcl_EYE_Close_R = q; meta.Fcl_MTH_Joy = Math.max(meta.Fcl_MTH_Joy || 0, .6 * q); if (this.guino > 1.8) { this.guino = -1; this.mood = 'neutral'; } }
    const todos = new Set([...Object.keys(this.pesos), ...Object.keys(meta)]);
    for (const k of todos) { this.pesos[k] = suave(this.pesos[k] || 0, meta[k] || 0, k === 'Fcl_EYE_Close' ? 45 : (k.startsWith('Fcl_MTH_') && v ? 28 : 10), dt); this._poner(k, this.pesos[k]); }

    // --- mirada y cabeza ---
    if (t - this.azar.t > 2.4) this.azar = { x: (Math.random() - .5) * 1.1, y: (Math.random() - .5) * .5, t };
    const usaP = t - this.puntero.t < 4, mx = usaP ? this.puntero.x : this.azar.x, my = usaP ? -this.puntero.y : this.azar.y;
    e.mx = suave(e.mx, mx, 8, dt); e.my = suave(e.my, my, 8, dt);
    const yaw = e.mx * .32 + Math.sin(t * .6) * .03, pit = -e.my * .16 + Math.sin(t * .8) * .02 + e.habla * (Math.sin(t * 4.3) * .03 + Math.sin(t * 2.1) * .02);
    this._rot('J_Bip_C_Neck', pit * .4, yaw * .4, 0); this._rot('J_Bip_C_Head', pit * .6, yaw * .6, e.saludo * .1 + Math.sin(t * .5) * .02 + e.habla * Math.sin(t * 2.6) * .025);
    this._rot('J_Adj_L_FaceEye', -e.my * .12, e.mx * .18, 0); this._rot('J_Adj_R_FaceEye', -e.my * .12, e.mx * .18, 0);
    // --- cuerpo: respiración y brazos relajados (el derecho saluda) ---
    this._rot('J_Bip_C_Chest', Math.sin(t * 1.5) * .012, 0, 0); this._rot('J_Bip_C_Spine', 0, yaw * .15, 0);
    const sT = this.saludoT >= 0 ? this.t - this.saludoT : -1, dur = 3.4; let w = 0; if (sT >= 0 && sT < dur) w = Math.sin(clamp(sT / dur, 0, 1) * Math.PI) ** .6; else if (sT >= dur) this.saludoT = -1;
    e.saludo = suave(e.saludo, w, 12, dt); const s = e.saludo, bal = Math.sin(t * 9) * .3, A = this.opc.brazo ?? 1.2;
    this._rot('J_Bip_L_UpperArm', 0, 0, -A + Math.sin(t * 1.5) * .01);
    this._rot('J_Bip_R_UpperArm', (this.opc.saludoAx ?? 0) * s, (this.opc.saludoAy ?? 0) * s, lerp(A, this.opc.saludoA ?? -.1, s) + Math.sin(t * 1.5 + 1) * .01 * (1 - s)); { const L = this.opc.saludoL || [0, 0, -1.9]; this._rot('J_Bip_R_LowerArm', L[0] * s, L[1] * s, L[2] * s + bal * s); }
    this._rot('J_Bip_R_Hand', (this.opc.saludoMano ?? -1.5) * s, 0, bal * .6 * s);
    this._rot('J_Bip_C_UpperChest', 0, 0, s * Math.sin(t * 6) * .02);
    this._camara(s);
    this.render();
  }
}
