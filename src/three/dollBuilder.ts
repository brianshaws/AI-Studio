import * as THREE from 'three';
import { getWardrobeItem, SKIN_TONES } from '../data/wardrobe';
import { EquippedOutfit, SkinToneId, WardrobeItem } from '../types/game';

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
    // Cheerful daisies & polka dots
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
    // Twinkling stars
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, primary);
    grad.addColorStop(1, '#312e81');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = accent;
    for (let i = 0; i < 28; i++) {
      const sx = (i * 73) % 240 + 8;
      const sy = (i * 97) % 240 + 8;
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
    // Shimmering mermaid scales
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
    // Bright candy stripes
    const stripes = ['#fb7185', '#fbbf24', '#4ade80', '#38bdf8', '#c084fc'];
    const bandH = 256 / stripes.length;
    stripes.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(0, i * bandH, 256, bandH + 1);
    });
  } else {
    // Soft gradient & delicate hem border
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

  private readonly dressMount = new THREE.Group();
  private readonly hairMount = new THREE.Group();
  private readonly hatMount = new THREE.Group();
  private readonly glassesMount = new THREE.Group();
  private readonly wingsMount = new THREE.Group();
  private readonly propMount = new THREE.Group();

  private leftWingMesh: THREE.Object3D | null = null;
  private rightWingMesh: THREE.Object3D | null = null;

  private readonly skinMaterial: THREE.MeshStandardMaterial;
  private readonly blushMaterial: THREE.MeshStandardMaterial;
  private readonly shoeMaterial: THREE.MeshPhysicalMaterial;

  // Animation state
  private celebrateTimer = 0;
  private celebrateIntensity = 1;
  private celebrateSpinStart = 0;
  private userYaw = 0;
  private targetUserYaw = 0;

  constructor(initialOutfit: EquippedOutfit, initialSkinTone: SkinToneId) {
    const tone =
      SKIN_TONES.find((t) => t.id === initialSkinTone) ?? SKIN_TONES[0];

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
      opacity: 0.52,
    });

    this.shoeMaterial = new THREE.MeshPhysicalMaterial({
      color: '#ff5c93',
      roughness: 0.22,
      metalness: 0.08,
      clearcoat: 0.8,
      clearcoatRoughness: 0.15,
    });

    this.root.add(this.bodyGroup);
    this.buildBaseBody();
    this.applyOutfit(initialOutfit);
  }

  private buildBaseBody(): void {
    // Legs + Socks + Mary-Jane Shoes (grounded at y = 0)
    const sockMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.65,
      metalness: 0,
    });
    const buckleMat = new THREE.MeshStandardMaterial({
      color: '#fbbf24',
      roughness: 0.2,
      metalness: 0.85,
    });

    [-0.145, 0.145].forEach((xPos) => {
      // Shoe sole + rounded body
      const shoeGroup = new THREE.Group();
      shoeGroup.position.set(xPos, 0.08, 0.04);

      const shoeMesh = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.085, 0.11, 8, 16),
        this.shoeMaterial
      );
      shoeMesh.rotation.x = Math.PI / 2;
      shoeMesh.scale.set(1.0, 1.0, 0.82);
      shoeMesh.castShadow = true;
      shoeGroup.add(shoeMesh);

      const strap = new THREE.Mesh(
        new THREE.TorusGeometry(0.075, 0.015, 8, 16, Math.PI),
        this.shoeMaterial
      );
      strap.position.set(0, 0.04, -0.01);
      shoeGroup.add(strap);

      const buckle = new THREE.Mesh(
        new THREE.SphereGeometry(0.022, 10, 10),
        buckleMat
      );
      buckle.position.set(0, 0.095, 0.02);
      shoeGroup.add(buckle);
      this.bodyGroup.add(shoeGroup);

      // Sock
      const sock = new THREE.Mesh(
        new THREE.CylinderGeometry(0.068, 0.062, 0.18, 16),
        sockMat
      );
      sock.position.set(xPos, 0.21, 0);
      sock.castShadow = true;
      this.bodyGroup.add(sock);

      // Leg
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.078, 0.066, 0.36, 16),
        this.skinMaterial
      );
      leg.position.set(xPos, 0.45, 0);
      leg.castShadow = true;
      this.bodyGroup.add(leg);
    });

    // Neck
    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.082, 0.095, 0.18, 16),
      this.skinMaterial
    );
    neck.position.set(0, 1.24, 0);
    neck.castShadow = true;
    this.bodyGroup.add(neck);

    // Dress & Wings mounts attached to bodyGroup
    this.bodyGroup.add(this.dressMount);
    this.wingsMount.position.set(0, 1.0, -0.17);
    this.bodyGroup.add(this.wingsMount);

    // Left Arm Pivot
    this.leftArmPivot.position.set(-0.27, 1.12, 0);
    this.buildArm(this.leftArmPivot, -1);
    this.bodyGroup.add(this.leftArmPivot);

    // Right Arm Pivot (with handheld prop mount)
    this.rightArmPivot.position.set(0.27, 1.12, 0);
    this.buildArm(this.rightArmPivot, 1);
    this.propMount.position.set(0.06, -0.42, 0.08);
    this.rightArmPivot.add(this.propMount);
    this.bodyGroup.add(this.rightArmPivot);

    // Head Group (cute slightly oversized toy-doll head)
    this.headGroup.position.set(0, 1.62, 0);
    this.bodyGroup.add(this.headGroup);
    this.buildHead();

    // Head accessory mounts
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
    // Sculpted slightly pear-shaped toy doll head
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.39, 28, 24),
      this.skinMaterial
    );
    head.scale.set(1.03, 0.98, 0.96);
    head.castShadow = true;
    this.headGroup.add(head);

    // Cute ears
    [-0.38, 0.38].forEach((x) => {
      const ear = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 14, 14),
        this.skinMaterial
      );
      ear.scale.set(0.65, 1.0, 0.8);
      ear.position.set(x, -0.02, -0.02);
      this.headGroup.add(ear);
    });

    // Expressive Glossy 3D Eyes
    const scleraMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.15,
      metalness: 0,
    });
    const irisMat = new THREE.MeshPhysicalMaterial({
      color: '#3b2458',
      roughness: 0.06,
      metalness: 0.05,
      clearcoat: 1.0,
    });
    const shineMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const lashMat = new THREE.MeshStandardMaterial({
      color: '#2b193d',
      roughness: 0.4,
    });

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
        irisMat
      );
      iris.scale.set(1.0, 1.08, 0.45);
      iris.position.set(0, -0.004, 0.018);
      eyeGroup.add(iris);

      // Big and small specular catchlights
      const glint1 = new THREE.Mesh(
        new THREE.SphereGeometry(0.024, 10, 10),
        shineMat
      );
      glint1.position.set(0.022, 0.028, 0.044);
      eyeGroup.add(glint1);

      const glint2 = new THREE.Mesh(
        new THREE.SphereGeometry(0.012, 8, 8),
        shineMat
      );
      glint2.position.set(-0.02, -0.02, 0.044);
      eyeGroup.add(glint2);

      // Curved upper eyelash
      const lash = new THREE.Mesh(
        new THREE.TorusGeometry(0.086, 0.013, 8, 16, Math.PI * 0.85),
        lashMat
      );
      lash.position.set(0, 0.012, 0.02);
      lash.rotation.z = Math.PI * 0.075;
      eyeGroup.add(lash);

      this.headGroup.add(eyeGroup);

      // Rosy cheek blush
      const blush = new THREE.Mesh(
        new THREE.CircleGeometry(0.065, 16),
        this.blushMaterial
      );
      blush.position.set(side * 0.23, -0.09, 0.325);
      blush.rotation.y = side * 0.48;
      this.headGroup.add(blush);
    });

    // Cute tiny button nose
    const nose = new THREE.Mesh(
      new THREE.SphereGeometry(0.028, 12, 12),
      this.skinMaterial
    );
    nose.position.set(0, -0.055, 0.382);
    this.headGroup.add(nose);

    // Sweet happy smile arc
    const smileCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.072, -0.135, 0.355),
      new THREE.Vector3(-0.032, -0.165, 0.372),
      new THREE.Vector3(0.032, -0.165, 0.372),
      new THREE.Vector3(0.072, -0.135, 0.355),
    ]);
    const smile = new THREE.Mesh(
      new THREE.TubeGeometry(smileCurve, 14, 0.013, 8, false),
      new THREE.MeshStandardMaterial({ color: '#d9486b', roughness: 0.35 })
    );
    this.headGroup.add(smile);
  }

  public setSkinTone(skinToneId: SkinToneId): void {
    const tone = SKIN_TONES.find((t) => t.id === skinToneId) ?? SKIN_TONES[0];
    this.skinMaterial.color.set(tone.hex);
    this.blushMaterial.color.set(tone.blushHex);
  }

  public applyOutfit(outfit: EquippedOutfit): void {
    this.buildDress(getWardrobeItem(outfit.dress));
    this.buildHair(getWardrobeItem(outfit.hair));
    this.buildHat(getWardrobeItem(outfit.hat));
    this.buildGlasses(getWardrobeItem(outfit.glasses));
    this.buildWings(getWardrobeItem(outfit.wings));
    this.buildProp(getWardrobeItem(outfit.prop));
  }

  private buildDress(item?: WardrobeItem): void {
    disposeGroupChildren(this.dressMount);
    if (!item) return;

    // Update shoe tint to harmonize with dress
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
      metalness: item.styleVariant === 'starry' || item.styleVariant === 'ballgown' ? 0.5 : 0.08,
    });

    const secondaryMat = new THREE.MeshStandardMaterial({
      color: item.secondaryColor,
      roughness: 0.45,
      metalness: 0.05,
    });

    // Upper bodice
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

    // Puffed shoulder sleeves
    const sleeveRadius =
      item.styleVariant === 'princess' || item.styleVariant === 'ballgown'
        ? 0.11
        : 0.085;
    [-0.23, 0.23].forEach((x) => {
      const sleeve = new THREE.Mesh(
        new THREE.SphereGeometry(sleeveRadius, 16, 14),
        item.styleVariant === 'sundress' ? secondaryMat : dressMat
      );
      sleeve.position.set(x, 1.11, 0);
      sleeve.castShadow = true;
      this.dressMount.add(sleeve);
    });

    // Collar detail
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.115, 0.025, 10, 20),
      accentMat
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 1.18, 0);
    this.dressMount.add(collar);

    // Skirt silhouette varies by dress style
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
        item.styleVariant === 'ballgown' || item.styleVariant === 'princess'
          ? 0.5
          : item.styleVariant === 'scallop'
            ? 0.38
            : 0.44;
      const skirtBottomY = item.styleVariant === 'ballgown' ? 0.34 : 0.4;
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

      // Ruffled lace hem
      const hem = new THREE.Mesh(
        new THREE.TorusGeometry(skirtWide * 0.97, 0.032, 10, 32),
        secondaryMat
      );
      hem.rotation.x = Math.PI / 2;
      hem.position.set(0, skirtBottomY + 0.02, 0);
      this.dressMount.add(hem);
    }

    // Waist sash & cute front bow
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
      color: item.primaryColor,
      roughness: 0.36,
      metalness: 0.04,
      sheen: 0.55,
      sheenColor: new THREE.Color('#ffffff'),
    });

    const tieMat = new THREE.MeshStandardMaterial({
      color: item.secondaryColor,
      roughness: 0.28,
      metalness: 0.12,
    });

    // Base sculpted hair dome covering back/top of head
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.425, 26, 22, 0, Math.PI * 2, 0, Math.PI * 0.65),
      hairMat
    );
    cap.position.set(0, 0.04, -0.02);
    cap.rotation.x = -0.26;
    cap.castShadow = true;
    this.hairMount.add(cap);

    // Full back coverage so head never clips
    const backHair = new THREE.Mesh(
      new THREE.SphereGeometry(0.41, 24, 20),
      hairMat
    );
    backHair.position.set(0, -0.04, -0.1);
    backHair.scale.set(1.02, 1.0, 0.88);
    backHair.castShadow = true;
    this.hairMount.add(backHair);

    // Cute sculpted front bangs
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

    // Style-specific silhouettes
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
      // Little hair clip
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
    } else if (item.styleVariant === 'ponytail') {
      const scrunchie = new THREE.Mesh(
        new THREE.TorusGeometry(0.1, 0.038, 10, 18),
        tieMat
      );
      scrunchie.position.set(0, 0.26, -0.34);
      scrunchie.rotation.x = 0.5;
      this.hairMount.add(scrunchie);

      const pony1 = new THREE.Mesh(
        new THREE.SphereGeometry(0.17, 16, 14),
        hairMat
      );
      pony1.position.set(0, 0.22, -0.46);
      pony1.castShadow = true;
      this.hairMount.add(pony1);

      const pony2 = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.13, 0.42, 8, 14),
        hairMat
      );
      pony2.position.set(0, -0.1, -0.5);
      pony2.rotation.x = -0.18;
      pony2.castShadow = true;
      this.hairMount.add(pony2);
    }
  }

  private buildHat(item?: WardrobeItem): void {
    disposeGroupChildren(this.hatMount);
    if (!item || item.styleVariant === 'none') return;

    if (item.styleVariant === 'tiara') {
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
    } else if (item.styleVariant === 'beret') {
      const beretMat = new THREE.MeshPhysicalMaterial({
        color: item.primaryColor,
        roughness: 0.65,
        sheen: 0.8,
      });
      const stemMat = new THREE.MeshStandardMaterial({
        color: item.secondaryColor,
        roughness: 0.45,
      });

      const group = new THREE.Group();
      group.position.set(-0.08, 0.42, 0);
      group.rotation.z = 0.24;

      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(0.36, 22, 16),
        beretMat
      );
      puff.scale.set(1.15, 0.46, 1.1);
      puff.castShadow = true;
      group.add(puff);

      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.03, 0.1, 10),
        stemMat
      );
      stem.position.set(0, 0.18, 0);
      group.add(stem);

      for (let i = 0; i < 4; i++) {
        const leaf = new THREE.Mesh(
          new THREE.ConeGeometry(0.045, 0.11, 8),
          stemMat
        );
        const a = (i / 4) * Math.PI * 2;
        leaf.position.set(Math.cos(a) * 0.06, 0.16, Math.sin(a) * 0.06);
        leaf.rotation.z = -Math.cos(a) * 1.1;
        leaf.rotation.x = Math.sin(a) * 1.1;
        group.add(leaf);
      }

      this.hatMount.add(group);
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

      const starGeo = new THREE.ExtrudeGeometry(createStarShape(5, 0.075, 0.035), {
        depth: 0.02,
        bevelEnabled: true,
        bevelSize: 0.008,
        bevelThickness: 0.008,
      });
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
      metalness: item.styleVariant === 'star' ? 0.85 : 0.15,
      clearcoat: 0.9,
    });
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: item.secondaryColor,
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.52,
      clearcoat: 1.0,
    });

    const gGroup = new THREE.Group();
    gGroup.position.set(0, 0.01, 0.395);

    // Bridge
    const bridge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.09, 8),
      frameMat
    );
    bridge.rotation.z = Math.PI / 2;
    gGroup.add(bridge);

    [-0.145, 0.145].forEach((x) => {
      if (item.styleVariant === 'heart') {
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

      // Temple arm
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

    // Dual flutterable wings (butterfly, angel, rainbow)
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
        // Rainbow star wings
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
      if (side === -1) {
        mesh.scale.x = -1;
      }
      mesh.castShadow = true;
      pivot.add(mesh);

      // Decorative gem/dot accent on wing
      const spot = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 12, 12),
        dotMat
      );
      spot.scale.set(1, 1, 0.4);
      spot.position.set(side * 0.36, 0.14, 0.032);
      pivot.add(spot);

      if (item.styleVariant === 'rainbow') {
        const spot2 = new THREE.Mesh(
          new THREE.SphereGeometry(0.06, 12, 12),
          new THREE.MeshStandardMaterial({
            color: item.secondaryColor,
            roughness: 0.3,
          })
        );
        spot2.scale.set(1, 1, 0.4);
        spot2.position.set(side * 0.3, -0.14, 0.032);
        pivot.add(spot2);
      }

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

    if (item.styleVariant === 'lollipop') {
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
    } else if (item.styleVariant === 'purse') {
      const bagMat = new THREE.MeshPhysicalMaterial({
        color: item.primaryColor,
        roughness: 0.3,
        clearcoat: 0.7,
      });
      const goldMat = new THREE.MeshStandardMaterial({
        color: item.secondaryColor,
        roughness: 0.18,
        metalness: 0.9,
      });

      const handle = new THREE.Mesh(
        new THREE.TorusGeometry(0.085, 0.014, 8, 18, Math.PI),
        goldMat
      );
      handle.position.set(0, -0.02, 0);
      this.propMount.add(handle);

      const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.18, 0.1),
        bagMat
      );
      body.position.set(0, -0.14, 0);
      this.propMount.add(body);

      const clasp = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.04, 0),
        new THREE.MeshPhysicalMaterial({
          color: item.accentColor,
          roughness: 0.1,
          clearcoat: 1.0,
        })
      );
      clasp.position.set(0, -0.11, 0.06);
      this.propMount.add(clasp);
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
    this.celebrateSpinStart = this.targetUserYaw;
    if (intensity >= 1.2) {
      // Full joyful 360 twirl on big combo or new outfit purchase!
      this.targetUserYaw += Math.PI * 2;
    }
  }

  public update(elapsed: number, dt: number): void {
    // Smooth exponential damping for user drag-spin
    this.userYaw = THREE.MathUtils.damp(
      this.userYaw,
      this.targetUserYaw,
      8,
      dt
    );

    // Gentle idle breathing & lively head tilt
    const breathe = Math.sin(elapsed * 2.4) * 0.025;
    let jumpY = 0;
    let extraSpin = 0;
    let waveAngle = Math.sin(elapsed * 2.1) * 0.12;

    if (this.celebrateTimer > 0) {
      this.celebrateTimer = Math.max(0, this.celebrateTimer - dt);
      const t = 1 - this.celebrateTimer / 1.05;
      // Happy double hop
      jumpY = Math.abs(Math.sin(t * Math.PI * 2)) * 0.24 * this.celebrateIntensity;
      waveAngle = -1.65 + Math.sin(t * Math.PI * 6) * 0.35;
      if (this.celebrateIntensity < 1.2) {
        extraSpin = Math.sin(t * Math.PI * 2) * 0.28;
      }
    }

    this.bodyGroup.position.y = jumpY + breathe;
    this.root.rotation.y = this.userYaw + extraSpin;

    // Gentle head bob & look
    this.headGroup.rotation.z = Math.sin(elapsed * 1.6) * 0.055;
    this.headGroup.rotation.y = Math.sin(elapsed * 1.1) * 0.09;

    // Arm articulation
    this.leftArmPivot.rotation.z = THREE.MathUtils.damp(
      this.leftArmPivot.rotation.z,
      this.celebrateTimer > 0 ? -waveAngle * 0.6 : -0.14 + Math.sin(elapsed * 2.2) * 0.07,
      10,
      dt
    );
    this.rightArmPivot.rotation.z = THREE.MathUtils.damp(
      this.rightArmPivot.rotation.z,
      this.celebrateTimer > 0 ? waveAngle : 0.18 - Math.sin(elapsed * 2.2) * 0.07,
      10,
      dt
    );

    // Flutter wings if equipped
    if (this.leftWingMesh && this.rightWingMesh) {
      const flapSpeed = this.celebrateTimer > 0 ? 15 : 5.5;
      const flapAmp = this.celebrateTimer > 0 ? 0.38 : 0.18;
      const flap = Math.sin(elapsed * flapSpeed) * flapAmp;
      this.leftWingMesh.rotation.y = 0.42 + flap;
      this.rightWingMesh.rotation.y = -0.42 - flap;
    }

    // Keep unused ref clean
    void this.celebrateSpinStart;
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
