import * as THREE from 'three';
import {
  createWoodTexture,
  createLatteArtTexture,
  createMugWrapTexture,
  createLaptopScreenTexture,
  createWhiteboardTexture,
} from './textures.js';

/**
 * Adds a pure-white inverted-hull silhouette highlighter to every visible mesh
 * in a target group, plus stores original emissive values for a crisp white rim boost.
 */
function attachWhiteHighlighter(rootGroup, { outlineScale = 1.045, ringRadius = 0.22, ringY = 0.012 } = {}) {
  const outlineMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    side: THREE.BackSide,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });

  const outlineMeshes = [];
  const boostMaterials = [];

  rootGroup.traverse((child) => {
    if (!child.isMesh || child.userData.noOutline) return;

    const outline = new THREE.Mesh(child.geometry, outlineMaterial);
    outline.position.copy(child.position);
    outline.rotation.copy(child.rotation);
    outline.scale.copy(child.scale).multiplyScalar(outlineScale);
    outline.renderOrder = 2;
    outline.raycast = () => {}; // Never intercept raycasts
    child.parent.add(outline);
    outlineMeshes.push(outline);

    if (child.material && !Array.isArray(child.material) && 'emissive' in child.material) {
      if (!boostMaterials.some((entry) => entry.mat === child.material)) {
        boostMaterials.push({
          mat: child.material,
          baseEmissive: child.material.emissive.clone(),
          baseIntensity: child.material.emissiveIntensity ?? 1,
        });
      }
    }
  });

  // Soft white highlight ring underneath/around the object
  const ringGeo = new THREE.RingGeometry(ringRadius * 0.86, ringRadius, 48);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = ringY;
  ring.raycast = () => {};
  rootGroup.add(ring);

  // Subtle white point light that wakes up when highlighted
  const glowLight = new THREE.PointLight(0xffffff, 0, 1.9, 2);
  glowLight.position.set(0, 0.35, 0.25);
  rootGroup.add(glowLight);

  return {
    outlineMaterial,
    ring,
    ringMat,
    glowLight,
    boostMaterials,
    intensity: 0,
    targetIntensity: 0,
  };
}

function tagInteractiveTree(group, id) {
  group.userData.interactiveId = id;
  group.traverse((child) => {
    child.userData.interactiveId = id;
  });
}

export function buildInteractiveScene(scene) {
  const tableY = 0.86;
  const tableZ = 0.36;

  // ==========================================
  // 1. COFFEE TABLE (Non-interactive centerpiece)
  // ==========================================
  const tableGroup = new THREE.Group();
  tableGroup.position.set(0, 0, tableZ);

  const walnutTex = createWoodTexture({
    baseColor: '#72492a',
    grainColor: '#4a2b14',
    highlightColor: '#8d5d38',
    repeatX: 2,
    repeatY: 1,
  });
  const tableWoodMat = new THREE.MeshStandardMaterial({
    map: walnutTex,
    roughness: 0.42,
    metalness: 0.05,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({
    color: '#3c2414',
    roughness: 0.62,
  });

  // Tabletop
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.068, 1.06), tableWoodMat);
  tableTop.position.y = tableY - 0.034;
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  tableGroup.add(tableTop);

  // Beveled under-apron
  const apron = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.055, 0.88), darkWoodMat);
  apron.position.y = tableY - 0.095;
  apron.castShadow = true;
  tableGroup.add(apron);

  // 4 Tapered café legs
  const legOffsets = [
    [-0.82, -0.4],
    [0.82, -0.4],
    [-0.82, 0.4],
    [0.82, 0.4],
  ];
  legOffsets.forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.022, tableY - 0.06, 16), darkWoodMat);
    leg.position.set(lx, (tableY - 0.06) / 2, lz);
    leg.rotation.z = lx > 0 ? 0.06 : -0.06;
    leg.rotation.x = lz > 0 ? -0.05 : 0.05;
    leg.castShadow = true;
    leg.receiveShadow = true;
    tableGroup.add(leg);
  });

  // Wooden coaster under the mug
  const coaster = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.15, 0.014, 32),
    new THREE.MeshStandardMaterial({ color: '#3b2416', roughness: 0.72 })
  );
  coaster.position.set(-0.54, tableY + 0.007, 0.12);
  coaster.receiveShadow = true;
  tableGroup.add(coaster);

  // Ambient café notebook & pen on the front-right corner
  const notebook = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.022, 0.32),
    new THREE.MeshStandardMaterial({ color: '#2b2420', roughness: 0.85 })
  );
  notebook.position.set(0.76, tableY + 0.011, 0.28);
  notebook.rotation.y = 0.22;
  notebook.castShadow = true;
  tableGroup.add(notebook);

  const pen = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.006, 0.2, 10),
    new THREE.MeshStandardMaterial({ color: '#d4a359', roughness: 0.3, metalness: 0.75 })
  );
  pen.rotation.z = Math.PI / 2;
  pen.rotation.y = 0.4;
  pen.position.set(0.76, tableY + 0.028, 0.28);
  tableGroup.add(pen);

  scene.add(tableGroup);

  // ==========================================
  // 2. COFFEE MUG (Interactive)
  // ==========================================
  const mugGroup = new THREE.Group();
  mugGroup.name = 'mug';
  mugGroup.position.set(-0.54, tableY + 0.014, tableZ + 0.12);

  const mugWrapTex = createMugWrapTexture();
  const mugBodyMat = new THREE.MeshStandardMaterial({
    map: mugWrapTex,
    roughness: 0.24,
    metalness: 0.05,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
  });
  const ceramicMat = new THREE.MeshStandardMaterial({
    color: '#f3ece2',
    roughness: 0.24,
    metalness: 0.05,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
  });

  // Outer mug cylinder
  const mugCylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.086, 0.21, 36), mugBodyMat);
  mugCylinder.position.y = 0.105;
  mugCylinder.rotation.y = -Math.PI / 2 + 0.28;
  mugCylinder.castShadow = true;
  mugCylinder.receiveShadow = true;
  mugGroup.add(mugCylinder);

  // Ceramic lip rim
  const mugRim = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.009, 14, 36), ceramicMat);
  mugRim.rotation.x = Math.PI / 2;
  mugRim.position.y = 0.208;
  mugGroup.add(mugRim);

  // Latte art surface inside the mug
  const latteTex = createLatteArtTexture();
  const coffeeSurface = new THREE.Mesh(
    new THREE.CircleGeometry(0.089, 32),
    new THREE.MeshStandardMaterial({ map: latteTex, roughness: 0.28, metalness: 0.05 })
  );
  coffeeSurface.rotation.x = -Math.PI / 2;
  coffeeSurface.position.y = 0.194;
  coffeeSurface.userData.noOutline = true;
  mugGroup.add(coffeeSurface);

  // Curved mug handle
  const mugHandle = new THREE.Mesh(
    new THREE.TorusGeometry(0.058, 0.014, 14, 28, Math.PI * 1.15),
    ceramicMat
  );
  mugHandle.position.set(-0.094, 0.112, 0);
  mugHandle.rotation.z = Math.PI * 0.42;
  mugHandle.castShadow = true;
  mugGroup.add(mugHandle);

  // Gentle rising coffee steam wisps
  const steamParticles = [];
  const steamMat = new THREE.MeshBasicMaterial({
    color: 0xfff8ee,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });
  for (let i = 0; i < 6; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.022 + i * 0.004, 10, 10), steamMat.clone());
    puff.userData.noOutline = true;
    puff.userData.phase = i * 1.05;
    puff.raycast = () => {};
    mugGroup.add(puff);
    steamParticles.push(puff);
  }

  // Generous invisible touch hitbox for mobile friendliness
  const mugHitbox = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.17, 0.34, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  mugHitbox.position.y = 0.15;
  mugHitbox.userData.noOutline = true;
  mugGroup.add(mugHitbox);

  const mugHighlighter = attachWhiteHighlighter(mugGroup, {
    outlineScale: 1.08,
    ringRadius: 0.185,
    ringY: 0.008,
  });
  tagInteractiveTree(mugGroup, 'mug');
  scene.add(mugGroup);

  // ==========================================
  // 3. LAPTOP (Interactive)
  // ==========================================
  const laptopGroup = new THREE.Group();
  laptopGroup.name = 'laptop';
  laptopGroup.position.set(0.24, tableY, tableZ - 0.02);
  laptopGroup.rotation.y = -0.18;

  const aluminumMat = new THREE.MeshStandardMaterial({
    color: '#9aa0a8',
    roughness: 0.32,
    metalness: 0.72,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: '#22262e',
    roughness: 0.52,
    metalness: 0.35,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
  });

  // Base chassis
  const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.024, 0.52), aluminumMat);
  laptopBase.position.y = 0.012;
  laptopBase.castShadow = true;
  laptopBase.receiveShadow = true;
  laptopGroup.add(laptopBase);

  // Keyboard recess
  const keyboardWell = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.24), darkMetalMat);
  keyboardWell.position.set(0, 0.025, -0.05);
  keyboardWell.userData.noOutline = true;
  laptopGroup.add(keyboardWell);

  // Subtle keycap rows
  const keyMat = new THREE.MeshStandardMaterial({ color: '#14171d', roughness: 0.65 });
  for (let r = 0; r < 5; r++) {
    const keyRow = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.005, 0.032), keyMat);
    keyRow.position.set(0, 0.029, -0.14 + r * 0.045);
    keyRow.userData.noOutline = true;
    laptopGroup.add(keyRow);
  }

  // Trackpad
  const trackpad = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.004, 0.14),
    new THREE.MeshStandardMaterial({ color: '#7e848d', roughness: 0.25, metalness: 0.5 })
  );
  trackpad.position.set(0, 0.025, 0.155);
  trackpad.userData.noOutline = true;
  laptopGroup.add(trackpad);

  // Hinged display lid
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.022, -0.252);
  lidPivot.rotation.x = -0.24; // Open at comfortable angle

  const lidBack = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.49, 0.016), aluminumMat);
  lidBack.position.set(0, 0.245, 0);
  lidBack.castShadow = true;
  lidPivot.add(lidBack);

  const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.735, 0.468, 0.006), darkMetalMat);
  bezel.position.set(0, 0.245, 0.008);
  bezel.userData.noOutline = true;
  lidPivot.add(bezel);

  const screenTex = createLaptopScreenTexture();
  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.69, 0.425),
    new THREE.MeshStandardMaterial({
      map: screenTex,
      emissiveMap: screenTex,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.65,
      roughness: 0.18,
    })
  );
  screenMesh.position.set(0, 0.248, 0.012);
  screenMesh.userData.noOutline = true;
  lidPivot.add(screenMesh);

  laptopGroup.add(lidPivot);

  // Generous touch hitbox for mobile
  const laptopHitbox = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.58, 0.66),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  laptopHitbox.position.set(0, 0.26, 0);
  laptopHitbox.userData.noOutline = true;
  laptopGroup.add(laptopHitbox);

  const laptopHighlighter = attachWhiteHighlighter(laptopGroup, {
    outlineScale: 1.038,
    ringRadius: 0.46,
    ringY: 0.006,
  });
  tagInteractiveTree(laptopGroup, 'laptop');
  scene.add(laptopGroup);

  // ==========================================
  // 4. WHITEBOARD IN FRONT (Interactive)
  // ==========================================
  const whiteboardGroup = new THREE.Group();
  whiteboardGroup.name = 'whiteboard';
  whiteboardGroup.position.set(0, 0, -1.48);

  const frameMat = new THREE.MeshStandardMaterial({
    color: '#c7ccd4',
    roughness: 0.34,
    metalness: 0.68,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
  });
  const standMat = new THREE.MeshStandardMaterial({
    color: '#2c3038',
    roughness: 0.48,
    metalness: 0.55,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
  });

  // Standing rolling legs
  [-1.26, 1.26].forEach((lx) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.055, 2.52, 0.055), standMat);
    post.position.set(lx, 1.26, 0);
    post.castShadow = true;
    whiteboardGroup.add(post);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.055, 0.78), standMat);
    foot.position.set(lx, 0.06, 0);
    foot.castShadow = true;
    whiteboardGroup.add(foot);

    // Caster wheels
    [-0.32, 0.32].forEach((wz) => {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.032, 0.03, 12),
        new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.8 })
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(lx, 0.032, wz);
      wheel.userData.noOutline = true;
      whiteboardGroup.add(wheel);
    });
  });

  // Bottom crossbar
  const crossbar = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.045, 0.045), standMat);
  crossbar.position.set(0, 0.56, 0);
  whiteboardGroup.add(crossbar);

  // Main whiteboard frame & backing
  const boardBacking = new THREE.Mesh(new THREE.BoxGeometry(2.54, 1.48, 0.055), frameMat);
  boardBacking.position.set(0, 1.88, 0);
  boardBacking.castShadow = true;
  boardBacking.receiveShadow = true;
  whiteboardGroup.add(boardBacking);

  // Whiteboard writing surface
  const wbTex = createWhiteboardTexture();
  const wbSurface = new THREE.Mesh(
    new THREE.PlaneGeometry(2.42, 1.36),
    new THREE.MeshStandardMaterial({
      map: wbTex,
      roughness: 0.22,
      metalness: 0.04,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.06,
    })
  );
  wbSurface.position.set(0, 1.88, 0.03);
  wbSurface.userData.noOutline = true;
  whiteboardGroup.add(wbSurface);

  // Marker tray
  const tray = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.035, 0.095), frameMat);
  tray.position.set(0, 1.135, 0.065);
  tray.castShadow = true;
  whiteboardGroup.add(tray);

  // Dry-erase markers & eraser
  const markerColors = ['#1d4ed8', '#dc2626', '#111827'];
  markerColors.forEach((col, idx) => {
    const marker = new THREE.Mesh(
      new THREE.CylinderGeometry(0.011, 0.011, 0.14, 10),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 })
    );
    marker.rotation.z = Math.PI / 2;
    marker.position.set(-0.34 + idx * 0.22, 1.16, 0.072);
    marker.userData.noOutline = true;
    whiteboardGroup.add(marker);
  });

  const eraser = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.036, 0.055),
    new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.85 })
  );
  eraser.position.set(0.42, 1.168, 0.072);
  eraser.userData.noOutline = true;
  whiteboardGroup.add(eraser);

  const whiteboardHighlighter = attachWhiteHighlighter(whiteboardGroup, {
    outlineScale: 1.024,
    ringRadius: 0.72,
    ringY: 0.02,
  });
  whiteboardHighlighter.glowLight.position.set(0, 1.88, 0.45);
  tagInteractiveTree(whiteboardGroup, 'whiteboard');
  scene.add(whiteboardGroup);

  const interactiveRegistry = {
    mug: { group: mugGroup, highlighter: mugHighlighter },
    laptop: { group: laptopGroup, highlighter: laptopHighlighter },
    whiteboard: { group: whiteboardGroup, highlighter: whiteboardHighlighter },
  };

  return {
    interactiveRegistry,
    interactiveRoots: [mugGroup, laptopGroup, whiteboardGroup],
    setHighlighted(activeId) {
      for (const [id, entry] of Object.entries(interactiveRegistry)) {
        entry.highlighter.targetIntensity = id === activeId ? 1 : 0;
      }
    },
    update(elapsed, dt) {
      // Animate coffee steam
      steamParticles.forEach((puff, idx) => {
        const t = (elapsed * 0.42 + puff.userData.phase) % 1;
        puff.position.set(
          Math.sin(elapsed * 1.4 + idx) * 0.022 * t,
          0.22 + t * 0.26,
          Math.cos(elapsed * 1.1 + idx) * 0.018 * t
        );
        const s = 0.65 + t * 1.3;
        puff.scale.setScalar(s);
        puff.material.opacity = Math.sin(t * Math.PI) * 0.24;
      });

      // Smoothly animate white highlighters & idle discovery pulse
      const lerpFactor = Math.min(1, dt * 10);
      for (const entry of Object.values(interactiveRegistry)) {
        const h = entry.highlighter;
        h.intensity += (h.targetIntensity - h.intensity) * lerpFactor;

        // Crisp pure-white silhouette outline
        h.outlineMaterial.opacity = h.intensity * 0.96;

        // Subtle idle white beacon ring -> bright crisp ring when highlighted
        const idlePulse = 0.2 + Math.sin(elapsed * 2.4) * 0.09;
        h.ringMat.opacity = idlePulse + h.intensity * 0.72;
        const ringScale = 1 + h.intensity * 0.08 + Math.sin(elapsed * 2.4) * 0.025 * (1 - h.intensity);
        h.ring.scale.setScalar(ringScale);

        // Soft white halo light
        h.glowLight.intensity = h.intensity * 1.4;

        // Subtle luminous white lift on the object itself
        for (const item of h.boostMaterials) {
          item.mat.emissive.lerpColors(item.baseEmissive, new THREE.Color(0xffffff), h.intensity * 0.18);
          item.mat.emissiveIntensity = item.baseIntensity + h.intensity * 0.35;
        }
      }
    },
  };
}
