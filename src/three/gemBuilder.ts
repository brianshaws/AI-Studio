import * as THREE from 'three';
import { GemKind } from '../types/game';

export interface GemVisualSpec {
  color: string;
  emissive: string;
  highlight: string;
}

export const GEM_SPECS: Record<GemKind, GemVisualSpec> = {
  ruby: { color: '#ff2e63', emissive: '#6e0b27', highlight: '#ff9bb4' },
  sapphire: { color: '#1e88ff', emissive: '#072a66', highlight: '#9bd2ff' },
  emerald: { color: '#10c97e', emissive: '#06472c', highlight: '#9effd3' },
  sunburst: { color: '#ffbe0b', emissive: '#6b4200', highlight: '#fff3a1' },
  amethyst: { color: '#a855f7', emissive: '#3b0b6e', highlight: '#e5c1ff' },
  tangerine: { color: '#ff7426', emissive: '#662400', highlight: '#ffc599' },
};

function createHeartGeometry(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const k = 0.72;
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
  const outer = 0.41;
  const inner = 0.2;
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
    depth: 0.13,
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
  const r = 0.38;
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
  const s = 0.28;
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
    new THREE.Vector2(0.001, -0.38),
    new THREE.Vector2(0.24, -0.32),
    new THREE.Vector2(0.35, -0.14),
    new THREE.Vector2(0.32, 0.06),
    new THREE.Vector2(0.18, 0.26),
    new THREE.Vector2(0.001, 0.42),
  ];
  const geo = new THREE.LatheGeometry(pts, 8);
  geo.scale(1.0, 1.0, 0.65);
  geo.computeVertexNormals();
  return geo;
}

function createSapphireDiamondGeometry(): THREE.BufferGeometry {
  const geo = new THREE.OctahedronGeometry(0.41, 0);
  geo.scale(0.95, 1.08, 0.68);
  return geo;
}

export class GemAssetLibrary {
  private readonly geometries: Record<GemKind, THREE.BufferGeometry>;
  private readonly materials: Record<GemKind, THREE.MeshPhysicalMaterial>;
  private readonly accentRingGeo: THREE.BufferGeometry;
  private readonly accentHighlightMat: THREE.MeshBasicMaterial;
  public readonly coinGeometry: THREE.BufferGeometry;
  public readonly coinMaterial: THREE.MeshStandardMaterial;
  public readonly coinStarGeometry: THREE.BufferGeometry;
  public readonly coinStarMaterial: THREE.MeshStandardMaterial;

  constructor() {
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

    this.accentRingGeo = new THREE.OctahedronGeometry(0.095, 0);
    this.accentHighlightMat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.55,
    });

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

  public createGemMesh(kind: GemKind): THREE.Group {
    const group = new THREE.Group();
    const gem = new THREE.Mesh(this.geometries[kind], this.materials[kind]);
    gem.castShadow = true;
    gem.receiveShadow = false;
    group.add(gem);

    // Crisp glossy highlight glint facet on front top-left
    const glint = new THREE.Mesh(this.accentRingGeo, this.accentHighlightMat);
    glint.position.set(-0.1, 0.11, 0.21);
    glint.scale.set(0.75, 0.75, 0.25);
    group.add(glint);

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
    this.accentRingGeo.dispose();
    this.accentHighlightMat.dispose();
    this.coinGeometry.dispose();
    this.coinMaterial.dispose();
    this.coinStarGeometry.dispose();
    this.coinStarMaterial.dispose();
  }
}
