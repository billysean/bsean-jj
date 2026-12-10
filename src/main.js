import './styles.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { INTERACTIVE_ITEMS, ITEM_ORDER, PROFILE_META } from './data/janjiJiwaData.js';
import { buildCafeEnvironment } from './scene/cafeEnvironment.js';
import { buildInteractiveScene } from './scene/interactiveObjects.js';

const container = document.getElementById('scene-container');
const interactionHint = document.getElementById('interaction-hint');
const infoCard = document.getElementById('info-card');
const cardCategory = document.getElementById('card-category');
const cardTitle = document.getElementById('card-title');
const cardMeta = document.getElementById('card-meta');
const cardSummary = document.getElementById('card-summary');
const cardHighlights = document.getElementById('card-highlights');
const cardTags = document.getElementById('card-tags');
const stepIndicator = document.getElementById('step-indicator');
const closeBtn = document.getElementById('card-close');
const prevBtn = document.getElementById('btn-prev');
const nextBtn = document.getElementById('btn-next');
const resetViewBtn = document.getElementById('btn-reset-view');
const dockButtons = Array.from(document.querySelectorAll('.dock-btn[data-target]'));

const isTouchDevice = () =>
  window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;

if (isTouchDevice()) {
  interactionHint.textContent = 'Tap the coffee mug, laptop, or whiteboard';
}

// ==========================================
// THREE.JS SCENE, CAMERA & RENDERER
// ==========================================
const scene = new THREE.Scene();
scene.background = new THREE.Color('#1a120d');
scene.fog = new THREE.FogExp2('#1a120d', 0.068);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 45);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
container.appendChild(renderer.domElement);

// OrbitControls tuned for a cozy seated café view
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.minDistance = 2.0;
controls.maxDistance = 6.8;
controls.minPolarAngle = Math.PI * 0.22;
controls.maxPolarAngle = Math.PI * 0.49;
controls.minAzimuthAngle = -Math.PI * 0.38;
controls.maxAzimuthAngle = Math.PI * 0.38;

function getDefaultCameraPose() {
  const aspect = window.innerWidth / window.innerHeight;
  if (aspect < 0.85) {
    // Portrait mobile: pull back slightly so mug, laptop & whiteboard all fit comfortably
    return {
      pos: new THREE.Vector3(0.0, 2.28, 4.95),
      target: new THREE.Vector3(0.0, 1.32, -0.35),
      fov: 54,
    };
  }
  return {
    pos: new THREE.Vector3(0.18, 2.02, 3.68),
    target: new THREE.Vector3(0.0, 1.36, -0.32),
    fov: 45,
  };
}

let desiredCamPos = new THREE.Vector3();
let desiredCamTarget = new THREE.Vector3();
let isCameraTransitioning = false;

function resetCamera(instant = false) {
  const pose = getDefaultCameraPose();
  camera.fov = pose.fov;
  camera.updateProjectionMatrix();
  desiredCamPos.copy(pose.pos);
  desiredCamTarget.copy(pose.target);

  if (instant) {
    camera.position.copy(pose.pos);
    controls.target.copy(pose.target);
    controls.update();
    isCameraTransitioning = false;
  } else {
    isCameraTransitioning = true;
  }
}

resetCamera(true);

// Cancel automatic camera glide if the user manually orbits/zooms
controls.addEventListener('start', () => {
  isCameraTransitioning = false;
});

// ==========================================
// BUILD CAFE ENVIRONMENT & INTERACTIVE ITEMS
// ==========================================
const cafeEnv = buildCafeEnvironment(scene);
const interactiveScene = buildInteractiveScene(scene);

// ==========================================
// SELECTION, HIGHLIGHT & INFO CARD STATE
// ==========================================
let hoveredId = null;
let selectedId = null;

function renderInfoCard(id) {
  if (!id || !INTERACTIVE_ITEMS[id]) {
    infoCard.classList.remove('is-open');
    infoCard.setAttribute('aria-hidden', 'true');
    return;
  }

  const item = INTERACTIVE_ITEMS[id];
  const index = ITEM_ORDER.indexOf(id);

  cardCategory.textContent = item.category;
  cardTitle.textContent = item.title;
  cardMeta.textContent = `${PROFILE_META.role} · ${PROFILE_META.company} · ${PROFILE_META.period}`;
  cardSummary.textContent = item.summary;

  cardHighlights.innerHTML = '';
  item.highlights.forEach((bullet) => {
    const li = document.createElement('li');
    li.textContent = bullet;
    cardHighlights.appendChild(li);
  });

  cardTags.innerHTML = '';
  item.tags.forEach((tag) => {
    const li = document.createElement('li');
    li.textContent = tag;
    cardTags.appendChild(li);
  });

  stepIndicator.textContent = `${index + 1} / ${ITEM_ORDER.length}`;
  infoCard.classList.add('is-open');
  infoCard.setAttribute('aria-hidden', 'false');
}

function syncUI() {
  const activeId = selectedId ?? hoveredId;
  interactiveScene.setHighlighted(activeId);
  renderInfoCard(activeId);

  dockButtons.forEach((btn) => {
    const active = btn.dataset.target === activeId;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function focusOnItem(id) {
  const item = INTERACTIVE_ITEMS[id];
  if (!item) return;

  const isPortrait = window.innerWidth / window.innerHeight < 0.85;
  if (isPortrait) {
    // Frame the highlighted object in the upper half of the screen, above the mobile bottom sheet
    const yDrop = id === 'whiteboard' ? 0.52 : 0.42;
    desiredCamTarget.set(item.focusOffset.x, item.focusOffset.y - yDrop, item.focusOffset.z);
    desiredCamPos.set(
      item.cameraOffset.x * 0.72,
      item.cameraOffset.y + 0.16,
      item.cameraOffset.z + 1.05
    );
  } else {
    // Shift camera target slightly right so the focused 3D object sits cleanly left-of-center,
    // leaving open space for the floating right-hand info card
    const xShift = id === 'whiteboard' ? 0.62 : 0.44;
    desiredCamTarget.set(item.focusOffset.x + xShift, item.focusOffset.y, item.focusOffset.z);
    desiredCamPos.set(
      item.cameraOffset.x + xShift * 0.65,
      item.cameraOffset.y,
      item.cameraOffset.z + 0.45
    );
  }
  isCameraTransitioning = true;
}

function selectItem(id, { moveCamera = true } = {}) {
  selectedId = id;
  if (id && moveCamera) {
    focusOnItem(id);
  } else if (!id && moveCamera) {
    resetCamera(false);
  }
  syncUI();
}

// ==========================================
// RAYCASTING (DESKTOP HOVER + CLICK & MOBILE TAP)
// ==========================================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

function hitTest(clientX, clientY) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactiveScene.interactiveRoots, true);
  for (const hit of hits) {
    const id = hit.object.userData?.interactiveId;
    if (id && INTERACTIVE_ITEMS[id]) {
      return id;
    }
  }
  return null;
}

let pointerDownPos = { x: 0, y: 0 };
let pointerDownTime = 0;

renderer.domElement.addEventListener('pointermove', (event) => {
  // Hover preview only for mouse/pen pointers; mobile uses tap-to-highlight
  if (event.pointerType === 'touch') return;

  const hitId = hitTest(event.clientX, event.clientY);
  container.classList.toggle('is-hovering', Boolean(hitId));

  if (hitId !== hoveredId) {
    hoveredId = hitId;
    if (!selectedId) {
      syncUI();
    }
  }
});

renderer.domElement.addEventListener('pointerdown', (event) => {
  pointerDownPos = { x: event.clientX, y: event.clientY };
  pointerDownTime = performance.now();
});

renderer.domElement.addEventListener('pointerup', (event) => {
  const dx = event.clientX - pointerDownPos.x;
  const dy = event.clientY - pointerDownPos.y;
  const dist = Math.hypot(dx, dy);
  const elapsed = performance.now() - pointerDownTime;

  // Ignore orbit drags
  if (dist > 10 || elapsed > 500) return;

  const hitId = hitTest(event.clientX, event.clientY);
  if (hitId) {
    // On mobile (and desktop click), highlight the tapped object and show its info card
    if (selectedId === hitId && event.pointerType === 'touch') {
      selectItem(null, { moveCamera: true });
    } else {
      selectItem(hitId, { moveCamera: true });
    }
  } else if (selectedId) {
    // Tapping empty café space clears selection & info card
    selectItem(null, { moveCamera: true });
  }
});

// ==========================================
// UI BUTTONS & KEYBOARD NAVIGATION
// ==========================================
closeBtn.addEventListener('click', () => {
  hoveredId = null;
  selectItem(null, { moveCamera: true });
});

prevBtn.addEventListener('click', () => {
  const current = selectedId ?? hoveredId ?? ITEM_ORDER[0];
  const idx = ITEM_ORDER.indexOf(current);
  const prevId = ITEM_ORDER[(idx - 1 + ITEM_ORDER.length) % ITEM_ORDER.length];
  selectItem(prevId, { moveCamera: true });
});

nextBtn.addEventListener('click', () => {
  const current = selectedId ?? hoveredId ?? ITEM_ORDER[0];
  const idx = ITEM_ORDER.indexOf(current);
  const nextId = ITEM_ORDER[(idx + 1) % ITEM_ORDER.length];
  selectItem(nextId, { moveCamera: true });
});

dockButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.target;
    if (selectedId === id) {
      selectItem(null, { moveCamera: true });
    } else {
      selectItem(id, { moveCamera: true });
    }
  });
});

resetViewBtn.addEventListener('click', () => {
  hoveredId = null;
  selectItem(null, { moveCamera: true });
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    hoveredId = null;
    selectItem(null, { moveCamera: true });
  } else if (event.key === '1') {
    selectItem('mug', { moveCamera: true });
  } else if (event.key === '2') {
    selectItem('laptop', { moveCamera: true });
  } else if (event.key === '3') {
    selectItem('whiteboard', { moveCamera: true });
  } else if (event.key === 'ArrowRight' && selectedId) {
    nextBtn.click();
  } else if (event.key === 'ArrowLeft' && selectedId) {
    prevBtn.click();
  }
});

// ==========================================
// RESPONSIVE RESIZE & ANIMATION LOOP
// ==========================================
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  if (!selectedId) {
    const pose = getDefaultCameraPose();
    camera.fov = pose.fov;
  }
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  if (isCameraTransitioning) {
    const t = Math.min(1, dt * 4.5);
    camera.position.lerp(desiredCamPos, t);
    controls.target.lerp(desiredCamTarget, t);
    if (camera.position.distanceTo(desiredCamPos) < 0.015) {
      isCameraTransitioning = false;
    }
  }

  controls.update();
  cafeEnv.update(elapsed);
  interactiveScene.update(elapsed, dt);
  renderer.render(scene, camera);
}

animate();
