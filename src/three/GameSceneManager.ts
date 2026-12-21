import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { soundEngine } from '../audio/soundEngine';
import {
  areAdjacent,
  BOARD_SIZE,
  BoardGrid,
  createInitialBoard,
  findValidMove,
  resolveSwapMove,
} from '../game/match3Engine';
import {
  CascadeStep,
  EquippedOutfit,
  GemKind,
  GridCoord,
  SkinToneId,
} from '../types/game';
import { DollRig } from './dollBuilder';
import { GEM_SPECS, GemAssetLibrary } from './gemBuilder';

export interface MatchEventPayload {
  coinsEarned: number;
  scoreEarned: number;
  comboLevel: number;
  matchCount: number;
}

export interface GameSceneCallbacks {
  onMatchStep: (payload: MatchEventPayload) => void;
  onMoveCompleted: (shuffled: boolean) => void;
  onDollTapped?: () => void;
}

interface GemVisual {
  id: number;
  kind: GemKind;
  mesh: THREE.Group;
  row: number;
  col: number;
  startPos: THREE.Vector3;
  targetPos: THREE.Vector3;
  moveT: number;
  moveDuration: number;
  popping: boolean;
  popT: number;
  basePhase: number;
}

interface SparkleParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  rotSpeed: THREE.Vector3;
}

interface FlyingCoin {
  mesh: THREE.Group;
  start: THREE.Vector3;
  control: THREE.Vector3;
  end: THREE.Vector3;
  t: number;
  duration: number;
}

const CELL_SPACING = 0.94;
const BOARD_CENTER_Y = -1.78;
const PEDESTAL_TOP_Y = 2.02;

// Pre-allocated math helpers (zero GC inside animation loop)
const _tmpVec = new THREE.Vector3();
const _tmpVec2 = new THREE.Vector3();
const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();
const _camCurrentLook = new THREE.Vector3(0, 0.25, 0);

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function createBackdropTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, '#bae6fd'); // bright pastel sky
  grad.addColorStop(0.38, '#fbcfe8'); // cotton candy pink
  grad.addColorStop(0.72, '#fef3c7'); // warm buttercream
  grad.addColorStop(1, '#e9d5ff'); // soft lilac bottom
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 1024);

  // Soft pastel polka bokeh circles in background
  const dots = [
    { x: 75, y: 120, r: 58, c: 'rgba(255,255,255,0.28)' },
    { x: 430, y: 170, r: 74, c: 'rgba(255,255,255,0.22)' },
    { x: 110, y: 390, r: 44, c: 'rgba(255,245,157,0.28)' },
    { x: 420, y: 450, r: 52, c: 'rgba(255,255,255,0.25)' },
    { x: 90, y: 780, r: 64, c: 'rgba(255,255,255,0.22)' },
    { x: 435, y: 840, r: 56, c: 'rgba(251,113,133,0.14)' },
  ];
  dots.forEach((d) => {
    ctx.fillStyle = d.c;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(67, 20, 82, 0.36)');
  grad.addColorStop(0.6, 'rgba(67, 20, 82, 0.14)');
  grad.addColorStop(1, 'rgba(67, 20, 82, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

export class GameSceneManager {
  private readonly container: HTMLElement;
  private readonly callbacks: GameSceneCallbacks;
  private readonly isSoftwareGl: boolean;

  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly clock = new THREE.Clock();

  private readonly gemLibrary: GemAssetLibrary;
  private readonly dollRig: DollRig;

  private readonly boardGroup = new THREE.Group();
  private readonly gemsGroup = new THREE.Group();
  private readonly fxGroup = new THREE.Group();
  private readonly selectionRing: THREE.Mesh;
  private readonly hintRingA: THREE.Mesh;
  private readonly hintRingB: THREE.Mesh;
  private readonly boardHitPlane: THREE.Mesh;

  private board: BoardGrid;
  private visuals = new Map<number, GemVisual>();
  private sparkles: SparkleParticle[] = [];
  private flyingCoins: FlyingCoin[] = [];

  private readonly sparkleGeo = new THREE.OctahedronGeometry(0.11, 0);

  // Input & Game state
  private isShopOpen = false;
  private isBusy = false;
  private selectedCell: GridCoord | null = null;
  private hintPair: [GridCoord, GridCoord] | null = null;
  private idleSeconds = 0;

  // Pointer gesture tracking
  private pointerDown = false;
  private pointerMode: 'none' | 'board' | 'doll' = 'none';
  private pointerStartX = 0;
  private pointerStartY = 0;
  private pointerLastX = 0;
  private pointerStartCell: GridCoord | null = null;
  private swipeConsumed = false;
  private dollDragMoved = false;

  private readonly raycaster = new THREE.Raycaster();
  private readonly pointerNdc = new THREE.Vector2();

  // Animation timers / pending async choreography
  private frameId = 0;
  private disposed = false;
  private pendingTimeouts: number[] = [];

  // Camera framing
  private aspect = 9 / 16;

  constructor(
    container: HTMLElement,
    initialOutfit: EquippedOutfit,
    initialSkinTone: SkinToneId,
    callbacks: GameSceneCallbacks
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = createBackdropTexture();

    // Studio PBR environment reflections (works on all devices)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(
      new RoomEnvironment(),
      0.04
    ).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(38, 9 / 16, 0.2, 60);

    // 3-Point Warm/Cool Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight('#fff5f9', '#c4b5fd', 1.15);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff8eb', 1.65);
    keyLight.position.set(4.5, 9.5, 8.5);
    keyLight.castShadow = !this.isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 7;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#a5f3fc', 0.9);
    rimLight.position.set(-5.5, 6.0, -5.5);
    this.scene.add(rimLight);

    const fillLight = new THREE.PointLight('#ffd1e6', 0.85, 22);
    fillLight.position.set(-3.5, 2.5, 6.5);
    this.scene.add(fillLight);

    // Build Boutique Stage & 3D Doll
    this.buildBoutiqueStage();

    this.dollRig = new DollRig(initialOutfit, initialSkinTone);
    this.dollRig.root.position.set(0, PEDESTAL_TOP_Y, -0.15);
    this.dollRig.root.scale.setScalar(1.3);
    this.scene.add(this.dollRig.root);

    // Build 3D Gem Board Tray & Gems
    this.gemLibrary = new GemAssetLibrary();
    this.scene.add(this.boardGroup);
    this.scene.add(this.gemsGroup);
    this.scene.add(this.fxGroup);

    this.buildBoardTray();

    // Invisible hit plane for crisp raycast picking across the 6x6 grid
    const boardSpan = BOARD_SIZE * CELL_SPACING;
    this.boardHitPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(boardSpan, boardSpan),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.boardHitPlane.position.set(0, BOARD_CENTER_Y, 0.25);
    this.scene.add(this.boardHitPlane);

    // Selection & Hint 3D rings
    const ringGeo = new THREE.TorusGeometry(0.45, 0.052, 12, 28);
    this.selectionRing = new THREE.Mesh(
      ringGeo,
      new THREE.MeshStandardMaterial({
        color: '#fde047',
        emissive: '#f59e0b',
        emissiveIntensity: 0.7,
        roughness: 0.2,
        metalness: 0.6,
      })
    );
    this.selectionRing.visible = false;
    this.scene.add(this.selectionRing);

    const hintMat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.85,
    });
    this.hintRingA = new THREE.Mesh(ringGeo, hintMat);
    this.hintRingB = new THREE.Mesh(ringGeo, hintMat);
    this.hintRingA.visible = false;
    this.hintRingB.visible = false;
    this.scene.add(this.hintRingA, this.hintRingB);

    // Initialize Match-3 Board
    this.board = createInitialBoard();
    this.syncVisualsFromBoard();

    // Sizing & initial camera snap
    this.handleResize();
    this.computeCameraTargets(_camTargetPos, _camTargetLook);
    this.camera.position.copy(_camTargetPos);
    _camCurrentLook.copy(_camTargetLook);
    this.camera.lookAt(_camCurrentLook);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.startLoop();
  }

  private buildBoutiqueStage(): void {
    const stageGroup = new THREE.Group();
    stageGroup.position.set(0, PEDESTAL_TOP_Y, -0.15);

    // Plush pastel circular turntable pedestal (top sits cleanly at local y = 0)
    const velvetMat = new THREE.MeshPhysicalMaterial({
      color: '#f9a8d4',
      roughness: 0.55,
      sheen: 0.8,
      sheenColor: new THREE.Color('#ffffff'),
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#fbbf24',
      roughness: 0.2,
      metalness: 0.86,
    });
    const creamMat = new THREE.MeshStandardMaterial({
      color: '#fff7fb',
      roughness: 0.42,
    });

    const topPad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.55, 1.65, 0.26, 36),
      velvetMat
    );
    topPad.position.set(0, -0.13, 0);
    topPad.receiveShadow = true;
    stageGroup.add(topPad);

    const goldRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.57, 0.055, 12, 40),
      goldMat
    );
    goldRim.rotation.x = Math.PI / 2;
    goldRim.position.set(0, -0.02, 0);
    stageGroup.add(goldRim);

    const baseStep = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.9, 0.22, 36),
      creamMat
    );
    baseStep.position.set(0, -0.35, 0);
    stageGroup.add(baseStep);

    // Soft contact shadow directly under doll feet (offset +0.015 so zero Z-fighting)
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.45, 1.45),
      new THREE.MeshBasicMaterial({
        map: createContactShadowTexture(),
        transparent: true,
        depthWrite: false,
      })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0, 0.015, 0);
    stageGroup.add(contactShadow);

    // Decorative boutique archway framing behind the doll
    const archGroup = new THREE.Group();
    archGroup.position.set(0, 1.55, -1.15);

    const archFrame = new THREE.Mesh(
      new THREE.TorusGeometry(2.05, 0.14, 14, 42, Math.PI),
      creamMat
    );
    archGroup.add(archFrame);

    const archGoldTrim = new THREE.Mesh(
      new THREE.TorusGeometry(1.91, 0.04, 10, 42, Math.PI),
      goldMat
    );
    archGroup.add(archGoldTrim);

    // Floating decorative 3D pastel bunting gems along arch
    const gemColors = ['#fb7185', '#fbbf24', '#38bdf8', '#a855f7', '#34d399'];
    for (let i = 0; i < 7; i++) {
      const a = 0.25 + (i / 6) * (Math.PI - 0.5);
      const bulb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.11, 0),
        new THREE.MeshPhysicalMaterial({
          color: gemColors[i % gemColors.length],
          roughness: 0.15,
          clearcoat: 1,
        })
      );
      bulb.position.set(Math.cos(a) * 1.91, Math.sin(a) * 1.91, 0.08);
      archGroup.add(bulb);
    }

    stageGroup.add(archGroup);
    this.scene.add(stageGroup);
  }

  private buildBoardTray(): void {
    const span = BOARD_SIZE * CELL_SPACING;
    const outerW = span + 0.52;
    const outerH = span + 0.52;

    // Outer chunky glossy pastel tray
    const outerShape = createRoundedRectShape(outerW, outerH, 0.48);
    const outerGeo = new THREE.ExtrudeGeometry(outerShape, {
      depth: 0.32,
      bevelEnabled: true,
      bevelSegments: 4,
      bevelSize: 0.08,
      bevelThickness: 0.08,
    });
    outerGeo.center();

    const frameMat = new THREE.MeshPhysicalMaterial({
      color: '#ff8ec7',
      roughness: 0.28,
      metalness: 0.05,
      clearcoat: 0.75,
      clearcoatRoughness: 0.18,
    });

    const outerMesh = new THREE.Mesh(outerGeo, frameMat);
    outerMesh.position.set(0, BOARD_CENTER_Y, -0.32);
    outerMesh.receiveShadow = true;
    this.boardGroup.add(outerMesh);

    // Inner recessed creamy board surface
    const innerShape = createRoundedRectShape(span + 0.14, span + 0.14, 0.28);
    const innerGeo = new THREE.ExtrudeGeometry(innerShape, {
      depth: 0.12,
      bevelEnabled: false,
    });
    innerGeo.center();
    const innerMat = new THREE.MeshStandardMaterial({
      color: '#fff6fb',
      roughness: 0.55,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    innerMesh.position.set(0, BOARD_CENTER_Y, -0.15);
    innerMesh.receiveShadow = true;
    this.boardGroup.add(innerMesh);

    // 36 individual beveled pastel tile pads
    const padShape = createRoundedRectShape(
      CELL_SPACING - 0.1,
      CELL_SPACING - 0.1,
      0.16
    );
    const padGeo = new THREE.ExtrudeGeometry(padShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.025,
      bevelThickness: 0.02,
    });
    padGeo.center();

    const padMatA = new THREE.MeshStandardMaterial({
      color: '#f5e1ff',
      roughness: 0.5,
    });
    const padMatB = new THREE.MeshStandardMaterial({
      color: '#ffe8f3',
      roughness: 0.5,
    });

    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        const pad = new THREE.Mesh(
          padGeo,
          (r + c) % 2 === 0 ? padMatA : padMatB
        );
        const pos = this.gridToWorld(r, c);
        pad.position.set(pos.x, pos.y, -0.05);
        pad.receiveShadow = true;
        this.boardGroup.add(pad);
      }
    }
  }

  private gridToWorld(row: number, col: number): THREE.Vector3 {
    const half = (BOARD_SIZE - 1) / 2;
    const x = (col - half) * CELL_SPACING;
    const y = BOARD_CENTER_Y + (half - row) * CELL_SPACING;
    return new THREE.Vector3(x, y, 0.24);
  }

  private syncVisualsFromBoard(): void {
    // Clear existing gem meshes
    this.visuals.forEach((v) => {
      this.gemsGroup.remove(v.mesh);
    });
    this.visuals.clear();

    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        const cell = this.board[r][c];
        const mesh = this.gemLibrary.createGemMesh(cell.kind);
        const pos = this.gridToWorld(r, c);
        mesh.position.copy(pos);
        this.gemsGroup.add(mesh);

        this.visuals.set(cell.id, {
          id: cell.id,
          kind: cell.kind,
          mesh,
          row: r,
          col: c,
          startPos: pos.clone(),
          targetPos: pos.clone(),
          moveT: 1,
          moveDuration: 0.2,
          popping: false,
          popT: 0,
          basePhase: (r * 0.7 + c * 1.1) % (Math.PI * 2),
        });
      }
    }
  }

  private scheduleTimeout(fn: () => void, ms: number): void {
    const id = window.setTimeout(() => {
      this.pendingTimeouts = this.pendingTimeouts.filter((t) => t !== id);
      if (!this.disposed) fn();
    }, ms);
    this.pendingTimeouts.push(id);
  }

  private clearSelection(): void {
    this.selectedCell = null;
    this.selectionRing.visible = false;
  }

  private clearHint(): void {
    this.hintPair = null;
    this.hintRingA.visible = false;
    this.hintRingB.visible = false;
  }

  public showHint(): void {
    if (this.isBusy || this.isShopOpen) return;
    const move = findValidMove(this.board);
    if (!move) return;
    this.hintPair = move;
    const pA = this.gridToWorld(move[0].row, move[0].col);
    const pB = this.gridToWorld(move[1].row, move[1].col);
    this.hintRingA.position.set(pA.x, pA.y, 0.28);
    this.hintRingB.position.set(pB.x, pB.y, 0.28);
    this.hintRingA.visible = true;
    this.hintRingB.visible = true;
    soundEngine.playHint();
  }

  public setShopOpen(open: boolean): void {
    this.isShopOpen = open;
    if (open) {
      this.clearSelection();
      this.clearHint();
    } else {
      this.dollRig.resetSpin();
    }
  }

  public updateOutfit(outfit: EquippedOutfit, celebrate = false): void {
    this.dollRig.applyOutfit(outfit);
    if (celebrate) {
      this.dollRig.triggerCelebrate(1.35);
      this.spawnDollCelebrationSparkles();
    }
  }

  public updateSkinTone(tone: SkinToneId): void {
    this.dollRig.setSkinTone(tone);
  }

  private spawnGemSparkles(worldPos: THREE.Vector3, kind: GemKind): void {
    const spec = GEM_SPECS[kind];
    const colors = [spec.color, spec.highlight, '#ffffff'];
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: colors[i % colors.length],
      });
      const mesh = new THREE.Mesh(this.sparkleGeo, mat);
      mesh.position.copy(worldPos);
      mesh.scale.setScalar(0.8 + Math.random() * 0.6);
      this.fxGroup.add(mesh);

      const angle = (i / 6) * Math.PI * 2 + Math.random() * 0.4;
      const speed = 1.6 + Math.random() * 2.1;
      this.sparkles.push({
        mesh,
        vel: new THREE.Vector3(
          Math.cos(angle) * speed,
          Math.sin(angle) * speed + 1.2,
          1.4 + Math.random() * 1.4
        ),
        life: 0,
        maxLife: 0.42 + Math.random() * 0.2,
        rotSpeed: new THREE.Vector3(
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 14
        ),
      });
    }
  }

  private spawnDollCelebrationSparkles(): void {
    const palette = ['#fbbf24', '#ff5c93', '#38bdf8', '#a855f7', '#34d399'];
    for (let i = 0; i < 16; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: palette[i % palette.length],
      });
      const mesh = new THREE.Mesh(this.sparkleGeo, mat);
      const a = (i / 16) * Math.PI * 2;
      mesh.position.set(
        Math.cos(a) * 0.5,
        PEDESTAL_TOP_Y + 1.1 + (Math.random() - 0.5) * 0.8,
        0.15
      );
      this.fxGroup.add(mesh);

      this.sparkles.push({
        mesh,
        vel: new THREE.Vector3(
          Math.cos(a) * (1.8 + Math.random() * 1.4),
          1.5 + Math.random() * 1.8,
          (Math.random() - 0.2) * 1.5
        ),
        life: 0,
        maxLife: 0.65 + Math.random() * 0.25,
        rotSpeed: new THREE.Vector3(8, 10, 6),
      });
    }
  }

  private spawnFlyingCoins(cells: GridCoord[], comboLevel: number): void {
    const coinCount = Math.min(6, Math.max(2, cells.length));
    for (let i = 0; i < coinCount; i++) {
      const cell = cells[i % cells.length];
      const start = this.gridToWorld(cell.row, cell.col);
      start.z += 0.35;

      const end = new THREE.Vector3(-2.35, 5.15, 0.8);
      const control = new THREE.Vector3(
        start.x * 0.45 + (Math.random() - 0.5) * 2.2,
        Math.max(start.y, 1.5) + 1.8 + comboLevel * 0.3,
        2.2
      );

      const coinMesh = this.gemLibrary.createCoinMesh();
      coinMesh.position.copy(start);
      coinMesh.scale.setScalar(0.85);
      this.fxGroup.add(coinMesh);

      this.flyingCoins.push({
        mesh: coinMesh,
        start,
        control,
        end,
        t: -i * 0.07,
        duration: 0.62,
      });
    }
  }

  private attemptSwap(from: GridCoord, to: GridCoord): void {
    if (this.isBusy || this.isShopOpen) return;
    if (!areAdjacent(from, to)) return;

    this.idleSeconds = 0;
    this.clearSelection();
    this.clearHint();

    const cellA = this.board[from.row][from.col];
    const cellB = this.board[to.row][to.col];
    const visA = this.visuals.get(cellA.id);
    const visB = this.visuals.get(cellB.id);
    if (!visA || !visB) return;

    this.isBusy = true;
    soundEngine.playSwap();

    const posA = this.gridToWorld(from.row, from.col);
    const posB = this.gridToWorld(to.row, to.col);

    // Animate visual swap
    visA.startPos.copy(visA.mesh.position);
    visA.targetPos.copy(posB);
    visA.moveT = 0;
    visA.moveDuration = 0.17;

    visB.startPos.copy(visB.mesh.position);
    visB.targetPos.copy(posA);
    visB.moveT = 0;
    visB.moveDuration = 0.17;

    const resolution = resolveSwapMove(this.board, from, to);

    if (!resolution.valid) {
      // Gently bounce back so kids see it didn't match 3
      this.scheduleTimeout(() => {
        soundEngine.playInvalid();
        visA.startPos.copy(posB);
        visA.targetPos.copy(posA);
        visA.moveT = 0;
        visA.moveDuration = 0.18;

        visB.startPos.copy(posA);
        visB.targetPos.copy(posB);
        visB.moveT = 0;
        visB.moveDuration = 0.18;

        this.scheduleTimeout(() => {
          this.isBusy = false;
        }, 190);
      }, 185);
      return;
    }

    // Valid swap! Commit initial swap on local visual metadata
    visA.row = to.row;
    visA.col = to.col;
    visB.row = from.row;
    visB.col = from.col;

    // Play cascade steps sequentially
    this.scheduleTimeout(() => {
      this.playCascadeSteps(
        resolution.cascades,
        0,
        resolution.finalBoard,
        resolution.shuffled
      );
    }, 185);
  }

  private playCascadeSteps(
    cascades: CascadeStep[],
    index: number,
    finalBoard: BoardGrid,
    shuffled: boolean
  ): void {
    if (index >= cascades.length) {
      this.board = finalBoard;
      if (shuffled) {
        this.syncVisualsFromBoard();
      }
      this.isBusy = false;
      this.callbacks.onMoveCompleted(shuffled);
      return;
    }

    const step = cascades[index];

    // 1. Pop matched gems + sparkles + flying coins + doll cheer!
    soundEngine.playMatch(step.comboLevel);
    this.scheduleTimeout(() => soundEngine.playCoin(), 90);

    const matchedIds: number[] = [];
    const matchedCoordSet = new Set(
      step.matchedCells.map((c) => `${c.row},${c.col}`)
    );

    this.visuals.forEach((vis) => {
      if (matchedCoordSet.has(`${vis.row},${vis.col}`) && !vis.popping) {
        vis.popping = true;
        vis.popT = 0;
        matchedIds.push(vis.id);
        this.spawnGemSparkles(vis.mesh.position, vis.kind);
      }
    });

    this.spawnFlyingCoins(step.matchedCells, step.comboLevel);
    this.dollRig.triggerCelebrate(step.comboLevel >= 2 ? 1.35 : 0.95);

    this.callbacks.onMatchStep({
      coinsEarned: step.coinsEarned,
      scoreEarned: step.scoreEarned,
      comboLevel: step.comboLevel,
      matchCount: step.matchedCells.length,
    });

    // 2. After pop animation, remove popped meshes & drop existing + spawn new gems
    this.scheduleTimeout(() => {
      matchedIds.forEach((id) => {
        const v = this.visuals.get(id);
        if (v) {
          this.gemsGroup.remove(v.mesh);
          this.visuals.delete(id);
        }
      });

      // Drop surviving tiles
      step.movedTiles.forEach((m) => {
        const vis = this.visuals.get(m.id);
        if (!vis) return;
        vis.row = m.toRow;
        vis.col = m.col;
        vis.startPos.copy(vis.mesh.position);
        vis.targetPos.copy(this.gridToWorld(m.toRow, m.col));
        vis.moveT = 0;
        vis.moveDuration = 0.24 + (m.toRow - m.fromRow) * 0.03;
      });

      // Spawn new tiles from above the tray
      step.spawnedTiles.forEach((s) => {
        const mesh = this.gemLibrary.createGemMesh(s.kind);
        const startPos = this.gridToWorld(s.fromRow, s.col);
        const targetPos = this.gridToWorld(s.toRow, s.col);
        mesh.position.copy(startPos);
        this.gemsGroup.add(mesh);

        this.visuals.set(s.id, {
          id: s.id,
          kind: s.kind,
          mesh,
          row: s.toRow,
          col: s.col,
          startPos,
          targetPos,
          moveT: 0,
          moveDuration: 0.28 + (s.toRow - s.fromRow) * 0.03,
          popping: false,
          popT: 0,
          basePhase: (s.toRow * 0.7 + s.col * 1.1) % (Math.PI * 2),
        });
      });

      // 3. Proceed to next cascade step after fall settles
      this.scheduleTimeout(() => {
        this.playCascadeSteps(cascades, index + 1, finalBoard, shuffled);
      }, 330);
    }, 220);
  }

  private pickBoardCell(clientX: number, clientY: number): GridCoord | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObject(this.boardHitPlane, false);
    if (hits.length === 0) return null;

    const pt = hits[0].point;
    const half = (BOARD_SIZE - 1) / 2;
    const col = Math.round(pt.x / CELL_SPACING + half);
    const row = Math.round(half - (pt.y - BOARD_CENTER_Y) / CELL_SPACING);

    if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) {
      return null;
    }
    return { row, col };
  }

  private readonly onPointerDown = (e: PointerEvent): void => {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerDown = true;
    this.pointerStartX = e.clientX;
    this.pointerStartY = e.clientY;
    this.pointerLastX = e.clientX;
    this.swipeConsumed = false;
    this.dollDragMoved = false;

    const relY = (e.clientY - rect.top) / Math.max(1, rect.height);

    // If shop is open, only doll spinning in top area is active
    if (this.isShopOpen) {
      if (relY < 0.52) {
        this.pointerMode = 'doll';
      } else {
        this.pointerMode = 'none';
      }
      return;
    }

    // Check if touching gem board
    const cell = this.pickBoardCell(e.clientX, e.clientY);
    if (cell && !this.isBusy) {
      this.pointerMode = 'board';
      this.pointerStartCell = cell;
      this.idleSeconds = 0;
      this.clearHint();
      return;
    }

    // Otherwise, if touching top doll stage, allow dragging to spin the 3D doll!
    if (relY < 0.44) {
      this.pointerMode = 'doll';
      this.pointerStartCell = null;
    } else {
      this.pointerMode = 'none';
      this.pointerStartCell = null;
    }
  };

  private readonly onPointerMove = (e: PointerEvent): void => {
    if (!this.pointerDown) return;

    if (this.pointerMode === 'doll') {
      const dx = e.clientX - this.pointerLastX;
      this.pointerLastX = e.clientX;
      if (Math.abs(e.clientX - this.pointerStartX) > 6) {
        this.dollDragMoved = true;
      }
      this.dollRig.addSpinDelta(dx * 0.015);
      return;
    }

    if (
      this.pointerMode === 'board' &&
      this.pointerStartCell &&
      !this.swipeConsumed &&
      !this.isBusy
    ) {
      const dx = e.clientX - this.pointerStartX;
      const dy = e.clientY - this.pointerStartY;
      const threshold = 18;

      if (Math.abs(dx) >= threshold || Math.abs(dy) >= threshold) {
        this.swipeConsumed = true;
        let targetRow = this.pointerStartCell.row;
        let targetCol = this.pointerStartCell.col;

        if (Math.abs(dx) > Math.abs(dy)) {
          targetCol += dx > 0 ? 1 : -1;
        } else {
          targetRow += dy > 0 ? 1 : -1;
        }

        if (
          targetRow >= 0 &&
          targetRow < BOARD_SIZE &&
          targetCol >= 0 &&
          targetCol < BOARD_SIZE
        ) {
          this.attemptSwap(this.pointerStartCell, {
            row: targetRow,
            col: targetCol,
          });
        }
      }
    }
  };

  private readonly onPointerUp = (): void => {
    if (!this.pointerDown) return;

    if (this.pointerMode === 'doll' && !this.dollDragMoved) {
      this.dollRig.triggerCelebrate(0.9);
      soundEngine.playSelect();
      this.callbacks.onDollTapped?.();
    } else if (
      this.pointerMode === 'board' &&
      this.pointerStartCell &&
      !this.swipeConsumed &&
      !this.isBusy
    ) {
      // Tap-to-select & tap-adjacent-to-swap fallback
      const tapped = this.pointerStartCell;
      if (this.selectedCell) {
        if (
          this.selectedCell.row === tapped.row &&
          this.selectedCell.col === tapped.col
        ) {
          this.clearSelection();
        } else if (areAdjacent(this.selectedCell, tapped)) {
          this.attemptSwap(this.selectedCell, tapped);
        } else {
          this.selectedCell = tapped;
          const pos = this.gridToWorld(tapped.row, tapped.col);
          this.selectionRing.position.set(pos.x, pos.y, 0.28);
          this.selectionRing.visible = true;
          soundEngine.playSelect();
        }
      } else {
        this.selectedCell = tapped;
        const pos = this.gridToWorld(tapped.row, tapped.col);
        this.selectionRing.position.set(pos.x, pos.y, 0.28);
        this.selectionRing.visible = true;
        soundEngine.playSelect();
      }
    }

    this.pointerDown = false;
    this.pointerMode = 'none';
    this.pointerStartCell = null;
  };

  private readonly handleResize = (): void => {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.aspect = width / height;
    this.camera.aspect = this.aspect;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  };

  private readonly onContextLost = (e: Event): void => {
    e.preventDefault();
  };

  private bindEvents(): void {
    const el = this.renderer.domElement;
    el.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
    window.addEventListener('resize', this.handleResize);
    el.addEventListener('webglcontextlost', this.onContextLost);
  }

  private computeCameraTargets(
    outPos: THREE.Vector3,
    outLook: THREE.Vector3
  ): void {
    const halfFovRad = THREE.MathUtils.degToRad(this.camera.fov * 0.5);
    const tanHalf = Math.tan(halfFovRad);

    if (this.isShopOpen) {
      // Frame doll cleanly in upper half above the wardrobe drawer
      const distV = 3.95 / tanHalf;
      const distH = 2.6 / (tanHalf * Math.max(0.4, this.aspect));
      const dist = Math.max(distV, distH);
      outPos.set(0, 2.35, dist);
      outLook.set(0, 1.85, -0.15);
    } else {
      // Frame both the 3D doll stage (top) and 6x6 3D gem board (bottom)
      const desiredHalfH = 6.25;
      const desiredHalfW = 3.45;
      const distV = desiredHalfH / tanHalf;
      const distH = desiredHalfW / (tanHalf * Math.max(0.4, this.aspect));
      const dist = Math.max(distV, distH);
      outPos.set(0, 0.25, dist);
      outLook.set(0, 0.2, 0);
    }
  }

  private updateScene(elapsed: number, dt: number): void {
    // 1. Smoothly damp camera between Gameplay view and Dress-Up Shop showcase view
    this.computeCameraTargets(_camTargetPos, _camTargetLook);
    this.camera.position.x = THREE.MathUtils.damp(
      this.camera.position.x,
      _camTargetPos.x,
      7,
      dt
    );
    this.camera.position.y = THREE.MathUtils.damp(
      this.camera.position.y,
      _camTargetPos.y,
      7,
      dt
    );
    this.camera.position.z = THREE.MathUtils.damp(
      this.camera.position.z,
      _camTargetPos.z,
      7,
      dt
    );
    _camCurrentLook.x = THREE.MathUtils.damp(
      _camCurrentLook.x,
      _camTargetLook.x,
      7,
      dt
    );
    _camCurrentLook.y = THREE.MathUtils.damp(
      _camCurrentLook.y,
      _camTargetLook.y,
      7,
      dt
    );
    _camCurrentLook.z = THREE.MathUtils.damp(
      _camCurrentLook.z,
      _camTargetLook.z,
      7,
      dt
    );
    this.camera.lookAt(_camCurrentLook);

    // 2. Update 3D Doll idle, flutter, and celebration animation
    this.dollRig.update(elapsed, dt);

    // 3. Gentle auto-hint after 6 seconds idle so kids never feel stuck
    if (!this.isBusy && !this.isShopOpen) {
      this.idleSeconds += dt;
      if (this.idleSeconds > 6.2 && !this.hintPair) {
        const move = findValidMove(this.board);
        if (move) {
          this.hintPair = move;
          const pA = this.gridToWorld(move[0].row, move[0].col);
          const pB = this.gridToWorld(move[1].row, move[1].col);
          this.hintRingA.position.set(pA.x, pA.y, 0.28);
          this.hintRingB.position.set(pB.x, pB.y, 0.28);
          this.hintRingA.visible = true;
          this.hintRingB.visible = true;
        }
      }
    }

    // Pulse selection & hint rings
    if (this.selectionRing.visible) {
      const s = 1 + Math.sin(elapsed * 8) * 0.08;
      this.selectionRing.scale.setScalar(s);
      this.selectionRing.rotation.z = elapsed * 1.4;
    }
    if (this.hintRingA.visible) {
      const s = 0.96 + Math.sin(elapsed * 6.5) * 0.1;
      this.hintRingA.scale.setScalar(s);
      this.hintRingB.scale.setScalar(s);
    }

    // 4. Update all 3D Gem tiles (slide, drop bounce, pop, subtle glossy idle glint)
    this.visuals.forEach((v) => {
      if (v.popping) {
        v.popT = Math.min(1, v.popT + dt / 0.22);
        const popScale =
          v.popT < 0.35
            ? 1 + (v.popT / 0.35) * 0.32
            : Math.max(0.01, (1 - (v.popT - 0.35) / 0.65) * 1.32);
        v.mesh.scale.setScalar(popScale);
        v.mesh.rotation.y += dt * 10;
        return;
      }

      if (v.moveT < 1) {
        v.moveT = Math.min(1, v.moveT + dt / Math.max(0.05, v.moveDuration));
        // Smooth easeOutBack for tactile bouncy toy feel
        const t = v.moveT;
        const c1 = 1.35;
        const c3 = c1 + 1;
        const ease = 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
        v.mesh.position.lerpVectors(v.startPos, v.targetPos, ease);
      } else {
        v.mesh.position.copy(v.targetPos);
      }

      const isSelected =
        this.selectedCell !== null &&
        this.selectedCell.row === v.row &&
        this.selectedCell.col === v.col;
      const targetScale = isSelected ? 1.15 : 1.0;
      const curScale = THREE.MathUtils.damp(
        v.mesh.scale.x,
        targetScale,
        14,
        dt
      );
      v.mesh.scale.setScalar(curScale);
      v.mesh.rotation.y = Math.sin(elapsed * 1.8 + v.basePhase) * 0.22;
      v.mesh.rotation.x = Math.cos(elapsed * 1.4 + v.basePhase) * 0.08;
    });

    // 5. Update 3D Sparkle bursts
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const p = this.sparkles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.fxGroup.remove(p.mesh);
        (p.mesh.material as THREE.Material).dispose();
        this.sparkles.splice(i, 1);
        continue;
      }
      p.vel.y -= 6.5 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += p.rotSpeed.x * dt;
      p.mesh.rotation.y += p.rotSpeed.y * dt;
      const remain = 1 - p.life / p.maxLife;
      p.mesh.scale.setScalar(Math.max(0.01, remain));
    }

    // 6. Update Flying 3D Golden Coins arcing up to the HUD coin counter
    for (let i = this.flyingCoins.length - 1; i >= 0; i--) {
      const fc = this.flyingCoins[i];
      fc.t += dt / fc.duration;
      if (fc.t < 0) {
        fc.mesh.visible = false;
        continue;
      }
      fc.mesh.visible = true;
      if (fc.t >= 1) {
        this.fxGroup.remove(fc.mesh);
        this.flyingCoins.splice(i, 1);
        continue;
      }
      const u = fc.t;
      const inv = 1 - u;
      // Quadratic Bezier without allocations
      _tmpVec.copy(fc.start).multiplyScalar(inv * inv);
      _tmpVec2.copy(fc.control).multiplyScalar(2 * inv * u);
      _tmpVec.add(_tmpVec2);
      _tmpVec2.copy(fc.end).multiplyScalar(u * u);
      _tmpVec.add(_tmpVec2);

      fc.mesh.position.copy(_tmpVec);
      fc.mesh.rotation.y += dt * 11;
      const s = 0.9 - u * 0.35;
      fc.mesh.scale.setScalar(s);
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private startLoop(): void {
    this.clock.start();
    const tick = () => {
      if (this.disposed) return;
      const dt = Math.min(0.05, this.clock.getDelta());
      const elapsed = this.clock.elapsedTime;
      this.updateScene(elapsed, dt);
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };
    tick();
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.pendingTimeouts.forEach((id) => clearTimeout(id));
    this.pendingTimeouts = [];

    const el = this.renderer.domElement;
    el.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    window.removeEventListener('resize', this.handleResize);
    el.removeEventListener('webglcontextlost', this.onContextLost);

    this.dollRig.dispose();
    this.gemLibrary.dispose();
    this.sparkleGeo.dispose();

    if (this.scene.background instanceof THREE.Texture) {
      this.scene.background.dispose();
    }
    if (this.scene.environment) {
      this.scene.environment.dispose();
    }

    this.renderer.dispose();
    if (el.parentNode === this.container) {
      this.container.removeChild(el);
    }
  }
}
