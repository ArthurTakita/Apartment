import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { ROOM, buildRoom, LIVING_ROOM, buildLivingRoom, BEDROOM_ROOM, buildBedroom } from './room.js';
import {
  createDeskSetup,
  createGaveteiroPC,
  createOfficeChair,
  createIndustrialRack,
  createPortableAC,
  createLivingDiningTable,
  createLivingSofa,
  createLivingPuff,
  createLivingSofaShelf,
  createLivingGallery8,
  createBedroomBed,
  createBedroomWardrobe,
  createBedroomSteppedShelf,
  createBedroomPosters3,
  createBedroomShoeBox,
  CATALOG,
  DECOR_FINISHES,
  DECOR_LED_COLORS,
  getCatalogMeta,
  rebuildCatalogItemGeometry,
  createCatalogItem
} from './furniture.js';

const canvas = document.getElementById('scene-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x161c26);

const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 60);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.maxPolarAngle = Math.PI / 2 - 0.02;
controls.minDistance = 0.8;
controls.maxDistance = 14;

// --- LIGHTING ---
const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x52493f, 1.05);
scene.add(hemiLight);

const fillLight = new THREE.DirectionalLight(0xeef4ff, 0.45);
fillLight.position.set(-2.5, 2.2, 3.0);
scene.add(fillLight);

const sunLight = new THREE.DirectionalLight(0xfff7eb, 1.35);
sunLight.position.set(1.2, 3.8, -2.5);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 0.5;
sunLight.shadow.camera.far = 16;
sunLight.shadow.camera.left = -5.5;
sunLight.shadow.camera.right = 5.5;
sunLight.shadow.camera.top = 5.5;
sunLight.shadow.camera.bottom = -5.5;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

const ceilingPoint = new THREE.PointLight(0xfff5e4, 1.35, 9.5, 1.4);
ceilingPoint.position.set(ROOM.W / 2, ROOM.H - 0.14, ROOM.L / 2);
ceilingPoint.castShadow = true;
ceilingPoint.shadow.bias = -0.001;
scene.add(ceilingPoint);

// --- MULTI-ROOM CONFIGURATION ---
const ROOM_CONFIGS = {
  office: {
    key: 'office',
    label: 'Escritório',
    metaText: '2,41 × 3,10 × 2,55 m • 7,47 m²',
    versionsKey: 'escritorio3d_versions_v1',
    draftKey: 'escritorio3d_draft_v1',
    hasDeskLed: true,
    hasDoor: true,
    build: buildRoom,
    lightPos: [ROOM.W / 2, ROOM.H - 0.14, ROOM.L / 2],
    sunPos: [1.2, 3.8, -2.5],
    cameras: [
      { id: 'iso',  label: 'Perspectiva',    pos: [0.98, 2.72, 4.48], target: [1.20, 0.90, 1.48] },
      { id: 'door', label: 'Vista da Porta', pos: [1.75, 1.52, 2.75], target: [1.05, 0.95, 0.90] },
      { id: 'desk', label: 'Setup',          pos: [0.75, 1.38, 0.88], target: [2.05, 1.02, 0.82] },
      { id: 'rack', label: 'Estante & AC',   pos: [3.55, 1.82, 1.65], target: [0.32, 0.96, 1.48] },
      { id: 'top',  label: 'Planta 2D',      pos: [ROOM.W / 2, 5.7, ROOM.L / 2 + 0.05], target: [ROOM.W / 2, 0, ROOM.L / 2] }
    ],
    accentWalls: [
      { id: 'east',  label: 'Mesa (Dir.)' },
      { id: 'west',  label: 'Oposta (Esq.)' },
      { id: 'north', label: 'Janela' },
      { id: 'south', label: 'Fundo' }
    ],
    specs: [
      '<strong>Parede a parede:</strong> 2,41 × 3,10 × 2,55 m',
      '<strong>Entre rodapés:</strong> 2,39 × 3,08 m (rodapé 1 × 7,5 cm)',
      '<strong>Janela:</strong> 1,40 × 1,18 m • peitoril 0,99 m',
      '<strong>Mesa + folga:</strong> 1,50 × 0,75 × 0,75 m (+5 cm parede)',
      '<strong>Setup topo:</strong> 1,27 m (monitores a 20 cm da mesa)',
      '<strong>Gaveteiro + PC:</strong> 40×51×43 + 24×45×48,5 cm',
      '<strong>Estante Industrial:</strong> 2,58×0,60×2,00 m (bancada 76 cm + prateleiras 50/100/185 cm)',
      '<strong>Ar Portátil + Tubo:</strong> 40×28×71 cm + tubo Ø15 cm até a janela'
    ],
    initCore: () => {
      deskObj = createDeskSetup();
      addItem(deskObj, 1.985, 0, 0.76, -Math.PI / 2);

      const gavObj = createGaveteiroPC();
      addItem(gavObj, 2.145, 0, 1.73, -Math.PI / 2);

      const chairObj = createOfficeChair();
      addItem(chairObj, 1.24, 0, 0.80, -1.42);

      const rackObj = createIndustrialRack();
      addItem(rackObj, 0.31, 0, 1.80, Math.PI / 2);

      const acObj = createPortableAC();
      addItem(acObj, 0.46, 0, 0.34, 0);
    },
    defaultPlacement: type => {
      if (type === 'floating_rack') return [2.25, 0.78, -Math.PI / 2];
      if (type === 'projector_screen') return [2.30, 0.85, -Math.PI / 2];
      if (type === 'mirror_round' || type === 'mirror_organic') return [1.15, 3.09, Math.PI];
      if (type === 'pendant_lamp') return [1.20, 1.55, 0];
      if (type === 'shelf' || type === 'art' || type === 'pegboard') return [2.38, 0.85, -Math.PI / 2];
      if (type === 'ripado') return [2.39, 0.78, -Math.PI / 2];
      if (type === 'wall_spot') return [1.15, 3.09, Math.PI];
      if (type === 'wall_rack') return [1.98, 3.09, Math.PI];
      if (type === 'desk_lamp') return [1.88, 1.38, -Math.PI / 2];
      if (type === 'rug') return [1.18, 1.55, 0];
      if (type === 'sofa' || type === 'cabinet' || type === 'tv_unit') return [0.85, 2.65, Math.PI];
      if (type === 'plant' || type === 'lamp') return [1.05, 0.34, 0];
      return [1.15, 2.40, 0];
    }
  },

  living: {
    key: 'living',
    label: 'Sala de Estar',
    metaText: '6,28 × 2,39 × 2,55 m (4,49 + 1,77 m)',
    versionsKey: 'sala3d_versions_v1',
    draftKey: 'sala3d_draft_v1',
    hasDeskLed: false,
    hasDoor: false,
    build: buildLivingRoom,
    lightPos: [LIVING_ROOM.mainW / 2, LIVING_ROOM.H - 0.14, LIVING_ROOM.L / 2],
    sunPos: [-3.2, 3.6, 1.2],
    cameras: [
      { id: 'iso',      label: 'Perspectiva',     pos: [2.45, 4.15, 6.35], target: [2.75, 0.80, 1.15] },
      { id: 'main',     label: '8 Quadros',       pos: [2.25, 1.48, 2.15], target: [3.65, 1.25, 0.05] },
      { id: 'sofa',     label: 'Sofá & Pratel.',  pos: [2.60, 1.45, 0.25], target: [3.55, 1.02, 2.25] },
      { id: 'glass',    label: 'Jantar & Vidro',  pos: [2.95, 1.48, 1.65], target: [0.65, 0.90, 0.80] },
      { id: 'top',      label: 'Planta 2D',       pos: [LIVING_ROOM.W / 2, 8.9, LIVING_ROOM.L / 2 + 0.05], target: [LIVING_ROOM.W / 2, 0, LIVING_ROOM.L / 2] }
    ],
    accentWalls: [
      { id: 'north',   label: 'Parede 6,26m' },
      { id: 'south',   label: 'Parede 2,76m' },
      { id: 'west',    label: 'Porta Vidro' },
      { id: 'divider', label: 'Divisória 1,50m' },
      { id: 'east',    label: 'Corredor Dir.' }
    ],
    specs: [
      '<strong>Parede a parede:</strong> 6,28 × 2,39 × 2,55 m (4,50 + 1,78 m)',
      '<strong>Entre rodapés:</strong> 6,26 × 2,37 m (rodapé 1 × 7,5 cm)',
      '<strong>Porta de vidro (Esq.):</strong> dupla de correr 1,59 × 2,15 m + cortina grafite',
      '<strong>Mesa de Jantar:</strong> 1,30 × 0,80 × 0,76 m + 3 cadeiras',
      '<strong>Sofá + Puff:</strong> 1,91 × 0,94 m (14 cm da parede) + puff redondo',
      '<strong>Prateleiras Sofá:</strong> 60 × 20 cm a 1,11 m (44 cm) e 1,39 m (84 cm) da divisória',
      '<strong>8 Quadros A3:</strong> 33 × 45 cm (vão 2,5 cm), a 97 cm do chão e 2,11 m da dir.'
    ],
    initCore: () => {
      deskObj = null;

      // 1. Dining table (1.30 × 0.80 m) + 3 chairs near balcony corner (short side against North wall)
      const dining = createLivingDiningTable();
      addItem(dining, 0.84, 0, 0.66, Math.PI / 2);

      // 2. Navy blue sofa (1.91 × 0.94 m), 14 cm off South wall, tucked near 1.50 m divider
      const sofa = createLivingSofa();
      addItem(sofa, 3.505, 0, 1.78, Math.PI);

      // 3. Round navy puff near 1.50 m divider wall
      const puff = createLivingPuff();
      addItem(puff, 4.14, 0, 1.10, 0.4);

      // 4. Two 60 × 20 cm shelves above sofa: 1.11 m (44 cm from divider) & 1.39 m (84 cm from divider)
      const shelfLow = createLivingSofaShelf('low');
      addItem(shelfLow, 3.76, 1.11, 2.29, Math.PI);

      const shelfHigh = createLivingSofaShelf('high');
      addItem(shelfHigh, 3.36, 1.39, 2.29, Math.PI);

      // 5. 8 A3 frames (33 × 45 cm, 2.5 cm gap) starting 97 cm off floor, 2.11 m from East corridor wall
      const gallery = createLivingGallery8();
      addItem(gallery, 3.4725, 0.97, 0.02, 0);
    },
    defaultPlacement: type => {
      if (type === 'floating_rack') return [3.30, 0.16, 0];
      if (type === 'projector_screen') return [3.30, 0.14, 0];
      if (type === 'mirror_organic') return [1.45, 0.02, 0];
      if (type === 'mirror_round') return [0.50, 2.37, Math.PI];
      if (type === 'pendant_lamp') return [0.84, 0.66, 0];
      if (type === 'tv_unit') return [2.50, 0.24, 0];
      if (type === 'sofa') return [2.50, 1.92, Math.PI];
      if (type === 'coffee_table') return [2.50, 1.15, 0];
      if (type === 'dining_table') return [0.95, 1.20, Math.PI / 2];
      if (type === 'rug') return [2.50, 1.35, 0];
      if (type === 'ripado' || type === 'shelf' || type === 'art' || type === 'pegboard' || type === 'wall_spot' || type === 'wall_rack') {
        return [2.50, 0.04, 0];
      }
      if (type === 'cabinet' || type === 'bookcase') return [4.25, 1.65, -Math.PI / 2];
      if (type === 'plant' || type === 'lamp') return [0.42, 0.34, 0];
      if (type === 'desk_lamp') return [3.70, 0.28, 0];
      return [2.30, 1.20, 0];
    }
  },

  bedroom: {
    key: 'bedroom',
    label: 'Quarto',
    metaText: '2,67 × 3,10 × 2,55 m • 8,28 m²',
    versionsKey: 'quarto3d_versions_v1',
    draftKey: 'quarto3d_draft_v1',
    hasDeskLed: false,
    hasDoor: true,
    build: buildBedroom,
    lightPos: [BEDROOM_ROOM.W / 2, BEDROOM_ROOM.H - 0.14, BEDROOM_ROOM.L / 2],
    sunPos: [4.2, 3.6, 1.4],
    cameras: [
      { id: 'iso',      label: 'Perspectiva',    pos: [-1.15, 2.95, 3.85], target: [1.45, 0.92, 1.48] },
      { id: 'door',     label: 'Vista da Porta', pos: [0.42, 1.48, 2.72], target: [1.55, 0.92, 0.95] },
      { id: 'bed',      label: 'Cama & Pratel.', pos: [2.42, 1.50, 2.15], target: [0.22, 1.25, 0.98] },
      { id: 'wardrobe', label: 'Guarda-Roupa',   pos: [1.35, 1.42, 0.10], target: [1.88, 1.18, 2.85] },
      { id: 'top',      label: 'Planta 2D',      pos: [BEDROOM_ROOM.W / 2, 5.9, BEDROOM_ROOM.L / 2 + 0.05], target: [BEDROOM_ROOM.W / 2, 0, BEDROOM_ROOM.L / 2] }
    ],
    accentWalls: [
      { id: 'north', label: 'Parede 2,67m (Cima)' },
      { id: 'west',  label: 'Cabeceira / Porta (Esq.)' },
      { id: 'east',  label: 'Janela (Dir.)' },
      { id: 'south', label: 'Guarda-Roupa (Fundo)' }
    ],
    specs: [
      '<strong>Parede a parede:</strong> 2,67 × 3,10 × 2,55 m (8,28 m²)',
      '<strong>Entre rodapés:</strong> 2,65 × 3,08 m (rodapé 1 × 7,5 cm)',
      '<strong>Janela (Dir. 3,08m):</strong> 1,40 × 1,18 m • peitoril 0,99 m (0,75 cima / 0,94 baixo)',
      '<strong>Cama Box:</strong> 1,90 × 1,80 × 0,65 m (encostada na parede esq. e superior)',
      '<strong>Guarda-Roupa:</strong> 1,50 × 0,55 × 2,20 m (espelho na porta esquerda)',
      '<strong>Estante Suspensa:</strong> 1,50 × 0,29 × 0,72 m (topo 1,00 m) + 3 quadros A3',
      '<strong>2× Guarda-Sapato:</strong> 27 × 32 × 56 cm (junto à porta e canto superior dir.)'
    ],
    initCore: () => {
      deskObj = null;

      // 1. King/Box Bed (1.90 L × 1.80 W × 0.65 H) in NW corner, head against West wall
      const bed = createBedroomBed();
      addItem(bed, 0.96, 0, 0.91, Math.PI / 2);

      // 2. White 2-door mirrored wardrobe (1.50 × 0.55 × 2.20 m) in SE corner against South wall
      const ward = createBedroomWardrobe();
      addItem(ward, 1.91, 0, 2.815, Math.PI);

      // 3. Stepped industrial wall shelf (1.50 × 0.29 × 0.72 m, top 1.00 m) above bed on West wall
      const stepShelf = createBedroomSteppedShelf();
      addItem(stepShelf, 0.155, 1.46, 0.76, Math.PI / 2);

      // 4. 3 A3 white-framed posters on West wall between doorway and stepped shelf
      const posters = createBedroomPosters3();
      addItem(posters, 0.02, 1.32, 1.90, Math.PI / 2);

      // 5. Two stacked acrylic shoe organizers (27 × 32 × 56 cm)
      const shoe1 = createBedroomShoeBox(1);
      addItem(shoe1, 0.17, 0, 1.98, Math.PI / 2);

      const shoe2 = createBedroomShoeBox(2);
      addItem(shoe2, 2.50, 0, 0.17, 0);
    },
    defaultPlacement: type => {
      if (type === 'bed') return [1.34, 0.98, 0];
      if (type === 'curtain') return [2.60, 1.46, -Math.PI / 2];
      if (type === 'headboard') return [0.05, 0.91, Math.PI / 2];
      if (type === 'headboard_shelf') return [0.09, 0.91, Math.PI / 2];
      if (type === 'wardrobe') return [1.72, 2.78, Math.PI];
      if (type === 'nightstand') return [0.20, 2.02, Math.PI / 2];
      if (type === 'rug') return [1.34, 1.50, 0];
      if (type === 'mirror_round' || type === 'mirror_organic') return [0.04, 1.15, Math.PI / 2];
      if (type === 'pendant_lamp') return [1.34, 1.55, 0];
      if (type === 'ripado' || type === 'shelf' || type === 'art' || type === 'wall_spot' || type === 'floating_rack') {
        return [1.34, 0.04, 0];
      }
      if (type === 'tv_unit' || type === 'cabinet') return [1.70, 2.86, Math.PI];
      if (type === 'wall_rack') return [1.20, 3.09, Math.PI];
      if (type === 'plant' || type === 'lamp') return [2.36, 0.36, 0];
      return [1.34, 1.55, 0];
    }
  }
};

// --- ACTIVE ROOM RUNTIME STATE ---
let currentRoomKey = 'office';
let room = null;
const roomSessions = {}; // Keeps unsaved drafts & undo history when switching rooms!

const furnitureGroup = new THREE.Group();
furnitureGroup.name = 'Furniture';
scene.add(furnitureGroup);

const items = [];
let selectedItem = null;
let selectionBox = null;
let deskObj = null;

let currentFloor = 'tile-beige';
let currentLighting = 'day';
let ledEnabled = false;
let ledColor = '#ff9b42';

let ORIGINAL_STATE = null;
let historyStack = [];
let historyIndex = -1;
const MAX_HISTORY = 80;

let isComparingOriginal = false;
let draftBeforeCompare = null;
let activeVersionId = null;
let activeVersionLabel = 'Rascunho atual';
let selectedAccentWall = 'east';

function getRoomCfg() {
  return ROOM_CONFIGS[currentRoomKey];
}

function getBounds() {
  return room ? room.bounds : { W: ROOM.W, L: ROOM.L, H: ROOM.H };
}

function cloneState(st) {
  return JSON.parse(JSON.stringify(st));
}

function captureState() {
  return {
    walls: room.getWallColors(),
    floor: currentFloor,
    lighting: currentLighting,
    ledEnabled,
    ledColor,
    items: items.map(it => ({
      id: it.userData.id,
      type: it.userData.type || it.userData.id,
      isCore: !!it.userData.isCore,
      hidden: !it.visible,
      x: Number(it.position.x.toFixed(4)),
      y: Number(it.position.y.toFixed(4)),
      z: Number(it.position.z.toFixed(4)),
      rotY: Number(it.rotation.y.toFixed(4)),
      dims: it.userData.dims ? { ...it.userData.dims } : undefined,
      style: it.userData.style ? { ...it.userData.style } : undefined
    }))
  };
}

function statesEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function applyState(state) {
  Object.entries(state.walls).forEach(([side, hex]) => {
    room.setWallColor(side, hex);
  });
  syncWallSwatchUI(state.walls);

  currentFloor = state.floor || 'tile-beige';
  room.setFloorPreset(currentFloor);
  document.querySelectorAll('#floor-presets button').forEach(b => {
    b.classList.toggle('active', b.dataset.floor === currentFloor);
  });

  currentLighting = state.lighting || 'day';
  ledEnabled = !!state.ledEnabled;
  ledColor = state.ledColor || '#ff9b42';
  applyLightingVisuals(currentLighting);
  document.getElementById('chk-led').checked = ledEnabled;
  document.querySelectorAll('#led-colors button').forEach(b => {
    b.classList.toggle('active', b.dataset.color.toLowerCase() === ledColor.toLowerCase());
  });
  applyLedState();

  const desiredIds = new Set(state.items.map(e => e.id));

  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i];
    if (!desiredIds.has(it.userData.id) && !it.userData.isCore) {
      if (selectedItem === it) deselect();
      furnitureGroup.remove(it);
      items.splice(i, 1);
    }
  }

  state.items.forEach(entry => {
    let mesh = items.find(it => it.userData.id === entry.id);
    if (!mesh && !entry.isCore) {
      mesh = createCatalogItem(entry.type, entry.id, entry.dims || null, entry.style || null);
      furnitureGroup.add(mesh);
      items.push(mesh);
    } else if (mesh && !entry.isCore) {
      const curD = mesh.userData.dims || {};
      const nextD = entry.dims || curD;
      const curS = mesh.userData.style || {};
      const nextS = entry.style || curS;
      const changed =
        curD.w !== nextD.w || curD.h !== nextD.h || curD.d !== nextD.d ||
        curS.color !== nextS.color || curS.ledTop !== nextS.ledTop ||
        curS.ledBottom !== nextS.ledBottom || curS.ledColor !== nextS.ledColor;
      if (changed) {
        rebuildCatalogItemGeometry(mesh, entry.type, nextD, nextS);
      }
    }
    if (mesh) {
      mesh.position.set(entry.x, entry.y, entry.z);
      mesh.rotation.y = entry.rotY;
      mesh.visible = !entry.hidden;
    }
  });

  if (selectedItem) {
    if (!items.includes(selectedItem) || !selectedItem.visible) deselect();
    else {
      document.getElementById('sel-name').textContent = selectedItem.userData.name;
      renderSelectedDimControls(selectedItem);
      renderSelectedStyleControls(selectedItem);
      updateSelectionCoords();
    }
  }
  refreshSceneList();
}

function exitCompareIfNeeded() {
  if (!isComparingOriginal) return;
  isComparingOriginal = false;
  if (draftBeforeCompare) {
    applyState(draftBeforeCompare);
    draftBeforeCompare = null;
  }
  updateCompareUI();
}

function persistRoomDraft() {
  if (!room || isComparingOriginal) return;
  try {
    const payload = {
      state: captureState(),
      activeVersionId,
      activeVersionLabel
    };
    localStorage.setItem(getRoomCfg().draftKey, JSON.stringify(payload));
  } catch { /* ignore quota errors */ }
}

function loadRoomDraft(cfg) {
  try {
    const raw = localStorage.getItem(cfg.draftKey);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function recordHistory() {
  const snap = captureState();
  if (historyIndex >= 0 && statesEqual(historyStack[historyIndex], snap)) {
    return;
  }
  historyStack = historyStack.slice(0, historyIndex + 1);
  historyStack.push(snap);
  if (historyStack.length > MAX_HISTORY) {
    historyStack.shift();
  }
  historyIndex = historyStack.length - 1;
  updateHistoryUI();
  persistRoomDraft();
}

function undo() {
  exitCompareIfNeeded();
  if (historyIndex <= 0) return;
  historyIndex--;
  applyState(cloneState(historyStack[historyIndex]));
  updateHistoryUI();
  persistRoomDraft();
}

function redo() {
  exitCompareIfNeeded();
  if (historyIndex >= historyStack.length - 1) return;
  historyIndex++;
  applyState(cloneState(historyStack[historyIndex]));
  updateHistoryUI();
  persistRoomDraft();
}

function updateHistoryUI() {
  const btnUndo = document.getElementById('btn-undo');
  const btnRedo = document.getElementById('btn-redo');
  btnUndo.disabled = historyIndex <= 0;
  btnRedo.disabled = historyIndex >= historyStack.length - 1;
  btnUndo.title = historyIndex > 0
    ? `Desfazer (${historyIndex} alteração${historyIndex > 1 ? 'ões' : ''} — Ctrl+Z)`
    : 'Nada para desfazer';
}

function toggleCompareOriginal() {
  if (!ORIGINAL_STATE) return;
  if (!isComparingOriginal) {
    draftBeforeCompare = captureState();
    isComparingOriginal = true;
    deselect();
    applyState(cloneState(ORIGINAL_STATE));
  } else {
    isComparingOriginal = false;
    if (draftBeforeCompare) {
      applyState(draftBeforeCompare);
      draftBeforeCompare = null;
    }
  }
  updateCompareUI();
}

function updateCompareUI() {
  const btn = document.getElementById('btn-compare');
  const banner = document.getElementById('compare-banner');
  btn.classList.toggle('compare-active', isComparingOriginal);
  btn.textContent = isComparingOriginal ? '👁 Vendo: Original' : '👁 Antes / Depois';
  banner.classList.toggle('hidden', !isComparingOriginal);
}

function restoreOriginalState() {
  if (!ORIGINAL_STATE) return;
  exitCompareIfNeeded();
  deselect();
  applyState(cloneState(ORIGINAL_STATE));
  activeVersionId = null;
  updateActiveVersionPill(`${getRoomCfg().label} Original (restaurado)`);
  recordHistory();
  renderVersionsList();
}

function addItem(mesh, x, y, z, rotY) {
  mesh.position.set(x, y, z);
  mesh.rotation.y = rotY;
  furnitureGroup.add(mesh);
  items.push(mesh);
  return mesh;
}

// --- ROOM SWITCHER ENGINE ---
function clearCurrentSceneMeshes() {
  deselect();
  while (items.length > 0) {
    const m = items.pop();
    furnitureGroup.remove(m);
  }
  deskObj = null;
  if (room && room.root) {
    scene.remove(room.root);
  }
  room = null;
}

function mountRoom(roomKey, snapCamera = true) {
  // Save outgoing room draft in session memory
  if (room && ORIGINAL_STATE) {
    exitCompareIfNeeded();
    roomSessions[currentRoomKey] = {
      currentState: captureState(),
      historyStack: cloneState(historyStack),
      historyIndex,
      activeVersionId,
      activeVersionLabel
    };
  }

  currentRoomKey = roomKey;
  try { localStorage.setItem('decoration3d_last_room', roomKey); } catch { /* ignore */ }
  const cfg = getRoomCfg();

  // Update switcher buttons & meta
  document.querySelectorAll('#room-switcher button').forEach(b => {
    b.classList.toggle('active', b.dataset.room === roomKey);
  });
  document.getElementById('room-meta').textContent = cfg.metaText;

  // Toggle room-specific controls
  document.getElementById('btn-door').style.display = cfg.hasDoor ? '' : 'none';
  document.getElementById('desk-led-wrap').style.display = cfg.hasDeskLed ? '' : 'none';

  // Rebuild camera preset buttons
  const camGroup = document.getElementById('cam-presets');
  camGroup.innerHTML = '';
  cfg.cameras.forEach((c, idx) => {
    const btn = document.createElement('button');
    btn.dataset.cam = c.id;
    btn.textContent = c.label;
    if (idx === 0) btn.className = 'active';
    btn.addEventListener('click', () => setCameraPreset(c.id));
    camGroup.appendChild(btn);
  });

  // Rebuild accent wall buttons
  const accentWrap = document.getElementById('accent-wall-select');
  accentWrap.innerHTML = '';
  selectedAccentWall = cfg.accentWalls[0].id;
  cfg.accentWalls.forEach((w, idx) => {
    const btn = document.createElement('button');
    btn.dataset.wall = w.id;
    btn.className = 'chip' + (idx === 0 ? ' active' : '');
    btn.textContent = w.label;
    btn.addEventListener('click', () => {
      accentWrap.querySelectorAll('button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedAccentWall = w.id;
      syncWallSwatchUI(room.getWallColors());
    });
    accentWrap.appendChild(btn);
  });

  // Update specs box
  document.getElementById('room-specs-list').innerHTML = cfg.specs.map(s => `<li>${s}</li>`).join('');

  // Rebuild 3D architecture & core furniture
  clearCurrentSceneMeshes();
  room = cfg.build(scene);
  ceilingPoint.position.set(...cfg.lightPos);
  sunLight.position.set(...cfg.sunPos);

  currentFloor = 'tile-beige';
  currentLighting = 'day';
  ledEnabled = false;
  ledColor = '#ff9b42';

  cfg.initCore();
  applyLedState();
  applyLightingVisuals('day');

  // Capture immutable ORIGINAL_STATE for this room
  ORIGINAL_STATE = cloneState(captureState());

  // Restore session draft or persisted localStorage draft if available
  const savedSess = roomSessions[roomKey];
  if (savedSess) {
    historyStack = cloneState(savedSess.historyStack);
    historyIndex = savedSess.historyIndex;
    activeVersionId = savedSess.activeVersionId;
    activeVersionLabel = savedSess.activeVersionLabel;
    applyState(cloneState(savedSess.currentState));
    updateActiveVersionPill(activeVersionLabel);
    updateHistoryUI();
  } else {
    const persisted = loadRoomDraft(cfg);
    historyStack = [];
    historyIndex = -1;
    if (persisted && persisted.state) {
      activeVersionId = persisted.activeVersionId || null;
      applyState(cloneState(persisted.state));
      updateActiveVersionPill(persisted.activeVersionLabel || 'Rascunho recuperado');
      recordHistory();
    } else {
      activeVersionId = null;
      updateActiveVersionPill('Rascunho atual');
      recordHistory();
      syncWallSwatchUI(room.getWallColors());
      refreshSceneList();
    }
  }

  // Keep Medidas toggle synced
  const showDims = document.getElementById('btn-dims').classList.contains('active');
  room.dimsGroup.visible = showDims;

  renderVersionsList();
  setCameraPreset('iso');
  if (snapCamera) {
    camera.position.copy(targetCamPos);
    controls.target.copy(targetLookAt);
    lerpingCam = false;
  }
}

document.querySelectorAll('#room-switcher button').forEach(btn => {
  btn.addEventListener('click', () => {
    if (btn.dataset.room !== currentRoomKey) {
      mountRoom(btn.dataset.room, true);
    }
  });
});

// --- CAMERA PRESETS ---
let camPreset = 'iso';
let targetCamPos = new THREE.Vector3();
let targetLookAt = new THREE.Vector3();
let lerpingCam = false;

function setCameraPreset(presetId) {
  const cfg = getRoomCfg();
  const found = cfg.cameras.find(c => c.id === presetId) || cfg.cameras[0];
  camPreset = found.id;
  document.querySelectorAll('#cam-presets button').forEach(b => {
    b.classList.toggle('active', b.dataset.cam === camPreset);
  });
  targetCamPos.set(...found.pos);
  targetLookAt.set(...found.target);
  lerpingCam = true;
}

// --- SELECTION & DRAG-TO-MOVE ---
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const dragOffset = new THREE.Vector3();
const hitPoint = new THREE.Vector3();
let isDraggingItem = false;
let dragMoved = false;

function getTopFurniture(obj) {
  let cur = obj;
  while (cur && cur.parent !== furnitureGroup) {
    cur = cur.parent;
  }
  return cur && cur.parent === furnitureGroup ? cur : null;
}

function renderSelectedDimControls(item) {
  const row = document.getElementById('sel-dims-row');
  row.innerHTML = '';

  if (!item || item.userData.isCore) {
    row.classList.add('hidden');
    return;
  }

  const meta = getCatalogMeta(item.userData.type);
  if (!meta || !meta.axes) {
    row.classList.add('hidden');
    return;
  }

  row.classList.remove('hidden');

  const rebuildAndRefresh = () => {
    rebuildCatalogItemGeometry(item, item.userData.type, item.userData.dims, item.userData.style);
    document.getElementById('sel-name').textContent = item.userData.name;
    if (selectionBox) {
      scene.remove(selectionBox);
      selectionBox = new THREE.BoxHelper(item, 0x3b82f6);
      scene.add(selectionBox);
    }
    updateSelectionCoords();
    refreshSceneList();
  };

  Object.entries(meta.axes).forEach(([axis, cfg]) => {
    const field = document.createElement('label');
    field.className = 'dim-field';
    const minCm = Math.round(cfg.min * 100);
    const maxCm = Math.round(cfg.max * 100);
    const valCm = Math.round((item.userData.dims[axis] || meta.defaults[axis]) * 100);

    const span = document.createElement('span');
    span.textContent = cfg.label;

    const range = document.createElement('input');
    range.type = 'range';
    range.min = String(minCm);
    range.max = String(maxCm);
    range.step = '1';
    range.value = String(valCm);

    const num = document.createElement('input');
    num.type = 'number';
    num.min = String(minCm);
    num.max = String(maxCm);
    num.step = '1';
    num.value = String(valCm);
    num.dataset.axis = axis;

    const unit = document.createElement('span');
    unit.className = 'dim-unit';
    unit.textContent = 'cm';

    const applyCm = rawVal => {
      const clamped = Math.max(minCm, Math.min(maxCm, Math.round(Number(rawVal) || valCm)));
      item.userData.dims[axis] = Number((clamped / 100).toFixed(3));
      range.value = String(clamped);
      num.value = String(clamped);
      rebuildAndRefresh();
    };

    range.addEventListener('input', () => applyCm(range.value));
    range.addEventListener('change', () => recordHistory());

    num.addEventListener('input', () => {
      const parsed = Number(num.value);
      if (Number.isFinite(parsed) && parsed >= minCm && parsed <= maxCm) {
        item.userData.dims[axis] = Number((parsed / 100).toFixed(3));
        range.value = String(Math.round(parsed));
        rebuildAndRefresh();
      }
    });
    num.addEventListener('change', () => {
      applyCm(num.value);
      recordHistory();
    });

    field.append(span, range, num, unit);
    row.appendChild(field);
  });

  if (item.userData.elevatable) {
    const field = document.createElement('label');
    field.className = 'dim-field';
    const maxElevCm = Math.max(0, Math.round((getBounds().H - (item.userData.dims.h || 0.2)) * 100));
    const curCm = Math.round(item.position.y * 100);

    const span = document.createElement('span');
    span.textContent = 'Do chão';

    const range = document.createElement('input');
    range.type = 'range';
    range.min = '0';
    range.max = String(maxElevCm);
    range.step = '1';
    range.value = String(curCm);

    const num = document.createElement('input');
    num.type = 'number';
    num.min = '0';
    num.max = String(maxElevCm);
    num.step = '1';
    num.value = String(curCm);
    num.dataset.axis = 'y';

    const unit = document.createElement('span');
    unit.className = 'dim-unit';
    unit.textContent = 'cm';

    const applyY = rawVal => {
      const clamped = Math.max(0, Math.min(maxElevCm, Math.round(Number(rawVal) || 0)));
      item.position.y = Number((clamped / 100).toFixed(3));
      range.value = String(clamped);
      num.value = String(clamped);
      updateSelectionCoords();
    };

    range.addEventListener('input', () => applyY(range.value));
    range.addEventListener('change', () => recordHistory());
    num.addEventListener('input', () => {
      const parsed = Number(num.value);
      if (Number.isFinite(parsed) && parsed >= 0 && parsed <= maxElevCm) {
        item.position.y = Number((parsed / 100).toFixed(3));
        range.value = String(Math.round(parsed));
        updateSelectionCoords();
      }
    });
    num.addEventListener('change', () => {
      applyY(num.value);
      recordHistory();
    });

    field.append(span, range, num, unit);
    row.appendChild(field);
  }
}

function renderSelectedStyleControls(item) {
  const row = document.getElementById('sel-style-row');
  row.innerHTML = '';

  if (!item || item.userData.isCore) {
    row.classList.add('hidden');
    return;
  }

  const meta = getCatalogMeta(item.userData.type);
  if (!meta) {
    row.classList.add('hidden');
    return;
  }

  row.classList.remove('hidden');
  const style = item.userData.style || {
    color: meta.defaultColor || '#b68656',
    ledTop: false,
    ledBottom: false,
    ledColor: '#ffd9a0'
  };
  item.userData.style = style;

  const applyStyleChange = () => {
    rebuildCatalogItemGeometry(item, item.userData.type, item.userData.dims, item.userData.style);
    if (selectionBox) {
      scene.remove(selectionBox);
      selectionBox = new THREE.BoxHelper(item, 0x3b82f6);
      scene.add(selectionBox);
    }
    recordHistory();
  };

  const colGroup = document.createElement('div');
  colGroup.className = 'style-group';
  const colLabel = document.createElement('span');
  colLabel.textContent = 'Cor / Madeira:';
  const dotsWrap = document.createElement('div');
  dotsWrap.className = 'finish-dots';

  DECOR_FINISHES.forEach(fin => {
    const btn = document.createElement('button');
    btn.className = 'finish-dot' + (style.color.toLowerCase() === fin.hex.toLowerCase() ? ' active' : '');
    btn.style.background = fin.hex;
    btn.title = fin.name;
    btn.addEventListener('click', () => {
      style.color = fin.hex;
      dotsWrap.querySelectorAll('.finish-dot').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      applyStyleChange();
    });
    dotsWrap.appendChild(btn);
  });

  colGroup.append(colLabel, dotsWrap);
  row.appendChild(colGroup);

  if (meta.hasShelfLed) {
    const ledGroup = document.createElement('div');
    ledGroup.className = 'style-group';

    const mkCheck = (labelText, key) => {
      const lbl = document.createElement('label');
      lbl.className = 'led-pill';
      const chk = document.createElement('input');
      chk.type = 'checkbox';
      chk.checked = !!style[key];
      chk.addEventListener('change', () => {
        style[key] = chk.checked;
        applyStyleChange();
      });
      lbl.append(chk, document.createTextNode(labelText));
      return lbl;
    };

    ledGroup.append(mkCheck('LED embaixo', 'ledBottom'), mkCheck('LED em cima', 'ledTop'));

    const ledDots = document.createElement('div');
    ledDots.className = 'finish-dots';
    DECOR_LED_COLORS.forEach(lc => {
      const btn = document.createElement('button');
      btn.className = 'finish-dot' + (style.ledColor.toLowerCase() === lc.hex.toLowerCase() ? ' active' : '');
      btn.style.background = lc.hex;
      btn.title = `Cor do LED: ${lc.name}`;
      btn.addEventListener('click', () => {
        style.ledColor = lc.hex;
        if (!style.ledBottom && !style.ledTop) {
          style.ledBottom = true;
          const firstChk = ledGroup.querySelector('input[type="checkbox"]');
          if (firstChk) firstChk.checked = true;
        }
        ledDots.querySelectorAll('.finish-dot').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        applyStyleChange();
      });
      ledDots.appendChild(btn);
    });
    ledGroup.appendChild(ledDots);
    row.appendChild(ledGroup);
  }

  if (meta.hasBackLed) {
    const ledGroup = document.createElement('div');
    ledGroup.className = 'style-group';
    const lbl = document.createElement('label');
    lbl.className = 'led-pill';
    const chk = document.createElement('input');
    chk.type = 'checkbox';
    chk.checked = !!style.ledBottom;
    chk.addEventListener('change', () => {
      style.ledBottom = chk.checked;
      applyStyleChange();
    });
    lbl.append(chk, document.createTextNode('LED atrás'));
    ledGroup.appendChild(lbl);

    const ledDots = document.createElement('div');
    ledDots.className = 'finish-dots';
    DECOR_LED_COLORS.forEach(lc => {
      const btn = document.createElement('button');
      btn.className = 'finish-dot' + (style.ledColor.toLowerCase() === lc.hex.toLowerCase() ? ' active' : '');
      btn.style.background = lc.hex;
      btn.title = `Cor do LED: ${lc.name}`;
      btn.addEventListener('click', () => {
        style.ledColor = lc.hex;
        style.ledBottom = true;
        chk.checked = true;
        ledDots.querySelectorAll('.finish-dot').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        applyStyleChange();
      });
      ledDots.appendChild(btn);
    });
    ledGroup.appendChild(ledDots);
    row.appendChild(ledGroup);
  }

  if (meta.hasLightColor) {
    const lightGroup = document.createElement('div');
    lightGroup.className = 'style-group';
    const lbl = document.createElement('span');
    lbl.textContent = 'Luz:';
    const ledDots = document.createElement('div');
    ledDots.className = 'finish-dots';
    DECOR_LED_COLORS.forEach(lc => {
      const btn = document.createElement('button');
      btn.className = 'finish-dot' + (style.ledColor.toLowerCase() === lc.hex.toLowerCase() ? ' active' : '');
      btn.style.background = lc.hex;
      btn.title = `Cor da luz: ${lc.name}`;
      btn.addEventListener('click', () => {
        style.ledColor = lc.hex;
        ledDots.querySelectorAll('.finish-dot').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        applyStyleChange();
      });
      ledDots.appendChild(btn);
    });
    lightGroup.append(lbl, ledDots);
    row.appendChild(lightGroup);
  }
}

function selectItem(item) {
  selectedItem = item;
  if (selectionBox) {
    scene.remove(selectionBox);
    selectionBox = null;
  }
  if (!item) {
    document.getElementById('selection-bar').classList.add('hidden');
    document.getElementById('sel-dims-row').classList.add('hidden');
    document.getElementById('sel-style-row').classList.add('hidden');
    refreshSceneList();
    return;
  }

  selectionBox = new THREE.BoxHelper(item, 0x3b82f6);
  scene.add(selectionBox);

  const bar = document.getElementById('selection-bar');
  bar.classList.remove('hidden');
  document.getElementById('sel-name').textContent = item.userData.name;
  document.getElementById('btn-delete').classList.toggle('hidden', !!item.userData.isCore);
  document.getElementById('btn-hide-core').classList.toggle('hidden', !item.userData.isCore);

  renderSelectedDimControls(item);
  renderSelectedStyleControls(item);
  updateSelectionCoords();
  refreshSceneList();
}

function deselect() {
  selectItem(null);
}

function updateSelectionCoords() {
  if (!selectedItem) return;
  const b = getBounds();
  const x = selectedItem.position.x;
  const z = selectedItem.position.z;
  const distEsq = (x * 100).toFixed(0);
  const distDir = ((b.W - x) * 100).toFixed(0);
  const distTop = (z * 100).toFixed(0);
  document.getElementById('sel-coords').textContent =
    `Esq: ${distEsq}cm • Dir: ${distDir}cm • Cima: ${distTop}cm`;
  if (selectionBox) selectionBox.update();
}

function getPointerNDC(e) {
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
}

canvas.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  lerpingCam = false;
  if (isComparingOriginal) return;

  getPointerNDC(e);
  raycaster.setFromCamera(pointer, camera);
  const visibleItems = items.filter(it => it.visible);
  const hits = raycaster.intersectObjects(visibleItems, true);

  if (hits.length > 0) {
    const target = getTopFurniture(hits[0].object);
    if (target) {
      selectItem(target);
      dragPlane.constant = -target.position.y;
      if (raycaster.ray.intersectPlane(dragPlane, hitPoint)) {
        dragOffset.copy(target.position).sub(hitPoint);
        isDraggingItem = true;
        dragMoved = false;
        controls.enabled = false;
        canvas.classList.add('dragging');
      }
    }
  } else {
    deselect();
  }
});

canvas.addEventListener('pointermove', e => {
  if (!isDraggingItem || !selectedItem) return;
  getPointerNDC(e);
  raycaster.setFromCamera(pointer, camera);
  if (raycaster.ray.intersectPlane(dragPlane, hitPoint)) {
    const b = getBounds();
    const nx = Math.max(0.04, Math.min(b.W - 0.04, hitPoint.x + dragOffset.x));
    const nz = Math.max(0.04, Math.min(b.L - 0.04, hitPoint.z + dragOffset.z));
    if (Math.hypot(nx - selectedItem.position.x, nz - selectedItem.position.z) > 0.002) {
      dragMoved = true;
    }
    selectedItem.position.x = nx;
    selectedItem.position.z = nz;
    updateSelectionCoords();
  }
});

window.addEventListener('pointerup', () => {
  if (isDraggingItem) {
    isDraggingItem = false;
    controls.enabled = true;
    canvas.classList.remove('dragging');
    if (dragMoved) {
      recordHistory();
      dragMoved = false;
    }
  }
});

// Selection toolbar buttons
document.getElementById('btn-rot-left').addEventListener('click', () => {
  if (!selectedItem) return;
  selectedItem.rotation.y += Math.PI / 12;
  updateSelectionCoords();
  recordHistory();
});
document.getElementById('btn-rot-right').addEventListener('click', () => {
  if (!selectedItem) return;
  selectedItem.rotation.y -= Math.PI / 12;
  updateSelectionCoords();
  recordHistory();
});
document.getElementById('btn-rot-90').addEventListener('click', () => {
  if (!selectedItem) return;
  selectedItem.rotation.y -= Math.PI / 2;
  updateSelectionCoords();
  recordHistory();
});
document.getElementById('btn-hide-core').addEventListener('click', () => {
  if (!selectedItem || !selectedItem.userData.isCore) return;
  selectedItem.visible = false;
  deselect();
  recordHistory();
  refreshSceneList();
});
document.getElementById('btn-delete').addEventListener('click', () => {
  if (!selectedItem || selectedItem.userData.isCore) return;
  furnitureGroup.remove(selectedItem);
  const idx = items.indexOf(selectedItem);
  if (idx >= 0) items.splice(idx, 1);
  deselect();
  recordHistory();
});
document.getElementById('btn-deselect').addEventListener('click', deselect);

// --- HISTORY & COMPARE BUTTONS + SHORTCUTS ---
document.getElementById('btn-undo').addEventListener('click', undo);
document.getElementById('btn-redo').addEventListener('click', redo);
document.getElementById('btn-compare').addEventListener('click', toggleCompareOriginal);
document.getElementById('btn-exit-compare').addEventListener('click', toggleCompareOriginal);
document.getElementById('btn-restore-orig').addEventListener('click', restoreOriginalState);
document.getElementById('btn-ver-preview-orig').addEventListener('click', toggleCompareOriginal);
document.getElementById('btn-ver-restore-orig').addEventListener('click', restoreOriginalState);

window.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault();
    if (e.shiftKey) redo();
    else undo();
  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
    e.preventDefault();
    redo();
  }
});

// --- TOP VIEW CONTROLS ---
let autoCutaway = true;
let doorOpen = true;
let doorAngle = Math.PI * 0.46;

const btnCutaway = document.getElementById('btn-cutaway');
btnCutaway.addEventListener('click', () => {
  autoCutaway = !autoCutaway;
  btnCutaway.classList.toggle('active', autoCutaway);
});

const btnDoor = document.getElementById('btn-door');
btnDoor.addEventListener('click', () => {
  doorOpen = !doorOpen;
  btnDoor.textContent = doorOpen ? 'Porta: Aberta' : 'Porta: Fechada';
  btnDoor.classList.toggle('active', doorOpen);
});

const btnDims = document.getElementById('btn-dims');
btnDims.addEventListener('click', () => {
  room.dimsGroup.visible = !room.dimsGroup.visible;
  btnDims.classList.toggle('active', room.dimsGroup.visible);
});

// Export GLB
document.getElementById('btn-export').addEventListener('click', () => {
  const exporter = new GLTFExporter();
  const prevDims = room.dimsGroup.visible;
  room.dimsGroup.visible = false;
  if (selectionBox) selectionBox.visible = false;
  exporter.parse(
    scene,
    result => {
      room.dimsGroup.visible = prevDims;
      if (selectionBox) selectionBox.visible = true;
      const blob = new Blob([result], { type: 'model/gltf-binary' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${currentRoomKey}_3d.glb`;
      a.click();
      URL.revokeObjectURL(url);
    },
    err => console.error('GLB export error:', err),
    { binary: true }
  );
});

// --- SIDEBAR TABS ---
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(`tab-${tab.dataset.tab}`).classList.add('active');
  });
});

// --- DECOR CATALOG UI ---
const catalogGrid = document.getElementById('catalog-grid');
CATALOG.forEach(entry => {
  const btn = document.createElement('button');
  btn.className = 'cat-card';
  btn.innerHTML = `
    <span class="cat-icon">${entry.icon}</span>
    <span class="cat-title">${entry.title}</span>
    <span class="cat-dim">${entry.dim}</span>
  `;
  btn.addEventListener('click', () => {
    exitCompareIfNeeded();
    const obj = createCatalogItem(entry.type);
    const [x, z, rotY] = getRoomCfg().defaultPlacement(entry.type);
    addItem(obj, x, entry.defaultY, z, rotY);
    selectItem(obj);
    recordHistory();
  });
  catalogGrid.appendChild(btn);
});

// --- LIGHTING & LED ---
function applyLedState() {
  if (deskObj && deskObj.userData.setLed) {
    deskObj.userData.setLed(ledEnabled, ledColor);
  }
}

function applyLightingVisuals(preset) {
  document.querySelectorAll('#light-presets button').forEach(b => {
    b.classList.toggle('active', b.dataset.light === preset);
  });

  if (preset === 'day') {
    scene.background.set(0x161c26);
    hemiLight.intensity = 1.05;
    hemiLight.color.set(0xf8fafc);
    fillLight.intensity = 0.45;
    sunLight.intensity = 1.35;
    sunLight.color.set(0xfff7eb);
    ceilingPoint.intensity = 1.35;
    ceilingPoint.color.set(0xfff8ee);
    if (room && room.ceilingLamp) room.ceilingLamp.material.emissiveIntensity = 0.75;
    renderer.toneMappingExposure = 1.08;
  } else if (preset === 'sunset') {
    scene.background.set(0x191520);
    hemiLight.intensity = 0.62;
    hemiLight.color.set(0xfed7aa);
    fillLight.intensity = 0.25;
    sunLight.intensity = 1.25;
    sunLight.color.set(0xff9e5e);
    ceilingPoint.intensity = 0.85;
    ceilingPoint.color.set(0xffd2a6);
    if (room && room.ceilingLamp) room.ceilingLamp.material.emissiveIntensity = 0.55;
    renderer.toneMappingExposure = 1.02;
  } else if (preset === 'night') {
    scene.background.set(0x090c12);
    hemiLight.intensity = 0.28;
    hemiLight.color.set(0x475569);
    fillLight.intensity = 0.12;
    sunLight.intensity = 0.12;
    sunLight.color.set(0x60a5fa);
    ceilingPoint.intensity = 0.35;
    ceilingPoint.color.set(0xffc994);
    if (room && room.ceilingLamp) room.ceilingLamp.material.emissiveIntensity = 0.2;
    renderer.toneMappingExposure = 1.15;
  }
}

document.getElementById('chk-led').addEventListener('change', e => {
  exitCompareIfNeeded();
  ledEnabled = e.target.checked;
  applyLedState();
  recordHistory();
});

document.querySelectorAll('#led-colors button').forEach(btn => {
  btn.addEventListener('click', () => {
    exitCompareIfNeeded();
    document.querySelectorAll('#led-colors button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    ledColor = btn.dataset.color;
    ledEnabled = true;
    document.getElementById('chk-led').checked = true;
    applyLedState();
    recordHistory();
  });
});

document.querySelectorAll('#light-presets button').forEach(btn => {
  btn.addEventListener('click', () => {
    exitCompareIfNeeded();
    currentLighting = btn.dataset.light;
    applyLightingVisuals(currentLighting);
    if (currentLighting === 'night' && getRoomCfg().hasDeskLed) {
      ledEnabled = true;
      document.getElementById('chk-led').checked = true;
      applyLedState();
    }
    recordHistory();
  });
});

// --- WALL & FLOOR FINISHES ---
const WALL_PALETTE = [
  { name: 'Branco',    hex: '#f4f5f7' },
  { name: 'Off-white', hex: '#ece6db' },
  { name: 'Areia',     hex: '#d9cbb8' },
  { name: 'Cinza',     hex: '#c5cbd3' },
  { name: 'Grafite',   hex: '#3b4252' },
  { name: 'Sálvia',    hex: '#9bb0a0' },
  { name: 'Petróleo',  hex: '#2e5266' },
  { name: 'Terracota', hex: '#b5674f' }
];

function syncWallSwatchUI(wallsObj) {
  const accentHex = (wallsObj[selectedAccentWall] || '').toLowerCase();
  document.querySelectorAll('#wall-accent-swatches .swatch').forEach(b => {
    b.classList.toggle('active', b.dataset.hex === accentHex);
  });
  const vals = Object.values(wallsObj);
  const allSame = vals.length > 0 && vals.every(v => v.toLowerCase() === vals[0].toLowerCase());
  document.querySelectorAll('#wall-all-swatches .swatch').forEach(b => {
    b.classList.toggle('active', allSame && b.dataset.hex === vals[0].toLowerCase());
  });
}

function buildSwatches(containerId, onPick) {
  const el = document.getElementById(containerId);
  WALL_PALETTE.forEach((sw, i) => {
    const btn = document.createElement('button');
    btn.className = 'swatch' + (i === 0 ? ' active' : '');
    btn.dataset.hex = sw.hex.toLowerCase();
    btn.innerHTML = `<span class="swatch-box" style="background:${sw.hex}"></span><span>${sw.name}</span>`;
    btn.addEventListener('click', () => {
      exitCompareIfNeeded();
      onPick(sw.hex);
      syncWallSwatchUI(room.getWallColors());
      recordHistory();
    });
    el.appendChild(btn);
  });
}

buildSwatches('wall-all-swatches', hex => room.setAllWallsColor(hex));
buildSwatches('wall-accent-swatches', hex => room.setWallColor(selectedAccentWall, hex));

document.querySelectorAll('#floor-presets button').forEach(btn => {
  btn.addEventListener('click', () => {
    exitCompareIfNeeded();
    document.querySelectorAll('#floor-presets button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFloor = btn.dataset.floor;
    room.setFloorPreset(currentFloor);
    recordHistory();
  });
});

// --- PRESET VERSIONS SEED (BEDROOM 3 LAYOUT OPTIONS — NEVER OVERWRITES USER VERSIONS) ---
const BEDROOM_PRESET_VERSIONS = [
  {
    id: 'preset_br_op1',
    name: 'Opção 1 — Cabeceira Cima (2 Criados)',
    updatedAt: Date.now() - 2000,
    state: {
      walls: { north: '#ece6db', south: '#f4f5f7', west: '#f4f5f7', east: '#f4f5f7' },
      floor: 'tile-beige',
      lighting: 'day',
      ledEnabled: false,
      ledColor: '#ff9b42',
      items: [
        { id: 'br-bed',        type: 'br-bed',        isCore: true, hidden: false, x: 1.335, y: 0,    z: 1.03,  rotY: 0 },
        { id: 'br-wardrobe',   type: 'br-wardrobe',   isCore: true, hidden: false, x: 1.91,  y: 0,    z: 2.815, rotY: Math.PI },
        { id: 'br-step-shelf', type: 'br-step-shelf', isCore: true, hidden: false, x: 0.155, y: 1.46, z: 0.90,  rotY: Math.PI / 2 },
        { id: 'br-posters-3',  type: 'br-posters-3',  isCore: true, hidden: false, x: 0.02,  y: 1.32, z: 1.94,  rotY: Math.PI / 2 },
        { id: 'br-shoe-1',     type: 'br-shoe-1',     isCore: true, hidden: true,  x: 0.17,  y: 0,    z: 1.98,  rotY: Math.PI / 2 },
        { id: 'br-shoe-2',     type: 'br-shoe-2',     isCore: true, hidden: true,  x: 2.50,  y: 0,    z: 0.17,  rotY: 0 },
        { id: 'op1-hb',    type: 'headboard',  isCore: false, hidden: false, x: 1.335, y: 0,    z: 0.045, rotY: 0,           dims: { w: 2.60, h: 1.15, d: 0.07 }, style: { color: '#d6cbb8', ledTop: false, ledBottom: true,  ledColor: '#ff9b42' } },
        { id: 'op1-ns-l',  type: 'nightstand', isCore: false, hidden: false, x: 0.21,  y: 0,    z: 0.27,  rotY: 0,           dims: { w: 0.38, h: 0.56, d: 0.35 }, style: { color: '#b68656', ledTop: false, ledBottom: false, ledColor: '#ffd9a0' } },
        { id: 'op1-ns-r',  type: 'nightstand', isCore: false, hidden: false, x: 2.46,  y: 0,    z: 0.27,  rotY: 0,           dims: { w: 0.38, h: 0.56, d: 0.35 }, style: { color: '#b68656', ledTop: false, ledBottom: false, ledColor: '#ffd9a0' } },
        { id: 'op1-lp-l',  type: 'desk_lamp',  isCore: false, hidden: false, x: 0.21,  y: 0.56, z: 0.26,  rotY: 0,           dims: { w: 0.16, h: 0.38, d: 0.16 }, style: { color: '#1e222a', ledTop: false, ledBottom: false, ledColor: '#ffd9a0' } },
        { id: 'op1-lp-r',  type: 'desk_lamp',  isCore: false, hidden: false, x: 2.46,  y: 0.56, z: 0.26,  rotY: 0,           dims: { w: 0.16, h: 0.38, d: 0.16 }, style: { color: '#1e222a', ledTop: false, ledBottom: false, ledColor: '#ffd9a0' } },
        { id: 'op1-curt',  type: 'curtain',    isCore: false, hidden: false, x: 2.60,  y: 0,    z: 1.46,  rotY: -Math.PI/2,  dims: { w: 1.90, h: 2.52, d: 0.12 }, style: { color: '#d6cbb8', ledTop: false, ledBottom: false, ledColor: '#ffd9a0' } },
        { id: 'op1-rug',   type: 'rug',        isCore: false, hidden: false, x: 1.335, y: 0,    z: 1.72,  rotY: 0,           dims: { w: 2.00, h: 0.01, d: 1.40 }, style: { color: '#d6cbb8', ledTop: false, ledBottom: false, ledColor: '#ffd9a0' } }
      ]
    }
  },
  {
    id: 'preset_br_op2',
    name: 'Opção 2 — Cabeceira Janela (Feng Shui)',
    updatedAt: Date.now() - 1000,
    state: {
      walls: { north: '#ece6db', south: '#f4f5f7', west: '#f4f5f7', east: '#f4f5f7' },
      floor: 'tile-beige',
      lighting: 'day',
      ledEnabled: false,
      ledColor: '#ff9b42',
      items: [
        { id: 'br-bed',        type: 'br-bed',        isCore: true, hidden: false, x: 1.56,  y: 0,    z: 0.91,  rotY: -Math.PI / 2 },
        { id: 'br-wardrobe',   type: 'br-wardrobe',   isCore: true, hidden: false, x: 1.91,  y: 0,    z: 2.815, rotY: Math.PI },
        { id: 'br-step-shelf', type: 'br-step-shelf', isCore: true, hidden: false, x: 0.155, y: 1.46, z: 0.76,  rotY: Math.PI / 2 },
        { id: 'br-posters-3',  type: 'br-posters-3',  isCore: true, hidden: false, x: 0.02,  y: 1.32, z: 1.90,  rotY: Math.PI / 2 },
        { id: 'br-shoe-1',     type: 'br-shoe-1',     isCore: true, hidden: true,  x: 0.17,  y: 0,    z: 1.98,  rotY: Math.PI / 2 },
        { id: 'br-shoe-2',     type: 'br-shoe-2',     isCore: true, hidden: true,  x: 2.50,  y: 0,    z: 0.17,  rotY: 0 },
        { id: 'op2-curt',  type: 'curtain',    isCore: false, hidden: false, x: 2.61,  y: 0,    z: 1.46,  rotY: -Math.PI/2,  dims: { w: 1.95, h: 2.52, d: 0.12 }, style: { color: '#d6cbb8', ledTop: false, ledBottom: false, ledColor: '#ffd9a0' } },
        { id: 'op2-hb',    type: 'headboard',  isCore: false, hidden: false, x: 2.54,  y: 0,    z: 0.91,  rotY: -Math.PI/2,  dims: { w: 1.82, h: 0.95, d: 0.07 }, style: { color: '#d6cbb8', ledTop: false, ledBottom: true,  ledColor: '#ff9b42' } },
        { id: 'op2-ns',    type: 'nightstand', isCore: false, hidden: false, x: 2.38,  y: 0,    z: 2.06,  rotY: -Math.PI/2,  dims: { w: 0.42, h: 0.56, d: 0.36 }, style: { color: '#b68656', ledTop: false, ledBottom: false, ledColor: '#ffd9a0' } },
        { id: 'op2-lp',    type: 'desk_lamp',  isCore: false, hidden: false, x: 2.38,  y: 0.56, z: 2.06,  rotY: -Math.PI/2,  dims: { w: 0.16, h: 0.38, d: 0.16 }, style: { color: '#1e222a', ledTop: false, ledBottom: false, ledColor: '#ffd9a0' } },
        { id: 'op2-rip',   type: 'ripado',     isCore: false, hidden: false, x: 1.56,  y: 0.65, z: 0.03,  rotY: 0,           dims: { w: 1.90, h: 0.90, d: 0.04 }, style: { color: '#b68656', ledTop: false, ledBottom: false, ledColor: '#ffd9a0' } },
        { id: 'op2-rug',   type: 'rug',        isCore: false, hidden: false, x: 1.30,  y: 0,    z: 1.70,  rotY: 0,           dims: { w: 1.70, h: 0.01, d: 1.30 }, style: { color: '#d6cbb8', ledTop: false, ledBottom: false, ledColor: '#ffd9a0' } }
      ]
    }
  },
  {
    id: 'preset_br_op3',
    name: 'Opção 3 — Guarda-Roupa Cima + Cama Fundo',
    updatedAt: Date.now(),
    state: {
      walls: { north: '#f4f5f7', south: '#ece6db', west: '#f4f5f7', east: '#f4f5f7' },
      floor: 'tile-beige',
      lighting: 'day',
      ledEnabled: false,
      ledColor: '#ff9b42',
      items: [
        { id: 'br-bed',        type: 'br-bed',        isCore: true, hidden: false, x: 1.75,  y: 0,    z: 2.07,  rotY: Math.PI },
        { id: 'br-wardrobe',   type: 'br-wardrobe',   isCore: true, hidden: false, x: 1.91,  y: 0,    z: 0.285, rotY: 0 },
        { id: 'br-step-shelf', type: 'br-step-shelf', isCore: true, hidden: false, x: 0.155, y: 1.46, z: 1.35,  rotY: Math.PI / 2 },
        { id: 'br-posters-3',  type: 'br-posters-3',  isCore: true, hidden: false, x: 0.02,  y: 1.32, z: 0.42,  rotY: Math.PI / 2 },
        { id: 'br-shoe-1',     type: 'br-shoe-1',     isCore: true, hidden: true,  x: 0.17,  y: 0,    z: 1.98,  rotY: Math.PI / 2 },
        { id: 'br-shoe-2',     type: 'br-shoe-2',     isCore: true, hidden: true,  x: 2.50,  y: 0,    z: 0.17,  rotY: 0 },
        { id: 'op3-hb',    type: 'headboard',    isCore: false, hidden: false, x: 1.75,  y: 0,    z: 3.055, rotY: Math.PI,     dims: { w: 1.80, h: 1.15, d: 0.07 }, style: { color: '#d6cbb8', ledTop: false, ledBottom: true,  ledColor: '#ff9b42' } },
        { id: 'op3-cab',   type: 'cabinet',      isCore: false, hidden: false, x: 0.56,  y: 0,    z: 0.23,  rotY: 0,           dims: { w: 1.00, h: 0.78, d: 0.40 }, style: { color: '#f1f5f9', ledTop: false, ledBottom: false, ledColor: '#ffd9a0' } },
        { id: 'op3-mir',   type: 'mirror_round', isCore: false, hidden: false, x: 0.56,  y: 1.06, z: 0.02,  rotY: 0,           dims: { w: 0.65, h: 0.65, d: 0.03 }, style: { color: '#1e222a', ledTop: false, ledBottom: true,  ledColor: '#ff9b42' } },
        { id: 'op3-lp',    type: 'desk_lamp',    isCore: false, hidden: false, x: 0.22,  y: 0.78, z: 0.24,  rotY: 0,           dims: { w: 0.16, h: 0.38, d: 0.16 }, style: { color: '#1e222a', ledTop: false, ledBottom: false, ledColor: '#ffd9a0' } },
        { id: 'op3-curt',  type: 'curtain',      isCore: false, hidden: false, x: 2.60,  y: 0,    z: 1.50,  rotY: -Math.PI/2,  dims: { w: 1.85, h: 2.52, d: 0.12 }, style: { color: '#d6cbb8', ledTop: false, ledBottom: false, ledColor: '#ffd9a0' } },
        { id: 'op3-rug',   type: 'rug',          isCore: false, hidden: false, x: 1.40,  y: 0,    z: 1.25,  rotY: 0,           dims: { w: 1.90, h: 0.01, d: 1.20 }, style: { color: '#d6cbb8', ledTop: false, ledBottom: false, ledColor: '#ffd9a0' } }
      ]
    }
  }
];

function seedBedroomPresetsIfNeeded() {
  try {
    const key = ROOM_CONFIGS.bedroom.versionsKey;
    const existing = JSON.parse(localStorage.getItem(key) || '[]');
    const existingIds = new Set(existing.map(v => v.id));
    let changed = false;
    // Append any missing preset versions (never overwrite user edits!)
    BEDROOM_PRESET_VERSIONS.forEach(pv => {
      if (!existingIds.has(pv.id)) {
        existing.push(pv);
        changed = true;
      }
    });
    if (changed) {
      localStorage.setItem(key, JSON.stringify(existing));
    }
  } catch { /* ignore */ }
}

// --- NAMED VERSIONS (PER-ROOM, NEVER OVERWRITES ORIGINAL) ---
function loadSavedVersions() {
  try {
    const raw = localStorage.getItem(getRoomCfg().versionsKey);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function persistSavedVersions(list) {
  localStorage.setItem(getRoomCfg().versionsKey, JSON.stringify(list));
}

function updateActiveVersionPill(label) {
  activeVersionLabel = label;
  document.getElementById('active-version-pill').innerHTML = `Editando: <strong>${label}</strong>`;
}

function formatDateShort(ts) {
  const d = new Date(ts);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' ' +
         d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function renderVersionsList() {
  const list = loadSavedVersions();
  document.getElementById('versions-count').textContent = String(list.length);
  const container = document.getElementById('versions-list');
  container.innerHTML = '';

  if (list.length === 0) {
    container.innerHTML = `<div class="empty-versions">Nenhuma versão salva para <strong>${getRoomCfg().label}</strong>.<br/>Faça alterações e salve uma versão acima para comparar ideias sem perder o original.</div>`;
    return;
  }

  list.forEach(ver => {
    const decorCount = ver.state.items.filter(i => !i.isCore).length;
    const card = document.createElement('div');
    card.className = 'version-card' + (activeVersionId === ver.id ? ' active-ver' : '');
    card.innerHTML = `
      <div class="vc-head">
        <strong>${ver.name}</strong>
        ${activeVersionId === ver.id ? '<span class="vc-badge blue">Aberta</span>' : ''}
      </div>
      <div class="vc-meta">${formatDateShort(ver.updatedAt)} • ${decorCount} item${decorCount === 1 ? '' : 's'} de decor • Luz: ${ver.state.lighting}</div>
      <div class="vc-actions">
        <button class="primary" data-act="load">Abrir</button>
        <button data-act="overwrite" title="Atualizar esta versão com o estado atual">Atualizar</button>
        <button class="danger" data-act="delete" title="Excluir versão">✕</button>
      </div>
    `;

    card.querySelector('[data-act="load"]').addEventListener('click', () => {
      exitCompareIfNeeded();
      deselect();
      applyState(cloneState(ver.state));
      activeVersionId = ver.id;
      updateActiveVersionPill(ver.name);
      recordHistory();
      renderVersionsList();
    });

    card.querySelector('[data-act="overwrite"]').addEventListener('click', () => {
      exitCompareIfNeeded();
      const all = loadSavedVersions();
      const target = all.find(v => v.id === ver.id);
      if (target) {
        target.state = captureState();
        target.updatedAt = Date.now();
        persistSavedVersions(all);
        activeVersionId = ver.id;
        updateActiveVersionPill(ver.name);
        renderVersionsList();
      }
    });

    card.querySelector('[data-act="delete"]').addEventListener('click', () => {
      const filtered = loadSavedVersions().filter(v => v.id !== ver.id);
      persistSavedVersions(filtered);
      if (activeVersionId === ver.id) {
        activeVersionId = null;
        updateActiveVersionPill('Rascunho atual');
      }
      renderVersionsList();
    });

    container.appendChild(card);
  });
}

document.getElementById('btn-save-new-version').addEventListener('click', () => {
  exitCompareIfNeeded();
  const input = document.getElementById('input-version-name');
  const all = loadSavedVersions();
  const name = input.value.trim() || `Versão ${all.length + 1}`;
  const newVer = {
    id: 'ver_' + Date.now(),
    name,
    updatedAt: Date.now(),
    state: captureState()
  };
  all.unshift(newVer);
  persistSavedVersions(all);
  input.value = '';
  activeVersionId = newVer.id;
  updateActiveVersionPill(name);
  renderVersionsList();
});

document.getElementById('input-version-name').addEventListener('keydown', e => {
  if (e.key === 'Enter') document.getElementById('btn-save-new-version').click();
});

document.getElementById('btn-export-versions').addEventListener('click', () => {
  const payload = {
    room: currentRoomKey,
    exportedAt: new Date().toISOString(),
    original: ORIGINAL_STATE,
    versions: loadSavedVersions()
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${currentRoomKey}_versoes.json`;
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById('btn-import-versions').addEventListener('click', () => {
  document.getElementById('file-import-versions').click();
});

document.getElementById('file-import-versions').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      const imported = Array.isArray(parsed.versions) ? parsed.versions : [];
      if (imported.length > 0) {
        const existing = loadSavedVersions();
        const merged = [...imported, ...existing.filter(e => !imported.some(i => i.id === e.id))];
        persistSavedVersions(merged);
        renderVersionsList();
      }
    } catch (err) {
      console.error('Erro ao importar versões:', err);
    }
    e.target.value = '';
  };
  reader.readAsText(file);
});

// --- SCENE ITEMS LIST ---
function refreshSceneList() {
  const list = document.getElementById('scene-list');
  list.innerHTML = '';
  if (items.length === 0) {
    list.innerHTML = '<div class="empty-versions">Nenhum móvel neste cômodo ainda.<br/>Adicione móveis na aba <strong>Decorar</strong> ou envie medidas/fotos dos móveis atuais!</div>';
    return;
  }
  items.forEach(item => {
    const row = document.createElement('div');
    const isHidden = !item.visible;
    row.className = 'scene-item' + (selectedItem === item ? ' active' : '') + (isHidden ? ' is-hidden' : '');
    row.innerHTML = `
      <span class="si-name">${item.userData.name}</span>
      <span class="si-right">
        ${item.userData.isCore ? `<button class="si-toggle">${isHidden ? 'Mostrar' : 'Ocultar'}</button>` : ''}
        <span class="si-tag">${isHidden ? 'Oculto' : (item.userData.isCore ? 'Atual' : 'Decor')}</span>
      </span>
    `;
    const toggleBtn = row.querySelector('.si-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', ev => {
        ev.stopPropagation();
        exitCompareIfNeeded();
        item.visible = !item.visible;
        if (!item.visible && selectedItem === item) deselect();
        recordHistory();
        refreshSceneList();
      });
    }
    row.addEventListener('click', () => {
      if (!isComparingOriginal && item.visible) selectItem(item);
    });
    list.appendChild(row);
  });
}

// --- RESIZE & RENDER LOOP ---
function onResize() {
  const wrap = document.getElementById('viewport-wrap');
  const w = wrap.clientWidth;
  const h = wrap.clientHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}
window.addEventListener('resize', onResize);

// --- INIT ---
seedBedroomPresetsIfNeeded();
let initialRoom = 'office';
try {
  const last = localStorage.getItem('decoration3d_last_room');
  if (last && ROOM_CONFIGS[last]) initialRoom = last;
} catch { /* ignore */ }
mountRoom(initialRoom, true);
onResize();

function animate() {
  requestAnimationFrame(animate);

  if (lerpingCam) {
    camera.position.lerp(targetCamPos, 0.1);
    controls.target.lerp(targetLookAt, 0.1);
    if (camera.position.distanceTo(targetCamPos) < 0.02) lerpingCam = false;
  }

  if (room && room.doorPivot) {
    const targetDoor = doorOpen ? (room.doorOpenAngle ?? Math.PI * 0.46) : 0;
    doorAngle += (targetDoor - doorAngle) * 0.12;
    room.doorPivot.rotation.y = doorAngle;
  }

  if (room) {
    room.updateCutaway(camera.position, autoCutaway, camPreset === 'top');
  }

  controls.update();
  renderer.render(scene, camera);
}

animate();
