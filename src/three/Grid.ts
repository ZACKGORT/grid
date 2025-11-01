import * as THREE from "three";
import gsap from "gsap";

type GridOpts = {
  cols: number;
  rows: number;
  tile: number;
  gap: number;
  ambient: number;
  dragEase: number;
  velEase: number;
};

export class Grid extends THREE.Group {
  private canvas: HTMLCanvasElement;
  private camera: THREE.PerspectiveCamera;
  private opts: GridOpts;

  private planeGeom: THREE.PlaneGeometry;
  private planeMat: THREE.MeshStandardMaterial;
  private planeWireMat: THREE.MeshBasicMaterial;
  private inst: THREE.InstancedMesh;
  private wire: THREE.InstancedMesh;

  private pointerUv = new THREE.Vector2(0.5, 0.5);
  private isPointerDown = false;
  private drag = new THREE.Vector2();
  private velocity = new THREE.Vector2();
  private offset = new THREE.Vector2();
  private viewW = 1;
  private viewH = 1;

  constructor(canvas: HTMLCanvasElement, camera: THREE.Camera, opts: GridOpts) {
    super();
    this.canvas = canvas;
    this.camera = camera as THREE.PerspectiveCamera;
    this.opts = opts;

    const total = opts.cols * opts.rows;
    this.planeGeom = new THREE.PlaneGeometry(opts.tile, opts.tile, 1, 1);
    this.planeMat = new THREE.MeshStandardMaterial({
      color: "#171923",
      roughness: 0.55,
      metalness: 0,
      side: THREE.DoubleSide
    });
    this.inst = new THREE.InstancedMesh(this.planeGeom, this.planeMat, total);
    this.inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    this.planeWireMat = new THREE.MeshBasicMaterial({
      color: "#aeb4c2",
      wireframe: true,
      transparent: true,
      opacity: 0.35
    });
    this.wire = new THREE.InstancedMesh(this.planeGeom, this.planeWireMat, total);
    this.wire.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    this.add(this.inst);
    this.add(this.wire);

    this.layout();

    this.onPointerMove = this.onPointerMove.bind(this);
    this.onPointerDown = this.onPointerDown.bind(this);
    this.onPointerUp = this.onPointerUp.bind(this);
    canvas.addEventListener("pointermove", this.onPointerMove, { passive: true });
    canvas.addEventListener("pointerdown", this.onPointerDown, { passive: true });
    window.addEventListener("pointerup", this.onPointerUp, { passive: true });
    window.addEventListener("pointercancel", this.onPointerUp, { passive: true });
  }

  dispose() {
    this.canvas.removeEventListener("pointermove", this.onPointerMove);
    this.canvas.removeEventListener("pointerdown", this.onPointerDown);
    window.removeEventListener("pointerup", this.onPointerUp);
    window.removeEventListener("pointercancel", this.onPointerUp);
    this.planeGeom.dispose();
    this.planeMat.dispose();
    this.planeWireMat.dispose();
  }

  setViewport(w: number, h: number) { this.viewW = w; this.viewH = h; }

  private layout() {
    const { cols, rows, tile, gap } = this.opts;
    const stepX = tile + gap;
    const stepY = tile + gap;
    const sizeX = stepX * (cols - 1);
    const sizeY = stepY * (rows - 1);
    const o = new THREE.Object3D();

    let i = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * stepX - sizeX / 2;
        const y = r * stepY - sizeY / 2;
        o.position.set(x, y, 0);
        o.rotation.set(0, 0, 0);
        o.scale.set(1, 1, 1);
        o.updateMatrix();
        this.inst.setMatrixAt(i, o.matrix);
        this.wire.setMatrixAt(i, o.matrix);
        i++;
      }
    }
    this.inst.instanceMatrix.needsUpdate = true;
    this.wire.instanceMatrix.needsUpdate = true;
  }

  private onPointerMove(e: PointerEvent) {
    const rect = this.canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    this.pointerUv.set(x, y);

    if (this.isPointerDown) {
      const dpx = (e.movementX || 0) / Math.min(this.viewW, this.viewH);
      const dpy = (e.movementY || 0) / Math.min(this.viewW, this.viewH);
      this.drag.add(new THREE.Vector2(dpx, dpy));
      this.velocity.lerp(this.drag, 1 - this.opts.velEase);
    }
  }

  private onPointerDown() {
    this.isPointerDown = true;
    this.drag.set(0, 0);
    gsap.to(this.camera.position, { z: this.zoomIn(), duration: 1, ease: "power2.out" });
  }

  private onPointerUp() {
    this.isPointerDown = false;
    gsap.to(this.camera.position, { z: this.zoomOut(), duration: 1, ease: "power2.out" });
  }

  private zoomIn()  { return 0.75; }
  private zoomOut() { return 1.85; }

  update(_delta: number) {
    const cursorOffset = this.pointerUv.clone().subScalar(0.5).multiplyScalar(-this.opts.ambient);

    if (this.isPointerDown) {
      this.offset.add(this.drag.clone().multiplyScalar(6));
      this.drag.set(0, 0);
    } else {
      this.offset.add(this.velocity.clone().multiplyScalar(5));
      this.velocity.multiplyScalar(this.opts.velEase);
    }

    const targetX = this.offset.x + cursorOffset.x;
    const targetY = this.offset.y - cursorOffset.y;
    this.position.x += (targetX - this.position.x) * this.opts.dragEase;
    this.position.y += (targetY - this.position.y) * this.opts.dragEase;
  }

  resetPosition() { this.offset.set(0, 0); }
}
