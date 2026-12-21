import * as THREE from 'three';
import {
  EYE_COLORS,
  getWardrobeItem,
  HAIR_COLORS,
  SKIN_TONES,
} from '../data/wardrobe';
import {
  DollAppearance,
  DollGender,
  EquippedOutfit,
  WardrobeItem,
} from '../types/game';

function createStarShape(
  points: number,
  outerRadius: number,
  innerRadius: number
): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = (i * Math.PI) / points + Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function createHeartShape(scale: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, -0.45 * scale);
  s.bezierCurveTo(
    0.55 * scale,
    -0.05 * scale,
    0.65 * scale,
    0.5 * scale,
    0.28 * scale,
    0.55 * scale
  );
  s.bezierCurveTo(
    0.08 * scale,
    0.58 * scale,
    0,
    0.35 * scale,
    0,
    0.26 * scale
  );
  s.bezierCurveTo(
    0,
    0.35 * scale,
    -0.08 * scale,
    0.58 * scale,
    -0.28 * scale,
    0.55 * scale
  );
  s.bezierCurveTo(
    -0.65 * scale,
    0.5 * scale,
    -0.55 * scale,
    -0.05 * scale,
    0,
    -0.45 * scale
  );
  return s;
}

function createDressFabricTexture(
  primary: string,
  secondary: string,
  accent: string,
  pattern: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = primary;
  ctx.fillRect(0, 0, 256, 256);

  if (pattern === 'sundress') {
    for (let y = 24; y < 256; y += 52) {
      for (let x = 24; x < 256; x += 52) {
        const ox = ((y / 52) % 2) * 24;
        const cx = (x + ox) % 256;
        ctx.fillStyle = accent;
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(a) * 8, y + Math.sin(a) * 8, 5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = secondary;
        ctx.beginPath();
        ctx.arc(cx, y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (pattern === 'starry') {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, primary);
    grad.addColorStop(1, '#312e81');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = accent;
    for (let i = 0; i < 28; i++) {
      const sx = ((i * 73) % 240) + 8;
      const sy = ((i * 97) % 240) + 8;
      const r = i % 3 === 0 ? 7 : 4;
      ctx.beginPath();
      for (let p = 0; p < 10; p++) {
        const rad = p % 2 === 0 ? r : r * 0.42;
        const a = (p * Math.PI) / 5 - Math.PI / 2;
        const px = sx + Math.cos(a) * rad;
        const py = sy + Math.sin(a) * rad;
        if (p === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }
  } else if (pattern === 'scallop') {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, primary);
    grad.addColorStop(1, secondary);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 3;
    for (let row = 0; row < 12; row++) {
      const y = row * 24;
      const offset = (row % 2) * 16;
      for (let col = -1; col < 10; col++) {
        ctx.beginPath();
        ctx.arc(col * 32 + offset, y, 16, 0, Math.PI);
        ctx.stroke();
      }
    }
  } else if (pattern === 'tutu') {
    const stripes = ['#fb7185', '#fbbf24', '#4ade80', '#38bdf8', '#c084fc'];
    const bandH = 256 / stripes.length;
    stripes.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(0, i * bandH, 256, bandH + 1);
    });
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, primary);
    grad.addColorStop(0.82, primary);
    grad.addColorStop(1, secondary);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 224, 256, 12);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createLollipopTexture(c1: string, c2: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = c2;
  ctx.fillRect(0, 0, 256, 256);

  ctx.translate(128, 128);
  ctx.strokeStyle = c1;
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let t = 0; t < Math.PI * 8; t += 0.1) {
    const r = t * 5.2;
    const x = Math.cos(t) * r;
    const y = Math.sin(t) * r;
    if (t === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoccerBallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#1e293b';

  const centers = [
    [32, 36],
    [96, 36],
    [160, 36],
    [224, 36],
    [64, 92],
    [128, 92],
    [192, 92],
  ];
  centers.forEach(([cx, cy]) => {
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      const x = cx + Math.cos(a) * 16;
      const y = cy + Math.sin(a) * 16;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function disposeGroupChildren(group: THREE.Group): void {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    child.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        const mats = Array.isArray(obj.material)
          ? obj.material
          : [obj.material];
        mats.forEach((m) => {
          if ('map' in m && m.map) {
            (m.map as THREE.Texture).dispose();
          }
          m.dispose();
        });
      }
    });
  }
}

export class DollRig {
  public readonly root = new THREE.Group();
  private readonly bodyGroup = new THREE.Group();
  private readonly headGroup = new THREE.Group();
  private readonly leftArmPivot = new THREE.Group();
  private readonly rightArmPivot = new THREE.Group();

  private readonly girlLashesGroup = new THREE.Group();
  private readonly boyBrowsGroup = new THREE.Group();

  private readonly dressMount = new THREE.Group();
  private readonly hairMount = new THREE.Group();
  private readonly hatMount = new THREE.Group();
  private readonly glassesMount = new THREE.Group();
  private readonly wingsMount = new THREE.Group();
  private readonly propMount = new THREE.Group();

  private leftWingMesh: THREE.Object3D | null = null;
  private rightWingMesh: THREE.Object3D | null = null;
  private flameMeshes: THREE.Mesh[] = [];

  private readonly skinMaterial: THREE.MeshStandardMaterial;
  private readonly blushMaterial: THREE.MeshStandardMaterial;
  private readonly irisMaterial: THREE.MeshPhysicalMaterial;
  private readonly shoeMaterial: THREE.MeshPhysicalMaterial;
  private readonly hairColorHexRef = { value: '#6d432a' };

  private currentGender: DollGender;
  private currentOutfit: EquippedOutfit;

  private celebrateTimer = 0;
  private celebrateIntensity = 1;
  private userYaw = 0;
  private targetUserYaw = 0;

  constructor(
    initialGender: DollGender,
    initialOutfit: EquippedOutfit,
    initialAppearance: DollAppearance
  ) {
    this.currentGender = initialGender;
    this.currentOutfit = initialOutfit;

    const tone =
      SKIN_TONES.find((t) => t.id === initialAppearance.skinTone) ??
      SKIN_TONES[1];
    const eye =
      EYE_COLORS.find((e) => e.id === initialAppearance.eyeColor) ??
      EYE_COLORS[0];
    const hairCol =
      HAIR_COLORS.find((h) => h.id === initialAppearance.hairColor) ??
      HAIR_COLORS[0];

    this.hairColorHexRef.value = hairCol.hex;

    this.skinMaterial = new THREE.MeshStandardMaterial({
      color: tone.hex,
      roughness: 0.48,
      metalness: 0.02,
    });

    this.blushMaterial = new THREE.MeshStandardMaterial({
      color: tone.blushHex,
      roughness: 0.65,
      metalness: 0,
      transparent: true,
      opacity: initialGender === 'girl' ? 0.5 : 0.34,
    });

    this.irisMaterial = new THREE.MeshPhysicalMaterial({
      color: eye.hex,
      roughness: 0.06,
      metalness: 0.05,
      clearcoat: 1.0,
    });

    this.shoeMaterial = new THREE.MeshPhysicalMaterial({
      color: '#ff5c93',
      roughness: 0.24,
      metalness: 0.08,
      clearcoat: 0.75,
      clearcoatRoughness: 0.16,
    });

    this.root.add(this.bodyGroup);
    this.buildBaseBody();
    this.setGender(initialGender);
    this.applyOutfit(initialOutfit);
  }

  private buildBaseBody(): void {
    const sockMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.65,
      metalness: 0,
    });
    const soleMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.45,
    });

    [-0.145, 0.145].forEach((xPos) => {
      const shoeGroup = new THREE.Group();
      shoeGroup.position.set(xPos, 0.08, 0.04);

      const shoeMesh = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.088, 0.115, 8, 16),
        this.shoeMaterial
      );
      shoeMesh.rotation.x = Math.PI / 2;
      shoeMesh.scale.set(1.0, 1.0, 0.82);
      shoeMesh.castShadow = true;
      shoeGroup.add(shoeMesh);

      const sole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.088, 0.092, 0.032, 16),
        soleMat
      );
      sole.position.set(0, -0.058, 0);
      sole.scale.set(1.0, 1.0, 1.32);
      shoeGroup.add(sole);

      this.bodyGroup.add(shoeGroup);

      const sock = new THREE.Mesh(
        new THREE.CylinderGeometry(0.068, 0.062, 0.18, 16),
        sockMat
      );
      sock.position.set(xPos, 0.21, 0);
      sock.castShadow = true;
      this.bodyGroup.add(sock);

      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.078, 0.066, 0.36, 16),
        this.skinMaterial
      );
      leg.position.set(xPos, 0.45, 0);
      leg.castShadow = true;
      this.bodyGroup.add(leg);
    });

    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.082, 0.095, 0.18, 16),
      this.skinMaterial
    );
    neck.position.set(0, 1.24, 0);
    neck.castShadow = true;
    this.bodyGroup.add(neck);

    this.bodyGroup.add(this.dressMount);
    this.wingsMount.position.set(0, 1.0, -0.17);
    this.bodyGroup.add(this.wingsMount);

    this.leftArmPivot.position.set(-0.27, 1.12, 0);
    this.buildArm(this.leftArmPivot, -1);
    this.bodyGroup.add(this.leftArmPivot);

    this.rightArmPivot.position.set(0.27, 1.12, 0);
    this.buildArm(this.rightArmPivot, 1);
    this.propMount.position.set(0.06, -0.42, 0.08);
    this.rightArmPivot.add(this.propMount);
    this.bodyGroup.add(this.rightArmPivot);

    this.headGroup.position.set(0, 1.62, 0);
    this.bodyGroup.add(this.headGroup);
    this.buildHead();

    this.headGroup.add(this.hairMount);
    this.headGroup.add(this.hatMount);
    this.headGroup.add(this.glassesMount);
  }

  private buildArm(pivot: THREE.Group, side: -1 | 1): void {
    const arm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.056, 0.3, 8, 14),
      this.skinMaterial
    );
    arm.position.set(side * 0.04, -0.19, 0.01);
    arm.rotation.z = side * 0.18;
    arm.castShadow = true;
    pivot.add(arm);

    const hand = new THREE.Mesh(
      new THREE.SphereGeometry(0.066, 14, 14),
      this.skinMaterial
    );
    hand.position.set(side * 0.075, -0.37, 0.03);
    hand.castShadow = true;
    pivot.add(hand);
  }

  private buildHead(): void {
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.39, 28, 24),
      this.skinMaterial
    );
    head.scale.set(1.03, 0.98, 0.96);
    head.castShadow = true;
    this.headGroup.add(head);

    [-0.38, 0.38].forEach((x) => {
      const ear = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 14, 14),
        this.skinMaterial
      );
      ear.scale.set(0.65, 1.0, 0.8);
      ear.position.set(x, -0.02, -0.02);
      this.headGroup.add(ear);
    });

    const scleraMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.15,
      metalness: 0,
    });
    const pupilMat = new THREE.MeshBasicMaterial({ color: '#111827' });
    const shineMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const lashMat = new THREE.MeshStandardMaterial({
      color: '#2b193d',
      roughness: 0.4,
    });
    const browMat = new THREE.MeshStandardMaterial({
      color: '#4a2e1d',
      roughness: 0.55,
    });

    this.headGroup.add(this.girlLashesGroup);
    this.headGroup.add(this.boyBrowsGroup);

    [-0.14, 0.14].forEach((x, idx) => {
      const side = idx === 0 ? -1 : 1;
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(x, 0.01, 0.345);
      eyeGroup.rotation.y = side * 0.22;

      const sclera = new THREE.Mesh(
        new THREE.SphereGeometry(0.088, 18, 16),
        scleraMat
      );
      sclera.scale.set(1.0, 1.08, 0.45);
      eyeGroup.add(sclera);

      const iris = new THREE.Mesh(
        new THREE.SphereGeometry(0.068, 18, 16),
        this.irisMaterial
      );
      iris.scale.set(1.0, 1.08, 0.45);
      iris.position.set(0, -0.004, 0.018);
      eyeGroup.add(iris);

      const pupil = new THREE.Mesh(
        new THREE.SphereGeometry(0.036, 12, 12),
        pupilMat
      );
      pupil.scale.set(1.0, 1.05, 0.4);
      pupil.position.set(0, -0.004, 0.036);
      eyeGroup.add(pupil);

      const glint1 = new THREE.Mesh(
        new THREE.SphereGeometry(0.023, 10, 10),
        shineMat
      );
      glint1.position.set(0.022, 0.028, 0.046);
      eyeGroup.add(glint1);

      const glint2 = new THREE.Mesh(
        new THREE.SphereGeometry(0.011, 8, 8),
        shineMat
      );
      glint2.position.set(-0.02, -0.02, 0.046);
      eyeGroup.add(glint2);

      this.headGroup.add(eyeGroup);

      // Girl curved lashes
      const lashHolder = new THREE.Group();
      lashHolder.position.set(x, 0.01, 0.345);
      lashHolder.rotation.y = side * 0.22;
      const lash = new THREE.Mesh(
        new THREE.TorusGeometry(0.088, 0.013, 8, 16, Math.PI * 0.85),
        lashMat
      );
      lash.position.set(0, 0.012, 0.022);
      lash.rotation.z = Math.PI * 0.075;
      lashHolder.add(lash);
      this.girlLashesGroup.add(lashHolder);

      // Boy cheerful eyebrows
      const brow = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.016, 0.08, 6, 10),
        browMat
      );
      brow.position.set(x, 0.135, 0.345);
      brow.rotation.z = Math.PI / 2 + side * -0.14;
      brow.rotation.y = side * 0.22;
      this.boyBrowsGroup.add(brow);

      const blush = new THREE.Mesh(
        new THREE.CircleGeometry(0.062, 16),
        this.blushMaterial
      );
      blush.position.set(side * 0.23, -0.09, 0.325);
      blush.rotation.y = side * 0.48;
      this.headGroup.add(blush);
    });

    const nose = new THREE.Mesh(
      new THREE.SphereGeometry(0.028, 12, 12),
      this.skinMaterial
    );
    nose.position.set(0, -0.055, 0.382);
    this.headGroup.add(nose);

    const smileCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.078, -0.135, 0.355),
      new THREE.Vector3(-0.034, -0.168, 0.372),
      new THREE.Vector3(0.034, -0.168, 0.372),
      new THREE.Vector3(0.078, -0.135, 0.355),
    ]);
    const smile = new THREE.Mesh(
      new THREE.TubeGeometry(smileCurve, 14, 0.014, 8, false),
      new THREE.MeshStandardMaterial({ color: '#d9486b', roughness: 0.35 })
    );
    this.headGroup.add(smile);
  }

  public setGender(gender: DollGender): void {
    this.currentGender = gender;
    this.girlLashesGroup.visible = gender === 'girl';
    this.boyBrowsGroup.visible = gender === 'boy';
    this.blushMaterial.opacity = gender === 'girl' ? 0.5 : 0.34;
  }

  public setAppearance(appearance: DollAppearance): void {
    const tone =
      SKIN_TONES.find((t) => t.id === appearance.skinTone) ?? SKIN_TONES[1];
    const eye =
      EYE_COLORS.find((e) => e.id === appearance.eyeColor) ?? EYE_COLORS[0];
    const hairCol =
      HAIR_COLORS.find((h) => h.id === appearance.hairColor) ?? HAIR_COLORS[0];

    this.skinMaterial.color.set(tone.hex);
    this.blushMaterial.color.set(tone.blushHex);
    this.irisMaterial.color.set(eye.hex);

    if (this.hairColorHexRef.value !== hairCol.hex) {
      this.hairColorHexRef.value = hairCol.hex;
      this.buildHair(getWardrobeItem(this.currentOutfit.hair));
    }
  }

  public applyOutfit(outfit: EquippedOutfit): void {
    this.currentOutfit = outfit;
    this.buildDress(getWardrobeItem(outfit.dress));
    this.buildHair(getWardrobeItem(outfit.hair));
    this.buildHat(getWardrobeItem(outfit.hat));
    this.buildGlasses(getWardrobeItem(outfit.glasses));
    this.buildWings(getWardrobeItem(outfit.wings));
    this.buildProp(getWardrobeItem(outfit.prop));
  }

  private buildPantsOutfit(item: WardrobeItem): void {
    const isMetal = item.styleVariant === 'knight';
    const topMat = new THREE.MeshPhysicalMaterial({
      color: item.primaryColor,
      roughness: isMetal ? 0.25 : 0.48,
      metalness: isMetal ? 0.78 : 0.05,
      sheen: isMetal ? 0 : 0.45,
    });
    const pantsColor =
      item.styleVariant === 'sporty'
        ? '#1e3a8a'
        : item.styleVariant === 'explorer'
          ? '#a16207'
          : item.styleVariant === 'astronaut'
            ? '#e2e8f0'
            : item.styleVariant === 'knight'
              ? '#475569'
              : item.primaryColor;
    const pantsMat = new THREE.MeshStandardMaterial({
      color: pantsColor,
      roughness: 0.62,
      metalness: isMetal ? 0.45 : 0.04,
    });
    const secondaryMat = new THREE.MeshStandardMaterial({
      color: item.secondaryColor,
      roughness: 0.34,
      metalness: 0.12,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: item.accentColor,
      roughness: 0.22,
      metalness: 0.75,
    });

    this.shoeMaterial.color.set(
      item.styleVariant === 'sporty'
        ? '#ef4444'
        : item.styleVariant === 'hero'
          ? '#ef4444'
          : item.styleVariant === 'explorer'
            ? '#78350f'
            : item.secondaryColor
    );

    // Sculpted Shirt / Jacket / Armor Torso
    const torsoPoints = [
      new THREE.Vector2(0.01, 1.19),
      new THREE.Vector2(0.18, 1.18),
      new THREE.Vector2(0.24, 1.04),
      new THREE.Vector2(0.22, 0.74),
      new THREE.Vector2(0.01, 0.74),
    ];
    const torso = new THREE.Mesh(
      new THREE.LatheGeometry(torsoPoints, 24),
      topMat
    );
    torso.castShadow = true;
    this.dressMount.add(torso);

    // Shoulder sleeves / pauldrons
    [-0.24, 0.24].forEach((x) => {
      const sleeve = new THREE.Mesh(
        new THREE.SphereGeometry(isMetal ? 0.115 : 0.095, 16, 14),
        item.styleVariant === 'explorer' ? secondaryMat : topMat
      );
      sleeve.position.set(x, 1.1, 0);
      sleeve.castShadow = true;
      this.dressMount.add(sleeve);
    });

    // Collar trim
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.12, 0.026, 10, 20),
      secondaryMat
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 1.18, 0);
    this.dressMount.add(collar);

    // Belt / Waistband
    const belt = new THREE.Mesh(
      new THREE.TorusGeometry(0.215, 0.034, 10, 24),
      item.styleVariant === 'sporty' ? secondaryMat : secondaryMat
    );
    belt.rotation.x = Math.PI / 2;
    belt.position.set(0, 0.78, 0);
    this.dressMount.add(belt);

    const buckle = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.07, 0.05),
      accentMat
    );
    buckle.position.set(0, 0.78, 0.225);
    this.dressMount.add(buckle);

    // Hip pelvis + Pants legs covering legs down to shoes
    const hips = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.225, 0.16, 20),
      item.styleVariant === 'hero' ? secondaryMat : pantsMat
    );
    hips.position.set(0, 0.69, 0);
    this.dressMount.add(hips);

    const legHeight = item.styleVariant === 'explorer' ? 0.24 : 0.44;
    const legY = item.styleVariant === 'explorer' ? 0.56 : 0.44;
    [-0.145, 0.145].forEach((x) => {
      const pantLeg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.095, 0.088, legHeight, 16),
        pantsMat
      );
      pantLeg.position.set(x, legY, 0);
      pantLeg.castShadow = true;
      this.dressMount.add(pantLeg);
    });

    // Chest Emblem (Star for sporty/hero, control pad for astronaut, crest for knight)
    if (item.styleVariant === 'astronaut') {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(0.17, 0.14, 0.05),
        secondaryMat
      );
      panel.position.set(0, 0.99, 0.225);
      this.dressMount.add(panel);
      const btn = new THREE.Mesh(
        new THREE.SphereGeometry(0.028, 10, 10),
        accentMat
      );
      btn.position.set(-0.04, 0.99, 0.255);
      this.dressMount.add(btn);
    } else {
      const starGeo = new THREE.ExtrudeGeometry(
        createStarShape(5, 0.095, 0.045),
        {
          depth: 0.025,
          bevelEnabled: true,
          bevelSize: 0.008,
          bevelThickness: 0.008,
        }
      );
      starGeo.center();
      const emblem = new THREE.Mesh(starGeo, accentMat);
      emblem.position.set(0, 0.98, 0.232);
      this.dressMount.add(emblem);
    }
  }

  private buildDress(item?: WardrobeItem): void {
    disposeGroupChildren(this.dressMount);
    if (!item) return;

    const pantsVariants = new Set([
      'sporty',
      'hero',
      'explorer',
      'astronaut',
      'knight',
    ]);
    if (pantsVariants.has(item.styleVariant)) {
      this.buildPantsOutfit(item);
      return;
    }

    this.shoeMaterial.color.set(item.primaryColor);

    const fabricTex = createDressFabricTexture(
      item.primaryColor,
      item.secondaryColor,
      item.accentColor,
      item.styleVariant
    );

    const dressMat = new THREE.MeshPhysicalMaterial({
      map: fabricTex,
      roughness: 0.52,
      metalness: 0.04,
      sheen: 0.65,
      sheenRoughness: 0.45,
      sheenColor: new THREE.Color(item.secondaryColor),
    });

    const accentMat = new THREE.MeshStandardMaterial({
      color: item.accentColor,
      roughness: 0.32,
      metalness: item.styleVariant === 'starry' ? 0.5 : 0.08,
    });

    const secondaryMat = new THREE.MeshStandardMaterial({
      color: item.secondaryColor,
      roughness: 0.45,
      metalness: 0.05,
    });

    const bodicePoints = [
      new THREE.Vector2(0.01, 1.18),
      new THREE.Vector2(0.16, 1.17),
      new THREE.Vector2(0.21, 1.05),
      new THREE.Vector2(0.175, 0.88),
      new THREE.Vector2(0.01, 0.88),
    ];
    const bodice = new THREE.Mesh(
      new THREE.LatheGeometry(bodicePoints, 24),
      dressMat
    );
    bodice.castShadow = true;
    this.dressMount.add(bodice);

    const sleeveRadius = item.styleVariant === 'princess' ? 0.11 : 0.085;
    [-0.23, 0.23].forEach((x) => {
      const sleeve = new THREE.Mesh(
        new THREE.SphereGeometry(sleeveRadius, 16, 14),
        item.styleVariant === 'sundress' ? secondaryMat : dressMat
      );
      sleeve.position.set(x, 1.11, 0);
      sleeve.castShadow = true;
      this.dressMount.add(sleeve);
    });

    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.115, 0.025, 10, 20),
      accentMat
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 1.18, 0);
    this.dressMount.add(collar);

    if (item.styleVariant === 'tutu') {
      const tierColors = ['#fb7185', '#fbbf24', '#4ade80', '#38bdf8'];
      tierColors.forEach((hex, idx) => {
        const tierMat = new THREE.MeshPhysicalMaterial({
          color: hex,
          roughness: 0.42,
          sheen: 0.7,
        });
        const y = 0.84 - idx * 0.11;
        const rTop = 0.17 + idx * 0.04;
        const rBot = 0.34 + idx * 0.065;
        const tier = new THREE.Mesh(
          new THREE.CylinderGeometry(rTop, rBot, 0.13, 24),
          tierMat
        );
        tier.position.set(0, y, 0);
        tier.castShadow = true;
        this.dressMount.add(tier);
      });
    } else {
      const skirtWide =
        item.styleVariant === 'princess'
          ? 0.5
          : item.styleVariant === 'scallop'
            ? 0.38
            : 0.44;
      const skirtBottomY = 0.4;
      const skirtPoints = [
        new THREE.Vector2(0.175, 0.9),
        new THREE.Vector2(skirtWide * 0.72, 0.72),
        new THREE.Vector2(skirtWide, skirtBottomY + 0.06),
        new THREE.Vector2(skirtWide * 0.96, skirtBottomY),
        new THREE.Vector2(0.01, skirtBottomY + 0.04),
      ];
      const skirt = new THREE.Mesh(
        new THREE.LatheGeometry(skirtPoints, 32),
        dressMat
      );
      skirt.castShadow = true;
      skirt.receiveShadow = true;
      this.dressMount.add(skirt);

      const hem = new THREE.Mesh(
        new THREE.TorusGeometry(skirtWide * 0.97, 0.032, 10, 32),
        secondaryMat
      );
      hem.rotation.x = Math.PI / 2;
      hem.position.set(0, skirtBottomY + 0.02, 0);
      this.dressMount.add(hem);
    }

    const sash = new THREE.Mesh(
      new THREE.TorusGeometry(0.182, 0.032, 10, 24),
      secondaryMat
    );
    sash.rotation.x = Math.PI / 2;
    sash.position.set(0, 0.9, 0);
    this.dressMount.add(sash);

    const bowCenter = new THREE.Mesh(
      new THREE.SphereGeometry(0.04, 12, 12),
      accentMat
    );
    bowCenter.position.set(0, 0.9, 0.21);
    this.dressMount.add(bowCenter);

    [-0.065, 0.065].forEach((bx) => {
      const loop = new THREE.Mesh(
        new THREE.ConeGeometry(0.048, 0.095, 12),
        accentMat
      );
      loop.position.set(bx, 0.9, 0.2);
      loop.rotation.z = bx < 0 ? -Math.PI / 2 : Math.PI / 2;
      this.dressMount.add(loop);
    });
  }

  private buildHair(item?: WardrobeItem): void {
    disposeGroupChildren(this.hairMount);
    if (!item) return;

    const hairMat = new THREE.MeshPhysicalMaterial({
      color: this.hairColorHexRef.value,
      roughness: 0.38,
      metalness: 0.04,
      sheen: 0.45,
      sheenColor: new THREE.Color('#ffffff'),
    });

    const tieMat = new THREE.MeshStandardMaterial({
      color: item.secondaryColor,
      roughness: 0.28,
      metalness: 0.12,
    });

    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(
        0.422,
        26,
        22,
        0,
        Math.PI * 2,
        0,
        Math.PI * 0.63
      ),
      hairMat
    );
    cap.position.set(0, 0.04, -0.02);
    cap.rotation.x = -0.26;
    cap.castShadow = true;
    this.hairMount.add(cap);

    const backHair = new THREE.Mesh(
      new THREE.SphereGeometry(0.405, 24, 20),
      hairMat
    );
    backHair.position.set(0, -0.02, -0.1);
    backHair.scale.set(1.01, 0.96, 0.86);
    backHair.castShadow = true;
    this.hairMount.add(backHair);

    if (item.styleVariant === 'spiky') {
      const spikes = [
        { x: -0.16, y: 0.36, z: 0.2, rx: 0.45, rz: 0.38, h: 0.24 },
        { x: -0.04, y: 0.41, z: 0.24, rx: 0.52, rz: 0.1, h: 0.28 },
        { x: 0.09, y: 0.4, z: 0.22, rx: 0.48, rz: -0.18, h: 0.26 },
        { x: 0.2, y: 0.34, z: 0.16, rx: 0.4, rz: -0.45, h: 0.22 },
        { x: 0, y: 0.44, z: 0.06, rx: 0.12, rz: -0.05, h: 0.26 },
        { x: -0.13, y: 0.4, z: 0.02, rx: 0.1, rz: 0.32, h: 0.22 },
        { x: 0.14, y: 0.4, z: 0.02, rx: 0.1, rz: -0.32, h: 0.22 },
      ];
      spikes.forEach((sp) => {
        const cone = new THREE.Mesh(
          new THREE.ConeGeometry(0.11, sp.h, 12),
          hairMat
        );
        cone.position.set(sp.x, sp.y, sp.z);
        cone.rotation.set(sp.rx, 0, sp.rz);
        cone.castShadow = true;
        this.hairMount.add(cone);
      });
      return;
    }

    if (item.styleVariant === 'curls') {
      const puffs = [
        [-0.24, 0.32, 0.18, 0.16],
        [-0.08, 0.38, 0.24, 0.17],
        [0.09, 0.38, 0.24, 0.17],
        [0.24, 0.32, 0.18, 0.16],
        [-0.34, 0.2, 0.02, 0.17],
        [0.34, 0.2, 0.02, 0.17],
        [-0.2, 0.42, -0.02, 0.18],
        [0, 0.45, -0.02, 0.19],
        [0.2, 0.42, -0.02, 0.18],
        [-0.32, 0.06, -0.14, 0.16],
        [0.32, 0.06, -0.14, 0.16],
      ];
      puffs.forEach(([x, y, z, r]) => {
        const puff = new THREE.Mesh(
          new THREE.SphereGeometry(r, 14, 12),
          hairMat
        );
        puff.position.set(x, y, z);
        puff.castShadow = true;
        this.hairMount.add(puff);
      });
      return;
    }

    if (item.styleVariant === 'swoop') {
      const swoop = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.15, 0.34, 10, 16),
        hairMat
      );
      swoop.position.set(0.05, 0.33, 0.22);
      swoop.rotation.z = 1.28;
      swoop.rotation.y = 0.22;
      swoop.castShadow = true;
      this.hairMount.add(swoop);

      const wave = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 14, 14),
        hairMat
      );
      wave.position.set(-0.18, 0.31, 0.24);
      this.hairMount.add(wave);
      return;
    }

    if (item.styleVariant === 'mohawk') {
      for (let i = 0; i < 5; i++) {
        const z = 0.24 - i * 0.14;
        const y = 0.42 - Math.abs(i - 1.5) * 0.03;
        const puff = new THREE.Mesh(
          new THREE.SphereGeometry(0.145, 14, 14),
          hairMat
        );
        puff.scale.set(0.7, 1.15, 1.0);
        puff.position.set(0, y, z);
        puff.castShadow = true;
        this.hairMount.add(puff);
      }
      return;
    }

    // Front bangs for bob / pigtails / buns / waves
    const bangPositions = [
      { x: -0.22, y: 0.24, z: 0.28, sx: 0.13, sy: 0.14, rz: 0.3 },
      { x: -0.08, y: 0.28, z: 0.33, sx: 0.14, sy: 0.13, rz: 0.1 },
      { x: 0.08, y: 0.28, z: 0.33, sx: 0.14, sy: 0.13, rz: -0.1 },
      { x: 0.22, y: 0.24, z: 0.28, sx: 0.13, sy: 0.14, rz: -0.3 },
    ];
    bangPositions.forEach((b) => {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(1, 14, 12),
        hairMat
      );
      puff.scale.set(b.sx, b.sy, 0.11);
      puff.position.set(b.x, b.y, b.z);
      puff.rotation.z = b.rz;
      this.hairMount.add(puff);
    });

    if (item.styleVariant === 'bob') {
      [-0.35, 0.35].forEach((x) => {
        const sideLock = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.11, 0.26, 8, 14),
          hairMat
        );
        sideLock.position.set(x, -0.12, 0.04);
        sideLock.rotation.z = x < 0 ? 0.15 : -0.15;
        this.hairMount.add(sideLock);
      });
      const clip = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.028, 0.08, 6, 10),
        tieMat
      );
      clip.position.set(0.27, 0.22, 0.3);
      clip.rotation.z = 0.7;
      this.hairMount.add(clip);
    } else if (item.styleVariant === 'pigtails') {
      [-1, 1].forEach((side) => {
        const tie = new THREE.Mesh(
          new THREE.TorusGeometry(0.085, 0.03, 10, 18),
          tieMat
        );
        tie.position.set(side * 0.42, 0.15, -0.02);
        tie.rotation.y = Math.PI / 2;
        this.hairMount.add(tie);

        const tailTop = new THREE.Mesh(
          new THREE.SphereGeometry(0.15, 16, 14),
          hairMat
        );
        tailTop.position.set(side * 0.52, 0.12, -0.04);
        tailTop.castShadow = true;
        this.hairMount.add(tailTop);

        const tailDrop = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.115, 0.28, 8, 14),
          hairMat
        );
        tailDrop.position.set(side * 0.55, -0.12, -0.06);
        tailDrop.rotation.z = side * -0.14;
        tailDrop.castShadow = true;
        this.hairMount.add(tailDrop);
      });
    } else if (item.styleVariant === 'buns') {
      [-1, 1].forEach((side) => {
        const bun = new THREE.Mesh(
          new THREE.SphereGeometry(0.19, 18, 16),
          hairMat
        );
        bun.position.set(side * 0.34, 0.34, -0.02);
        bun.castShadow = true;
        this.hairMount.add(bun);

        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.14, 0.028, 10, 18),
          tieMat
        );
        ring.position.set(side * 0.29, 0.28, -0.01);
        ring.rotation.x = Math.PI / 2;
        ring.rotation.y = side * -0.65;
        this.hairMount.add(ring);
      });
    } else if (item.styleVariant === 'waves') {
      for (let i = -2; i <= 2; i++) {
        const x = i * 0.15;
        const z = -0.25 + Math.abs(i) * 0.07;
        const wave = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.12, 0.56, 8, 14),
          hairMat
        );
        wave.position.set(x, -0.32, z);
        wave.rotation.z = i * -0.06;
        wave.castShadow = true;
        this.hairMount.add(wave);
      }
    }
  }

  private buildHat(item?: WardrobeItem): void {
    disposeGroupChildren(this.hatMount);
    if (!item || item.styleVariant === 'none') return;

    if (item.styleVariant === 'cap') {
      const capMat = new THREE.MeshStandardMaterial({
        color: item.primaryColor,
        roughness: 0.45,
      });
      const whiteMat = new THREE.MeshStandardMaterial({
        color: item.secondaryColor,
        roughness: 0.4,
      });
      const btnMat = new THREE.MeshStandardMaterial({
        color: item.accentColor,
        roughness: 0.25,
      });

      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.43, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
        capMat
      );
      dome.position.set(0, 0.12, 0);
      dome.castShadow = true;
      this.hatMount.add(dome);

      const visor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.36, 0.04, 20, 1, false, -Math.PI * 0.45, Math.PI * 0.9),
        capMat
      );
      visor.position.set(0, 0.17, 0.26);
      visor.rotation.x = 0.18;
      this.hatMount.add(visor);

      const frontPatch = new THREE.Mesh(
        new THREE.CircleGeometry(0.1, 16),
        whiteMat
      );
      frontPatch.position.set(0, 0.31, 0.395);
      frontPatch.rotation.x = -0.38;
      this.hatMount.add(frontPatch);

      const topBtn = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 10, 10),
        btnMat
      );
      topBtn.position.set(0, 0.55, 0);
      this.hatMount.add(topBtn);
    } else if (item.styleVariant === 'crown') {
      const goldMat = new THREE.MeshStandardMaterial({
        color: item.primaryColor,
        roughness: 0.18,
        metalness: 0.88,
      });
      const gemA = new THREE.MeshPhysicalMaterial({
        color: item.secondaryColor,
        roughness: 0.08,
        clearcoat: 1,
      });
      const gemB = new THREE.MeshPhysicalMaterial({
        color: item.accentColor,
        roughness: 0.08,
        clearcoat: 1,
      });

      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.26, 0.18, 24),
        goldMat
      );
      base.position.set(0, 0.44, 0);
      this.hatMount.add(base);

      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const point = new THREE.Mesh(
          new THREE.ConeGeometry(0.085, 0.18, 6),
          goldMat
        );
        point.position.set(Math.cos(a) * 0.26, 0.59, Math.sin(a) * 0.26);
        this.hatMount.add(point);

        const gem = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.042, 0),
          i % 2 === 0 ? gemA : gemB
        );
        gem.position.set(Math.cos(a) * 0.295, 0.45, Math.sin(a) * 0.295);
        this.hatMount.add(gem);
      }
    } else if (item.styleVariant === 'dino') {
      const greenMat = new THREE.MeshPhysicalMaterial({
        color: item.primaryColor,
        roughness: 0.55,
        sheen: 0.5,
      });
      const spikeMat = new THREE.MeshStandardMaterial({
        color: item.secondaryColor,
        roughness: 0.35,
      });

      const hood = new THREE.Mesh(
        new THREE.SphereGeometry(0.44, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
        greenMat
      );
      hood.position.set(0, 0.12, 0);
      hood.castShadow = true;
      this.hatMount.add(hood);

      for (let i = 0; i < 4; i++) {
        const a = -0.35 + i * 0.45;
        const spike = new THREE.Mesh(
          new THREE.ConeGeometry(0.075, 0.18, 8),
          spikeMat
        );
        spike.position.set(0, 0.14 + Math.cos(a) * 0.48, Math.sin(a) * 0.42);
        spike.rotation.x = a;
        this.hatMount.add(spike);
      }
    } else if (item.styleVariant === 'tiara') {
      const goldMat = new THREE.MeshStandardMaterial({
        color: item.primaryColor,
        roughness: 0.16,
        metalness: 0.9,
      });
      const gemMat = new THREE.MeshPhysicalMaterial({
        color: item.secondaryColor,
        roughness: 0.08,
        metalness: 0.1,
        clearcoat: 1.0,
      });

      const band = new THREE.Mesh(
        new THREE.TorusGeometry(0.24, 0.024, 10, 26, Math.PI * 1.15),
        goldMat
      );
      band.position.set(0, 0.36, 0.08);
      band.rotation.x = Math.PI / 2.2;
      band.rotation.z = -Math.PI * 0.075;
      this.hatMount.add(band);

      const spireAngles = [-0.45, -0.22, 0, 0.22, 0.45];
      spireAngles.forEach((a, idx) => {
        const h = idx === 2 ? 0.19 : idx === 1 || idx === 3 ? 0.13 : 0.09;
        const spire = new THREE.Mesh(
          new THREE.ConeGeometry(0.032, h, 8),
          goldMat
        );
        spire.position.set(
          Math.sin(a) * 0.23,
          0.39 + h * 0.42,
          0.08 + Math.cos(a) * 0.21
        );
        this.hatMount.add(spire);
      });

      const centerGem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.055, 0),
        gemMat
      );
      centerGem.position.set(0, 0.47, 0.31);
      this.hatMount.add(centerGem);
    } else if (item.styleVariant === 'bunny') {
      const earMat = new THREE.MeshPhysicalMaterial({
        color: item.primaryColor,
        roughness: 0.55,
        sheen: 0.6,
      });
      const innerMat = new THREE.MeshStandardMaterial({
        color: item.secondaryColor,
        roughness: 0.5,
      });
      const bandMat = new THREE.MeshStandardMaterial({
        color: item.accentColor,
        roughness: 0.32,
      });

      const band = new THREE.Mesh(
        new THREE.TorusGeometry(0.39, 0.032, 10, 26, Math.PI),
        bandMat
      );
      band.position.set(0, 0.08, 0.04);
      this.hatMount.add(band);

      [-1, 1].forEach((side) => {
        const earGroup = new THREE.Group();
        earGroup.position.set(side * 0.16, 0.44, 0.02);
        earGroup.rotation.z = side * -0.18;

        const outer = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.08, 0.34, 8, 14),
          earMat
        );
        outer.scale.set(1.0, 1.0, 0.55);
        outer.position.set(0, 0.22, 0);
        outer.castShadow = true;
        earGroup.add(outer);

        const inner = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.046, 0.24, 6, 12),
          innerMat
        );
        inner.scale.set(1.0, 1.0, 0.35);
        inner.position.set(0, 0.21, 0.035);
        earGroup.add(inner);

        this.hatMount.add(earGroup);
      });
    } else if (item.styleVariant === 'flower') {
      const vineMat = new THREE.MeshStandardMaterial({
        color: item.primaryColor,
        roughness: 0.55,
      });
      const wreath = new THREE.Mesh(
        new THREE.TorusGeometry(0.35, 0.03, 10, 28),
        vineMat
      );
      wreath.rotation.x = Math.PI / 2 + 0.12;
      wreath.position.set(0, 0.34, 0.02);
      this.hatMount.add(wreath);

      const blossomColors = ['#fb7185', '#facc15', '#ffffff', '#c084fc', '#38bdf8'];
      const centerMat = new THREE.MeshStandardMaterial({
        color: '#facc15',
        roughness: 0.35,
      });

      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const flower = new THREE.Group();
        flower.position.set(
          Math.cos(a) * 0.35,
          0.36 - Math.sin(a) * 0.04,
          0.02 + Math.sin(a) * 0.35
        );
        const petalMat = new THREE.MeshStandardMaterial({
          color: blossomColors[i % blossomColors.length],
          roughness: 0.4,
        });
        for (let p = 0; p < 5; p++) {
          const pa = (p / 5) * Math.PI * 2;
          const petal = new THREE.Mesh(
            new THREE.SphereGeometry(0.042, 10, 10),
            petalMat
          );
          petal.position.set(Math.cos(pa) * 0.045, Math.sin(pa) * 0.045, 0);
          flower.add(petal);
        }
        const core = new THREE.Mesh(
          new THREE.SphereGeometry(0.032, 10, 10),
          centerMat
        );
        core.position.set(0, 0, 0.02);
        flower.add(core);
        flower.lookAt(
          flower.position.x * 2,
          flower.position.y + 0.4,
          flower.position.z * 2
        );
        this.hatMount.add(flower);
      }
    } else if (item.styleVariant === 'wizard') {
      const hatMat = new THREE.MeshPhysicalMaterial({
        color: item.primaryColor,
        roughness: 0.48,
        sheen: 0.7,
      });
      const goldMat = new THREE.MeshStandardMaterial({
        color: item.secondaryColor,
        roughness: 0.2,
        metalness: 0.85,
      });

      const group = new THREE.Group();
      group.position.set(0, 0.36, 0);
      group.rotation.z = -0.08;

      const brim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.54, 0.56, 0.04, 28),
        hatMat
      );
      brim.castShadow = true;
      group.add(brim);

      const band = new THREE.Mesh(
        new THREE.TorusGeometry(0.28, 0.038, 10, 24),
        goldMat
      );
      band.rotation.x = Math.PI / 2;
      band.position.set(0, 0.05, 0);
      group.add(band);

      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.29, 0.65, 22),
        hatMat
      );
      cone.position.set(0, 0.36, 0);
      cone.castShadow = true;
      group.add(cone);

      const starGeo = new THREE.ExtrudeGeometry(
        createStarShape(5, 0.075, 0.035),
        {
          depth: 0.02,
          bevelEnabled: true,
          bevelSize: 0.008,
          bevelThickness: 0.008,
        }
      );
      starGeo.center();
      const star = new THREE.Mesh(starGeo, goldMat);
      star.position.set(0, 0.24, 0.24);
      group.add(star);

      this.hatMount.add(group);
    }
  }

  private buildGlasses(item?: WardrobeItem): void {
    disposeGroupChildren(this.glassesMount);
    if (!item || item.styleVariant === 'none') return;

    const frameMat = new THREE.MeshPhysicalMaterial({
      color: item.primaryColor,
      roughness: 0.2,
      metalness: item.styleVariant === 'star' ? 0.85 : 0.2,
      clearcoat: 0.9,
    });
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: item.secondaryColor,
      roughness: 0.08,
      metalness: item.styleVariant === 'shades' ? 0.45 : 0.1,
      transparent: true,
      opacity: item.styleVariant === 'shades' ? 0.82 : 0.52,
      clearcoat: 1.0,
    });

    const gGroup = new THREE.Group();
    gGroup.position.set(0, 0.01, 0.395);

    const bridge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.1, 8),
      frameMat
    );
    bridge.rotation.z = Math.PI / 2;
    gGroup.add(bridge);

    [-0.145, 0.145].forEach((x) => {
      if (item.styleVariant === 'shades') {
        const frame = new THREE.Mesh(
          new THREE.BoxGeometry(0.23, 0.16, 0.034),
          frameMat
        );
        frame.position.set(x, 0, 0);
        gGroup.add(frame);

        const lens = new THREE.Mesh(
          new THREE.BoxGeometry(0.185, 0.115, 0.04),
          lensMat
        );
        lens.position.set(x, 0, 0.003);
        gGroup.add(lens);
      } else if (item.styleVariant === 'heart') {
        const frameGeo = new THREE.ExtrudeGeometry(createHeartShape(0.23), {
          depth: 0.024,
          bevelEnabled: true,
          bevelSize: 0.012,
          bevelThickness: 0.01,
        });
        frameGeo.center();
        const frame = new THREE.Mesh(frameGeo, frameMat);
        frame.position.set(x, 0, 0);
        gGroup.add(frame);

        const lensGeo = new THREE.ExtrudeGeometry(createHeartShape(0.17), {
          depth: 0.028,
          bevelEnabled: false,
        });
        lensGeo.center();
        const lens = new THREE.Mesh(lensGeo, lensMat);
        lens.position.set(x, 0, 0.002);
        gGroup.add(lens);
      } else if (item.styleVariant === 'star') {
        const frameGeo = new THREE.ExtrudeGeometry(
          createStarShape(5, 0.145, 0.072),
          {
            depth: 0.022,
            bevelEnabled: true,
            bevelSize: 0.01,
            bevelThickness: 0.01,
          }
        );
        frameGeo.center();
        const frame = new THREE.Mesh(frameGeo, frameMat);
        frame.position.set(x, 0, 0);
        gGroup.add(frame);

        const lensGeo = new THREE.ExtrudeGeometry(
          createStarShape(5, 0.105, 0.052),
          { depth: 0.026, bevelEnabled: false }
        );
        lensGeo.center();
        const lens = new THREE.Mesh(lensGeo, lensMat);
        lens.position.set(x, 0, 0.002);
        gGroup.add(lens);
      } else {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.115, 0.018, 10, 24),
          frameMat
        );
        ring.position.set(x, 0, 0);
        gGroup.add(ring);

        const lens = new THREE.Mesh(
          new THREE.CircleGeometry(0.105, 22),
          lensMat
        );
        lens.position.set(x, 0, 0);
        gGroup.add(lens);
      }

      const side = x < 0 ? -1 : 1;
      const arm = new THREE.Mesh(
        new THREE.BoxGeometry(0.02, 0.022, 0.34),
        frameMat
      );
      arm.position.set(side * 0.27, 0.01, -0.17);
      arm.rotation.y = side * -0.25;
      gGroup.add(arm);
    });

    this.glassesMount.add(gGroup);
  }

  private buildWings(item?: WardrobeItem): void {
    disposeGroupChildren(this.wingsMount);
    this.leftWingMesh = null;
    this.rightWingMesh = null;
    this.flameMeshes = [];
    if (!item || item.styleVariant === 'none') return;

    if (item.styleVariant === 'cape') {
      const capeMat = new THREE.MeshPhysicalMaterial({
        color: item.primaryColor,
        roughness: 0.55,
        sheen: 0.8,
        side: THREE.DoubleSide,
      });
      const claspMat = new THREE.MeshStandardMaterial({
        color: item.secondaryColor,
        roughness: 0.18,
        metalness: 0.9,
      });

      const capeGeo = new THREE.CylinderGeometry(
        0.18,
        0.54,
        0.92,
        18,
        1,
        true,
        Math.PI * 0.65,
        Math.PI * 0.7
      );
      const cape = new THREE.Mesh(capeGeo, capeMat);
      cape.position.set(0, -0.34, 0.04);
      cape.castShadow = true;
      this.wingsMount.add(cape);

      const clasp = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 14, 14),
        claspMat
      );
      clasp.position.set(0, 0.16, 0.37);
      this.wingsMount.add(clasp);
      return;
    }

    if (item.styleVariant === 'jetpack') {
      const metalMat = new THREE.MeshStandardMaterial({
        color: item.primaryColor,
        roughness: 0.22,
        metalness: 0.82,
      });
      const redMat = new THREE.MeshStandardMaterial({
        color: item.secondaryColor,
        roughness: 0.3,
        metalness: 0.2,
      });
      const flameMat = new THREE.MeshBasicMaterial({
        color: item.accentColor,
      });

      const bridge = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.14, 0.08),
        redMat
      );
      bridge.position.set(0, 0, -0.06);
      this.wingsMount.add(bridge);

      [-0.14, 0.14].forEach((x) => {
        const tank = new THREE.Mesh(
          new THREE.CylinderGeometry(0.09, 0.09, 0.42, 16),
          metalMat
        );
        tank.position.set(x, -0.02, -0.14);
        tank.castShadow = true;
        this.wingsMount.add(tank);

        const cap = new THREE.Mesh(
          new THREE.SphereGeometry(0.09, 14, 12),
          redMat
        );
        cap.position.set(x, 0.19, -0.14);
        this.wingsMount.add(cap);

        const nozzle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.085, 0.08, 14),
          redMat
        );
        nozzle.position.set(x, -0.25, -0.14);
        this.wingsMount.add(nozzle);

        const flame = new THREE.Mesh(
          new THREE.ConeGeometry(0.065, 0.22, 10),
          flameMat
        );
        flame.rotation.x = Math.PI;
        flame.position.set(x, -0.38, -0.14);
        this.wingsMount.add(flame);
        this.flameMeshes.push(flame);
      });
      return;
    }

    const wingMat = new THREE.MeshPhysicalMaterial({
      color: item.primaryColor,
      roughness: 0.22,
      metalness: 0.12,
      transparent: item.styleVariant === 'butterfly',
      opacity: item.styleVariant === 'butterfly' ? 0.86 : 1,
      sheen: 0.8,
      sheenColor: new THREE.Color(item.secondaryColor),
      clearcoat: 0.8,
    });
    const dotMat = new THREE.MeshStandardMaterial({
      color: item.accentColor,
      roughness: 0.25,
      metalness: 0.3,
    });

    const createOneWing = (side: -1 | 1): THREE.Group => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.06, 0.02, 0);

      const shape = new THREE.Shape();
      if (item.styleVariant === 'butterfly') {
        shape.moveTo(0, 0);
        shape.bezierCurveTo(0.18, 0.42, 0.62, 0.48, 0.65, 0.14);
        shape.bezierCurveTo(0.68, -0.08, 0.35, -0.1, 0.24, -0.06);
        shape.bezierCurveTo(0.45, -0.18, 0.5, -0.45, 0.25, -0.45);
        shape.bezierCurveTo(0.1, -0.45, 0.02, -0.2, 0, 0);
      } else if (item.styleVariant === 'angel') {
        shape.moveTo(0, 0.05);
        shape.bezierCurveTo(0.24, 0.35, 0.62, 0.32, 0.66, 0.02);
        shape.bezierCurveTo(0.55, -0.12, 0.46, -0.22, 0.42, -0.35);
        shape.bezierCurveTo(0.25, -0.32, 0.12, -0.26, 0, -0.12);
      } else {
        shape.moveTo(0, 0.05);
        shape.lineTo(0.35, 0.42);
        shape.lineTo(0.68, 0.22);
        shape.lineTo(0.48, 0.0);
        shape.lineTo(0.6, -0.3);
        shape.lineTo(0.22, -0.34);
        shape.lineTo(0, -0.12);
      }
      shape.closePath();

      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.032,
        bevelEnabled: true,
        bevelSize: 0.015,
        bevelThickness: 0.015,
      });
      const mesh = new THREE.Mesh(geo, wingMat);
      if (side === -1) mesh.scale.x = -1;
      mesh.castShadow = true;
      pivot.add(mesh);

      const spot = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 12, 12),
        dotMat
      );
      spot.scale.set(1, 1, 0.4);
      spot.position.set(side * 0.36, 0.14, 0.032);
      pivot.add(spot);

      return pivot;
    };

    const leftW = createOneWing(-1);
    const rightW = createOneWing(1);
    leftW.rotation.y = 0.35;
    rightW.rotation.y = -0.35;
    this.wingsMount.add(leftW, rightW);
    this.leftWingMesh = leftW;
    this.rightWingMesh = rightW;
  }

  private buildProp(item?: WardrobeItem): void {
    disposeGroupChildren(this.propMount);
    if (!item || item.styleVariant === 'none') return;

    if (item.styleVariant === 'soccer') {
      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 20, 18),
        new THREE.MeshPhysicalMaterial({
          map: createSoccerBallTexture(),
          roughness: 0.35,
          clearcoat: 0.4,
        })
      );
      ball.position.set(0.04, 0.02, 0.08);
      ball.castShadow = true;
      this.propMount.add(ball);
    } else if (item.styleVariant === 'rocket') {
      const rocket = new THREE.Group();
      rocket.position.set(0.02, 0.14, 0.06);
      rocket.rotation.z = -0.25;

      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.085, 0.095, 0.3, 16),
        new THREE.MeshPhysicalMaterial({
          color: item.secondaryColor,
          roughness: 0.25,
          clearcoat: 0.8,
        })
      );
      rocket.add(body);

      const nose = new THREE.Mesh(
        new THREE.ConeGeometry(0.086, 0.16, 16),
        new THREE.MeshStandardMaterial({
          color: item.primaryColor,
          roughness: 0.28,
        })
      );
      nose.position.set(0, 0.23, 0);
      rocket.add(nose);

      const windowMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 12, 12),
        new THREE.MeshPhysicalMaterial({
          color: item.accentColor,
          roughness: 0.1,
          clearcoat: 1,
        })
      );
      windowMesh.scale.set(1, 1, 0.45);
      windowMesh.position.set(0, 0.05, 0.08);
      rocket.add(windowMesh);

      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        const fin = new THREE.Mesh(
          new THREE.BoxGeometry(0.025, 0.12, 0.1),
          new THREE.MeshStandardMaterial({ color: item.primaryColor })
        );
        fin.position.set(Math.sin(a) * 0.1, -0.1, Math.cos(a) * 0.1);
        fin.rotation.y = a;
        rocket.add(fin);
      }

      this.propMount.add(rocket);
    } else if (item.styleVariant === 'lollipop') {
      const stick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.016, 0.44, 10),
        new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 })
      );
      stick.position.set(0, 0.14, 0.02);
      this.propMount.add(stick);

      const swirlTex = createLollipopTexture(
        item.primaryColor,
        item.secondaryColor
      );
      const candy = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.16, 0.065, 24),
        new THREE.MeshPhysicalMaterial({
          map: swirlTex,
          roughness: 0.14,
          clearcoat: 1.0,
        })
      );
      candy.rotation.x = Math.PI / 2;
      candy.position.set(0, 0.42, 0.02);
      this.propMount.add(candy);
    } else if (item.styleVariant === 'wand') {
      const goldMat = new THREE.MeshStandardMaterial({
        color: item.primaryColor,
        roughness: 0.18,
        metalness: 0.88,
      });
      const stick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.022, 0.5, 10),
        goldMat
      );
      stick.position.set(0, 0.16, 0.02);
      this.propMount.add(stick);

      const starGeo = new THREE.ExtrudeGeometry(
        createStarShape(5, 0.17, 0.08),
        {
          depth: 0.04,
          bevelEnabled: true,
          bevelSize: 0.015,
          bevelThickness: 0.015,
        }
      );
      starGeo.center();
      const star = new THREE.Mesh(starGeo, goldMat);
      star.position.set(0, 0.46, 0.02);
      this.propMount.add(star);

      const heartGem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.055, 0),
        new THREE.MeshPhysicalMaterial({
          color: item.secondaryColor,
          roughness: 0.08,
          clearcoat: 1.0,
        })
      );
      heartGem.position.set(0, 0.46, 0.06);
      this.propMount.add(heartGem);
    } else if (item.styleVariant === 'teddy') {
      const furMat = new THREE.MeshStandardMaterial({
        color: item.primaryColor,
        roughness: 0.82,
      });
      const muzzleMat = new THREE.MeshStandardMaterial({
        color: item.secondaryColor,
        roughness: 0.72,
      });
      const bowMat = new THREE.MeshStandardMaterial({
        color: item.accentColor,
        roughness: 0.35,
      });
      const eyeMat = new THREE.MeshBasicMaterial({ color: '#1e1b4b' });

      const bear = new THREE.Group();
      bear.position.set(0.02, 0.04, 0.06);
      bear.scale.setScalar(0.85);

      const torso = new THREE.Mesh(
        new THREE.SphereGeometry(0.13, 14, 14),
        furMat
      );
      torso.scale.set(1, 1.15, 0.9);
      bear.add(torso);

      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.125, 14, 14),
        furMat
      );
      head.position.set(0, 0.2, 0);
      bear.add(head);

      [-0.095, 0.095].forEach((ex) => {
        const ear = new THREE.Mesh(
          new THREE.SphereGeometry(0.045, 10, 10),
          furMat
        );
        ear.position.set(ex, 0.3, 0);
        bear.add(ear);
      });

      const muzzle = new THREE.Mesh(
        new THREE.SphereGeometry(0.052, 10, 10),
        muzzleMat
      );
      muzzle.position.set(0, 0.175, 0.1);
      bear.add(muzzle);

      [-0.045, 0.045].forEach((ex) => {
        const eye = new THREE.Mesh(
          new THREE.SphereGeometry(0.016, 8, 8),
          eyeMat
        );
        eye.position.set(ex, 0.22, 0.11);
        bear.add(eye);
      });

      const bowtie = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 0.036, 0.03),
        bowMat
      );
      bowtie.position.set(0, 0.1, 0.1);
      bear.add(bowtie);

      this.propMount.add(bear);
    }
  }

  public addSpinDelta(deltaRadians: number): void {
    this.targetUserYaw += deltaRadians;
  }

  public resetSpin(): void {
    this.targetUserYaw = 0;
  }

  public triggerCelebrate(intensity = 1): void {
    this.celebrateTimer = 1.05;
    this.celebrateIntensity = Math.min(1.6, intensity);
    if (intensity >= 1.2) {
      this.targetUserYaw += Math.PI * 2;
    }
  }

  public update(elapsed: number, dt: number): void {
    this.userYaw = THREE.MathUtils.damp(
      this.userYaw,
      this.targetUserYaw,
      8,
      dt
    );

    const breathe = Math.sin(elapsed * 2.4) * 0.025;
    let jumpY = 0;
    let extraSpin = 0;
    let waveAngle = Math.sin(elapsed * 2.1) * 0.12;

    if (this.celebrateTimer > 0) {
      this.celebrateTimer = Math.max(0, this.celebrateTimer - dt);
      const t = 1 - this.celebrateTimer / 1.05;
      jumpY =
        Math.abs(Math.sin(t * Math.PI * 2)) * 0.24 * this.celebrateIntensity;
      waveAngle = -1.65 + Math.sin(t * Math.PI * 6) * 0.35;
      if (this.celebrateIntensity < 1.2) {
        extraSpin = Math.sin(t * Math.PI * 2) * 0.28;
      }
    }

    this.bodyGroup.position.y = jumpY + breathe;
    this.root.rotation.y = this.userYaw + extraSpin;

    this.headGroup.rotation.z = Math.sin(elapsed * 1.6) * 0.055;
    this.headGroup.rotation.y = Math.sin(elapsed * 1.1) * 0.09;

    this.leftArmPivot.rotation.z = THREE.MathUtils.damp(
      this.leftArmPivot.rotation.z,
      this.celebrateTimer > 0
        ? -waveAngle * 0.6
        : -0.14 + Math.sin(elapsed * 2.2) * 0.07,
      10,
      dt
    );
    this.rightArmPivot.rotation.z = THREE.MathUtils.damp(
      this.rightArmPivot.rotation.z,
      this.celebrateTimer > 0
        ? waveAngle
        : 0.18 - Math.sin(elapsed * 2.2) * 0.07,
      10,
      dt
    );

    if (this.leftWingMesh && this.rightWingMesh) {
      const flapSpeed = this.celebrateTimer > 0 ? 15 : 5.5;
      const flapAmp = this.celebrateTimer > 0 ? 0.38 : 0.18;
      const flap = Math.sin(elapsed * flapSpeed) * flapAmp;
      this.leftWingMesh.rotation.y = 0.42 + flap;
      this.rightWingMesh.rotation.y = -0.42 - flap;
    }

    if (this.flameMeshes.length > 0) {
      const boost = this.celebrateTimer > 0 ? 1.55 : 1.0;
      const pulse = boost + Math.sin(elapsed * 22) * 0.22;
      this.flameMeshes.forEach((f) => {
        f.scale.set(1, pulse, 1);
      });
    }

    void this.currentGender;
  }

  public dispose(): void {
    disposeGroupChildren(this.dressMount);
    disposeGroupChildren(this.hairMount);
    disposeGroupChildren(this.hatMount);
    disposeGroupChildren(this.glassesMount);
    disposeGroupChildren(this.wingsMount);
    disposeGroupChildren(this.propMount);
    this.root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        const mats = Array.isArray(obj.material)
          ? obj.material
          : [obj.material];
        mats.forEach((m) => m.dispose());
      }
    });
  }
}
