// Jalan-Jalan Masjid 3D — a real three.js mosque hall the player's blocky
// avatar walks around in (tap the floor, drag to spin the camera, WASD /
// arrow keys on desktop). The five activity stations from MASJID_ACTIVITIES
// are 3D props (door, wuduk basins, Quran shelf, mihrab prayer area, kuliah
// corner) with a glowing beacon in each activity's colour. Arriving at a
// station calls onArrive so MasjidView can open the step-by-step activity;
// coins/progress stay in the account exactly as before. If WebGL cannot
// start, the component falls back to plain station buttons so the
// activities are never unreachable.

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { MasjidActivity } from "./game-data";
import { attachWatak, swayWatak } from "./watak-glb";

export interface Masjid3DStation {
  act: MasjidActivity;
  done: boolean;
}

interface Masjid3DProps {
  skinColor: string;
  bajuHex: string;
  kepalaId: string;
  kepalaColor: string;
  playerName: string;
  stations: Masjid3DStation[];
  disabled: boolean;
  labels: {
    walkHint: string;
    camHint: string;
    loadError: string;
    goAria: (name: string) => string;
    doneBadge: string;
  };
  onArrive: (act: MasjidActivity) => void;
}

// Hall layout (world units): 22 wide (x), 27 deep (z). North (-z) is the
// qibla wall with the mihrab; the entrance door is in the south wall (+z).
const HALL = { x: 10.6, z: 12.4 };
const AVATAR_SPEED = 5.2;

function stationWorld(act: MasjidActivity): { x: number; z: number } {
  return {
    x: (act.x / 100 - 0.5) * 19,
    z: (act.y / 100 - 0.5) * 24,
  };
}

// The spot the avatar stands on when it "arrives" at a station: pulled a
// little toward the hall centre so the avatar never clips into the prop.
function stationFront(act: MasjidActivity): { x: number; z: number } {
  const p = stationWorld(act);
  const d = Math.hypot(p.x, p.z) || 1;
  const pull = Math.min(2.4, d * 0.35);
  return { x: p.x - (p.x / d) * pull, z: p.z - (p.z / d) * pull };
}

function clampToHall(v: number, max: number): number {
  return Math.max(-max, Math.min(max, v));
}

function carpetTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d");
  if (g) {
    // Masjid Nabawi (Rawdah) carpet: deep green field with dense cream /
    // pale-gold floral motifs, a mihrab arch marking each prayer spot, and
    // an ornate border band between saf rows — modelled on the green
    // carpets of the Prophet's Mosque in Madinah.
    g.fillStyle = "#14663c";
    g.fillRect(0, 0, 512, 512);

    const diamond = (x: number, y: number, r: number) => {
      g.beginPath();
      g.moveTo(x, y - r);
      g.lineTo(x + r, y);
      g.lineTo(x, y + r);
      g.lineTo(x - r, y);
      g.closePath();
      g.fill();
    };
    // Small floral sprig: four petals around a gold centre.
    const sprig = (x: number, y: number, petal: string) => {
      g.fillStyle = petal;
      for (const [dx, dy] of [
        [0, -7],
        [7, 0],
        [0, 7],
        [-7, 0],
      ] as const) {
        g.beginPath();
        g.arc(x + dx, y + dy, 4.2, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = "rgba(232,201,116,0.9)";
      g.beginPath();
      g.arc(x, y, 2.6, 0, Math.PI * 2);
      g.fill();
    };

    for (let row = 0; row < 4; row++) {
      const y0 = row * 128;
      // alternating row shading so the saf rows read at a glance
      if (row % 2 === 1) {
        g.fillStyle = "rgba(0,0,0,0.10)";
        g.fillRect(0, y0, 512, 128);
      }
      // one prayer spot per column: mihrab arch outline + centre medallion
      for (let col = 0; col < 4; col++) {
        const x0 = col * 128;
        g.strokeStyle = "rgba(240,228,180,0.40)";
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(x0 + 26, y0 + 108);
        g.lineTo(x0 + 26, y0 + 58);
        g.arc(x0 + 64, y0 + 58, 38, Math.PI, 0);
        g.lineTo(x0 + 102, y0 + 108);
        g.stroke();
        g.fillStyle = "rgba(240,228,180,0.30)";
        diamond(x0 + 64, y0 + 66, 7);
        // floral sprigs filling the field around the arch
        sprig(x0 + 24, y0 + 28, "rgba(240,228,180,0.50)");
        sprig(x0 + 104, y0 + 28, "rgba(168,216,178,0.50)");
        sprig(x0 + 24, y0 + 118, "rgba(168,216,178,0.50)");
        sprig(x0 + 104, y0 + 118, "rgba(240,228,180,0.50)");
        g.fillStyle = "rgba(232,201,116,0.45)";
        diamond(x0 + 64, y0 + 24, 4);
        diamond(x0 + 64, y0 + 118, 4);
      }
      // ornate border band between saf rows: dark strip, gold pinstripes
      // and a cream diamond chain (drawn at 512 too so the tile wraps)
      for (const by of [y0, y0 + 512]) {
        g.fillStyle = "#0b3d24";
        g.fillRect(0, by - 11, 512, 22);
        g.fillStyle = "#d9b45b";
        g.fillRect(0, by - 11, 512, 2.5);
        g.fillRect(0, by + 8.5, 512, 2.5);
        g.fillStyle = "rgba(240,228,180,0.85)";
        for (let x = 16; x < 512; x += 32) diamond(x, by, 5);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function rugTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 384;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = "#14663f";
    g.fillRect(0, 0, 256, 384);
    g.strokeStyle = "#e8a91c";
    g.lineWidth = 10;
    g.strokeRect(14, 14, 228, 356);
    g.lineWidth = 4;
    g.strokeRect(34, 34, 188, 316);
    // mihrab arch motif pointing to the qibla
    g.beginPath();
    g.moveTo(64, 300);
    g.lineTo(64, 170);
    g.arc(128, 170, 64, Math.PI, 0);
    g.lineTo(192, 300);
    g.closePath();
    g.stroke();
    g.fillStyle = "rgba(232,169,28,0.25)";
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Arch-shaped glowing window pane.
function archPane(w: number, h: number, color: string): THREE.Mesh {
  const r = w / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-r, 0);
  shape.lineTo(-r, h - r);
  shape.absarc(0, h - r, r, Math.PI, 0, true);
  shape.lineTo(r, 0);
  shape.closePath();
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.55,
    roughness: 0.4,
  });
  return new THREE.Mesh(new THREE.ShapeGeometry(shape, 24), mat);
}

interface AvatarRig {
  group: THREE.Group;
  body: THREE.Group; // holder GLB untuk sway/lean (model statik tiada rig)
  legL: THREE.Mesh;
  legR: THREE.Mesh;
  armL: THREE.Mesh;
  armR: THREE.Mesh;
  nameTag: THREE.Sprite;
}

// Floating player name above the avatar's head, Roblox-style: the display
// name is drawn onto a canvas (dark-green pill, gold rim, white bold text)
// and shown on a camera-facing sprite that rides along with the avatar.
function makeNameTag(name: string): THREE.Sprite {
  const label = name.trim() || "Pemain";
  const font = "700 46px 'Baloo 2', system-ui, sans-serif";
  const meas = document.createElement("canvas").getContext("2d");
  let textW = 200;
  if (meas) {
    meas.font = font;
    textW = Math.ceil(meas.measureText(label).width);
  }
  const padX = 34;
  const w = Math.min(640, textW + padX * 2);
  const h = 84;
  const c = document.createElement("canvas");
  c.width = w * 2;
  c.height = h * 2;
  const g = c.getContext("2d");
  if (g) {
    g.scale(2, 2);
    const r = h / 2;
    g.beginPath();
    g.roundRect(3, 3, w - 6, h - 6, r - 3);
    g.fillStyle = "rgba(7, 51, 42, 0.88)";
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = "#e8a91c";
    g.stroke();
    g.font = font;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#ffffff";
    g.fillText(label, w / 2, h / 2 + 3, w - padX * 1.4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }),
  );
  const worldH = 0.52;
  sprite.scale.set(worldH * (w / h), worldH, 1);
  sprite.position.set(0, 2.78, 0);
  sprite.renderOrder = 10;
  return sprite;
}

// Floating station label (v1.4.0): camera-facing pill above each hotspot,
// gold-rimmed when selected, green tick when the activity is done. Only the
// nearest few labels render at full opacity (subset visible) so the hall
// never looks cluttered — see the frame loop.
function makeStationLabel(name: string, done: boolean, color: string): THREE.Sprite {
  const label = done ? `${name} \u2713` : name;
  const font = "700 40px 'Baloo 2', system-ui, sans-serif";
  const meas = document.createElement("canvas").getContext("2d");
  let textW = 180;
  if (meas) {
    meas.font = font;
    textW = Math.ceil(meas.measureText(label).width);
  }
  const padX = 30;
  const w = Math.min(560, textW + padX * 2);
  const h = 72;
  const c = document.createElement("canvas");
  c.width = w * 2;
  c.height = h * 2;
  const g = c.getContext("2d");
  if (g) {
    g.scale(2, 2);
    g.beginPath();
    g.roundRect(3, 3, w - 6, h - 6, (h - 6) / 2);
    g.fillStyle = done ? "rgba(11, 79, 58, 0.92)" : "rgba(255, 253, 245, 0.94)";
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = color;
    g.stroke();
    g.font = font;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = done ? "#ffffff" : "#17352a";
    g.fillText(label, w / 2, h / 2 + 3, w - padX * 1.4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }),
  );
  const worldH = 0.62;
  sprite.scale.set(worldH * (w / h), worldH, 1);
  sprite.userData.baseScale = { x: worldH * (w / h), y: worldH };
  sprite.renderOrder = 9;
  return sprite;
}

function buildAvatar(skin: string, baju: string, kepalaId: string, kepalaColor: string, playerName: string): AvatarRig {
  const group = new THREE.Group();
  const mat = (color: string, rough = 0.65) =>
    new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
  const skinMat = mat(skin, 0.55);
  const bajuMat = mat(baju, 0.7);
  const pantsMat = mat("#3b4a5a", 0.8);

  const mk = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    group.add(mesh);
    return mesh;
  };

  // legs (pivot at the hip so they can swing)
  const legGeo = new RoundedBoxGeometry(0.34, 0.66, 0.4, 2, 0.05);
  legGeo.translate(0, -0.33, 0);
  const legL = mk(legGeo, pantsMat, -0.21, 0.66, 0);
  const legR = mk(legGeo.clone(), pantsMat, 0.21, 0.66, 0);
  // torso
  mk(new RoundedBoxGeometry(1.0, 0.78, 0.52, 2, 0.07), bajuMat, 0, 1.05, 0);
  // arms (pivot at the shoulder)
  const armGeo = new RoundedBoxGeometry(0.3, 0.72, 0.36, 2, 0.05);
  armGeo.translate(0, -0.3, 0);
  const armL = mk(armGeo, bajuMat, -0.66, 1.38, 0);
  const armR = mk(armGeo.clone(), bajuMat, 0.66, 1.38, 0);
  // head
  mk(new RoundedBoxGeometry(0.66, 0.62, 0.62, 2, 0.09), skinMat, 0, 1.78, 0);
  // eyes (front = +z)
  const eyeMat = mat("#20302a", 0.4);
  mk(new THREE.BoxGeometry(0.08, 0.11, 0.03), eyeMat, -0.14, 1.82, 0.32);
  mk(new THREE.BoxGeometry(0.08, 0.11, 0.03), eyeMat, 0.14, 1.82, 0.32);

  // headwear / hair, matching the 2D avatar shop choices
  if (kepalaId.startsWith("tudung") && kepalaColor) {
    const tudungMat = mat(kepalaColor, 0.75);
    mk(new RoundedBoxGeometry(0.82, 0.8, 0.82, 2, 0.12), tudungMat, 0, 1.8, -0.02);
    // re-cut the face opening: a skin panel on the front of the tudung shell
    mk(new RoundedBoxGeometry(0.56, 0.52, 0.06, 2, 0.03), skinMat, 0, 1.78, 0.4);
    mk(new THREE.BoxGeometry(0.08, 0.11, 0.03), eyeMat, -0.14, 1.82, 0.44);
    mk(new THREE.BoxGeometry(0.08, 0.11, 0.03), eyeMat, 0.14, 1.82, 0.44);
    // shoulder drape
    mk(new RoundedBoxGeometry(1.1, 0.42, 0.66, 2, 0.08), tudungMat, 0, 1.32, 0);
  } else if (kepalaId === "kopiah-putih") {
    mk(new THREE.CylinderGeometry(0.35, 0.36, 0.24, 20), mat("#f8f9fa", 0.5), 0, 2.16, 0);
  } else if (kepalaId.startsWith("songkok")) {
    mk(new RoundedBoxGeometry(0.72, 0.34, 0.72, 2, 0.05), mat(kepalaColor || "#212529", 0.6), 0, 2.14, 0);
  } else {
    mk(new RoundedBoxGeometry(0.68, 0.2, 0.68, 2, 0.06), mat("#4a3220", 0.85), 0, 2.12, 0);
  }
  // player name floating above the head
  const nameTag = makeNameTag(playerName);
  group.add(nameTag);
  // Watak GLB baharu: tudung -> perempuan, selain itu lelaki. Outfit warna
  // baju/kulit/kepala tidak lagi mewarnakan model (tekstur GLB tetap);
  // pilihan tudung/songkok tetap menentukan model, nameplate kekal.
  const fallback = [...group.children].filter((c) => c !== nameTag);
  const watak = attachWatak(
    group,
    kepalaId.startsWith("tudung") ? "perempuan" : "lelaki",
    2.35,
    fallback,
  );
  return { group, body: watak.body, legL, legR, armL, armR, nameTag };
}

export function Masjid3D({ skinColor, bajuHex, kepalaId, kepalaColor, playerName, stations, disabled, labels, onArrive }: Masjid3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Live mirrors for the render loop (avoid re-creating the scene on renders)
  const stationsRef = useRef(stations);
  stationsRef.current = stations;
  const disabledRef = useRef(disabled);
  disabledRef.current = disabled;
  const onArriveRef = useRef(onArrive);
  onArriveRef.current = onArrive;
  const avatarCfgRef = useRef({ skinColor, bajuHex, kepalaId, kepalaColor });
  avatarCfgRef.current = { skinColor, bajuHex, kepalaId, kepalaColor };
  const playerNameRef = useRef(playerName);
  playerNameRef.current = playerName;

  const rigRef = useRef<{
    scene: THREE.Scene;
    avatar: AvatarRig;
    beacons: Map<string, { ring: THREE.Mesh; pillar: THREE.Mesh; orb: THREE.Mesh }>;
    rebuildAvatar: () => void;
    syncBeacons: () => void;
    syncNameTag: () => void;
    walkToStation: (act: MasjidActivity) => void;
  } | null>(null);

  // ── Scene setup (once) ────────────────────────────────────────────────────
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      setFailed(true);
      return;
    }
    let raf = 0;
    let disposed = false;
    try {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.domElement.style.display = "block";
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.touchAction = "none";
      mount.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color("#bfe3f2");
      scene.fog = new THREE.Fog("#bfe3f2", 55, 110);

      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

      const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 200);

      // Lights: warm key through the windows + soft fill + rim
      const hemi = new THREE.HemisphereLight("#fff6dd", "#7a4a3a", 0.75);
      scene.add(hemi);
      const sun = new THREE.DirectionalLight("#ffe9b0", 1.6);
      sun.position.set(14, 20, 10);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      sun.shadow.camera.left = -20;
      sun.shadow.camera.right = 20;
      sun.shadow.camera.top = 20;
      sun.shadow.camera.bottom = -20;
      sun.shadow.camera.far = 60;
      sun.shadow.bias = -0.0004;
      scene.add(sun);
      const fill = new THREE.DirectionalLight("#cfe8ff", 0.35);
      fill.position.set(-10, 12, -14);
      scene.add(fill);

      const std = (color: string, rough = 0.85, metal = 0) =>
        new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
      const cream = std("#f3e3bb", 0.9);
      const gold = std("#c9a227", 0.35, 0.75);
      const teal = std("#0e7a4f", 0.7);

      // Outside ground (grass) so no void shows past the walls
      const grass = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), std("#79c26f", 1));
      grass.rotation.x = -Math.PI / 2;
      grass.position.y = -0.06;
      scene.add(grass);

      // Carpet floor
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(22, 26.5),
        new THREE.MeshStandardMaterial({ map: carpetTexture(), roughness: 0.95 }),
      );
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      floor.name = "floor";
      scene.add(floor);

      // ── Walls (dollhouse height, open top) ──
      const wallH = 8.6;
      const wallT = 0.6;
      const addWall = (w: number, x: number, z: number, rotY: number) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, wallH, wallT), cream);
        m.position.set(x, wallH / 2, z);
        m.rotation.y = rotY;
        m.castShadow = true;
        m.receiveShadow = true;
        scene.add(m);
        // gold trim line
        const trim = new THREE.Mesh(new THREE.BoxGeometry(w, 0.18, 0.08), gold);
        trim.position.set(0, 3.1 - wallH / 2, 0);
        m.add(trim);
        return m;
      };
      addWall(22.6, 0, -13.3, 0); // north / qibla
      addWall(27.2, -11.3, 0, Math.PI / 2); // west
      addWall(27.2, 11.3, 0, Math.PI / 2); // east
      // south wall with a door gap in the middle
      addWall(9.3, -6.65, 13.3, 0);
      addWall(9.3, 6.65, 13.3, 0);
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.6, wallH - 5.4, wallT), cream);
      lintel.position.set(0, 5.4 + (wallH - 5.4) / 2, 13.3);
      lintel.castShadow = true;
      scene.add(lintel);

      // Arched windows glowing on the side + qibla walls
      const winGlass = "#ffe6a3";
      for (const side of [-1, 1]) {
        for (const z of [-8, 0, 8]) {
          const pane = archPane(1.9, 4.4, winGlass);
          pane.position.set(side * 10.95, 2.2, z);
          pane.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
          scene.add(pane);
        }
      }
      for (const x of [-7.5, 7.5]) {
        const pane = archPane(1.9, 4.4, winGlass);
        pane.position.set(x, 2.2, -12.95);
        scene.add(pane);
      }

      // Pillars
      for (const px of [-6.4, 6.4]) {
        for (const pz of [-8, 0, 8]) {
          const col = new THREE.Group();
          const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 7.6, 14), cream);
          shaft.position.y = 3.8;
          shaft.castShadow = true;
          col.add(shaft);
          const cap = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.4, 1.15), gold);
          cap.position.y = 7.75;
          col.add(cap);
          const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.5, 1.15), teal);
          base.position.y = 0.25;
          col.add(base);
          col.position.set(px, 0, pz);
          scene.add(col);
        }
      }

      // Cross beams + chandelier (one moving element: it sways gently)
      const beamMat = std("#6d4c2f", 0.8);
      for (const pz of [-6, 6]) {
        const beam = new THREE.Mesh(new THREE.BoxGeometry(22.6, 0.5, 0.7), beamMat);
        beam.position.set(0, 8.7, pz);
        scene.add(beam);
      }
      const chandelier = new THREE.Group();
      const ringGeo = new THREE.TorusGeometry(1.5, 0.09, 10, 36);
      const chRing = new THREE.Mesh(ringGeo, gold);
      chRing.rotation.x = Math.PI / 2;
      chandelier.add(chRing);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.17, 12, 10),
          new THREE.MeshStandardMaterial({ color: "#ffd98a", emissive: "#ffbe55", emissiveIntensity: 1.6 }),
        );
        bulb.position.set(Math.cos(a) * 1.5, 0.22, Math.sin(a) * 1.5);
        chandelier.add(bulb);
      }
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.6, 8), gold);
      chain.position.y = 0.9;
      chandelier.add(chain);
      chandelier.position.set(0, 7.1, 0);
      scene.add(chandelier);

      // ── Mihrab + minbar (qibla wall) ──
      const mihrab = new THREE.Group();
      const archShape = new THREE.Shape();
      archShape.moveTo(-1.5, 0);
      archShape.lineTo(-1.5, 2.6);
      archShape.absarc(0, 2.6, 1.5, Math.PI, 0, true);
      archShape.lineTo(1.5, 0);
      archShape.closePath();
      const hole = new THREE.Path();
      hole.moveTo(-1.05, 0);
      hole.lineTo(-1.05, 2.6);
      hole.absarc(0, 2.6, 1.05, Math.PI, 0, true);
      hole.lineTo(1.05, 0);
      hole.closePath();
      archShape.holes.push(hole);
      const archFrame = new THREE.Mesh(new THREE.ExtrudeGeometry(archShape, { depth: 0.35, bevelEnabled: false }), teal);
      mihrab.add(archFrame);
      const niche = archPane(2.1, 4.1, "#a8e6cf");
      niche.position.set(0, 0.05, 0.05);
      mihrab.add(niche);
      mihrab.position.set(0, 0, -12.9);
      scene.add(mihrab);

      const minbar = new THREE.Group();
      const wood = std("#8a5a2b", 0.75);
      for (let i = 0; i < 3; i++) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.42, 0.62), wood);
        step.position.set(0, 0.21 + i * 0.42, -i * 0.55);
        step.castShadow = true;
        minbar.add(step);
      }
      const seatBack = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.7, 0.18), wood);
      seatBack.position.set(0, 2.0, -1.28);
      minbar.add(seatBack);
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.05, 0.9, 4), gold);
      canopy.position.set(0, 3.3, -1.28);
      canopy.rotation.y = Math.PI / 4;
      minbar.add(canopy);
      minbar.position.set(3.6, 0, -11.6);
      scene.add(minbar);

      // ── Entrance doors (south) ──
      const doorMat = std("#8a6a1f", 0.55, 0.3);
      for (const side of [-1, 1]) {
        const door = new THREE.Mesh(new THREE.BoxGeometry(1.95, 5.2, 0.22), doorMat);
        door.position.set(side * 1.0, 2.6, 13.05);
        door.castShadow = true;
        scene.add(door);
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), gold);
        knob.position.set(side * 0.18, 2.6, 12.9);
        scene.add(knob);
      }
      const doorMat2 = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.2), std("#2f9e44", 0.95));
      doorMat2.rotation.x = -Math.PI / 2;
      doorMat2.position.set(0, 0.015, 11.4);
      scene.add(doorMat2);

      // ── Station props ──
      const stationHit = new Map<string, THREE.Mesh>();
      const stationLabels = new Map<string, THREE.Sprite>();
      const beacons = new Map<string, { ring: THREE.Mesh; pillar: THREE.Mesh; orb: THREE.Mesh }>();
      const addBeacon = (act: MasjidActivity) => {
        const p = stationWorld(act);
        const color = new THREE.Color(act.color);
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(1.15, 1.45, 36),
          new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }),
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(p.x, 0.03, p.z);
        scene.add(ring);
        const pillar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.15, 0.15, 4.6, 10, 1, true),
          new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }),
        );
        pillar.position.set(p.x, 2.3, p.z);
        scene.add(pillar);
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.24, 14, 12),
          new THREE.MeshBasicMaterial({ color }),
        );
        orb.position.set(p.x, 5.1, p.z);
        scene.add(orb);
        beacons.set(act.id, { ring, pillar, orb });
        const label = makeStationLabel(act.name, false, act.color);
        label.position.set(p.x, 3.55, p.z);
        scene.add(label);
        stationLabels.set(act.id, label);
        // invisible hit sphere: generous tap target around the prop
        const hit = new THREE.Mesh(
          new THREE.SphereGeometry(2.1, 10, 8),
          new THREE.MeshBasicMaterial({ visible: false }),
        );
        hit.position.set(p.x, 1.7, p.z);
        hit.userData.actId = act.id;
        scene.add(hit);
        stationHit.set(act.id, hit);
      };

      const buildProps = (act: MasjidActivity) => {
        const p = stationWorld(act);
        const grp = new THREE.Group();
        grp.position.set(p.x, 0, p.z);
        if (act.id === "wuduk") {
          grp.rotation.y = Math.PI / 2; // basins face into the hall (east)
          const platform = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.24, 3.2), std("#bfe3f2", 0.5));
          platform.position.y = 0.12;
          platform.receiveShadow = true;
          grp.add(platform);
          for (let i = -1; i <= 1; i++) {
            const basin = new THREE.Mesh(new RoundedBoxGeometry(1.15, 0.62, 1.0, 2, 0.06), std("#f8f9fa", 0.35));
            basin.position.set(i * 1.8, 0.55, -0.7);
            basin.castShadow = true;
            grp.add(basin);
            const water = new THREE.Mesh(
              new THREE.CircleGeometry(0.4, 18),
              new THREE.MeshStandardMaterial({ color: "#4dabf7", roughness: 0.15, metalness: 0.1 }),
            );
            water.rotation.x = -Math.PI / 2;
            water.position.set(i * 1.8, 0.87, -0.7);
            grp.add(water);
            const tap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.55, 8), gold);
            tap.position.set(i * 1.8, 1.1, -1.25);
            grp.add(tap);
            const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 8), gold);
            spout.rotation.x = Math.PI / 2;
            spout.position.set(i * 1.8, 1.36, -1.02);
            grp.add(spout);
          }
        } else if (act.id === "quran") {
          grp.rotation.y = -Math.PI / 2; // shelf against the east wall, facing west
          const shelf = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.7, 0.55), wood);
          shelf.position.y = 1.35;
          shelf.castShadow = true;
          grp.add(shelf);
          const bookColors = ["#c2255c", "#1971c2", "#2f9e44", "#e8a91c", "#7048e8", "#d9480f", "#0b7285"];
          for (let s = 0; s < 3; s++) {
            for (let b = 0; b < 7; b++) {
              const book = new THREE.Mesh(
                new THREE.BoxGeometry(0.34, 0.62, 0.3),
                std(bookColors[(s * 7 + b) % bookColors.length] ?? "#333333", 0.7),
              );
              book.position.set(-1.5 + b * 0.5, 0.62 + s * 0.85, 0.36);
              grp.add(book);
            }
          }
        } else if (act.id === "solat") {
          const rug = new THREE.Mesh(
            new THREE.PlaneGeometry(2.3, 3.3),
            new THREE.MeshStandardMaterial({ map: rugTexture(), roughness: 0.95 }),
          );
          rug.rotation.x = -Math.PI / 2;
          rug.rotation.z = Math.PI; // arch motif points to the qibla (-z)
          rug.position.set(0, 0.02, -1.2);
          rug.receiveShadow = true;
          grp.add(rug);
        } else if (act.id === "kuliah") {
          const cushionColors = ["#e8590c", "#1971c2", "#2f9e44", "#c2255c", "#e8a91c"];
          for (let i = 0; i < 5; i++) {
            const a = Math.PI * 0.15 + (i / 4) * Math.PI * 0.7;
            const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.62, 0.28, 16), std(cushionColors[i] ?? "#888888", 0.9));
            cushion.position.set(Math.cos(a) * 1.9, 0.14, Math.sin(a) * 1.9);
            cushion.castShadow = true;
            grp.add(cushion);
          }
          // rehal (Quran stand) with an open book
          const rehalMat = std("#8a5a2b", 0.6);
          for (const s of [-1, 1]) {
            const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 0.6), rehalMat);
            leg.rotation.z = s * 0.5;
            leg.position.set(s * 0.18, 0.36, -1.4);
            grp.add(leg);
          }
          const bookGrp = new THREE.Group();
          for (const s of [-1, 1]) {
            const page = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.05, 0.66), std("#fdf6d8", 0.6));
            page.rotation.z = s * -0.32;
            page.position.set(s * 0.24, 0, 0);
            bookGrp.add(page);
          }
          bookGrp.position.set(0, 0.82, -1.4);
          grp.add(bookGrp);
        }
        // "masuk" needs no prop: the doors + mat are already built.
        scene.add(grp);
      };

      for (const s of stationsRef.current) {
        addBeacon(s.act);
        buildProps(s.act);
      }

      // ── Avatar ──
      let avatar = buildAvatar(
        avatarCfgRef.current.skinColor,
        avatarCfgRef.current.bajuHex,
        avatarCfgRef.current.kepalaId,
        avatarCfgRef.current.kepalaColor,
        playerNameRef.current,
      );
      avatar.group.position.set(3, 0, 2);
      avatar.group.rotation.y = Math.PI; // face into the hall (north)
      scene.add(avatar.group);

      // Avatar destination marker: a gold ring that glides (tweens) to the
      // selected station ahead of the avatar, then pulses while walking.
      const marker = new THREE.Mesh(
        new THREE.RingGeometry(0.55, 0.78, 32),
        new THREE.MeshBasicMaterial({ color: "#e8a91c", transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false }),
      );
      marker.rotation.x = -Math.PI / 2;
      marker.position.set(3, 0.05, 2);
      marker.visible = false;
      scene.add(marker);
      const markerPos = { x: 3, z: 2 };

      const state = {
        pos: new THREE.Vector3(3, 0, 2),
        target: null as { x: number; z: number } | null,
        pendingAct: null as MasjidActivity | null,
        yaw: 0, // camera orbit: 0 = camera south of avatar looking north
        yawTarget: null as number | null, // camera ease-to heading on selection
        selectedId: null as string | null,
        rotY: Math.PI,
        walkPhase: 0,
        moving: false,
        keys: new Set<string>(),
      };

      const walkToStation = (act: MasjidActivity) => {
        const f = stationFront(act);
        state.target = { x: f.x, z: f.z };
        state.pendingAct = act;
        state.selectedId = act.id;
        setSelectedId(act.id);
        // Ease the camera around so the chosen station is framed ahead of
        // the avatar (view direction = -(sin yaw, cos yaw)).
        state.yawTarget = Math.atan2(-(f.x - state.pos.x), -(f.z - state.pos.z));
      };

      const rebuildAvatar = () => {
        const cfg = avatarCfgRef.current;
        const next = buildAvatar(cfg.skinColor, cfg.bajuHex, cfg.kepalaId, cfg.kepalaColor, playerNameRef.current);
        next.group.position.copy(avatar.group.position);
        next.group.rotation.copy(avatar.group.rotation);
        scene.remove(avatar.group);
        scene.add(next.group);
        avatar = next;
        if (rigRef.current) rigRef.current.avatar = next;
      };

      // Swap the name tag's texture/scale in place when the name changes.
      const syncNameTag = () => {
        const fresh = makeNameTag(playerNameRef.current);
        const mat = avatar.nameTag.material as THREE.SpriteMaterial;
        mat.map?.dispose();
        mat.map = (fresh.material as THREE.SpriteMaterial).map;
        mat.needsUpdate = true;
        avatar.nameTag.scale.copy(fresh.scale);
      };

      const syncBeacons = () => {
        for (const s of stationsRef.current) {
          const b = beacons.get(s.act.id);
          if (!b) continue;
          const color = new THREE.Color(s.done ? "#37b24d" : s.act.color);
          (b.ring.material as THREE.MeshBasicMaterial).color.copy(color);
          (b.pillar.material as THREE.MeshBasicMaterial).color.copy(color);
          (b.pillar.material as THREE.MeshBasicMaterial).opacity = s.done ? 0.12 : 0.22;
          (b.orb.material as THREE.MeshBasicMaterial).color.copy(color);
          const label = stationLabels.get(s.act.id);
          if (label) {
            const fresh = makeStationLabel(s.act.name, s.done, s.done ? "#37b24d" : s.act.color);
            const mat = label.material as THREE.SpriteMaterial;
            mat.map?.dispose();
            mat.map = (fresh.material as THREE.SpriteMaterial).map;
            mat.needsUpdate = true;
            label.scale.copy(fresh.scale);
            label.userData.baseScale = fresh.userData.baseScale;
          }
        }
      };

      rigRef.current = { scene, avatar, beacons, rebuildAvatar, syncBeacons, syncNameTag, walkToStation };
      syncBeacons();

      // ── Input: tap = walk, drag = orbit camera, keys = walk ──
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let downAt: { x: number; y: number } | null = null;
      let dragging = false;
      let lastX = 0;

      const el = renderer.domElement;
      const onPointerDown = (e: PointerEvent) => {
        downAt = { x: e.clientX, y: e.clientY };
        lastX = e.clientX;
        dragging = false;
      };
      const onPointerMove = (e: PointerEvent) => {
        if (!downAt) return;
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        if (Math.abs(e.clientX - downAt.x) + Math.abs(e.clientY - downAt.y) > 7) dragging = true;
        if (dragging) {
          state.yaw -= dx * 0.006;
          state.yawTarget = null; // manual orbit wins over the ease-to
        }
      };
      const onPointerUp = (e: PointerEvent) => {
        const wasDrag = dragging;
        downAt = null;
        dragging = false;
        if (wasDrag || disabledRef.current) return;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects([...stationHit.values()], false);
        const hitActId = hits[0]?.object.userData.actId as string | undefined;
        if (hitActId) {
          const act = stationsRef.current.find((s) => s.act.id === hitActId)?.act;
          if (act) walkToStation(act);
          return;
        }
        const floorHit = raycaster.intersectObject(floor, false)[0];
        if (!floorHit) return;
        const p = floorHit.point;
        const tx = clampToHall(p.x, HALL.x);
        const tz = clampToHall(p.z, HALL.z);
        // tapped close to a station? walk to its front and open it
        let best: { act: MasjidActivity; d: number } | null = null;
        for (const s of stationsRef.current) {
          const f = stationFront(s.act);
          const d = Math.hypot(f.x - tx, f.z - tz);
          if (!best || d < best.d) best = { act: s.act, d };
        }
        if (best && best.d < 2.6) walkToStation(best.act);
        else {
          state.target = { x: tx, z: tz };
          state.pendingAct = null;
          state.selectedId = null;
          setSelectedId(null);
        }
      };
      el.addEventListener("pointerdown", onPointerDown);
      el.addEventListener("pointermove", onPointerMove);
      el.addEventListener("pointerup", onPointerUp);
      el.addEventListener("pointercancel", onPointerUp);

      const onKey = (down: boolean) => (e: KeyboardEvent) => {
        const target = e.target as HTMLElement | null;
        if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT")) return;
        const k = e.key.toLowerCase();
        const watched = ["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"];
        if (!watched.includes(k)) return;
        if (down) state.keys.add(k);
        else state.keys.delete(k);
      };
      const keyDown = onKey(true);
      const keyUp = onKey(false);
      window.addEventListener("keydown", keyDown);
      window.addEventListener("keyup", keyUp);

      // ── Resize ──
      const resize = () => {
        const w = mount.clientWidth;
        const h = mount.clientHeight;
        if (w === 0 || h === 0) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(mount);

      // ── Frame loop (fixed feel, clamped delta) ──
      const reduced =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const clock = new THREE.Clock();
      const camPos = new THREE.Vector3(3, 9, 12.6);
      const lookTmp = new THREE.Vector3();

      const frame = () => {
        if (disposed) return;
        raf = requestAnimationFrame(frame);
        try {
          const dt = Math.min(clock.getDelta(), 0.05);
          const t = clock.elapsedTime;

          // keyboard walking (camera-relative)
          let kx = 0;
          let kz = 0;
          if (!disabledRef.current && state.keys.size > 0) {
            const sy = Math.sin(state.yaw);
            const cy = Math.cos(state.yaw);
            if (state.keys.has("w") || state.keys.has("arrowup")) { kx += -sy; kz += -cy; }
            if (state.keys.has("s") || state.keys.has("arrowdown")) { kx += sy; kz += cy; }
            if (state.keys.has("a") || state.keys.has("arrowleft")) { kx += -cy; kz += sy; }
            if (state.keys.has("d") || state.keys.has("arrowright")) { kx += cy; kz += -sy; }
          }
          const keyMoving = kx !== 0 || kz !== 0;
          if (keyMoving) {
            state.target = null;
            state.pendingAct = null;
            const len = Math.hypot(kx, kz) || 1;
            state.pos.x = clampToHall(state.pos.x + (kx / len) * AVATAR_SPEED * dt, HALL.x);
            state.pos.z = clampToHall(state.pos.z + (kz / len) * AVATAR_SPEED * dt, HALL.z);
            state.rotY = Math.atan2(kx, kz);
          }

          // tap-to-walk movement
          let moving = keyMoving;
          if (state.target && !disabledRef.current) {
            const dx = state.target.x - state.pos.x;
            const dz = state.target.z - state.pos.z;
            const dist = Math.hypot(dx, dz);
            if (dist < 0.14) {
              const act = state.pendingAct;
              state.target = null;
              state.pendingAct = null;
              if (act) onArriveRef.current(act);
            } else {
              const stepLen = Math.min(dist, AVATAR_SPEED * dt);
              state.pos.x += (dx / dist) * stepLen;
              state.pos.z += (dz / dist) * stepLen;
              const want = Math.atan2(dx, dz);
              let diff = want - state.rotY;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              state.rotY += diff * Math.min(1, dt * 12);
              moving = true;
            }
          } else if (state.target && disabledRef.current) {
            state.target = null;
            state.pendingAct = null;
          }

          // avatar pose
          state.moving = moving;
          if (moving) state.walkPhase += dt * 11;
          // GLB statik tiada rig: bob (di bawah) + lean + sway badan penuh
          swayWatak(avatar.body, state.walkPhase, moving, t);
          const bob = moving
            ? Math.abs(Math.sin(state.walkPhase)) * 0.06
            : reduced
              ? 0
              : Math.sin(t * 2) * 0.02;
          avatar.group.position.set(state.pos.x, bob, state.pos.z);
          avatar.group.rotation.y = state.rotY;

          // Camera ease-to: shortest-angle lerp toward the selection heading
          if (state.yawTarget !== null) {
            let diff = state.yawTarget - state.yaw;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            state.yaw += diff * Math.min(1, dt * 3.2);
            if (Math.abs(diff) < 0.01) state.yawTarget = null;
          }

          // Destination marker tweens to the target, then pulses in place
          const markerGoal = state.target;
          marker.visible = markerGoal !== null;
          if (markerGoal) {
            const k = reduced ? 1 : Math.min(1, dt * 5);
            markerPos.x += (markerGoal.x - markerPos.x) * k;
            markerPos.z += (markerGoal.z - markerPos.z) * k;
            marker.position.set(markerPos.x, 0.05, markerPos.z);
            const mp = reduced ? 1 : 1 + Math.sin(t * 5) * 0.1;
            marker.scale.setScalar(mp);
          }

          // Floating labels: nearest 3 to the avatar at full opacity (plus
          // the selected one); the rest fade back so the hall stays readable
          if (stationLabels.size > 0) {
            const ranked = [...stationLabels.entries()]
              .map(([id, label]) => ({ id, label, d: Math.hypot(label.position.x - state.pos.x, label.position.z - state.pos.z) }))
              .sort((a, b) => a.d - b.d);
            ranked.forEach((r, i) => {
              const mat = r.label.material as THREE.SpriteMaterial;
              const full = i < 3 || r.id === state.selectedId;
              mat.opacity = full ? 1 : 0.22;
              const base = (r.label.userData.baseScale as { x: number; y: number } | undefined) ?? { x: r.label.scale.x, y: r.label.scale.y };
              const mul = r.id === state.selectedId ? 1.18 : 1;
              r.label.scale.set(base.x * mul, base.y * mul, 1);
              r.label.position.y = (r.id === state.selectedId ? 3.7 : 3.55) + (reduced ? 0 : Math.sin(t * 1.8 + i) * 0.05);
            });
          }

          // beacon pulse + chandelier sway (one moving element each)
          if (!reduced) {
            const pulse = 1 + Math.sin(t * 2.4) * 0.07;
            for (const b of beacons.values()) {
              b.ring.scale.setScalar(pulse);
              b.orb.position.y = 5.1 + Math.sin(t * 2.4) * 0.12;
            }
            chandelier.rotation.z = Math.sin(t * 0.7) * 0.02;
          }

          // Follow camera — kept INSIDE the hall: the orbit offset is
          // shortened (and the camera raised) whenever the full offset
          // would push it through a wall, so a wall never blocks the view.
          const dist = 10.5;
          const height = 7.6;
          const offX = Math.sin(state.yaw) * dist;
          const offZ = Math.cos(state.yaw) * dist;
          let tCam = 1;
          if (offX > 0.01) tCam = Math.min(tCam, (11.0 - state.pos.x) / offX);
          else if (offX < -0.01) tCam = Math.min(tCam, (-11.0 - state.pos.x) / offX);
          if (offZ > 0.01) tCam = Math.min(tCam, (12.8 - state.pos.z) / offZ);
          else if (offZ < -0.01) tCam = Math.min(tCam, (-12.8 - state.pos.z) / offZ);
          tCam = Math.max(0.12, Math.min(1, tCam));
          lookTmp.set(
            state.pos.x + offX * tCam,
            height + (1 - tCam) * 3.4,
            state.pos.z + offZ * tCam,
          );
          const blend = 1 - Math.exp(-dt * 4.5);
          camPos.lerp(lookTmp, blend);
          camera.position.copy(camPos);
          camera.lookAt(state.pos.x, 1.3, state.pos.z);

          renderer.render(scene, camera);
        } catch {
          // a single bad frame must not kill the loop
        }
      };
      frame();

      return () => {
        disposed = true;
        cancelAnimationFrame(raf);
        ro.disconnect();
        el.removeEventListener("pointerdown", onPointerDown);
        el.removeEventListener("pointermove", onPointerMove);
        el.removeEventListener("pointerup", onPointerUp);
        el.removeEventListener("pointercancel", onPointerUp);
        window.removeEventListener("keydown", keyDown);
        window.removeEventListener("keyup", keyUp);
        rigRef.current = null;
        renderer.dispose();
        if (el.parentElement === mount) mount.removeChild(el);
        scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose();
            const m = obj.material;
            if (Array.isArray(m)) m.forEach((x) => x.dispose());
            else m.dispose();
          }
        });
      };
    } catch {
      setFailed(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Avatar outfit changes rebuild just the character
  const cfgKey = `${skinColor}|${bajuHex}|${kepalaId}|${kepalaColor}`;
  const lastCfg = useRef(cfgKey);
  useEffect(() => {
    if (lastCfg.current !== cfgKey) {
      lastCfg.current = cfgKey;
      rigRef.current?.rebuildAvatar();
    }
  }, [cfgKey]);

  // Done-station beacons turn green
  const doneKey = stations.map((s) => (s.done ? "1" : "0")).join("");
  useEffect(() => {
    rigRef.current?.syncBeacons();
  }, [doneKey]);

  // Player name tag above the avatar follows the account's display name
  const lastName = useRef(playerName);
  useEffect(() => {
    if (lastName.current !== playerName) {
      lastName.current = playerName;
      rigRef.current?.syncNameTag();
    }
  }, [playerName]);

  if (failed) {
    return (
      <div className="mt-3 rounded-3xl border-2 border-[var(--border)] bg-[var(--surface)] p-4">
        <p className="text-sm font-semibold text-[var(--dim)]">{labels.loadError}</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {stations.map(({ act, done }) => (
            <button
              key={act.id}
              disabled={disabled}
              onClick={() => onArrive(act)}
              aria-label={labels.goAria(act.name)}
              className="rounded-2xl px-4 py-3 text-left text-white shadow disabled:opacity-50"
              style={{ backgroundColor: act.color }}
            >
              <span className="font-display block font-bold">{act.name}</span>
              <span className="block text-xs opacity-90">
                {act.desc}
                {done ? ` · ✓ ${labels.doneBadge}` : ""}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mt-3">
      <div
        ref={mountRef}
        className="relative h-[440px] w-full select-none overflow-hidden rounded-3xl border-2 border-[var(--border)] shadow-inner sm:h-[520px]"
        role="application"
        aria-label="Masjid 3D"
      >
        <span className="pointer-events-none absolute bottom-2 left-2 z-10 rounded-full bg-black/35 px-2.5 py-1 text-[11px] font-semibold text-white">
          {labels.walkHint}
        </span>
        <span className="pointer-events-none absolute right-2 bottom-2 z-10 hidden rounded-full bg-black/35 px-2.5 py-1 text-[11px] font-semibold text-white sm:block">
          {labels.camHint}
        </span>
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1.5" role="group" aria-label="Stesen aktiviti">
        {stations.map(({ act, done }) => (
          <button
            key={act.id}
            disabled={disabled}
            onClick={() => rigRef.current?.walkToStation(act)}
            aria-label={labels.goAria(act.name)}
            aria-pressed={selectedId === act.id}
            className="gj-station-chip font-display flex-1 rounded-xl px-2 py-2 text-sm font-bold whitespace-nowrap text-white shadow disabled:opacity-50"
            style={{ backgroundColor: act.color, minWidth: "30%" }}
          >
            {act.name}
            {done ? " ✓" : ""}
          </button>
        ))}
      </div>
    </div>
  );
}
