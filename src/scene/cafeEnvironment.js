import * as THREE from 'three';
import { createWoodTexture, createCafeMenuBoardTexture } from './textures.js';

export function buildCafeEnvironment(scene) {
  const cafeGroup = new THREE.Group();
  cafeGroup.name = 'cafeEnvironment';

  // Warm café floor
  const floorTex = createWoodTexture({
    baseColor: '#583821',
    grainColor: '#3a2212',
    highlightColor: '#6f482b',
    repeatX: 6,
    repeatY: 6,
    planks: true,
  });
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    roughness: 0.72,
    metalness: 0.05,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  cafeGroup.add(floor);

  // Subtle woven café rug under the coffee table
  const rugMat = new THREE.MeshStandardMaterial({
    color: '#3f2e25',
    roughness: 0.96,
    metalness: 0.0,
  });
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.15, 0.014, 48), rugMat);
  rug.position.set(0, 0.007, 0.15);
  rug.receiveShadow = true;
  cafeGroup.add(rug);

  const rugBorderMat = new THREE.MeshStandardMaterial({
    color: '#c89e6c',
    roughness: 0.92,
  });
  const rugRing = new THREE.Mesh(new THREE.RingGeometry(1.98, 2.08, 48), rugBorderMat);
  rugRing.rotation.x = -Math.PI / 2;
  rugRing.position.set(0, 0.015, 0.15);
  cafeGroup.add(rugRing);

  // Warm plaster walls & dark walnut wainscoting
  const plasterMat = new THREE.MeshStandardMaterial({
    color: '#3b2c23',
    roughness: 0.92,
    metalness: 0.02,
  });
  const warmAccentWallMat = new THREE.MeshStandardMaterial({
    color: '#4a3529',
    roughness: 0.88,
  });
  const wainscotMat = new THREE.MeshStandardMaterial({
    color: '#291b13',
    roughness: 0.78,
  });

  // Back wall
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(18, 8), plasterMat);
  backWall.position.set(0, 4, -5.2);
  backWall.receiveShadow = true;
  cafeGroup.add(backWall);

  // Back wall lower wainscoting
  const backWainscot = new THREE.Mesh(new THREE.BoxGeometry(18, 1.4, 0.12), wainscotMat);
  backWainscot.position.set(0, 0.7, -5.14);
  cafeGroup.add(backWainscot);

  // Left wall (with sunlit café window)
  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), warmAccentWallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-6.2, 4, 0);
  leftWall.receiveShadow = true;
  cafeGroup.add(leftWall);

  // Right wall
  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), warmAccentWallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(6.2, 4, 0);
  cafeGroup.add(rightWall);

  // Sunlit café window on left wall
  const windowFrameMat = new THREE.MeshStandardMaterial({
    color: '#1e1510',
    roughness: 0.65,
    metalness: 0.2,
  });
  const windowGlowMat = new THREE.MeshBasicMaterial({
    color: '#ffe8c2',
  });
  const windowGroup = new THREE.Group();
  windowGroup.position.set(-6.12, 2.75, -0.4);
  windowGroup.rotation.y = Math.PI / 2;

  const glass = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.5), windowGlowMat);
  windowGroup.add(glass);

  // Window mullions
  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 0.14), windowFrameMat);
  frameTop.position.y = 1.28;
  const frameBot = frameTop.clone();
  frameBot.position.y = -1.28;
  const frameLeft = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.66, 0.14), windowFrameMat);
  frameLeft.position.x = -1.73;
  const frameRight = frameLeft.clone();
  frameRight.position.x = 1.73;
  const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.56, 0.1), windowFrameMat);
  const mullionH = new THREE.Mesh(new THREE.BoxGeometry(3.46, 0.08, 0.1), windowFrameMat);
  windowGroup.add(frameTop, frameBot, frameLeft, frameRight, mullionV, mullionH);
  cafeGroup.add(windowGroup);

  // Background Espresso Bar Counter (behind the whiteboard, far enough for cozy depth)
  const counterGroup = new THREE.Group();
  counterGroup.position.set(0, 0, -4.15);

  const counterBody = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 1.08, 0.92),
    new THREE.MeshStandardMaterial({ color: '#2b1c14', roughness: 0.8 })
  );
  counterBody.position.y = 0.54;
  counterBody.receiveShadow = true;
  counterGroup.add(counterBody);

  // Vertical wood slats on café counter front
  const slatMat = new THREE.MeshStandardMaterial({ color: '#6b4528', roughness: 0.72 });
  for (let x = -3.6; x <= 3.6; x += 0.24) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.96, 0.06), slatMat);
    slat.position.set(x, 0.54, 0.48);
    counterGroup.add(slat);
  }

  const counterTop = new THREE.Mesh(
    new THREE.BoxGeometry(7.8, 0.09, 1.06),
    new THREE.MeshStandardMaterial({ color: '#c9a681', roughness: 0.45, metalness: 0.05 })
  );
  counterTop.position.y = 1.12;
  counterTop.receiveShadow = true;
  counterGroup.add(counterTop);

  // Stylized Espresso Machine on the counter (right side)
  const machineBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.62, 0.52),
    new THREE.MeshStandardMaterial({ color: '#c4b8ac', roughness: 0.28, metalness: 0.75 })
  );
  machineBody.position.set(2.35, 1.48, 0);
  counterGroup.add(machineBody);

  const machineTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.98, 0.14, 0.54),
    new THREE.MeshStandardMaterial({ color: '#1b1614', roughness: 0.4, metalness: 0.4 })
  );
  machineTrim.position.set(2.35, 1.76, 0);
  counterGroup.add(machineTrim);

  // Pastry dome on counter (left side)
  const domeBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.04, 24),
    new THREE.MeshStandardMaterial({ color: '#8f623c', roughness: 0.6 })
  );
  domeBase.position.set(-2.45, 1.18, 0.1);
  const domeGlass = new THREE.Mesh(
    new THREE.SphereGeometry(0.25, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.25,
      roughness: 0.1,
      metalness: 0.1,
    })
  );
  domeGlass.position.set(-2.45, 1.2, 0.1);
  counterGroup.add(domeBase, domeGlass);

  cafeGroup.add(counterGroup);

  // Hanging Café Menu Chalkboard on the back wall
  const menuTex = createCafeMenuBoardTexture();
  const menuFrame = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 1.75, 0.08),
    new THREE.MeshStandardMaterial({ color: '#2a1a11', roughness: 0.75 })
  );
  menuFrame.position.set(0, 3.65, -5.08);
  cafeGroup.add(menuFrame);

  const menuBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(3.62, 1.58),
    new THREE.MeshStandardMaterial({ map: menuTex, roughness: 0.85 })
  );
  menuBoard.position.set(0, 3.65, -5.03);
  cafeGroup.add(menuBoard);

  // Floating café shelves flanking the menu board
  const shelfMat = new THREE.MeshStandardMaterial({ color: '#5c3b23', roughness: 0.7 });
  const jarMat = new THREE.MeshStandardMaterial({ color: '#d7b48b', roughness: 0.35, metalness: 0.1 });
  const bottleMat = new THREE.MeshStandardMaterial({ color: '#3b2416', roughness: 0.2, metalness: 0.15 });

  [-3.2, 3.2].forEach((sx) => {
    [2.5, 3.4].forEach((sy) => {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.07, 0.34), shelfMat);
      shelf.position.set(sx, sy, -4.95);
      cafeGroup.add(shelf);

      // Decorative jars/bottles on shelves
      for (let i = -2; i <= 2; i++) {
        const isBottle = (i + Math.round(sy)) % 2 === 0;
        const prop = new THREE.Mesh(
          new THREE.CylinderGeometry(isBottle ? 0.055 : 0.08, isBottle ? 0.06 : 0.08, isBottle ? 0.32 : 0.22, 12),
          isBottle ? bottleMat : jarMat
        );
        prop.position.set(sx + i * 0.32, sy + (isBottle ? 0.19 : 0.14), -4.92);
        cafeGroup.add(prop);
      }
    });
  });

  // Hanging Warm Tungsten Pendant Lamps
  const lampShadeMat = new THREE.MeshStandardMaterial({
    color: '#221814',
    roughness: 0.45,
    metalness: 0.55,
    side: THREE.DoubleSide,
  });
  const bulbMat = new THREE.MeshBasicMaterial({ color: '#ffdf9e' });
  const cordMat = new THREE.MeshStandardMaterial({ color: '#15100e', roughness: 0.9 });

  const pendantPositions = [
    [-2.4, 3.65, -2.5],
    [0, 3.85, -0.35],
    [2.4, 3.65, -2.5],
  ];

  pendantPositions.forEach(([px, py, pz]) => {
    const pendant = new THREE.Group();
    pendant.position.set(px, py, pz);

    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.2, 8), cordMat);
    cord.position.y = 1.1;
    pendant.add(cord);

    const shade = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.24, 24, 1, true),
      lampShadeMat
    );
    pendant.add(shade);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 16), bulbMat);
    bulb.position.y = -0.08;
    pendant.add(bulb);

    cafeGroup.add(pendant);
  });

  // Cozy Potted Café Plants in corners
  const createPlant = (x, z, scale = 1) => {
    const plant = new THREE.Group();
    plant.position.set(x, 0, z);
    plant.scale.setScalar(scale);

    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.2, 0.46, 20),
      new THREE.MeshStandardMaterial({ color: '#a86443', roughness: 0.85 })
    );
    pot.position.y = 0.23;
    pot.castShadow = true;
    plant.add(pot);

    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.25, 0.04, 16),
      new THREE.MeshStandardMaterial({ color: '#2b1d14', roughness: 1 })
    );
    soil.position.y = 0.45;
    plant.add(soil);

    const leafMat = new THREE.MeshStandardMaterial({
      color: '#2e5738',
      roughness: 0.65,
      side: THREE.DoubleSide,
    });
    for (let i = 0; i < 9; i++) {
      const angle = (i / 9) * Math.PI * 2;
      const stemH = 0.45 + (i % 3) * 0.22;
      const leafGroup = new THREE.Group();
      leafGroup.position.set(0, 0.44, 0);
      leafGroup.rotation.y = angle;
      leafGroup.rotation.z = 0.28 + (i % 3) * 0.14;

      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.016, stemH, 6),
        leafMat
      );
      stem.position.y = stemH / 2;
      leafGroup.add(stem);

      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), leafMat);
      leaf.scale.set(1.2, 0.16, 0.72);
      leaf.position.set(0.08, stemH, 0);
      leafGroup.add(leaf);

      plant.add(leafGroup);
    }

    cafeGroup.add(plant);
  };

  createPlant(-3.4, -2.9, 1.25);
  createPlant(3.55, -2.7, 1.1);
  createPlant(-4.1, 0.8, 1.0);

  // Subtle floating warm dust motes in the sunlit café air
  const moteCount = 90;
  const moteGeo = new THREE.BufferGeometry();
  const motePositions = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePositions[i * 3] = (Math.random() - 0.5) * 8.5;
    motePositions[i * 3 + 1] = 0.6 + Math.random() * 3.4;
    motePositions[i * 3 + 2] = -3.8 + Math.random() * 6.4;
  }
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  const moteMat = new THREE.PointsMaterial({
    color: '#ffe3b3',
    size: 0.032,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  cafeGroup.add(motes);

  // Warm Café Lighting Rig
  const hemiLight = new THREE.HemisphereLight('#ffe7c7', '#2b1b12', 0.85);
  scene.add(hemiLight);

  // Overhead warm pendant key light
  const pendantLight = new THREE.PointLight('#ffbe73', 2.9, 14, 1.3);
  pendantLight.position.set(0, 3.55, -0.2);
  pendantLight.castShadow = true;
  pendantLight.shadow.mapSize.set(2048, 2048);
  pendantLight.shadow.bias = -0.0005;
  scene.add(pendantLight);

  // Sunlit café window directional light
  const sunLight = new THREE.DirectionalLight('#ffdfb0', 1.45);
  sunLight.position.set(-5.8, 4.4, 2.2);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 0.5;
  sunLight.shadow.camera.far = 16;
  sunLight.shadow.camera.left = -4.5;
  sunLight.shadow.camera.right = 4.5;
  sunLight.shadow.camera.top = 4.5;
  sunLight.shadow.camera.bottom = -4.5;
  sunLight.shadow.bias = -0.0006;
  scene.add(sunLight);

  // Soft warm accent light near back bar
  const barLight = new THREE.PointLight('#ffaa55', 1.7, 10, 1.5);
  barLight.position.set(0, 3.2, -3.5);
  scene.add(barLight);

  // Subtle front fill so the whiteboard and table props read crisply
  const frontFill = new THREE.DirectionalLight('#fff1de', 0.65);
  frontFill.position.set(2.4, 2.6, 4.2);
  scene.add(frontFill);

  scene.add(cafeGroup);

  return {
    update(elapsed) {
      motes.rotation.y = elapsed * 0.012;
      motes.position.y = Math.sin(elapsed * 0.35) * 0.06;
    },
  };
}
