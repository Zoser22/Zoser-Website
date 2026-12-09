"use client";
import { useEffect } from "react";
import * as THREE from "@/motion/three";
import { gsap } from "@/motion/gsap";
import type { BagDetail } from "@/lib/bag";

/*
 * The Zoser paper bag, as a real 3D object (Three.js) drawn on a transparent full-screen canvas.
 *
 *  - One continuous paper mesh wraps the whole bag (front, gussets, back) so the seams never tear.
 *  - Every vertex is its own spring along the paper's normal, coupled to its neighbours, so waves
 *    travel across the paper. The springs are driven by the bag's real accelerations (falling,
 *    bouncing, swaying, being yanked) plus impulses from products landing in it.
 *  - Handles are separate springs that swing a beat after the body.
 *  - The bag is simulated in pixel units, the camera is set so that 1 unit = 1 css pixel at z = 0.
 *  - It only renders while it is on screen.
 */

const W = 212; // bag width, px
const H = 268; // bag height, px
const D = 86; // bag depth, px
const FOLD = 22; // gusset fold depth, px
const NU = 72; // columns around the bag
const NV = 26; // rows up the bag
const G = 2700; // gravity, px/s²

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** cross-section of the bag at height v (0 bottom, 1 mouth) as a closed polyline, starting at back centre */
function section(v: number): [number, number][] {
  return chaikin(rawSection(v), 3);
}
/** Rounds every corner of an open polyline (end points stay), so the folds and edges are soft paper, not hard seams. */
function chaikin(p: [number, number][], rounds: number): [number, number][] {
  let pts = p;
  for (let r = 0; r < rounds; r++) {
    const out: [number, number][] = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      out.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
      out.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    out.push(pts[pts.length - 1]);
    pts = out;
  }
  return pts;
}
function rawSection(v: number): [number, number][] {
  const f = FOLD * (1 - 0.55 * smooth(0.55, 1, v)) * smooth(0, 0.08, v) + 1.5;
  return [
    [0, -D / 2],
    [W / 2, -D / 2],
    [W / 2 - f, 0],
    [W / 2, D / 2],
    [-W / 2, D / 2],
    [-W / 2 + f, 0],
    [-W / 2, -D / 2],
    [0, -D / 2],
  ];
}
function sample(poly: [number, number][], u: number) {
  const seg: number[] = [];
  let L = 0;
  for (let i = 1; i < poly.length; i++) {
    const l = Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]);
    seg.push(l);
    L += l;
  }
  let s = u * L;
  for (let i = 0; i < seg.length; i++) {
    if (s <= seg[i] || i === seg.length - 1) {
      const t = Math.min(1, s / seg[i]);
      const a = poly[i];
      const b = poly[i + 1];
      const tx = (b[0] - a[0]) / seg[i];
      const tz = (b[1] - a[1]) / seg[i];
      return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, tx, tz, L };
    }
    s -= seg[i];
  }
  return { x: 0, z: -D / 2, tx: 1, tz: 0, L };
}

function paperTexture(onLogo: () => void) {
  const TW = 2048;
  const TH = 512;
  const c = document.createElement("canvas");
  c.width = TW;
  c.height = TH;
  const g = c.getContext("2d")!;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const L = sample(section(0.5), 0).L;
  const draw = (logo?: HTMLImageElement) => {
    g.fillStyle = "#f6f3ec";
    g.fillRect(0, 0, TW, TH);
    // soft vertical light across the whole loop, darker in the gusset folds
    const grd = g.createLinearGradient(0, 0, 0, TH);
    grd.addColorStop(0, "rgba(255,255,255,0.0)");
    grd.addColorStop(1, "rgba(120,110,95,0.06)");
    g.fillStyle = grd;
    g.fillRect(0, 0, TW, TH);
    const f = FOLD;
    const gus = 2 * Math.hypot(f, D / 2);
    const s0 = (W / 2 + gus / 2) / L; // right gusset fold line centre in u
    const s1 = (W / 2 + gus + W + gus / 2) / L;
    for (const u of [s0, s1]) {
      const x = u * TW;
      const fold = g.createLinearGradient(x - 70, 0, x + 70, 0);
      fold.addColorStop(0, "rgba(90,80,65,0)");
      fold.addColorStop(0.5, "rgba(90,80,65,0.14)");
      fold.addColorStop(1, "rgba(90,80,65,0)");
      g.fillStyle = fold;
      g.fillRect(x - 70, 0, 140, TH);
    }
    // rolled lip at the mouth and a darker base edge
    g.fillStyle = "rgba(110,100,85,0.12)";
    g.fillRect(0, 0, TW, 10);
    g.fillStyle = "rgba(255,255,255,0.7)";
    g.fillRect(0, 12, TW, 4);
    g.fillStyle = "rgba(100,90,75,0.22)";
    g.fillRect(0, TH - 8, TW, 8);
    if (logo) {
      const fc = ((W / 2 + gus + W / 2) / L) * TW; // centre of the front panel
      const wl = W * 0.62;
      const hl = wl * (logo.naturalHeight / logo.naturalWidth);
      const tw = (wl / L) * TW;
      const th = (hl / H) * TH;
      // the paper wraps around the bag, so the print has to be mirrored to read correctly from the front
      g.save();
      g.translate(fc, 0);
      g.scale(-1, 1);
      g.drawImage(logo, -tw / 2, TH * 0.47 - th / 2, tw, th);
      g.restore();
    }
    tex.needsUpdate = true;
  };
  draw();
  const img = new Image();
  img.onload = () => {
    draw(img);
    onLogo();
  };
  img.src = "/assets/brand/logos/zoser-logo.png";
  return tex;
}

function grainMap() {
  const n = 512;
  const c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d")!;
  const im = g.createImageData(n, n);
  for (let i = 0; i < n * n; i++) {
    const v = 150 + Math.random() * 105;
    im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v;
    im.data[i * 4 + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  // soft crumples on top of the fibre grain
  for (let i = 0; i < 160; i++) {
    const x = Math.random() * n;
    const y = Math.random() * n;
    const r = 18 + Math.random() * 56;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    const light = Math.random() < 0.5;
    gr.addColorStop(0, light ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.3)");
    gr.addColorStop(1, "rgba(128,128,128,0)");
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(5, 2);
  return t;
}

function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  r.addColorStop(0, "rgba(30,24,16,0.5)");
  r.addColorStop(1, "rgba(30,24,16,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

const TILT = 0.5; // the bag leans toward the viewer so we look into its open mouth

type Item = {
  obj: THREE.Group; // moves / rotates / scales as a whole
  carton: THREE.Mesh; // the real 3D box (unit cube scaled to the carton's size)
  commit: () => void;
  t: number;
  dur: number;
  from: THREE.Vector3;
  size: THREE.Vector3; // width, height, depth of the carton in px
  spin: number;
  state: "fly" | "lower" | "in";
  lt: number; // time spent being lowered into the bag
  p0: THREE.Vector3;
  r0: THREE.Euler;
  restX: number;
  restZ: number;
  touched: boolean;
  done: boolean;
  wait: number;
};

function build() {
  const canvas = document.createElement("canvas");
  canvas.className = "bagfx-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const FOV = 30;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 50, 6000);
  let vw = 1;
  let vh = 1;
  const resize = () => {
    vw = window.innerWidth;
    vh = window.innerHeight;
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    camera.position.set(0, 0, vh / 2 / Math.tan((FOV * Math.PI) / 360));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener("resize", resize);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xf3ece0, 2.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.6);
  key.position.set(-420, 700, 600);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xfff0dc, 0.7);
  rim.position.set(500, 200, -300);
  scene.add(rim);

  // ---- the paper
  const cols = NU + 1;
  const rows = NV + 1;
  const count = cols * rows;
  const rest = new Float32Array(count * 3);
  const nrm = new Float32Array(count * 3);
  for (let i = 0; i < rows; i++) {
    const v = i / NV;
    const poly = section(v);
    for (let j = 0; j < cols; j++) {
      const s = sample(poly, j / NU);
      const e = 3 / s.L;
      const a = sample(poly, Math.max(0, j / NU - e));
      const b = sample(poly, Math.min(1, j / NU + e));
      let tx = b.x - a.x;
      let tz = b.z - a.z;
      const tl = Math.hypot(tx, tz) || 1;
      tx /= tl;
      tz /= tl;
      const k = (i * cols + j) * 3;
      rest[k] = s.x;
      rest[k + 1] = v * H;
      rest[k + 2] = s.z;
      nrm[k] = tz;
      nrm[k + 1] = 0;
      nrm[k + 2] = -tx;
    }
  }
  const pos = new Float32Array(rest);
  const uv = new Float32Array(count * 2);
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      uv[(i * cols + j) * 2] = j / NU;
      uv[(i * cols + j) * 2 + 1] = i / NV;
    }
  const index: number[] = [];
  for (let i = 0; i < NV; i++)
    for (let j = 0; j < NU; j++) {
      const a = i * cols + j;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      index.push(a, c, b, b, c, d);
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  const grain = grainMap();
  const map = paperTexture(() => {});
  const outer = new THREE.MeshStandardMaterial({ map, bumpMap: grain, bumpScale: 0.9, roughness: 0.92, metalness: 0, side: THREE.FrontSide });
  const inner = new THREE.MeshStandardMaterial({ color: 0xb8ae9c, bumpMap: grain, bumpScale: 0.6, roughness: 1, side: THREE.BackSide });
  const root = new THREE.Group();
  const bagMesh = new THREE.Mesh(geo, outer);
  const innerMesh = new THREE.Mesh(geo, inner);
  const bottom = new THREE.Mesh(new THREE.PlaneGeometry(W - 6, D - 2), inner);
  bottom.rotation.x = -Math.PI / 2;
  bottom.position.y = 2;
  root.add(bagMesh, innerMesh, bottom);
  scene.add(root);

  // ---- handles (twisted paper rope), each pivots at the top edge
  // thick black rope with a faint sheen and a knot where it enters the paper
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0x4a4540, roughness: 0.55, metalness: 0.05 });
  const ropeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-38, -4, 0),
    new THREE.Vector3(-36, 38, 0),
    new THREE.Vector3(0, 82, 0),
    new THREE.Vector3(36, 38, 0),
    new THREE.Vector3(38, -4, 0),
  ]);
  const ropeGeo = new THREE.TubeGeometry(ropeCurve, 48, 4.6, 12, false);
  const knotGeo = new THREE.SphereGeometry(6.4, 14, 10);
  const handles = [1, -1].map((side) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, H - 8, side * (D / 2 - 7));
    pivot.add(new THREE.Mesh(ropeGeo, ropeMat));
    for (const kx of [-38, 38]) {
      const knot = new THREE.Mesh(knotGeo, ropeMat);
      knot.position.set(kx, -3, 0);
      pivot.add(knot);
    }
    root.add(pivot);
    return { pivot, ax: 0, vx: 0, az: 0, vz: 0, kx: side > 0 ? 48 : 58, kz: side > 0 ? 62 : 52 };
  });

  // ---- soft contact shadow
  const shadowTex = shadowTexture();
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  shadow.scale.set(W * 1.7, D * 2.1, 1);
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);

  // ---- spring field over the paper
  const d = new Float32Array(count);
  const dv = new Float32Array(count);
  const e = new Float32Array(count);
  const ev = new Float32Array(count);
  const poke = new Float32Array(count);
  const wgt = new Float32Array(count);
  const kk = new Float32Array(count);
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      const v = i / NV;
      const w = i === 0 ? 0 : 0.12 + 0.88 * Math.pow(v, 1.25);
      wgt[i * cols + j] = w;
      kk[i * cols + j] = 90 + 260 * (1 - w);
    }

  // ---- rigid body of the bag
  const body = { x: 0, y: 0, vx: 0, vy: 0, rz: 0, wz: 0, ry: 0, wy: 0, rx: 0, wx: 0, sq: 0, sqv: 0 };
  let ripple = 0; // strength of the travelling wave that runs around the paper after an impact
  let prevVx = 0;
  let prevVy = 0;
  let prevWz = 0;
  let phase: "off" | "in" | "idle" | "out" = "off";
  let clock = 0;
  let outAt = 0;
  const items: Item[] = [];
  const texCache = new Map<string, THREE.Texture>();
  const loader = new THREE.TextureLoader();
  const floorY = () => -vh / 2 + 14;

  const tmp = new THREE.Vector3();
  const loadTex = (src: string) => {
    let t = texCache.get(src);
    if (!t) {
      t = loader.load(src);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      texCache.set(src, t);
    }
    return t;
  };

  const kick = (v: number, strength: number) => {
    // product landing: a ring of impulse around row v on the front and back faces
    for (let i = 1; i < rows; i++) {
      const fall = Math.exp(-Math.pow((i / NV - v) / 0.17, 2));
      for (let j = 0; j < cols; j++) poke[i * cols + j] += strength * fall;
    }
    ripple = Math.min(1.3, Math.max(ripple, strength / 80));
  };

  const showBag = () => {
    canvas.style.visibility = "visible";
  };
  const hideBag = () => {
    canvas.style.visibility = "hidden";
    phase = "off";
    items.splice(0).forEach((it) => {
      it.obj.parent?.remove(it.obj);
      it.carton.geometry.dispose();
      (it.carton.material as THREE.Material[]).forEach((m) => m.dispose());
    });
    gsap.ticker.remove(tick);
    renderer.clear();
  };

  const startBag = () => {
    d.fill(0);
    dv.fill(0);
    e.fill(0);
    ev.fill(0);
    poke.fill(0);
    handles.forEach((h) => (h.ax = h.vx = h.az = h.vz = 0));
    // drops in from above, a little off to the side, and bounces on the floor
    body.x = vw * 0.05;
    body.y = vh / 2 + H + 260;
    body.vx = -140;
    body.vy = -320;
    body.rz = 0.24;
    body.wz = 0;
    body.ry = -0.4;
    body.wy = 0;
    body.rx = 0.12;
    body.wx = 0;
    body.sq = body.sqv = 0;
    ripple = 0;
    prevVx = body.vx;
    prevVy = body.vy;
    prevWz = 0;
    phase = "in";
    clock = 0;
    showBag();
    gsap.ticker.remove(tick);
    gsap.ticker.add(tick);
  };

  const tick = () => {
    const dtRaw = gsap.ticker.deltaRatio(60) / 60;
    const dt = Math.min(1 / 24, Math.max(1 / 240, dtRaw || 1 / 60));
    clock += dt;
    const sub = 2;
    const h = dt / sub;
    for (let s = 0; s < sub; s++) {
      // ---- rigid body
      const grav = phase === "out" ? 0 : -G;
      body.vy += grav * h;
      if (phase === "out") body.vy += 12000 * h * Math.min(1, (clock - outAt) / 0.08);
      // sway back to centre while it is still moving, like a pendulum under the handles
      const kx = phase === "out" ? 0 : y0() > 40 ? 9 : 3.2;
      body.vx += (-kx * body.x - 2.4 * body.vx) * h;
      body.x += body.vx * h;
      body.y += body.vy * h;
      const floor = floorY();
      if (phase !== "out" && body.y <= floor) {
        body.y = floor;
        if (body.vy < -140) {
          const hit = -body.vy;
          body.vy = hit * 0.42;
          body.wz += (Math.random() - 0.5) * 0.0016 * hit;
          body.wy += (Math.random() - 0.5) * 0.0012 * hit;
          body.sqv += Math.min(3.4, hit * 0.0012); // squash on impact
          kick(0.55, hit * 0.12);
          if (phase === "in") phase = "idle";
        } else body.vy = 0;
      }
      // rotation springs (underdamped, so it keeps swinging and rocking)
      const air = body.y > floor + 4;
      const kz = air ? 26 : 70;
      const cz = air ? 2.1 : 3.2;
      body.wz += (-kz * body.rz - cz * body.wz) * h;
      body.rz += body.wz * h;
      body.wy += (-34 * body.ry - 3 * body.wy) * h;
      body.ry += body.wy * h;
      body.wx += (-44 * body.rx - 3.4 * body.wx) * h;
      body.rx += body.wx * h;
      // squash and stretch: springs back like a soft, air-filled bag
      body.sqv += (-190 * body.sq - 8 * body.sqv) * h;
      body.sq = Math.max(-0.12, Math.min(0.24, body.sq + body.sqv * h));
    }
    ripple *= Math.exp(-1.5 * dt);
    function y0() {
      return body.y - floorY();
    }
    // accelerations of the body, for the inertia of the paper
    const ax = (body.vx - prevVx) / dt;
    const ay = (body.vy - prevVy) / dt;
    const alpha = (body.wz - prevWz) / dt;
    prevVx = body.vx;
    prevVy = body.vy;
    prevWz = body.wz;
    const cr = Math.cos(body.rz);
    const sr = Math.sin(body.rz);
    const axL = ax * cr + ay * sr; // into the bag's own frame
    const ayL = -ax * sr + ay * cr;
    // what the paper feels: gravity minus the body's own acceleration
    const feltY = (phase === "out" ? 0 : -G) - ayL;
    const feltX = -axL;
    const buckle = Math.min(2.6, Math.abs(ayL) / 9000);

    for (let step = 0; step < sub; step++) {
      const hh = dt / sub;
      for (let i = 1; i < rows; i++) {
        const v = i / NV;
        const ring = Math.sin(Math.PI * Math.min(1, v * 1.04));
        for (let j = 0; j < cols - 1; j++) {
          const id = i * cols + j;
          const n = id * 3;
          const w = wgt[id];
          const jl = j === 0 ? cols - 2 : j - 1;
          const jr = j + 1 === cols - 1 ? 0 : j + 1;
          const nb = (d[i * cols + jl] + d[i * cols + jr] + d[(i - 1) * cols + j] + (i < NV ? d[(i + 1) * cols + j] : d[id])) * 0.25;
          const nbe = (e[i * cols + jl] + e[i * cols + jr] + e[(i - 1) * cols + j] + (i < NV ? e[(i + 1) * cols + j] : e[id])) * 0.25;
          const f =
            (feltX * nrm[n] * 0.0016 - alpha * rest[n + 1] * nrm[n] * 0.00004) * w * 100 +
            buckle * 40 * ring * 7 +
            poke[id] * 14 +
            ripple * 70 * ring * Math.sin((j / NU) * Math.PI * 8 - clock * 11 - v * 7) +
            (nb - d[id]) * 95;
          const k = kk[id];
          dv[id] += (f - k * d[id] - 0.26 * Math.sqrt(k) * dv[id]) * hh;
          d[id] = Math.max(-26, Math.min(26, d[id] + dv[id] * hh));
          const fy = feltY * 0.12 * w + (nbe - e[id]) * 80;
          ev[id] += (fy - k * e[id] - 0.3 * Math.sqrt(k) * ev[id]) * hh;
          e[id] = Math.max(-12, Math.min(12, e[id] + ev[id] * hh));
        }
        // seam column mirrors the first one
        const a = i * cols;
        d[a + cols - 1] = d[a];
        e[a + cols - 1] = e[a];
      }
    }
    poke.fill(0);
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < cols; j++) {
        const id = i * cols + j;
        const n = id * 3;
        pos[n] = rest[n] + nrm[n] * d[id];
        pos[n + 1] = rest[n + 1] + e[id];
        pos[n + 2] = rest[n + 2] + nrm[n + 2] * d[id];
      }
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();

    // handles swing a beat behind
    handles.forEach((hd) => {
      hd.vz += (-hd.kz * hd.az - 1.6 * hd.vz - axL * 0.0007) * dt;
      hd.az += hd.vz * dt;
      hd.vx += (-hd.kx * hd.ax - 1.8 * hd.vx + (feltY + G) * 0.00006) * dt;
      hd.ax += hd.vx * dt;
      hd.pivot.rotation.z = Math.max(-0.7, Math.min(0.7, hd.az));
      hd.pivot.rotation.x = Math.max(-0.6, Math.min(0.6, hd.ax));
    });

    // idle: a faint sway so it never looks frozen
    const idleSway = phase === "idle" ? Math.sin(clock * 1.7) * 0.004 : 0;
    root.position.set(body.x, body.y, 0);
    root.rotation.set(body.rx * 0.5 + TILT, body.ry, body.rz + idleSway, "YXZ");
    root.scale.set(1 + body.sq * 0.45, 1 - body.sq, 1 + body.sq * 0.45);
    shadow.position.set(body.x, floorY() - 2, 10);
    const lift = Math.max(0, Math.min(1, (body.y - floorY()) / 500));
    shadow.scale.set(W * (1.7 - lift * 0.5), D * (2.1 - lift * 0.5), 1);
    (shadow.material as THREE.MeshBasicMaterial).opacity = 1 - lift;

    // ---- products
    root.updateMatrixWorld(true);
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      if (it.state === "fly") {
        // the carton is picked up only once the bag has landed and settled a moment
        if (phase === "in") continue;
        if ((it.wait += dt) < 0.15) continue;
        it.obj.visible = true;
        it.t += dt;
        const u = Math.min(1, it.t / it.dur);
        const q = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        // carried over the mouth (held upright, tipped a little forward like a hand would carry it)
        const mouth = tmp.set(0, H + it.size.y * 0.55 + 26, D * 0.1);
        root.localToWorld(mouth);
        const arc = Math.min(200, Math.max(70, Math.abs(it.from.y - mouth.y) * 0.4));
        it.obj.position.set(
          it.from.x + (mouth.x - it.from.x) * q,
          it.from.y + (mouth.y - it.from.y) * q + Math.sin(Math.PI * q) * arc,
          mouth.z * q + 40 * (1 - q),
        );
        it.obj.scale.setScalar(0.7 + 0.3 * q);
        it.obj.rotation.set(0.1 * q, 0.35 * (1 - q) * it.spin, it.spin * Math.sin(Math.PI * q) * 0.6);
        if (u >= 1) {
          it.state = "lower";
          it.lt = 0;
          root.attach(it.obj); // from here on it belongs to the bag
          it.obj.scale.setScalar(1);
          it.p0.copy(it.obj.position);
          it.r0.copy(it.obj.rotation);
        }
      } else if (it.state === "lower") {
        // set down into the bag, slowly and under control, as if by a hand; the front wall hides it as it sinks
        it.lt += dt;
        const u = Math.min(1, it.lt / 0.55);
        const q = u * u * (3 - 2 * u);
        const side = smooth(0.0, 0.55, u);
        const bottomY = 6 + it.size.y / 2 + Math.sin(0.1) * it.size.z * 0.5;
        it.obj.position.set(
          it.p0.x + (it.restX - it.p0.x) * side,
          it.p0.y + (bottomY - it.p0.y) * q,
          it.p0.z + (it.restZ - it.p0.z) * side,
        );
        it.obj.rotation.set(
          it.r0.x + (-0.1 - it.r0.x) * q,
          it.r0.y + (0.05 - it.r0.y) * q,
          it.r0.z * (1 - q),
        );
        // the paper gives a little as the carton passes the rim
        if (!it.touched && it.obj.position.y < H + it.size.y * 0.15) {
          it.touched = true;
          kick(0.97, 38);
          body.vy -= 25;
        }
        if (u >= 1 && !it.done) {
          it.done = true;
          it.state = "in";
          it.commit();
          pulse();
          body.vy -= 70;
          body.wz += 0.3 * (Math.random() - 0.5);
          kick(0.3, 55);
          outAt = Math.max(outAt, clock + 0.45);
        }
      }
    }
    if (phase === "idle" && items.length && items.every((it) => it.state === "in") && clock > outAt && outAt > 0) {
      phase = "out";
      outAt = clock;
      body.vy = Math.max(body.vy, 0) + 160;
      body.wz += 0.6;
      body.wy += 0.5;
      kick(0.85, 70);
    }
    if (phase === "out" && body.y > vh / 2 + H + 260) {
      hideBag();
      return;
    }
    renderer.render(scene, camera);
  };

  const pulse = () => {
    const t = document.querySelector<HTMLElement>(".cart-btn .cart-ic");
    if (t) gsap.fromTo(t, { scale: 1.45 }, { scale: 1, duration: 0.7, ease: "elastic.out(1, 0.4)", overwrite: true });
  };

  const add = (dtl: BagDetail) => {
    const from = dtl.from ?? { left: vw / 2 - 60, top: vh * 0.3, width: 120, height: 120 };
    // The real carton: a box with the product's own printed faces (front, back, sides, top where we have them).
    const def = dtl.box;
    const s = def ? (def.sprite ? 140 : 112) / Math.max(def.w, def.h) : 1;
    const dims = def ? new THREE.Vector3(def.w * s, def.h * s, def.d * s) : new THREE.Vector3(86, 104, 28);
    const paper = new THREE.MeshStandardMaterial({ color: 0xcfcac0, roughness: 0.85 });
    // three.js box material order: +x (right), -x (left), +y (top), -y (bottom), +z (front), -z (back)
    const faceOrder = ["right", "left", "top", "bottom", "front", "back"];
    const mats = faceOrder.map((face) => {
      if (def?.sprite) { return face === "front" || face === "back" ? new THREE.MeshBasicMaterial({ map: loadTex(def.sprite), transparent: true, alphaTest: 0.05, side: THREE.DoubleSide }) : new THREE.MeshBasicMaterial({ visible: false }); }
      if (def && def.faces.includes(face)) {
        return new THREE.MeshStandardMaterial({ roughness: 0.6, map: loadTex(`/assets/products/${def.folder}/box/${face}.jpg`) });
      }
      if (!def && face === "front") return new THREE.MeshStandardMaterial({ roughness: 0.6, map: loadTex(dtl.image) });
      return def ? new THREE.MeshStandardMaterial({ color: new THREE.Color(def.color), roughness: 0.6 }) : paper;
    });
    const carton = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mats);
    carton.scale.copy(dims);
    const obj = new THREE.Group();
    obj.add(carton);
    const item: Item = {
      obj,
      carton,
      commit: dtl.commit,
      t: 0,
      dur: 0.6,
      from: new THREE.Vector3(from.left + from.width / 2 - vw / 2, vh / 2 - (from.top + from.height / 2), 0),
      size: dims,
      spin: (Math.random() < 0.5 ? -1 : 1) * (0.25 + Math.random() * 0.25),
      state: "fly",
      lt: 0,
      p0: new THREE.Vector3(),
      r0: new THREE.Euler(),
      restX: (Math.random() - 0.5) * 36,
      restZ: -(D / 2 - dims.z / 2 - 8),
      touched: false,
      done: false,
      wait: 0,
    };
    obj.visible = false;
    obj.position.copy(item.from);
    obj.scale.setScalar(0.7);
    scene.add(obj);
    items.push(item);
    if (phase === "off") startBag();
    else if (phase === "out") {
      phase = "idle";
      body.vy = Math.min(body.vy, 0);
    }
    outAt = 0;
  };

  return { add, resize, dispose: () => window.removeEventListener("resize", resize), canvas };
}

export function BagFlight() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stage: ReturnType<typeof build> | null = null;
    let failed = false;
    const onBag = (ev: Event) => {
      const dtl = (ev as CustomEvent<BagDetail>).detail;
      if (reduced.matches || failed) {
        dtl.commit();
        const t = document.querySelector<HTMLElement>(".cart-btn .cart-ic");
        if (t) gsap.fromTo(t, { scale: 1.3 }, { scale: 1, duration: 0.4 });
        return;
      }
      try {
        stage ??= build();
      } catch {
        failed = true;
        dtl.commit();
        return;
      }
      stage.add(dtl);
    };
    window.addEventListener("zoser:bag", onBag);
    return () => {
      window.removeEventListener("zoser:bag", onBag);
      stage?.dispose();
      stage?.canvas.remove();
    };
  }, []);
  return null;
}
