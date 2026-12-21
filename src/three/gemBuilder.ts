import * as THREE from 'three';
import { GemKind, LearningSymbol, LetterCase } from '../types/game';

export interface GemVisualSpec {
  color: string;
  emissive: string;
  highlight: string;
  inkColor: string;
}

export const GEM_SPECS: Record<GemKind, GemVisualSpec> = {
  ruby: {
    color: '#ff2e63',
    emissive: '#6e0b27',
    highlight: '#ff9bb4',
    inkColor: '#9f1239',
  },
  sapphire: {
    color: '#1e88ff',
    emissive: '#072a66',
    highlight: '#9bd2ff',
    inkColor: '#1d4ed8',
  },
  emerald: {
    color: '#10c97e',
    emissive: '#06472c',
    highlight: '#9effd3',
    inkColor: '#047857',
  },
  sunburst: {
    color: '#ffbe0b',
    emissive: '#6b4200',
    highlight: '#fff3a1',
    inkColor: '#92400e',
  },
  amethyst: {
    color: '#a855f7',
    emissive: '#3b0b6e',
    highlight: '#e5c1ff',
    inkColor: '#6b21a8',
  },
  tangerine: {
    color: '#ff7426',
    emissive: '#662400',
    highlight: '#ffc599',
    inkColor: '#9a3412',
  },
};

function createHeartGeometry(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const k = 0.78;
  s.moveTo(0, -0.42 * k);
  s.bezierCurveTo(0.55 * k, -0.02 * k, 0.66 * k, 0.48 * k, 0.28 * k, 0.52 * k);
  s.bezierCurveTo(0.08 * k, 0.54 * k, 0, 0.34 * k, 0, 0.25 * k);
  s.bezierCurveTo(0, 0.34 * k, -0.08 * k, 0.54 * k, -0.28 * k, 0.52 * k);
  s.bezierCurveTo(-0.66 * k, 0.48 * k, -0.55 * k, -0.02 * k, 0, -0.42 * k);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.16,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.075,
    bevelThickness: 0.085,
  });
  geo.center();
  return geo;
}

function createStarGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const points = 5;
  const outer = 0.44;
  const inner = 0.24;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (i * Math.PI) / points + Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.055,
    bevelThickness: 0.08,
  });
  geo.center();
  return geo;
}

function createHexEmeraldGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const r = 0.4;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.18,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.07,
    bevelThickness: 0.09,
  });
  geo.center();
  return geo;
}

function createCushionGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const s = 0.3;
  const r = 0.11;
  shape.moveTo(-s + r, -s);
  shape.lineTo(s - r, -s);
  shape.quadraticCurveTo(s, -s, s, -s + r);
  shape.lineTo(s, s - r);
  shape.quadraticCurveTo(s, s, s - r, s);
  shape.lineTo(-s + r, s);
  shape.quadraticCurveTo(-s, s, -s, s - r);
  shape.lineTo(-s, -s + r);
  shape.quadraticCurveTo(-s, -s, -s + r, -s);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.08,
    bevelThickness: 0.09,
  });
  geo.center();
  return geo;
}

function createTeardropGeometry(): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0.001, -0.4),
    new THREE.Vector2(0.27, -0.34),
    new THREE.Vector2(0.38, -0.14),
    new THREE.Vector2(0.34, 0.08),
    new THREE.Vector2(0.19, 0.28),
    new THREE.Vector2(0.001, 0.44),
  ];
  const geo = new THREE.LatheGeometry(pts, 10);
  geo.scale(1.0, 1.0, 0.65);
  geo.computeVertexNormals();
  return geo;
}

function createSapphireDiamondGeometry(): THREE.BufferGeometry {
  const geo = new THREE.OctahedronGeometry(0.43, 0);
  geo.scale(0.98, 1.08, 0.68);
  return geo;
}

function createSymbolBadgeTexture(
  label: string,
  spec: GemVisualSpec,
  dotCount: number | undefined,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 256, 256);

  // Glossy pearl-white circular medallion with gem-colored inner rim
  const grad = ctx.createRadialGradient(104, 88, 16, 128, 128, 120);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.82, '#fff9fc');
  grad.addColorStop(1, '#f3e8ff');

  ctx.beginPath();
  ctx.arc(128, 128, 118, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.lineWidth = 14;
  ctx.strokeStyle = spec.color;
  ctx.stroke();

  // Subtle top glossy highlight arc
  ctx.beginPath();
  ctx.ellipse(110, 62, 54, 20, -0.25, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.fill();

  // Crisp high-contrast rounded letter or numeral
  const hasDots = typeof dotCount === 'number' && dotCount > 0;
  const isTwoDigits = label.length >= 2;
  const fontSize = hasDots
    ? isTwoDigits
      ? 106
      : 122
    : 146;

  ctx.font = `700 ${fontSize}px 'Fredoka', 'Nunito', ui-rounded, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const textY = hasDots ? 102 : 134;

  // Soft crisp drop shadow for 3D embossed feel
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillText(label, 128, textY + 5);

  ctx.fillStyle = spec.inkColor;
  ctx.fillText(label, 128, textY);

  // Visual counting dots under numerals (1-10) so toddlers can count!
  if (hasDots && dotCount) {
    const rows = dotCount <= 5 ? [dotCount] : [Math.ceil(dotCount / 2), Math.floor(dotCount / 2)];
    const dotRadius = dotCount <= 5 ? 9.5 : 7.5;
    const spacingX = dotCount <= 5 ? 25 : 21;
    const startY = rows.length === 1 ? 186 : 176;
    const rowGap = 21;

    ctx.fillStyle = spec.color;
    rows.forEach((countInRow, rIdx) => {
      const y = startY + rIdx * rowGap;
      const totalW = (countInRow - 1) * spacingX;
      for (let i = 0; i < countInRow; i++) {
        const x = 128 - totalW / 2 + i * spacingX;
        ctx.beginPath();
        ctx.arc(x, y, dotRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  return tex;
}

export class GemAssetLibrary {
  private readonly geometries: Record<GemKind, THREE.BufferGeometry>;
  private readonly materials: Record<GemKind, THREE.MeshPhysicalMaterial>;
  private readonly badgeRimGeo: THREE.BufferGeometry;
  private readonly badgeRimMat: THREE.MeshStandardMaterial;
  private readonly badgeFaceGeo: THREE.BufferGeometry;
  private readonly badgeMaterials = new Map<string, THREE.MeshStandardMaterial>();
  private readonly badgeTextures = new Map<string, THREE.CanvasTexture>();
  private readonly maxAnisotropy: number;

  public readonly coinGeometry: THREE.BufferGeometry;
  public readonly coinMaterial: THREE.MeshStandardMaterial;
  public readonly coinStarGeometry: THREE.BufferGeometry;
  public readonly coinStarMaterial: THREE.MeshStandardMaterial;

  constructor(maxAnisotropy = 4) {
    this.maxAnisotropy = maxAnisotropy;

    this.geometries = {
      ruby: createHeartGeometry(),
      sapphire: createSapphireDiamondGeometry(),
      emerald: createHexEmeraldGeometry(),
      sunburst: createStarGeometry(),
      amethyst: createTeardropGeometry(),
      tangerine: createCushionGeometry(),
    };

    const flatKinds = new Set<GemKind>(['sapphire', 'amethyst', 'emerald']);

    this.materials = {} as Record<GemKind, THREE.MeshPhysicalMaterial>;
    (Object.keys(GEM_SPECS) as GemKind[]).forEach((kind) => {
      const spec = GEM_SPECS[kind];
      this.materials[kind] = new THREE.MeshPhysicalMaterial({
        color: spec.color,
        emissive: spec.emissive,
        emissiveIntensity: 0.22,
        roughness: 0.1,
        metalness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        envMapIntensity: 1.5,
        flatShading: flatKinds.has(kind),
      });
    });

    // 3D raised enamel medallion sitting cleanly on the front face of each gem
    this.badgeRimGeo = new THREE.CylinderGeometry(0.245, 0.26, 0.05, 24);
    this.badgeRimGeo.rotateX(Math.PI / 2);
    this.badgeRimMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.22,
      metalness: 0.08,
    });
    this.badgeFaceGeo = new THREE.CircleGeometry(0.242, 24);

    this.coinGeometry = new THREE.CylinderGeometry(0.24, 0.24, 0.07, 20);
    this.coinGeometry.rotateX(Math.PI / 2);
    this.coinMaterial = new THREE.MeshStandardMaterial({
      color: '#fbbf24',
      emissive: '#78350f',
      emissiveIntensity: 0.22,
      roughness: 0.18,
      metalness: 0.88,
    });

    const starShape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 0.13 : 0.06;
      const a = (i * Math.PI) / 5 + Math.PI / 2;
      if (i === 0) starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    starShape.closePath();
    this.coinStarGeometry = new THREE.ExtrudeGeometry(starShape, {
      depth: 0.09,
      bevelEnabled: false,
    });
    this.coinStarGeometry.center();
    this.coinStarMaterial = new THREE.MeshStandardMaterial({
      color: '#fef08a',
      roughness: 0.2,
      metalness: 0.75,
    });
  }

  private getBadgeMaterial(
    kind: GemKind,
    symbol: LearningSymbol,
    letterCase: LetterCase
  ): THREE.MeshStandardMaterial {
    const label =
      letterCase === 'lower' ? symbol.lowerLabel : symbol.upperLabel;
    const cacheKey = `${kind}_${label}_${symbol.dotCount ?? 0}`;
    const existing = this.badgeMaterials.get(cacheKey);
    if (existing) return existing;

    const tex = createSymbolBadgeTexture(
      label,
      GEM_SPECS[kind],
      symbol.dotCount,
      this.maxAnisotropy
    );
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      roughness: 0.18,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    this.badgeTextures.set(cacheKey, tex);
    this.badgeMaterials.set(cacheKey, mat);
    return mat;
  }

  public createGemMesh(
    kind: GemKind,
    symbol: LearningSymbol,
    letterCase: LetterCase = 'upper'
  ): THREE.Group {
    const group = new THREE.Group();
    const gem = new THREE.Mesh(this.geometries[kind], this.materials[kind]);
    gem.castShadow = true;
    gem.receiveShadow = false;
    group.add(gem);

    // Position the glossy 3D letter/number medallion cleanly on the gem's front
    const badgeZ =
      kind === 'sapphire'
        ? 0.275
        : kind === 'amethyst'
          ? 0.235
          : kind === 'sunburst'
            ? 0.2
            : 0.21;
    const badgeY =
      kind === 'ruby'
        ? 0.03
        : kind === 'amethyst'
          ? -0.04
          : kind === 'sunburst'
            ? -0.02
            : 0;

    const rim = new THREE.Mesh(this.badgeRimGeo, this.badgeRimMat);
    rim.position.set(0, badgeY, badgeZ - 0.015);
    group.add(rim);

    const face = new THREE.Mesh(
      this.badgeFaceGeo,
      this.getBadgeMaterial(kind, symbol, letterCase)
    );
    face.position.set(0, badgeY, badgeZ + 0.014);
    group.add(face);

    return group;
  }

  public createCoinMesh(): THREE.Group {
    const coin = new THREE.Group();
    const disc = new THREE.Mesh(this.coinGeometry, this.coinMaterial);
    const star = new THREE.Mesh(this.coinStarGeometry, this.coinStarMaterial);
    coin.add(disc, star);
    return coin;
  }

  public dispose(): void {
    (Object.keys(this.geometries) as GemKind[]).forEach((k) => {
      this.geometries[k].dispose();
      this.materials[k].dispose();
    });
    this.badgeRimGeo.dispose();
    this.badgeRimMat.dispose();
    this.badgeFaceGeo.dispose();
    this.badgeMaterials.forEach((m) => m.dispose());
    this.badgeTextures.forEach((t) => t.dispose());
    this.badgeMaterials.clear();
    this.badgeTextures.clear();
    this.coinGeometry.dispose();
    this.coinMaterial.dispose();
    this.coinStarGeometry.dispose();
    this.coinStarMaterial.dispose();
  }
}
