// Kampung Jawi Explore — 3D kampung bebas jalan (avatar + kamera ikut),
// sungai/jetty/perahu, kedai, pasar, masjid, rumah, NPC tutup aurat,
// siang/malam, mini-game close-up di lokasi. Konsep Islamik, asset sendiri.
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { Lang } from "./i18n";
import type { Progress } from "./api";
import { buildStationRound } from "./dunia-data";
import { primeAudio, sfxCoin, sfxComplete, sfxCorrect, sfxPop, sfxTap, sfxWrongSoft } from "./sound";
import { confettiBurst, haptic } from "./fx";
import { attachWatak, swayWatak } from "./watak-glb";

interface Props { progress: Progress; persist: (p: Progress) => void; lang: Lang; playerName: string; soundMuted: boolean; onExit: () => void; onGoLatih: () => void; }
type GameId = "congkak" | "dam" | "karom" | "pancing" | "wau" | "nasi" | "pasar" | "masjid" | "perahu";
interface Spot { id: GameId; label: string; caption: string; x: number; z: number; }
const SPOTS: Spot[] = [
  { id: "masjid", label: "Masjid", caption: "Pergi masjid — wuduk, solat, mengaji", x: 0, z: -24 },
  { id: "pasar", label: "Pasar Pagi", caption: "Quest pasar — doa, akad, beli ikan & ayam", x: -16.5, z: -6 },
  { id: "nasi", label: "Gerai Nasi Lemak", caption: "Jual nasi lemak — akad & kira baki", x: -9.5, z: 4 },
  { id: "dam", label: "Kedai Kopi Pasar", caption: "Dam haji lawan robot AI", x: -16.5, z: 10 },
  { id: "congkak", label: "Beranda Rumah", caption: "Main congkak di beranda", x: 8.5, z: 10 },
  { id: "karom", label: "Pondok Permainan", caption: "Karom kat pondok", x: 12.5, z: -2 },
  { id: "wau", label: "Padang Wau", caption: "Main wau di padang", x: 6, z: 18 },
  { id: "pancing", label: "Jetty Sungai", caption: "Memancing di jetty", x: 24, z: 8 },
  { id: "perahu", label: "Perahu ke Pasar", caption: "Naik perahu — doa & steering sungai", x: 24, z: -6 },
];
const NPCS = [
  { name: "Ustaz Ahmad", x: 3, z: -20, female: false, baju: "#ffffff", line: "Assalamualaikum. Dah solat? Jom mengaji sama-sama." },
  { name: "Ustazah Maryam", x: -4, z: -19, female: true, baju: "#7c3aed", line: "Baca Bismillah sebelum mula apa-apa kerja baik ya." },
  { name: "Mak Cik Timah", x: -16, z: -3, female: true, baju: "#db2777", line: "Ikan segar hari ni. Akad elok-elok, kira baki betul-betul." },
  { name: "Pak Long", x: -17, z: 10, female: false, baju: "#92400e", line: "Dam haji lawan robot? Berani ke? Duduk, kita tengok." },
  { name: "Kak Long", x: -10, z: 6, female: true, baju: "#059669", line: "Tolong jual nasi lemak. Senyum, salam, akad jelas." },
  { name: "Abang Nelayan", x: 21, z: 5, female: false, baju: "#0369a1", line: "Naik perahu baca doa dulu, pegang kemudi elok-elok." },
];
function mat(c: string) { return new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: 0.85 }); }
function box(w: number, h: number, d: number, c: string, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); return m; }
function cyl(rt: number, rb: number, h: number, c: string, x = 0, y = 0, z = 0, seg = 14) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(c)); m.position.set(x, y, z); return m; }
function sph(r: number, c: string, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat(c)); m.position.set(x, y, z); return m; }
function cone(r: number, h: number, c: string, x = 0, y = 0, z = 0, seg = 14) { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), mat(c)); m.position.set(x, y, z); return m; }
function signTex(text: string, bg = "#0b4f3a") {
  const c = document.createElement("canvas"); c.width = 640; c.height = 150;
  const g = c.getContext("2d")!; g.fillStyle = bg; g.fillRect(0, 0, 640, 150);
  g.fillStyle = "#fff"; g.font = "bold 52px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 320, 78);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function sign(text: string, w = 4.6, bg?: string) { return new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.23), new THREE.MeshStandardMaterial({ map: signTex(text, bg), side: THREE.DoubleSide })); }
// Watak tutup aurat: lelaki kopiah + baju/seluar panjang; perempuan tudung labuh tutup dada + kain labuh.
function figure(female: boolean, baju: string, skin = "#f1c27d") {
  const g = new THREE.Group();
  const armL = new THREE.Group(), armR = new THREE.Group(), legL = new THREE.Group(), legR = new THREE.Group();
  if (female) {
    g.add(cone(0.52, 1.25, baju, 0, 0.72, 0, 16)); // kain labuh
    g.add(box(0.72, 0.75, 0.42, baju, 0, 1.35, 0));
    const tudung = sph(0.42, baju, 0, 1.98, 0); tudung.scale.set(1, 1.25, 1); g.add(tudung);
    g.add(box(0.78, 0.7, 0.5, baju, 0, 1.62, 0.02)); // tudung tutup dada
    g.add(sph(0.3, skin, 0, 1.98, 0.16));
  } else {
    legL.position.set(-0.18, 0.85, 0); legR.position.set(0.18, 0.85, 0);
    legL.add(box(0.3, 0.85, 0.34, "#334155", 0, -0.42, 0)); legR.add(box(0.3, 0.85, 0.34, "#334155", 0, -0.42, 0));
    g.add(legL, legR);
    g.add(box(0.78, 0.85, 0.44, baju, 0, 1.28, 0));
    g.add(sph(0.34, skin, 0, 1.98, 0));
    g.add(cyl(0.34, 0.36, 0.24, "#ffffff", 0, 2.3, 0)); // kopiah
  }
  armL.position.set(-0.48, 1.62, 0); armR.position.set(0.48, 1.62, 0);
  armL.add(box(0.24, 0.8, 0.26, baju, 0, -0.36, 0)); armR.add(box(0.24, 0.8, 0.26, baju, 0, -0.36, 0));
  armL.add(sph(0.13, skin, 0, -0.8, 0)); armR.add(sph(0.13, skin, 0, -0.8, 0));
  g.add(armL, armR);
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.5, 18), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.2 }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = 0.03; g.add(sh);
  // Watak GLB baharu (fallback primitif semasa memuat, bayang kekal)
  const fallback = [...g.children].filter((c) => c !== sh);
  const watak = attachWatak(g, female ? "perempuan" : "lelaki", 2.45, fallback);
  return { g, body: watak.body, armL, armR, legL, legR };
}
function house(x: number, z: number, wall: string, roofC: string, label?: string, ry = 0) {
  const g = new THREE.Group();
  for (const [px, pz] of [[-2, -1.6], [2, -1.6], [-2, 1.6], [2, 1.6]] as const) g.add(cyl(0.14, 0.14, 1.1, "#7c4a21", px, 0.55, pz));
  g.add(box(5.4, 0.25, 4.4, "#a9744f", 0, 1.15, 0));
  g.add(box(4.8, 2.4, 3.8, wall, 0, 2.45, 0));
  const roof = cone(3.9, 1.9, roofC, 0, 4.6, 0, 4); roof.rotation.y = Math.PI / 4; roof.scale.set(1.15, 1, 0.9); g.add(roof);
  g.add(box(1, 1.8, 0.15, "#7c4a21", 0, 2.15, 1.95));
  g.add(box(0.9, 0.9, 0.12, "#bae6fd", -1.5, 2.7, 1.95)); g.add(box(0.9, 0.9, 0.12, "#bae6fd", 1.5, 2.7, 1.95));
  g.add(box(5.4, 0.18, 1.4, "#c49a6c", 0, 1.2, 2.8)); // beranda
  if (label) { const s = sign(label, 4.2); s.position.set(0, 3.9, 2.05); g.add(s); }
  g.position.set(x, 0, z); g.rotation.y = ry; return g;
}
function stall(x: number, z: number, color: string, label: string, ry = 0) {
  const g = new THREE.Group();
  g.add(box(4.4, 1.05, 2, "#a9744f", 0, 0.55, 0));
  for (const px of [-2, 2]) g.add(cyl(0.1, 0.1, 2.7, "#7c4a21", px, 1.35, -0.8));
  const awn = box(4.9, 0.14, 2.8, color, 0, 2.85, 0); awn.rotation.x = 0.18; g.add(awn);
  for (let i = 0; i < 5; i++) g.add(box(0.5, 0.16, 2.8, "#ffffff", -1.9 + i * 0.95, 2.87, 0));
  const s = sign(label, 4.2, color); s.position.set(0, 2.25, 1.05); g.add(s);
  for (let i = 0; i < 6; i++) g.add(sph(0.24, ["#f97316", "#84cc16", "#ef4444", "#facc15"][i % 4]!, -1.6 + i * 0.62, 1.25, 0.4));
  g.position.set(x, 0, z); g.rotation.y = ry; return g;
}
function tree(x: number, z: number, palm = false) {
  const g = new THREE.Group();
  if (palm) {
    const trunk = cyl(0.16, 0.24, 4.4, "#8a5a2b", 0, 2.2, 0); trunk.rotation.z = 0.12; g.add(trunk);
    for (let i = 0; i < 7; i++) { const leaf = cone(0.35, 2.6, "#16a34a", Math.cos(i) * 1.1, 4.7, Math.sin(i) * 1.1, 5); leaf.rotation.z = Math.cos(i) * 1.15; leaf.rotation.x = -Math.sin(i) * 1.15; g.add(leaf); }
  } else {
    g.add(cyl(0.2, 0.3, 1.7, "#8a5a2b", 0, 0.85, 0));
    g.add(sph(1.35, "#22c55e", 0, 2.6, 0)); g.add(sph(0.95, "#4ade80", 0.7, 3.3, 0.3)); g.add(sph(0.8, "#16a34a", -0.7, 3.2, -0.2));
  }
  g.position.set(x, 0, z); return g;
}

export function KampungExplore({ progress, persist, playerName, onExit }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [game, setGame] = useState<GameId | null>(null);
  const [caption, setCaption] = useState("Cuti di kampung… jalan-jalan, jangan lupa solat");
  const [near, setNear] = useState<Spot | null>(null);
  const [npcTalk, setNpcTalk] = useState<string | null>(null);
  const [night, setNight] = useState(false);
  const [quest, setQuest] = useState<string[]>([]);
  const [toast, setToast] = useState("");
  const stateRef = useRef({ x: 0, z: 14, yaw: Math.PI, camYaw: 0, camPitch: 0.42, joy: { x: 0, y: 0 }, keys: new Set<string>(), night: false, paused: false });
  const progressRef = useRef(progress); progressRef.current = progress;
  useEffect(() => { stateRef.current.paused = game !== null; }, [game]);
  useEffect(() => { stateRef.current.night = night; }, [night]);
  const reward = (coins: number, questId?: string, msg?: string) => {
    if (coins > 0) { persist({ ...progressRef.current, coins: progressRef.current.coins + coins }); sfxCoin(); }
    if (questId && !quest.includes(questId)) setQuest((q) => [...q, questId]);
    if (msg) { setToast(msg); window.setTimeout(() => setToast(""), 3400); }
    haptic("correct");
  };

  useEffect(() => {
    const mount = mountRef.current; if (!mount) return;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block;touch-action:none";
    mount.appendChild(renderer.domElement);
    const scene = new THREE.Scene(); scene.background = new THREE.Color("#8fd3f4"); scene.fog = new THREE.Fog("#bfe8fb", 55, 130);
    const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 240);
    const hemi = new THREE.HemisphereLight(0xffffff, 0x65a30d, 1.15); scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff2c4, 1.7); sun.position.set(35, 48, 22); scene.add(sun);
    const sunBall = sph(3, "#ffdf6b", 58, 42, -75); (sunBall.material as THREE.MeshStandardMaterial).emissive = new THREE.Color("#c9a227"); scene.add(sunBall);
    const moon = sph(2.2, "#e2e8f0", -55, 44, -75); moon.visible = false; scene.add(moon);
    // Tanah, padang, laluan tanah
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(86, 76), mat("#58b368")); ground.rotation.x = -Math.PI / 2; scene.add(ground);
    const field = new THREE.Mesh(new THREE.CircleGeometry(9, 32), mat("#7ed957")); field.rotation.x = -Math.PI / 2; field.position.set(6, 0.02, 18); scene.add(field);
    for (const [w, d, x, z, r] of [[4, 52, 0, -2, 0], [46, 3.4, -2, 4, 0], [3.4, 34, -17, 0, 0], [30, 3, 10, 12, 0.5]] as const) {
      const p = box(w, 0.06, d, "#e7c98f", x, 0.03, z); p.rotation.y = r; scene.add(p);
    }
    // Sungai timur + jetty + perahu/sampan
    const river = new THREE.Mesh(new THREE.PlaneGeometry(20, 76), new THREE.MeshStandardMaterial({ color: new THREE.Color("#0ea5b7"), transparent: true, opacity: 0.88, roughness: 0.25 }));
    river.rotation.x = -Math.PI / 2; river.position.set(35, 0.05, 0); scene.add(river);
    for (let i = 0; i < 26; i++) { const w = box(1.6 + (i % 3), 0.05, 0.22, "#a5f3fc", 28 + (i * 7) % 15, 0.1, -34 + i * 2.7); scene.add(w); }
    const jetty = new THREE.Group();
    jetty.add(box(9, 0.28, 2.4, "#a9744f", 0, 0.55, 0));
    for (let i = 0; i < 6; i++) jetty.add(cyl(0.14, 0.14, 1.1, "#7c4a21", -4 + i * 1.6, 0.2, i % 2 ? 1 : -1));
    jetty.position.set(26, 0, 8); scene.add(jetty);
    const boat = new THREE.Group();
    boat.add(box(4.6, 0.7, 1.7, "#b45309", 0, 0.45, 0));
    const bow = cone(0.85, 1.6, "#92400e", 2.9, 0.5, 0, 4); bow.rotation.z = -Math.PI / 2; boat.add(bow);
    boat.add(box(1.8, 0.9, 1.4, "#fef3c7", -0.4, 1.15, 0));
    boat.add(cone(1.5, 0.8, "#0e7a4f", -0.4, 1.95, 0, 4));
    boat.position.set(30, 0.1, -6); boat.rotation.y = 0.4; scene.add(boat);
    const sampan = boat.clone(); sampan.scale.setScalar(0.65); sampan.position.set(31, 0.1, 13); sampan.rotation.y = -0.5; scene.add(sampan);
    // Masjid utara
    const mosque = new THREE.Group();
    mosque.add(box(16, 5.4, 9, "#fdf6e3", 0, 2.7, 0)); mosque.add(box(17, 0.6, 10, "#0e7a4f", 0, 5.6, 0));
    const dome = new THREE.Mesh(new THREE.SphereGeometry(3.6, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), mat("#0e7a4f")); dome.position.y = 5.8; mosque.add(dome);
    const cres = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.16, 8, 20, Math.PI * 1.45), mat("#e8a91c")); cres.position.y = 10; cres.rotation.z = Math.PI * 0.78; mosque.add(cres);
    for (const sx of [-9.2, 9.2]) { mosque.add(cyl(0.85, 1.05, 12, "#fdf6e3", sx, 6, 0)); mosque.add(cone(1.3, 2.4, "#0e7a4f", sx, 13.1, 0)); }
    mosque.add(box(2.6, 3.6, 0.3, "#7c4a21", 0, 1.8, 4.6));
    const ms = sign("MASJID", 5); ms.position.set(0, 4.4, 4.65); mosque.add(ms);
    mosque.position.set(0, 0, -29); scene.add(mosque);
    // Rumah, kedai, pasar, gerai, pondok, kedai kopi
    scene.add(house(12, 12, "#fde68a", "#dc2626", "RUMAH", -0.5));
    scene.add(house(-8, 14, "#bfdbfe", "#7c3aed", undefined, 0.4));
    scene.add(house(15, -14, "#fecdd3", "#b45309", undefined, -0.9));
    scene.add(house(-26, -18, "#bbf7d0", "#0e7a4f", "KEDAI RUNCIT", 0.7));
    scene.add(stall(-20, -9, "#dc2626", "PASAR • IKAN", 0.25));
    scene.add(stall(-23, -3, "#f59e0b", "PASAR • AYAM", 1.1));
    scene.add(stall(-13, 1, "#059669", "NASI LEMAK", 0.15));
    scene.add(stall(-20, 13, "#92400e", "KEDAI KOPI", -0.2));
    const pondok = new THREE.Group();
    pondok.add(box(5.6, 0.3, 5, "#c49a6c", 0, 0.5, 0));
    for (const [px, pz] of [[-2.5, -2.2], [2.5, -2.2], [-2.5, 2.2], [2.5, 2.2]] as const) pondok.add(cyl(0.13, 0.13, 2.6, "#7c4a21", px, 1.8, pz));
    const proof = cone(4.2, 1.7, "#b45309", 0, 3.9, 0, 4); proof.rotation.y = Math.PI / 4; pondok.add(proof);
    const ps = sign("PONDOK", 4); ps.position.set(0, 2.8, 2.55); pondok.add(ps);
    pondok.position.set(16, 0, -2); scene.add(pondok);
    // Pokok, palma, lampu, awan, wau hiasan, buaian
    const lampBulbs: THREE.Mesh[] = [];
    for (const [x, z, p] of [[-10, -16, 0], [11, -17, 1], [-15, 18, 1], [20, 18, 1], [-28, 8, 0], [22, -16, 1], [-6, -8, 0], [8, 6, 0], [-26, -12, 1], [18, 22, 0]] as const) scene.add(tree(x, z, p === 1));
    for (const [x, z] of [[-4, -12], [4, -12], [-14, 4], [10, 12], [-20, 2], [20, 4]] as const) {
      scene.add(cyl(0.09, 0.09, 3.2, "#374151", x, 1.6, z));
      const b = sph(0.3, "#ffe066", x, 3.35, z); (b.material as THREE.MeshStandardMaterial).emissive = new THREE.Color("#554400"); scene.add(b); lampBulbs.push(b);
    }
    const clouds: THREE.Group[] = [];
    for (let i = 0; i < 7; i++) { const cl = new THREE.Group(); for (let k = 0; k < 4; k++) { const s = sph(1.5 - k * 0.2, "#ffffff", k * 1.6 - 2, (k % 2) * 0.4, 0); s.scale.y = 0.55; cl.add(s); } cl.position.set(-42 + i * 14, 19 + (i % 3) * 2, -28 + (i % 4) * 10); scene.add(cl); clouds.push(cl); }
    // Avatar + NPC
    const avatar = figure(false, "#0e7a4f"); scene.add(avatar.g);
    const npcFigs = NPCS.map((n) => { const f = figure(n.female, n.baju); f.g.position.set(n.x, 0, n.z); f.g.rotation.y = Math.atan2(-n.x, -n.z); const s = sign(n.name, 2.6); s.position.y = 3; f.g.add(s); scene.add(f.g); return f; });
    // Penanda lokasi berdenyut
    const rings = SPOTS.map((s) => { const r = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.45, 28), new THREE.MeshBasicMaterial({ color: 0xffd43b, transparent: true, opacity: 0.85, side: THREE.DoubleSide })); r.rotation.x = -Math.PI / 2; r.position.set(s.x, 0.09, s.z); scene.add(r); return r; });
    const resize = () => { const w = mount.clientWidth || 360, h = mount.clientHeight || 640; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    resize(); const ro = new ResizeObserver(resize); ro.observe(mount);
    const blockers: [number, number, number][] = [[0, -29, 8], [12, 12, 3.4], [-8, 14, 3.4], [15, -14, 3.4], [-26, -18, 3.4], [-20, -9, 2.6], [-23, -3, 2.6], [-13, 1, 2.6], [-20, 13, 2.6], [16, -2, 3]];
    let raf = 0, last = performance.now(), elapsed = 0, lastCaption = "";
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000); last = now; elapsed += dt;
      const st = stateRef.current;
      let ix = st.joy.x, iz = -st.joy.y;
      if (st.keys.has("KeyW") || st.keys.has("ArrowUp")) iz += 1;
      if (st.keys.has("KeyS") || st.keys.has("ArrowDown")) iz -= 1;
      if (st.keys.has("KeyA") || st.keys.has("ArrowLeft")) ix -= 1;
      if (st.keys.has("KeyD") || st.keys.has("ArrowRight")) ix += 1;
      const len = Math.hypot(ix, iz); if (len > 1) { ix /= len; iz /= len; }
      const moving = !st.paused && len > 0.12;
      if (moving) {
        const sin = Math.sin(st.camYaw), cos = Math.cos(st.camYaw);
        const wx = ix * cos - iz * sin, wz = -ix * sin - iz * cos;
        let nx = st.x + wx * 6.2 * dt, nz = st.z + wz * 6.2 * dt;
        nx = Math.max(-31, Math.min(27.5, nx)); nz = Math.max(-25, Math.min(27, nz));
        for (const [bx, bz, br] of blockers) { const d = Math.hypot(nx - bx, nz - bz); if (d < br && d > 0.01) { nx = bx + ((nx - bx) / d) * br; nz = bz + ((nz - bz) / d) * br; } }
        st.x = nx; st.z = nz; st.yaw = Math.atan2(wx, wz);
      }
      avatar.g.position.set(st.x, moving ? Math.abs(Math.sin(elapsed * 11)) * 0.07 : 0, st.z);
      avatar.g.rotation.y = st.yaw;
      // GLB statik tiada rig: bob + lean + sway badan penuh
      swayWatak(avatar.body, elapsed * 11, moving, elapsed);
      npcFigs.forEach((f, i) => { f.body.rotation.z = Math.sin(elapsed * 1.5 + i) * 0.04; f.g.position.y = Math.abs(Math.sin(elapsed * 2 + i * 2)) * 0.04; });
      boat.position.y = 0.1 + Math.sin(elapsed * 1.4) * 0.08; boat.rotation.z = Math.sin(elapsed * 1.1) * 0.04;
      sampan.position.y = 0.1 + Math.cos(elapsed * 1.6) * 0.07;
      rings.forEach((r, i) => { const s = 1 + Math.sin(elapsed * 3 + i) * 0.14; r.scale.set(s, s, 1); });
      clouds.forEach((c, i) => { c.position.x += dt * (0.45 + i * 0.05); if (c.position.x > 58) c.position.x = -58; });
      // Siang/malam
      const nightNow = st.night;
      scene.background = new THREE.Color(nightNow ? "#172554" : "#8fd3f4");
      scene.fog = new THREE.Fog(nightNow ? "#1e3a5f" : "#bfe8fb", 55, 130);
      hemi.intensity = nightNow ? 0.5 : 1.15; sun.intensity = nightNow ? 0.35 : 1.7;
      sunBall.visible = !nightNow; moon.visible = nightNow;
      lampBulbs.forEach((b) => { (b.material as THREE.MeshStandardMaterial).emissive = new THREE.Color(nightNow ? "#f59e0b" : "#554400"); });
      // Kamera ikut avatar
      const dist = 9.5;
      camera.position.set(st.x + Math.sin(st.camYaw) * Math.cos(st.camPitch) * dist, 1.7 + Math.sin(st.camPitch) * dist, st.z + Math.cos(st.camYaw) * Math.cos(st.camPitch) * dist);
      camera.lookAt(st.x, 1.6, st.z);
      // Lokasi terdekat → caption pill + prompt
      let best: Spot | null = null, bd = 4.6;
      for (const s of SPOTS) { const d = Math.hypot(st.x - s.x, st.z - s.z); if (d < bd) { bd = d; best = s; } }
      const cap = best ? best.caption : st.z < -14 ? "Dengar azan… jom ke masjid" : st.x > 18 ? "Sungai kampung — jetty & perahu" : "Cuti di kampung… jalan-jalan, jangan lupa solat";
      if (cap !== lastCaption) { lastCaption = cap; setCaption(cap); setNear(best); }
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(loop);
    const kd = (e: KeyboardEvent) => { stateRef.current.keys.add(e.code); if (e.code === "KeyE") { const s = SPOTS.find((x) => Math.hypot(stateRef.current.x - x.x, stateRef.current.z - x.z) < 4.6); if (s) setGame(s.id); } };
    const ku = (e: KeyboardEvent) => stateRef.current.keys.delete(e.code);
    addEventListener("keydown", kd); addEventListener("keyup", ku);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); removeEventListener("keydown", kd); removeEventListener("keyup", ku); renderer.dispose(); renderer.domElement.remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 z-40 bg-sky-300">
      <div ref={mountRef} className="absolute inset-0"
        onPointerDown={(e) => { (e.currentTarget as HTMLElement).dataset.drag = `${e.pointerId},${e.clientX},${e.clientY}`; }}
        onPointerMove={(e) => { const d = (e.currentTarget as HTMLElement).dataset.drag; if (!d) return; const [id, x, y] = d.split(",").map(Number); if (id !== e.pointerId) return; stateRef.current.camYaw -= (e.clientX - (x ?? 0)) * 0.006; stateRef.current.camPitch = Math.max(0.12, Math.min(1.05, stateRef.current.camPitch + (e.clientY - (y ?? 0)) * 0.004)); (e.currentTarget as HTMLElement).dataset.drag = `${e.pointerId},${e.clientX},${e.clientY}`; }}
        onPointerUp={(e) => { delete (e.currentTarget as HTMLElement).dataset.drag; }} />
      {/* HUD minimal */}
      <div className="absolute inset-x-0 top-0 flex items-start gap-1.5 p-2">
        <span className="rounded-full border-2 border-white bg-amber-400 px-3 py-1.5 text-sm font-black shadow">🪙 {progress.coins}</span>
        <span className="rounded-full border-2 border-white bg-white/90 px-3 py-1.5 text-xs font-black shadow">🎯 {quest.length}/6</span>
        <span className="ml-auto flex gap-1.5">
          <button type="button" onClick={() => setNight((n) => !n)} className="min-h-[44px] rounded-full border-2 border-white bg-indigo-600 px-3 text-sm font-black text-white shadow">{night ? "☀️ Siang" : "🌙 Malam"}</button>
          <button type="button" onClick={onExit} className="min-h-[44px] rounded-full border-2 border-white bg-rose-500 px-3 text-sm font-black text-white shadow">Keluar</button>
        </span>
      </div>
      <p className="absolute left-2 top-14 max-w-[230px] rounded-2xl border-2 border-white bg-white/85 px-3 py-2 text-xs font-bold shadow">
        {playerName} · Jalan dengan joystick / WASD. Quest: masjid, pasar, perahu, nasi lemak, dam haji, congkak.
      </p>
      {toast && <p className="pop-in absolute inset-x-0 top-32 mx-auto w-fit rounded-full border-2 border-white bg-emerald-600 px-4 py-2 text-sm font-black text-white shadow-lg">{toast}</p>}
      {npcTalk && (
        <button type="button" onClick={() => setNpcTalk(null)} className="absolute inset-x-3 bottom-44 mx-auto max-w-md rounded-3xl border-4 border-white bg-white p-3 text-left shadow-xl">
          <span className="text-sm font-bold">{npcTalk}</span><span className="block text-xs text-[var(--dim)]">Tekan untuk tutup</span>
        </button>
      )}
      {/* Caption pill + prompt interaksi */}
      <div className="absolute inset-x-0 bottom-44 flex flex-col items-center gap-2 px-3">
        {near && !game && (
          <button type="button" onClick={() => { primeAudio(); sfxTap(); setGame(near.id); }} className="pop-in min-h-[56px] rounded-full border-4 border-white bg-[var(--gold,#ffd43b)] px-5 py-2 text-base font-black shadow-xl">
            ▶ {near.label}
          </button>
        )}
        <p className="rounded-full bg-black/55 px-4 py-2 text-center text-sm font-bold text-white">{caption}</p>
      </div>
      <Joystick onMove={(x, y) => { stateRef.current.joy = { x, y }; }} />
      <div className="absolute bottom-5 right-4 flex flex-col gap-2">
        <button type="button" aria-label="Salam NPC" onClick={() => { const st = stateRef.current; const n = NPCS.map((v) => ({ v, d: Math.hypot(st.x - v.x, st.z - v.z) })).sort((a, b) => a.d - b.d)[0]; setNpcTalk(n && n.d < 6 ? `${n.v.name}: “${n.v.line}”` : "Pergi dekat orang kampung, beri salam."); sfxPop(); }}
          className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-emerald-500 text-sm font-black text-white shadow-xl active:scale-95">Salam</button>
      </div>
      {game && <MiniGame id={game} onClose={() => setGame(null)} reward={reward} confetti={() => confettiBurst(mountRef.current)} />}
    </div>
  );
}
function Joystick({ onMove }: { onMove: (x: number, y: number) => void }) {
  const ref = useRef<HTMLDivElement>(null); const [knob, setKnob] = useState({ x: 0, y: 0 }); const pid = useRef<number | null>(null);
  const upd = (cx: number, cy: number) => { const r = ref.current!.getBoundingClientRect(); let dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2); const max = r.width / 2 - 8, l = Math.hypot(dx, dy); if (l > max) { dx = dx / l * max; dy = dy / l * max; } setKnob({ x: dx, y: dy }); onMove(dx / max, dy / max); };
  const end = () => { pid.current = null; setKnob({ x: 0, y: 0 }); onMove(0, 0); };
  return (
    <div ref={ref} role="application" aria-label="Joystick" className="absolute bottom-5 left-4 h-32 w-32 touch-none rounded-full border-4 border-white/80 bg-black/20 shadow-xl"
      onPointerDown={(e) => { pid.current = e.pointerId; (e.target as HTMLElement).setPointerCapture(e.pointerId); upd(e.clientX, e.clientY); }}
      onPointerMove={(e) => { if (pid.current === e.pointerId) upd(e.clientX, e.clientY); }} onPointerUp={end} onPointerCancel={end}>
      <div className="absolute left-1/2 top-1/2 h-14 w-14 rounded-full border-4 border-white bg-white/85 shadow" style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }} />
    </div>
  );
}
// ── Mini-game close-up ──────────────────────────────────────────────────────
function Shell({ title, sub, onClose, children }: { title: string; sub: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-gradient-to-b from-emerald-800 to-teal-950 p-3" role="dialog" aria-label={title}>
      <div className="mx-auto max-w-md">
        <div className="flex items-center justify-between gap-2">
          <div><h2 className="font-display text-2xl font-black text-white">{title}</h2><p className="text-sm font-semibold text-emerald-100">{sub}</p></div>
          <button type="button" onClick={onClose} className="min-h-[44px] shrink-0 rounded-full bg-white px-4 font-black shadow">Tutup</button>
        </div>
        <div className="mt-3 rounded-[28px] border-4 border-white bg-[var(--surface,#fff)] p-4 shadow-2xl">{children}</div>
      </div>
    </div>
  );
}
const btn = "font-display min-h-[52px] rounded-full bg-[var(--accent,#0e7a4f)] px-4 py-2 font-black text-white shadow active:scale-95";
const btn2 = "font-display min-h-[52px] rounded-full bg-[var(--sand,#f3ead2)] px-4 py-2 font-black shadow active:scale-95";
function MiniGame({ id, onClose, reward, confetti }: { id: GameId; onClose: () => void; reward: (c: number, q?: string, m?: string) => void; confetti: () => void }) {
  if (id === "congkak") return <Congkak onClose={onClose} reward={reward} />;
  if (id === "dam") return <DamHaji onClose={onClose} reward={reward} confetti={confetti} />;
  if (id === "karom") return <Karom onClose={onClose} reward={reward} />;
  if (id === "pancing") return <Pancing onClose={onClose} reward={reward} />;
  if (id === "wau") return <Wau onClose={onClose} reward={reward} />;
  if (id === "nasi") return <NasiLemak onClose={onClose} reward={reward} />;
  if (id === "pasar") return <Pasar onClose={onClose} reward={reward} confetti={confetti} />;
  if (id === "perahu") return <Perahu onClose={onClose} reward={reward} />;
  return <MasjidQuest onClose={onClose} reward={reward} confetti={confetti} />;
}
function Congkak({ onClose, reward }: { onClose: () => void; reward: (c: number, q?: string, m?: string) => void }) {
  const [pits, setPits] = useState<number[]>(Array(14).fill(7).map((v, i) => (i === 6 || i === 13 ? 0 : v)));
  const [msg, setMsg] = useState("Pilih lubang sebelah kamu (bawah). Tabur ikut pusingan.");
  const [done, setDone] = useState(false);
  const sow = (board: number[], start: number, store: number) => {
    const b = [...board]; let seeds = b[start]!; b[start] = 0; let i = start;
    while (seeds > 0) { i = (i + 1) % 14; if (i === (store === 6 ? 13 : 6)) continue; b[i]!++; seeds--; }
    if (i !== store && b[i] === 1 && ((store === 6 && i < 6) || (store === 13 && i > 6 && i < 13))) { const opp = 12 - i; b[store]! += b[opp]! + 1; b[opp] = 0; b[i] = 0; }
    return { b, again: i === store };
  };
  const play = (idx: number) => {
    if (done || idx > 5 || pits[idx] === 0) return;
    let { b, again } = sow(pits, idx, 6); sfxPop();
    if (!again) {
      let guard = 0;
      while (guard++ < 4) { const opts = [7, 8, 9, 10, 11, 12].filter((i) => b[i]! > 0); if (!opts.length) break; const pick = opts[Math.floor(Math.random() * opts.length)]!; const r = sow(b, pick, 13); b = r.b; if (!r.again) break; }
      setMsg("Giliran kamu lagi.");
    } else setMsg("Masuk rumah — main lagi!");
    if (b.slice(0, 6).every((v) => v === 0) || b.slice(7, 13).every((v) => v === 0)) {
      b[6]! += b.slice(0, 6).reduce((a, v) => a + v, 0); b[13]! += b.slice(7, 13).reduce((a, v) => a + v, 0);
      for (let i = 0; i < 14; i++) if (i !== 6 && i !== 13) b[i] = 0;
      setDone(true); const win = b[6]! >= b[13]!; setMsg(win ? `Kamu menang ${b[6]}–${b[13]}!` : `NPC menang ${b[13]}–${b[6]}. Cuba lagi.`);
      reward(win ? 8 : 2, "congkak", win ? "Congkak menang +8 Dinar" : "Congkak siap +2 Dinar");
    }
    setPits(b);
  };
  const Pit = ({ i, mine }: { i: number; mine?: boolean }) => (
    <button type="button" disabled={!mine || done} onClick={() => play(i)} className={`flex h-16 w-full flex-col items-center justify-center rounded-full border-4 font-black ${mine && pits[i]! > 0 ? "border-amber-600 bg-amber-100 active:scale-95" : "border-amber-800/40 bg-amber-50"}`}>
      <span className="text-xl">{pits[i]}</span><span className="text-[10px]">{"●".repeat(Math.min(7, pits[i]!))}</span>
    </button>
  );
  return <Shell title="Congkak" sub="Beranda rumah • lawan NPC" onClose={onClose}>
    <p className="mb-3 rounded-2xl bg-amber-50 p-3 text-sm font-bold">{msg}</p>
    <div className="rounded-[36px] bg-gradient-to-b from-amber-700 to-amber-900 p-3">
      <div className="grid grid-cols-7 gap-1.5">{[12, 11, 10, 9, 8, 7].map((i) => <Pit key={i} i={i} />)}<div className="flex h-16 items-center justify-center rounded-full bg-rose-200 font-black">NPC<br />{pits[13]}</div></div>
      <div className="mt-2 grid grid-cols-7 gap-1.5"><div className="flex h-16 items-center justify-center rounded-full bg-emerald-200 font-black">Kamu<br />{pits[6]}</div>{[0, 1, 2, 3, 4, 5].map((i) => <Pit key={i} i={i} mine />)}</div>
    </div>
    <button type="button" className={`${btn2} mt-3 w-full`} onClick={() => { setPits(Array(14).fill(7).map((v, i) => (i === 6 || i === 13 ? 0 : v))); setDone(false); setMsg("Pilih lubang sebelah kamu."); }}>Main semula</button>
  </Shell>;
}
// Dam haji vs robot AI (kedai kopi pasar): makan wajib, raja, AI minimax ringkas.
type DamPiece = { p: 1 | 2; king: boolean } | null;
function damMoves(b: DamPiece[], player: 1 | 2) {
  const moves: { from: number; to: number; cap?: number }[] = [];
  for (let i = 0; i < 64; i++) { const pc = b[i]; if (!pc || pc.p !== player) continue; const r = Math.floor(i / 8), c = i % 8;
    const dirs = pc.king ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : player === 1 ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]];
    for (const [dr, dc] of dirs) { const r1 = r + dr!, c1 = c + dc!; if (r1 < 0 || r1 > 7 || c1 < 0 || c1 > 7) continue; const j = r1 * 8 + c1;
      if (!b[j]) moves.push({ from: i, to: j });
      else if (b[j]!.p !== player) { const r2 = r + dr! * 2, c2 = c + dc! * 2; if (r2 >= 0 && r2 < 8 && c2 >= 0 && c2 < 8 && !b[r2 * 8 + c2]) moves.push({ from: i, to: r2 * 8 + c2, cap: j }); } } }
  const caps = moves.filter((m) => m.cap !== undefined); return caps.length ? caps : moves;
}
function damApply(b: DamPiece[], m: { from: number; to: number; cap?: number }) {
  const nb = [...b]; const pc = { ...nb[m.from]! }; nb[m.from] = null; if (m.cap !== undefined) nb[m.cap] = null;
  if ((pc.p === 1 && m.to < 8) || (pc.p === 2 && m.to >= 56)) pc.king = true; nb[m.to] = pc; return nb;
}
function damScore(b: DamPiece[]) { return b.reduce((s, pc) => s + (!pc ? 0 : (pc.p === 2 ? 1 : -1) * (pc.king ? 3 : 1)), 0); }
function DamHaji({ onClose, reward, confetti }: { onClose: () => void; reward: (c: number, q?: string, m?: string) => void; confetti: () => void }) {
  const init = (): DamPiece[] => Array.from({ length: 64 }, (_, i) => { const r = Math.floor(i / 8), c = i % 8; if ((r + c) % 2 === 0) return null; if (r < 3) return { p: 2, king: false }; if (r > 4) return { p: 1, king: false }; return null; });
  const [board, setBoard] = useState<DamPiece[]>(init); const [sel, setSel] = useState<number | null>(null);
  const [msg, setMsg] = useState("Kamu buah hijau. Makan wajib bila boleh. Robot AI fikir 2 langkah.");
  const [done, setDone] = useState(false);
  const myMoves = damMoves(board, 1);
  const finish = (b: DamPiece[]) => {
    const mine = b.filter((p) => p?.p === 1).length, robot = b.filter((p) => p?.p === 2).length;
    if (mine === 0 || damMoves(b, 1).length === 0) { setDone(true); setMsg("Robot menang. Adab main: salam & cuba lagi."); reward(2, "dam", "Dam haji siap +2 Dinar"); return true; }
    if (robot === 0 || damMoves(b, 2).length === 0) { setDone(true); setMsg("Kamu menang lawan robot!"); reward(10, "dam", "Dam haji menang +10 Dinar"); confetti(); return true; }
    return false;
  };
  const robotTurn = (b: DamPiece[]) => {
    let cur = b, guard = 0;
    while (guard++ < 4) {
      const moves = damMoves(cur, 2); if (!moves.length) break;
      let best = moves[0]!, bestScore = -Infinity;
      for (const m of moves) { const after = damApply(cur, m); const replies = damMoves(after, 1); const worst = replies.length ? Math.min(...replies.map((r) => damScore(damApply(after, r)))) : 99; const s = worst + Math.random() * 0.3; if (s > bestScore) { bestScore = s; best = m; } }
      cur = damApply(cur, best);
      if (best.cap === undefined) break;
      const more = damMoves(cur, 2).filter((m) => m.from === best.to && m.cap !== undefined); if (!more.length) break;
    }
    setBoard(cur); if (!finish(cur)) setMsg("Robot dah jalan. Giliran kamu.");
  };
  const tap = (i: number) => {
    if (done) return;
    if (sel !== null) { const m = myMoves.find((v) => v.from === sel && v.to === i); if (m) { const nb = damApply(board, m); setSel(null); sfxPop();
      if (m.cap !== undefined && damMoves(nb, 1).some((v) => v.from === m.to && v.cap !== undefined)) { setBoard(nb); setSel(m.to); setMsg("Makan lagi! Teruskan."); return; }
      setBoard(nb); if (!finish(nb)) { setMsg("Robot berfikir…"); window.setTimeout(() => robotTurn(nb), 550); } return; } }
    if (board[i]?.p === 1 && myMoves.some((m) => m.from === i)) setSel(i); else setSel(null);
  };
  return <Shell title="Dam Haji" sub="Kedai kopi pasar • lawan robot AI" onClose={onClose}>
    <p className="mb-3 rounded-2xl bg-amber-50 p-3 text-sm font-bold">🤖 {msg}</p>
    <div className="mx-auto grid max-w-[340px] grid-cols-8 overflow-hidden rounded-2xl border-4 border-amber-900">
      {board.map((pc, i) => { const dark = (Math.floor(i / 8) + i % 8) % 2 === 1; const target = sel !== null && myMoves.some((m) => m.from === sel && m.to === i);
        return <button key={i} type="button" aria-label={`petak ${i + 1}`} onClick={() => tap(i)} className={`flex aspect-square items-center justify-center ${dark ? "bg-amber-800" : "bg-amber-100"} ${target ? "ring-4 ring-inset ring-yellow-300" : ""}`}>
          {pc && <span className={`flex h-[78%] w-[78%] items-center justify-center rounded-full border-2 text-sm shadow ${pc.p === 1 ? "border-emerald-200 bg-emerald-600 text-white" : "border-rose-200 bg-rose-600 text-white"} ${sel === i ? "ring-4 ring-yellow-300" : ""}`}>{pc.king ? "♛" : "●"}</span>}
        </button>; })}
    </div>
    <button type="button" className={`${btn2} mt-3 w-full`} onClick={() => { setBoard(init()); setSel(null); setDone(false); setMsg("Kamu buah hijau. Makan wajib bila boleh."); }}>Main semula</button>
  </Shell>;
}
function Karom({ onClose, reward }: { onClose: () => void; reward: (c: number, q?: string, m?: string) => void }) {
  const [aim, setAim] = useState(0); const [power, setPower] = useState(55); const [shots, setShots] = useState(0); const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(() => Array.from({ length: 9 }, (_, i) => ({ x: 38 + (i % 3) * 12, y: 34 + Math.floor(i / 3) * 12, gone: false })));
  const [msg, setMsg] = useState("Laraskan arah & kekuatan, jentik striker masukkan buah ke lubang penjuru.");
  const flick = () => {
    if (shots >= 6) return;
    const hit = Math.abs(aim) <= 14 && power >= 45 && power <= 82;
    const next = coins.map((c) => ({ ...c })); let gained = 0;
    if (hit) { const alive = next.filter((c) => !c.gone); const n = power > 68 ? Math.min(2, alive.length) : Math.min(1, alive.length); alive.slice(0, n).forEach((c) => { c.gone = true; }); gained = n; }
    const ns = score + gained, nshots = shots + 1; setCoins(next); setScore(ns); setShots(nshots); sfxPop();
    setMsg(hit ? `Masuk ${gained} buah!` : Math.abs(aim) > 14 ? "Arah lari — betulkan aim." : power < 45 ? "Terlalu perlahan." : "Terlalu kuat, buah melantun keluar.");
    if (nshots >= 6 || next.every((c) => c.gone)) reward(ns >= 4 ? 8 : 3, "karom", `Karom ${ns} buah`);
  };
  return <Shell title="Karom" sub="Pondok permainan • close-up papan" onClose={onClose}>
    <p className="mb-2 rounded-2xl bg-amber-50 p-3 text-sm font-bold">{msg} <span className="float-right">Buah {score}/9 • Jentik {shots}/6</span></p>
    <div className="relative mx-auto aspect-square max-w-[340px] rounded-3xl border-8 border-amber-900 bg-amber-100">
      {[[4, 4], [92, 4], [4, 92], [92, 92]].map(([x, y], i) => <span key={i} className="absolute h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full bg-neutral-900" style={{ left: `${x}%`, top: `${y}%` }} />)}
      <span className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-rose-400" />
      {coins.map((c, i) => !c.gone && <span key={i} className={`absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 text-xs font-black ${i === 4 ? "border-rose-700 bg-rose-500 text-white" : "border-neutral-700 bg-white"}`} style={{ left: `${c.x}%`, top: `${c.y}%` }}>●</span>)}
      <span className="absolute bottom-[7%] left-1/2 h-10 w-10 -translate-x-1/2 rounded-full border-4 border-sky-700 bg-sky-300 shadow" style={{ transform: `translateX(calc(-50% + ${aim * 1.4}px))` }} />
      <span className="absolute bottom-[16%] left-1/2 h-24 w-1 origin-bottom border-l-4 border-dashed border-sky-600" style={{ transform: `translateX(-50%) rotate(${aim}deg)` }} />
    </div>
    <label className="mt-3 block text-sm font-black">Arah {aim}°<input type="range" min={-35} max={35} value={aim} onChange={(e) => setAim(Number(e.target.value))} className="w-full accent-emerald-600" /></label>
    <label className="block text-sm font-black">Kekuatan {power}%<input type="range" min={10} max={100} value={power} onChange={(e) => setPower(Number(e.target.value))} className="w-full accent-rose-500" /></label>
    <button type="button" className={`${btn} mt-2 w-full`} onClick={flick} disabled={shots >= 6}>Jentik!</button>
  </Shell>;
}
function Pancing({ onClose, reward }: { onClose: () => void; reward: (c: number, q?: string, m?: string) => void }) {
  const [phase, setPhase] = useState<"ready" | "wait" | "bite" | "done">("ready"); const [fish, setFish] = useState(0); const [msg, setMsg] = useState("Tekan baling, tunggu pelampung tenggelam, cepat tarik!");
  const timer = useRef<number | null>(null);
  const cast = () => { setPhase("wait"); setMsg("Tunggu… ikan menghampiri umpan."); timer.current = window.setTimeout(() => { setPhase("bite"); setMsg("Pelampung tenggelam — TARIK sekarang!"); timer.current = window.setTimeout(() => { setPhase("ready"); setMsg("Ikan terlepas. Baling lagi."); }, 1100); }, 1400 + Math.random() * 2200); };
  const pull = () => { if (phase !== "bite") return; if (timer.current) clearTimeout(timer.current); const n = fish + 1; setFish(n); sfxComplete(); setMsg(`Dapat ikan ke-${n}! Alhamdulillah.`); if (n >= 3) { setPhase("done"); reward(8, "pancing", "Memancing 3 ikan +8 Dinar"); } else setPhase("ready"); };
  return <Shell title="Memancing" sub="Jetty sungai • timing pelampung" onClose={onClose}>
    <div className="relative h-64 overflow-hidden rounded-3xl bg-gradient-to-b from-sky-300 via-cyan-300 to-teal-600">
      <span className="absolute left-4 top-4 text-4xl">🎣</span><span className="absolute bottom-3 left-3 text-3xl">{"🐟".repeat(fish)}</span>
      <span className={`absolute left-1/2 text-4xl transition-all ${phase === "bite" ? "top-[62%] scale-125" : phase === "wait" ? "top-[52%]" : "top-[38%]"}`}>🛟</span>
      {phase === "bite" && <span className="absolute left-[58%] top-[55%] animate-ping text-3xl">💦</span>}
    </div>
    <p className="my-3 rounded-2xl bg-cyan-50 p-3 text-sm font-bold">{msg}</p>
    {phase === "bite" ? <button type="button" className={`${btn} w-full !bg-rose-500 text-xl`} onClick={pull}>TARIK!</button>
      : <button type="button" className={`${btn} w-full`} onClick={cast} disabled={phase === "wait" || phase === "done"}>{phase === "done" ? "Siap 3 ikan" : phase === "wait" ? "Menunggu…" : "Baling kail"}</button>}
  </Shell>;
}
function Wau({ onClose, reward }: { onClose: () => void; reward: (c: number, q?: string, m?: string) => void }) {
  const [y, setY] = useState(55); const [letters, setLetters] = useState(0); const [time, setTime] = useState(20); const [playing, setPlaying] = useState(false);
  const hold = useRef(false);
  useEffect(() => { if (!playing) return; const id = window.setInterval(() => { setY((v) => Math.max(5, Math.min(92, v + (hold.current ? -2.4 : 1.7) + (Math.random() - 0.5) * 2))); setTime((t) => { if (t <= 0.2) { setPlaying(false); return 0; } return t - 0.2; }); }, 200); return () => clearInterval(id); }, [playing]);
  useEffect(() => { if (playing && y > 28 && y < 62 && Math.random() < 0.16) setLetters((v) => Math.min(8, v + 1)); }, [y, playing]);
  useEffect(() => { if (!playing && time === 0) reward(letters >= 5 ? 8 : 3, "wau", `Wau kumpul ${letters} huruf`); // eslint-disable-next-line
  }, [playing, time]);
  return <Shell title="Wau" sub="Padang • tahan tali, kumpul huruf Jawi" onClose={onClose}>
    <div className="relative h-72 overflow-hidden rounded-3xl bg-gradient-to-b from-sky-300 to-emerald-200">
      <span className="absolute right-4 top-3 text-sm font-black">⏱ {Math.ceil(time)}s • Huruf {letters}/8</span>
      <span className="absolute inset-x-0 top-[28%] border-t-4 border-dashed border-emerald-500/60" /><span className="absolute inset-x-0 top-[62%] border-t-4 border-dashed border-emerald-500/60" />
      <span className="absolute left-1/2 text-6xl transition-all" style={{ top: `${y}%`, transform: "translate(-50%,-50%) rotate(-8deg)" }}>🪁</span>
      <span className="absolute bottom-2 left-1/2 text-3xl">🧕</span>
    </div>
    <p className="my-3 text-sm font-bold">Tekan & tahan untuk naik, lepas untuk turun. Kekal dalam zon hijau kumpul huruf.</p>
    {!playing ? <button type="button" className={`${btn} w-full`} onClick={() => { setY(55); setLetters(0); setTime(20); setPlaying(true); }}>Mula terbang</button>
      : <button type="button" className={`${btn} w-full select-none text-xl`} onPointerDown={() => { hold.current = true; }} onPointerUp={() => { hold.current = false; }} onPointerLeave={() => { hold.current = false; }}>TAHAN TALI</button>}
  </Shell>;
}
function Sequence({ steps, onDone, doneMsg }: { steps: string[]; onDone: () => void; doneMsg: string }) {
  const [idx, setIdx] = useState(0); const [msg, setMsg] = useState("Tekan ikut turutan yang betul.");
  const shuffled = useRef([...steps].sort(() => Math.random() - 0.5)).current;
  return <div>
    <p className="mb-3 rounded-2xl bg-emerald-50 p-3 text-sm font-bold">{idx >= steps.length ? doneMsg : `${msg} (${idx}/${steps.length})`}</p>
    <div className="grid grid-cols-2 gap-2">{shuffled.map((s) => { const doneStep = steps.indexOf(s) < idx; return (
      <button key={s} type="button" disabled={doneStep} onClick={() => { if (s === steps[idx]) { sfxCorrect(); const n = idx + 1; setIdx(n); setMsg("Betul!"); if (n >= steps.length) onDone(); } else { sfxWrongSoft(); setMsg(`Belum — lepas ini: ${steps[idx]}`); } }}
        className={`min-h-[56px] rounded-2xl border-4 px-2 font-black ${doneStep ? "border-emerald-500 bg-emerald-100 opacity-70" : "border-[var(--border,#ddd)] bg-white active:scale-95"}`}>{doneStep ? "✓ " : ""}{s}</button>); })}</div>
  </div>;
}
function NasiLemak({ onClose, reward }: { onClose: () => void; reward: (c: number, q?: string, m?: string) => void }) {
  const [stage, setStage] = useState(0); const [msg, setMsg] = useState("");
  const akad = (ok: boolean) => { if (ok) { sfxCorrect(); setStage(2); } else { sfxWrongSoft(); setMsg("Akad kena jelas: barang, harga, persetujuan dua pihak."); } };
  return <Shell title="Jual Nasi Lemak" sub="Gerai Kak Long • bungkus, akad, baki" onClose={onClose}>
    {stage === 0 && <><p className="mb-3 font-bold">1) Bungkus ikut turutan:</p><Sequence steps={["Daun pisang", "Nasi lemak", "Sambal", "Telur & ikan bilis", "Timun", "Bungkus kemas"]} doneMsg="Bungkus siap!" onDone={() => setStage(1)} /></>}
    {stage === 1 && <div><p className="mb-3 font-bold">2) Pelanggan: “Saya beli nasi lemak ini RM3.” Jawapan akad yang betul?</p>
      <div className="grid gap-2">
        <button type="button" className={btn2} onClick={() => akad(false)}>“Ambillah, nanti bayar bila-bila.”</button>
        <button type="button" className={btn2} onClick={() => akad(true)}>“Saya jual nasi lemak ini RM3.”</button>
        <button type="button" className={btn2} onClick={() => akad(false)}>Diam sahaja, hulur bungkus.</button>
      </div>{msg && <p className="mt-3 rounded-2xl bg-rose-50 p-3 text-sm font-bold">{msg}</p>}</div>}
    {stage === 2 && <div><p className="mb-3 font-bold">3) Harga RM3, pelanggan bayar RM10. Baki?</p>
      <div className="grid grid-cols-3 gap-2">{[6, 7, 8].map((n) => <button key={n} type="button" className={btn2} onClick={() => { if (n === 7) { setStage(3); reward(8, "nasi", "Jual nasi lemak +8 Dinar"); } else { sfxWrongSoft(); setMsg("Kira semula: 10 − 3."); } }}>RM{n}</button>)}</div>
      {msg && <p className="mt-3 text-sm font-bold">{msg}</p>}</div>}
    {stage === 3 && <p className="rounded-2xl bg-emerald-50 p-4 text-center font-black">Alhamdulillah! Akad jelas, baki RM7 betul, pelanggan senyum. 🤲</p>}
  </Shell>;
}
function Pasar({ onClose, reward, confetti }: { onClose: () => void; reward: (c: number, q?: string, m?: string) => void; confetti: () => void }) {
  const [stage, setStage] = useState(0); const [msg, setMsg] = useState("");
  const wrong = (m: string) => { sfxWrongSoft(); setMsg(m); };
  return <Shell title="Quest Pergi Pasar" sub="Doa • adab • akad • beli ikan & ayam • baki/Jawi" onClose={onClose}>
    {stage === 0 && <div>
      <p className="mb-2 font-bold">1) Sebelum masuk pasar, baca doa masuk pasar:</p>
      <p className="rounded-2xl bg-emerald-50 p-3 text-center text-lg font-bold" dir="rtl" lang="ar">لَا إِلَٰهَ إِلَّا ٱللَّٰهُ وَحْدَهُ لَا شَرِيكَ لَهُ…</p>
      <p className="mt-2 text-sm italic">“La ilaha illallahu wahdahu la syarika lah, lahul-mulku wa lahul-hamdu, yuhyi wa yumit, wa huwa hayyun la yamut, biyadihil-khair, wa huwa 'ala kulli syai'in qadir.”</p>
      <button type="button" className={`${btn} mt-3 w-full`} onClick={() => { sfxCorrect(); setStage(1); setMsg(""); }}>Saya baca doa 🤲</button>
    </div>}
    {stage === 1 && <div><p className="mb-3 font-bold">2) Adab di pasar yang betul?</p><div className="grid gap-2">
      <button type="button" className={btn2} onClick={() => wrong("Jangan tolak orang — adab dulu.")}>Tolak orang sebab nak cepat</button>
      <button type="button" className={btn2} onClick={() => { sfxCorrect(); setStage(2); setMsg(""); }}>Beri salam, beratur, cakap sopan</button>
      <button type="button" className={btn2} onClick={() => wrong("Jangan jerit — cakap baik-baik.")}>Jerit panggil penjual</button></div>
      {msg && <p className="mt-3 text-sm font-bold">{msg}</p>}</div>}
    {stage === 2 && <div><p className="mb-3 font-bold">3) Beli ikan: “Saya beli ikan ini RM8.” Penjual jawab akad yang betul?</p><div className="grid gap-2">
      <button type="button" className={btn2} onClick={() => wrong("Akad kena sebut jual & harga jelas.")}>“Hmm, ambillah.”</button>
      <button type="button" className={btn2} onClick={() => { sfxCorrect(); setStage(3); setMsg(""); }}>“Saya jual ikan ini RM8.”</button></div>
      {msg && <p className="mt-3 text-sm font-bold">{msg}</p>}</div>}
    {stage === 3 && <div><p className="mb-3 font-bold">4) Beli ayam RM12 + ikan RM8. Bayar RM50. Baki?</p>
      <div className="grid grid-cols-3 gap-2">{[28, 30, 32].map((n) => <button key={n} type="button" className={btn2} onClick={() => { if (n === 30) { sfxCorrect(); setStage(4); setMsg(""); } else wrong("Jumlah RM20. 50 − 20 = ?"); }}>RM{n}</button>)}</div>
      {msg && <p className="mt-3 text-sm font-bold">{msg}</p>}</div>}
    {stage === 4 && <div><p className="mb-3 font-bold">5) Jawi: “pasar” ditulis…</p><div className="grid grid-cols-3 gap-2">
      {["ڤاسر", "ڤاسا", "باسر"].map((w) => <button key={w} type="button" className={`${btn2} text-2xl`} onClick={() => { if (w === "ڤاسر") { setStage(5); reward(10, "pasar", "Quest pasar siap +10 Dinar"); confetti(); } else wrong("Huruf pertama ڤ (pa)."); }}>{w}</button>)}</div>
      {msg && <p className="mt-3 text-sm font-bold">{msg}</p>}</div>}
    {stage === 5 && <p className="rounded-2xl bg-emerald-50 p-4 text-center font-black">Siap quest pasar! Doa ✓ Adab ✓ Akad ✓ Ikan & ayam ✓ Baki ✓ Jawi ✓</p>}
  </Shell>;
}
function Perahu({ onClose, reward }: { onClose: () => void; reward: (c: number, q?: string, m?: string) => void }) {
  const [stage, setStage] = useState(0); const [x, setX] = useState(50); const [dist, setDist] = useState(0); const [hits, setHits] = useState(0);
  const steer = useRef(0);
  useEffect(() => { if (stage !== 1) return; const id = window.setInterval(() => {
    setX((v) => { const nv = Math.max(8, Math.min(92, v + steer.current * 2.2 + Math.sin(Date.now() / 700) * 0.7)); return nv; });
    setDist((d) => { const nd = d + 1; if (nd >= 60) { setStage(2); reward(hits === 0 ? 10 : 6, "perahu", "Sampai pasar naik perahu"); } return nd; });
  }, 160); return () => clearInterval(id); // eslint-disable-next-line
  }, [stage]);
  useEffect(() => { if (stage === 1 && (x < 16 || x > 84)) setHits((h) => h + 1); }, [x, stage]);
  return <Shell title="Naik Perahu ke Pasar" sub="Doa naik kenderaan • steering sungai" onClose={onClose}>
    {stage === 0 && <div>
      <p className="mb-2 font-bold">Baca doa naik kenderaan/perahu:</p>
      <p className="rounded-2xl bg-cyan-50 p-3 text-center text-lg font-bold" dir="rtl" lang="ar">سُبْحَانَ ٱلَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ</p>
      <p className="mt-2 text-sm italic">“Subhanallazi sakhkhara lana haza wa ma kunna lahu muqrinin, wa inna ila rabbina lamunqalibun.”</p>
      <button type="button" className={`${btn} mt-3 w-full`} onClick={() => setStage(1)}>Bismillah, jalan! 🚣</button>
    </div>}
    {stage === 1 && <div>
      <div className="relative h-72 overflow-hidden rounded-3xl bg-gradient-to-b from-cyan-400 to-teal-700">
        <span className="absolute left-2 top-2 rounded-full bg-white/85 px-2 py-1 text-xs font-black">Ke pasar {Math.min(100, Math.round(dist / 60 * 100))}%</span>
        {[18, 45, 72].map((l, i) => <span key={i} className="absolute text-3xl" style={{ left: `${l}%`, top: `${((dist * 3 + i * 37) % 110) - 10}%` }}>🪵</span>)}
        <span className="absolute bottom-8 text-6xl transition-all" style={{ left: `${x}%`, transform: "translateX(-50%)" }}>🚣</span>
        <span className="absolute inset-y-0 left-[6%] border-l-4 border-dashed border-white/50" /><span className="absolute inset-y-0 right-[6%] border-r-4 border-dashed border-white/50" />
      </div>
      <p className="my-2 text-sm font-bold">Steering: tekan kiri/kanan, elak tebing & kayu.</p>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className={`${btn2} text-2xl`} onPointerDown={() => { steer.current = -1; }} onPointerUp={() => { steer.current = 0; }} onPointerLeave={() => { steer.current = 0; }}>⬅ Kiri</button>
        <button type="button" className={`${btn2} text-2xl`} onPointerDown={() => { steer.current = 1; }} onPointerUp={() => { steer.current = 0; }} onPointerLeave={() => { steer.current = 0; }}>Kanan ➡</button>
      </div>
    </div>}
    {stage === 2 && <p className="rounded-2xl bg-emerald-50 p-4 text-center font-black">Alhamdulillah sampai pasar! {hits === 0 ? "Steering kemas, tak langgar tebing." : "Sampai juga — lain kali steering perlahan."}</p>}
  </Shell>;
}
function MasjidQuest({ onClose, reward, confetti }: { onClose: () => void; reward: (c: number, q?: string, m?: string) => void; confetti: () => void }) {
  const [stage, setStage] = useState(0); const [picked, setPicked] = useState<number | null>(null);
  const q = useRef(buildStationRound("ibadah", new Date().getDate() * 7, 1)[0]).current;
  return <Shell title="Quest Masjid" sub="Wuduk • solat • mengaji • doa" onClose={onClose}>
    {stage === 0 && <><p className="mb-3 font-bold">Susun langkah pergi masjid:</p>
      <Sequence steps={["Ambil wuduk", "Pakai pakaian bersih tutup aurat", "Berjalan sopan ke masjid", "Solat berjemaah", "Mengaji & berdoa", "Salam & senyum"]} doneMsg="Siap!" onDone={() => setStage(1)} /></>}
    {stage === 1 && q && <div><p className="mb-3 font-bold">Soalan UPKK: {q.prompt}</p>
      <div className="grid gap-2">{(q.options ?? []).map((o, i) => (
        <button key={i} type="button" disabled={picked !== null} onClick={() => { setPicked(i); if (i === q.answer) { sfxCorrect(); reward(10, "masjid", "Quest masjid siap +10 Dinar"); confetti(); } else sfxWrongSoft(); }}
          className={`min-h-[52px] rounded-full border-4 px-4 text-left font-black ${picked !== null && i === q.answer ? "border-emerald-500 bg-emerald-100" : picked === i ? "border-rose-400 bg-rose-100" : "border-[var(--border,#ddd)] bg-white"}`}>{o}</button>))}</div>
      {picked !== null && <p className="mt-3 rounded-2xl bg-emerald-50 p-3 text-sm font-bold">{q.explain}</p>}
    </div>}
  </Shell>;
}
