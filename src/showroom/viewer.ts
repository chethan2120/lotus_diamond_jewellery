import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { paintReel, reelFor, TURN_PERIOD, type Reel } from "../turn/sheets";

export type StudioName = "studio" | "white";
export type CushionName = "velvet" | "black" | "white";
export type AngleName = "front" | "side" | "top";

type Hooks = {
  onReady: () => void;
  onError: () => void;
  onZoom: (value: number) => void;
};

type Shot = "turn" | "front" | "side";

const pose = {
  position: new THREE.Vector3(0, 1.74, 13.24),
  look: new THREE.Vector3(0, 1.2, 0),
};
const poseNear = {
  position: new THREE.Vector3(0, 1.78, 2.35),
  look: new THREE.Vector3(0, 1.64, 0.16),
};

const cushionColors: Record<CushionName, { color: string; roughness: number }> = {
  velvet: { color: "#1a1216", roughness: 0.96 },
  black: { color: "#090909", roughness: 0.42 },
  white: { color: "#f4efe6", roughness: 0.78 },
};

const labSlug: Record<string, string> = {
  "01": "radiant-solitaire",
  "02": "oval-halo-bridal-set",
  "03": "rose-gold-square-solitaire",
  "04": "rainbow-sapphire-oval",
  "07": "yellow-pear-drops",
  "10": "green-cushion-halo",
  "12": "eternity-pair",
  "13": "yellow-pave-dome",
};

function stillSrc(id: string, view: "front" | "side") {
  const slug = labSlug[id];
  if (slug) return `/archive/lab/jewellery/renders/${slug}/${view}.webp`;
  return view === "front" ? `/images/pieces/${id}-hero.webp` : `/images/pieces/${id}-side.webp`;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(src));
    image.src = src;
  });
}

function glowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const gradient = context.createRadialGradient(128, 118, 8, 128, 128, 122);
  gradient.addColorStop(0, "rgba(255, 236, 206, 0.75)");
  gradient.addColorStop(0.45, "rgba(255, 226, 186, 0.22)");
  gradient.addColorStop(1, "rgba(255, 226, 186, 0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function knockOut(ctx: CanvasRenderingContext2D, size: number) {
  const frame = ctx.getImageData(0, 0, size, size);
  const data = frame.data;
  const sample = (x: number, y: number) => {
    const i = (y * size + x) * 4;
    return [data[i], data[i + 1], data[i + 2]];
  };
  const bg = sample(2, 2);
  const lum = 0.2126 * bg[0] + 0.7152 * bg[1] + 0.0722 * bg[2];
  for (let p = 0; p < size * size; p += 1) {
    const i = p * 4;
    if (lum < 40) {
      if (data[i] < 12 && data[i + 1] < 12 && data[i + 2] < 12) data[i + 3] = 0;
    } else {
      const dist = Math.hypot(data[i] - bg[0], data[i + 1] - bg[1], data[i + 2] - bg[2]);
      if (dist < 22) data[i + 3] = 0;
    }
  }
  ctx.putImageData(frame, 0, 0);
}

function seatProduct(ctx: CanvasRenderingContext2D, size: number) {
  const frame = ctx.getImageData(0, 0, size, size);
  const data = frame.data;
  let minX = size;
  let minY = size;
  let maxX = 0;
  let maxY = 0;
  let found = false;
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (data[(y * size + x) * 4 + 3] < 16) continue;
      found = true;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  if (!found) return;
  const source = document.createElement("canvas");
  source.width = size;
  source.height = size;
  source.getContext("2d")?.putImageData(frame, 0, 0);
  const bw = maxX - minX + 1;
  const bh = maxY - minY + 1;
  const fit = size * 0.9;
  const scale = Math.min(fit / bw, fit / bh);
  const dw = bw * scale;
  const dh = bh * scale;
  ctx.clearRect(0, 0, size, size);
  ctx.drawImage(source, minX, minY, bw, bh, (size - dw) / 2, size - dh - size * 0.02, dw, dh);
}

function disposeTree(object: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  object.traverse((node) => {
    const mesh = node as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (!geometries.has(mesh.geometry)) {
      geometries.add(mesh.geometry);
      mesh.geometry.dispose();
    }
    const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    list.forEach((material) => {
      if (materials.has(material)) return;
      materials.add(material);
      material.dispose();
    });
  });
}

export class JewelViewer {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
  private cushion: THREE.Mesh;
  private glow: THREE.Mesh | null = null;
  private key: THREE.SpotLight;
  private fill: THREE.DirectionalLight;
  private look = pose.look.clone();
  private desired = new THREE.Vector3();
  private desiredLook = pose.look.clone();
  private zoom = 0;
  private auto = true;
  private reduced = false;
  private dragging = false;
  private active = true;
  private pointer = 0;
  private idle = 0;
  private raf = 0;
  private last = 0;
  private dead = false;
  private envMap: THREE.Texture;
  private plate: THREE.Mesh;
  private plateCanvas: HTMLCanvasElement;
  private plateCtx: CanvasRenderingContext2D;
  private plateMap: THREE.CanvasTexture;
  private reel: Reel | null = null;
  private front: HTMLImageElement | null = null;
  private side: HTMLImageElement | null = null;
  private pieceId = "01";
  private shot: Shot = "turn";
  private spin = 4;
  private painted = "";

  constructor(canvas: HTMLCanvasElement, private hooks: Hooks) {
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    } catch {
      hooks.onError();
      throw new Error("webgl");
    }
    if (!renderer.getContext()) {
      renderer.dispose();
      hooks.onError();
      throw new Error("webgl");
    }
    this.renderer = renderer;
    const narrow = window.matchMedia("(max-width: 760px)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, narrow ? 1.25 : 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setClearColor("#070605");

    const pmrem = new THREE.PMREMGenerator(renderer);
    this.envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envMap;

    this.key = new THREE.SpotLight("#fff6e8", 26, 18, 0.62, 0.9, 1);
    this.key.position.set(0.4, 5.4, 3.4);
    this.scene.add(this.key);
    this.fill = new THREE.DirectionalLight("#f3efe8", 1.6);
    this.fill.position.set(-2, 2.2, 3);
    this.scene.add(this.fill);
    this.scene.add(new THREE.AmbientLight("#8d8378", 0.45));

    const glowMap = glowTexture();
    if (glowMap) {
      this.glow = new THREE.Mesh(
        new THREE.PlaneGeometry(4.6, 4.6),
        new THREE.MeshBasicMaterial({ map: glowMap, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
      );
      this.glow.position.set(0, 1.7, -1.6);
      this.scene.add(this.glow);
    }

    const stand = new THREE.Group();
    stand.scale.setScalar(0.62);
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.72, 1.82, 0.46, 72),
      new THREE.MeshStandardMaterial({ color: "#2c2a2e", roughness: 0.38, metalness: 0.18, envMap: this.envMap }),
    );
    pedestal.position.y = 0.16;
    stand.add(pedestal);
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(1.72, 0.028, 12, 80),
      new THREE.MeshStandardMaterial({ color: "#c6a36a", roughness: 0.28, metalness: 0.85, envMap: this.envMap }),
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.4;
    stand.add(rim);
    this.cushion = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 48, 32),
      new THREE.MeshStandardMaterial({ color: cushionColors.velvet.color, roughness: cushionColors.velvet.roughness, metalness: 0.02 }),
    );
    this.cushion.scale.set(1.28, 0.34, 0.96);
    this.cushion.position.y = 0.58;
    stand.add(this.cushion);
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(1.15, 40),
      new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.28, depthWrite: false }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.41;
    stand.add(shadow);
    this.scene.add(stand);

    this.plateCanvas = document.createElement("canvas");
    this.plateCanvas.width = 640;
    this.plateCanvas.height = 640;
    const context = this.plateCanvas.getContext("2d", { willReadFrequently: true });
    if (!context) {
      hooks.onError();
      throw new Error("canvas");
    }
    this.plateCtx = context;
    this.plateMap = new THREE.CanvasTexture(this.plateCanvas);
    this.plateMap.colorSpace = THREE.SRGBColorSpace;
    this.plate = new THREE.Mesh(
      new THREE.PlaneGeometry(1.46, 1.46),
      new THREE.MeshBasicMaterial({ map: this.plateMap, transparent: true, depthWrite: false }),
    );
    this.plate.position.set(0, 1.2, 0.2);
    this.scene.add(this.plate);

    this.applyPose(true);
    this.resize();
    void this.mountPiece("01");

    canvas.addEventListener("pointerdown", this.onDown);
    canvas.addEventListener("pointermove", this.onMove);
    window.addEventListener("pointerup", this.onUp);
    document.addEventListener("visibilitychange", this.onVis);
    this.raf = requestAnimationFrame(this.frame);
    hooks.onReady();
  }

  setPiece(id: string) {
    if (id === this.pieceId && this.reel) return;
    void this.mountPiece(id);
  }

  setEnvironment(name: StudioName) {
    const dark = name === "studio";
    this.renderer.setClearColor(dark ? "#070605" : "#f4efe8");
    this.key.intensity = dark ? 26 : 14;
    this.fill.intensity = dark ? 1.6 : 2.1;
    if (this.glow) this.glow.visible = dark;
  }

  setCushion(name: CushionName) {
    const material = this.cushion.material as THREE.MeshStandardMaterial;
    material.color.set(cushionColors[name].color);
    material.roughness = cushionColors[name].roughness;
    material.metalness = name === "black" ? 0.08 : 0.02;
  }

  setAngle(angle: AngleName) {
    this.shot = angle === "side" ? "side" : "front";
    this.painted = "";
    this.hold();
  }

  setZoom(value: number) {
    this.zoom = THREE.MathUtils.clamp(value, 0, 1);
    this.hooks.onZoom(this.zoom);
  }

  reset() {
    this.zoom = 0;
    this.shot = "turn";
    this.spin = 4;
    this.painted = "";
    this.hooks.onZoom(this.zoom);
    this.hold();
  }

  setReduced(reduced: boolean) {
    this.reduced = reduced;
    if (reduced) this.auto = false;
  }

  setActive(active: boolean) {
    this.active = active;
    if (active && !this.dead && !this.raf && !document.hidden) {
      this.last = 0;
      this.raf = requestAnimationFrame(this.frame);
    }
  }

  resize() {
    const canvas = this.renderer.domElement;
    const width = canvas.clientWidth || 1;
    const height = canvas.clientHeight || 1;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  dispose() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    window.clearTimeout(this.idle);
    const canvas = this.renderer.domElement;
    canvas.removeEventListener("pointerdown", this.onDown);
    canvas.removeEventListener("pointermove", this.onMove);
    window.removeEventListener("pointerup", this.onUp);
    document.removeEventListener("visibilitychange", this.onVis);
    this.plateMap.dispose();
    disposeTree(this.scene);
    this.envMap.dispose();
    this.renderer.dispose();
  }

  private onVis = () => {
    if (document.hidden) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.last = 0;
      return;
    }
    if (this.active && !this.dead && !this.raf) {
      this.last = 0;
      this.raf = requestAnimationFrame(this.frame);
    }
  };

  private async mountPiece(id: string) {
    this.pieceId = id;
    this.shot = "turn";
    this.spin = 4;
    this.painted = "";
    this.reel = null;
    const [reel, front, side] = await Promise.all([
      reelFor(id).catch(() => null),
      loadImage(stillSrc(id, "front")).catch(() => null),
      loadImage(stillSrc(id, "side")).catch(() => null),
    ]);
    if (this.dead || this.pieceId !== id) return;
    this.reel = reel;
    this.front = front;
    this.side = side;
    this.paint(true);
    if (this.active && !document.hidden) this.renderer.render(this.scene, this.camera);
  }

  private paint(force = false) {
    const size = this.plateCanvas.width;
    if (this.shot === "turn" && this.reel) {
      const cycle = Math.max(1, this.reel.cycle);
      const index = Math.floor(((this.spin % cycle) + cycle) % cycle);
      const key = this.reel.frames[index] ? `turn-${index}` : `wait-${index}-${this.reel.baked}`;
      if (!force && key === this.painted) return false;
      paintReel(this.plateCtx, this.reel, index, size, 1);
      this.plateMap.needsUpdate = true;
      this.painted = key;
      return true;
    }
    const image = this.shot === "side" ? this.side : this.front;
    if (!(image instanceof HTMLImageElement) || !image.naturalWidth) return false;
    const key = this.shot;
    if (!force && key === this.painted) return false;
    this.plateCtx.clearRect(0, 0, size, size);
    this.plateCtx.drawImage(image, 0, 0, image.naturalWidth, image.naturalHeight, 0, 0, size, size);
    knockOut(this.plateCtx, size);
    seatProduct(this.plateCtx, size);
    this.plateMap.needsUpdate = true;
    this.painted = key;
    return true;
  }

  private hold() {
    this.auto = false;
    window.clearTimeout(this.idle);
    if (this.reduced) return;
    this.idle = window.setTimeout(() => {
      this.shot = "turn";
      this.painted = "";
      this.auto = true;
    }, 3000);
  }

  private applyPose(immediate: boolean) {
    this.desired.lerpVectors(pose.position, poseNear.position, this.zoom);
    this.desiredLook.lerpVectors(pose.look, poseNear.look, this.zoom);
    if (immediate) {
      this.camera.position.copy(this.desired);
      this.look.copy(this.desiredLook);
      this.camera.lookAt(this.look);
    }
  }

  private onDown = (event: PointerEvent) => {
    this.dragging = true;
    this.auto = false;
    window.clearTimeout(this.idle);
    this.shot = "turn";
    this.pointer = event.clientX;
    try {
      this.renderer.domElement.setPointerCapture(event.pointerId);
    } catch {
      /* The pointer is already released. */
    }
  };

  private onMove = (event: PointerEvent) => {
    if (!this.dragging) return;
    const dx = event.clientX - this.pointer;
    this.pointer = event.clientX;
    this.spin -= dx * 0.12;
  };

  private onUp = () => {
    if (!this.dragging) return;
    this.dragging = false;
    this.hold();
  };

  private frame = () => {
    if (this.dead) return;
    if (!this.active || document.hidden) {
      this.raf = 0;
      this.last = 0;
      return;
    }
    this.raf = requestAnimationFrame(this.frame);
    const now = performance.now();
    const gap = this.last ? (now - this.last) / 1000 : 0;
    const dt = this.last ? Math.min(gap, 0.25) : 0;
    this.last = now;
    const cycle = this.reel?.cycle || 48;
    if (this.auto && !this.dragging && this.shot === "turn" && !this.reduced) this.spin += dt * (cycle / TURN_PERIOD);
    const dirty = this.paint();
    this.applyPose(false);
    const travel = this.camera.position.distanceTo(this.desired);
    this.camera.position.lerp(this.desired, 0.08);
    this.look.lerp(this.desiredLook, 0.08);
    this.camera.lookAt(this.look);
    if (!dirty && travel < 0.0015 && !this.dragging) return;
    this.renderer.render(this.scene, this.camera);
  };
}
