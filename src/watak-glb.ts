// Watak GLB baharu (TRELLIS, Pilihan 3) dikongsi semua game 3D:
// Masjid3D, Kampung Explore, Dunia Jawi (sekolah/ ada salinan loader sendiri).
// Model statik tiada rig — animasi jalan guna bob + lean + sway badan penuh,
// bukan hayunan tangan/kaki asing. Semasa GLB memuat, watak primitif lama
// kekal nampak sebagai fallback; bila siap, fallback disembunyikan.
// Fail GLB duduk di public/sekolah/ supaya satu salinan sahaja di-deploy.
import * as THREE from "three";

export type WatakGender = "lelaki" | "perempuan";

const cache = new Map<WatakGender, Promise<THREE.Group>>();

// Muat + normalise: tinggi 1 unit, kaki di y=0, berpusat x/z, muka +z.
function loadTemplate(gender: WatakGender): Promise<THREE.Group> {
  let p = cache.get(gender);
  if (!p) {
    const url = `${import.meta.env.BASE_URL}sekolah/watak-${gender}.glb`;
    // Dynamic import: GLTFLoader (~100KB) tidak masuk bundle first-paint.
    p = import("three/addons/loaders/GLTFLoader.js")
      .then(({ GLTFLoader }) => new GLTFLoader().loadAsync(url))
      .then((gltf) => {
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const wrap = new THREE.Group();
      model.position.set(-center.x, -box.min.y, -center.z);
      wrap.add(model);
      wrap.scale.setScalar(1 / size.y);
      wrap.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.castShadow = true;
          mesh.receiveShadow = false;
          // GLB TRELLIS tiada NORMAL — tanpa normals cahaya tak kena,
          // model nampak gelap. Kira normals + cerahkan material.
          const geo = mesh.geometry as THREE.BufferGeometry;
          if (!geo.getAttribute("normal")) geo.computeVertexNormals();
          const mat = mesh.material as THREE.MeshStandardMaterial;
          if (mat && "metalness" in mat) {
            mat.metalness = 0;
            mat.roughness = 0.85;
            if (mat.map) {
              mat.emissiveMap = mat.map;
              mat.emissive = new THREE.Color(0xffffff);
              mat.emissiveIntensity = 0.38;
            }
            mat.needsUpdate = true;
          }
        }
      });
      return wrap;
    });
    cache.set(gender, p);
  }
  return p;
}

export interface WatakGLB {
  /** Holder untuk sway/lean badan penuh (rotation.z/x). */
  body: THREE.Group;
  ready: boolean;
  setGender: (g: WatakGender) => void;
}

/**
 * Pasang model GLB pada `parent` setinggi `height` unit.
 * `hide` = bahagian primitif fallback yang disembunyikan bila GLB siap
 * (nameplate/aksesori/bayang jangan masuk senarai — kekal nampak).
 */
export function attachWatak(
  parent: THREE.Object3D,
  gender: WatakGender,
  height: number,
  hide: THREE.Object3D[],
): WatakGLB {
  const body = new THREE.Group();
  parent.add(body);
  const ctl: WatakGLB = {
    body,
    ready: false,
    setGender: (g) => {
      if (g === current) return;
      current = g;
      void load(g);
    },
  };
  let current = gender;
  let token = 0;
  const load = async (g: WatakGender) => {
    const my = ++token;
    try {
      const template = await loadTemplate(g);
      if (my !== token) return; // gender bertukar semasa memuat
      body.clear();
      const inst = template.clone(true);
      inst.scale.multiplyScalar(height);
      body.add(inst);
      for (const h of hide) h.visible = false;
      ctl.ready = true;
      const w = window as unknown as { __glbCount?: number };
      w.__glbCount = (w.__glbCount ?? 0) + 1;
    } catch {
      // GLB gagal dimuat (offline dsb.) — fallback primitif kekal.
    }
  };
  void load(gender);
  return ctl;
}

/** Sway/lean badan penuh untuk model statik tanpa rig. */
export function swayWatak(body: THREE.Group, phase: number, moving: boolean, t: number) {
  if (moving) {
    body.rotation.z = Math.sin(phase) * 0.07;
    body.rotation.x = 0.1 + Math.sin(phase * 2) * 0.02;
  } else {
    body.rotation.z = Math.sin(t * 1.8) * 0.02;
    body.rotation.x *= 0.9;
  }
}
