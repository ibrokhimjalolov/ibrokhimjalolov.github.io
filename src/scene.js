// Hero scene: a constellation-like graph that keeps solving its own
// shortest-path problem. Dijkstra explores outward (turquoise wave), then the
// answer is traced in saffron. Bundled to assets/scene.js by `npm run build`.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  Line,
  LineBasicMaterial,
  LineSegments,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from 'three';

const host = document.getElementById('hero-canvas');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildGraph(count, rand) {
  const pts = [];
  let guard = 0;
  while (pts.length < count && guard++ < 20000) {
    const p = [(rand() * 2 - 1) * 6.2, (rand() * 2 - 1) * 3.6, (rand() * 2 - 1) * 2.8];
    if ((p[0] / 6.2) ** 2 + (p[1] / 3.6) ** 2 + (p[2] / 2.8) ** 2 > 1) continue;
    if (pts.every((q) => (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2 > 1.1)) pts.push(p);
  }
  const d = (a, b) => Math.hypot(pts[a][0] - pts[b][0], pts[a][1] - pts[b][1], pts[a][2] - pts[b][2]);
  const adj = pts.map(() => new Map());
  const edges = [];
  for (let i = 0; i < pts.length; i++) {
    const near = pts.map((_, j) => j).filter((j) => j !== i).sort((a, b) => d(i, a) - d(i, b)).slice(0, 3);
    for (const j of near) {
      if (adj[i].has(j)) continue;
      const w = d(i, j);
      adj[i].set(j, w); adj[j].set(i, w);
      edges.push([i, j]);
    }
  }
  return { pts, adj, edges };
}

function dijkstra(adj, src) {
  const n = adj.length;
  const dist = new Array(n).fill(Infinity);
  const prev = new Array(n).fill(-1);
  const done = new Array(n).fill(false);
  const order = [];
  dist[src] = 0;
  for (;;) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
    if (u < 0) break;
    done[u] = true; order.push(u);
    for (const [v, w] of adj[u]) if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; }
  }
  return { dist, prev, order };
}

function start() {
  let renderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch {
    return; // no WebGL: the hero stands on typography alone
  }
  const small = matchMedia('(max-width: 860px)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));
  renderer.setClearColor(0x000000, 0);
  host.append(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 1, 0.1, 60);
  const group = new Group();
  scene.add(group);

  const rand = rng(1404);
  const { pts, adj, edges } = buildGraph(small ? 30 : 46, rand);
  const n = pts.length;

  // edges
  const ePos = new Float32Array(edges.length * 6);
  edges.forEach(([a, b], k) => { ePos.set(pts[a], k * 6); ePos.set(pts[b], k * 6 + 3); });
  const eGeo = new BufferGeometry();
  eGeo.setAttribute('position', new BufferAttribute(ePos, 3));
  const eMat = new LineBasicMaterial({ color: 0xeee8d8, transparent: true, opacity: 0.13, depthWrite: false });
  group.add(new LineSegments(eGeo, eMat));

  // nodes
  const nPos = new Float32Array(n * 3);
  pts.forEach((p, i) => nPos.set(p, i * 3));
  const nCol = new Float32Array(n * 3);
  const nSize = new Float32Array(n);
  const nGeo = new BufferGeometry();
  nGeo.setAttribute('position', new BufferAttribute(nPos, 3));
  nGeo.setAttribute('color', new BufferAttribute(nCol, 3));
  nGeo.setAttribute('size', new BufferAttribute(nSize, 1));
  const nMat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uScale: { value: renderer.getPixelRatio() } },
    vertexShader: `
      attribute float size; attribute vec3 color; varying vec3 vColor; uniform float uScale;
      void main() {
        vColor = color;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = size * uScale * (14.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec3 vColor;
      void main() {
        float r = length(gl_PointCoord - 0.5);
        float core = smoothstep(0.22, 0.14, r);
        float glow = smoothstep(0.5, 0.0, r) * 0.45;
        float a = core + glow;
        if (a < 0.01) discard;
        gl_FragColor = vec4(vColor * a, a);
      }`,
  });
  group.add(new Points(nGeo, nMat));

  // solved path, densified so it can be drawn progressively
  const SUB = 20;
  const pathPos = new Float32Array(n * SUB * 3);
  const pGeo = new BufferGeometry();
  pGeo.setAttribute('position', new BufferAttribute(pathPos, 3));
  pGeo.setDrawRange(0, 0);
  const pMat = new LineBasicMaterial({ color: 0xf0b54a, transparent: true, opacity: 1, depthWrite: false });
  group.add(new Line(pGeo, pMat));

  const BASE = new Color(0x2f8f88);
  const WAVE = new Color(0x8be3d8);
  const GOLD = new Color(0xf0b54a);
  const heat = new Float32Array(n);   // exploration glow, decays
  const onPath = new Float32Array(n); // 0..1 saffron mix
  const c = new Color();

  let round = null;
  let roundNo = 0;
  function newRound(t) {
    const src = roundNo === 0 ? pts.reduce((m, p, i) => (p[0] < pts[m][0] ? i : m), 0) : Math.floor(rand() * n);
    const { dist, prev, order } = dijkstra(adj, src);
    const reach = order.filter((i) => i !== src);
    reach.sort((a, b) => dist[b] - dist[a]);
    const dst = reach[Math.floor(rand() * Math.min(4, reach.length))] ?? src;
    const path = [];
    for (let v = dst; v !== -1; v = prev[v]) path.unshift(v);
    let k = 0;
    for (let s = 0; s < path.length - 1; s++) {
      const a = pts[path[s]], b = pts[path[s + 1]];
      for (let j = 0; j < SUB; j++) {
        const f = j / SUB;
        pathPos[k++] = a[0] + (b[0] - a[0]) * f; pathPos[k++] = a[1] + (b[1] - a[1]) * f; pathPos[k++] = a[2] + (b[2] - a[2]) * f;
      }
    }
    pathPos.set(pts[path[path.length - 1]], k);
    pGeo.attributes.position.needsUpdate = true;
    const maxD = dist[dst] || 1;
    // exploration only needs to reach a bit past the target to read as a search
    const explore = order.filter((i) => dist[i] <= maxD * 1.15).map((i) => ({ i, at: (dist[i] / maxD) * 1.1 }));
    round = { t0: t, path, explore, fired: new Set(), points: (path.length - 1) * SUB + 1 };
    roundNo++;
  }

  // timings (seconds from round start)
  const EXPLORE = 1.3, TRACE = 1.4, HOLD = 2.6, FADE = 0.8;
  const ROUND = EXPLORE + TRACE + HOLD + FADE;

  function step(t, dt) {
    if (t < 0) return;
    if (!round || t - round.t0 > ROUND) newRound(t);
    const rt = t - round.t0;
    const ex = Math.min(rt / EXPLORE, 1.2);
    for (const e of round.explore) if (ex >= e.at && !round.fired.has(e.i)) { round.fired.add(e.i); heat[e.i] = 1; }
    const tr = Math.min(Math.max((rt - EXPLORE) / TRACE, 0), 1);
    const eased = 1 - Math.pow(1 - tr, 3);
    pGeo.setDrawRange(0, Math.max(0, Math.floor(eased * round.points)));
    const segs = round.path.length - 1;
    round.path.forEach((v, idx) => {
      const reached = segs === 0 ? 1 : eased * segs >= idx - 0.001;
      if (reached && tr > 0) onPath[v] = Math.min(1, onPath[v] + dt * 6);
    });
    const fade = rt > EXPLORE + TRACE + HOLD ? 1 - (rt - EXPLORE - TRACE - HOLD) / FADE : 1;
    pMat.opacity = Math.max(0, fade);
    if (fade < 1) for (const v of round.path) onPath[v] = Math.min(onPath[v], Math.max(0, fade));
  }

  function paint(dt) {
    for (let i = 0; i < n; i++) {
      heat[i] = Math.max(0, heat[i] - dt * 1.1);
      c.copy(BASE).lerp(WAVE, heat[i]).lerp(GOLD, onPath[i]);
      nCol[i * 3] = c.r; nCol[i * 3 + 1] = c.g; nCol[i * 3 + 2] = c.b;
      nSize[i] = 3.2 + heat[i] * 2.4 + onPath[i] * 3.2;
    }
    nGeo.attributes.color.needsUpdate = true;
    nGeo.attributes.size.needsUpdate = true;
  }

  // layout: graph sits to the right of the headline on wide screens
  let baseX = 0, baseY = 0, baseZ = 13;
  function resize() {
    const w = host.clientWidth || window.innerWidth;
    const h = host.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const wide = w > 860;
    baseX = wide ? 3.2 : 0;
    baseY = wide ? 0 : 1.6;
    baseZ = wide ? 13 : 15.5;
    if (!loop) render();
  }

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let scroll = 0, scrollT = 0;
  window.ibScene = { setScroll(p) { scrollT = p; if (!loop) render(); } };

  function render() {
    group.position.set(baseX, baseY + scroll * 1.4, 0);
    camera.position.set(0, 0, baseZ + scroll * 5);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }

  let last = performance.now() / 1000;
  let clock = 0;
  let loop = false;
  function frame() {
    const now = performance.now() / 1000;
    const dt = Math.min(now - last, 0.05);
    last = now; clock += dt;
    step(clock, dt);
    paint(dt);
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3);
    scroll += (scrollT - scroll) * Math.min(1, dt * 8);
    group.rotation.y = clock * 0.045 + pointer.x * 0.22 + scroll * 0.6;
    group.rotation.x = -0.08 + pointer.y * 0.12;
    render();
  }

  function setLoop(on) {
    if (reduced || on === loop) return;
    loop = on;
    if (on) last = performance.now() / 1000;
    renderer.setAnimationLoop(on ? frame : null);
  }

  window.addEventListener('resize', resize);
  if (!reduced) {
    window.addEventListener('pointermove', (e) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });
  }

  resize();

  if (reduced) {
    // one solved frame, no motion
    newRound(0);
    step(EXPLORE + TRACE + 0.01, 1);
    heat.fill(0);
    paint(0);
    group.rotation.set(-0.08, 0.35, 0);
    render();
    host.classList.add('ready');
    return;
  }

  // run only while the hero is on screen and the tab is visible
  let visible = true;
  const sync = () => setLoop(visible && !document.hidden);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(host);
  document.addEventListener('visibilitychange', sync);
  // let the headline land before the first search starts
  clock = -0.7;
  sync();
  host.classList.add('ready');
}

if (host) start();
