import * as THREE from 'three';
import {
  createTileFloorTexture,
  createWoodFloorTexture,
  createConcreteFloorTexture,
  createDimensionSprite
} from './textures.js';

export const ROOM = {
  W: 2.41,          // X: wall-to-wall (2.39 clear between 1cm baseboards)
  L: 3.10,          // Z: wall-to-wall (3.08 clear between 1cm baseboards)
  H: 2.55,          // Y: ceiling height
  wallT: 0.10,      // Architectural wall thickness outward
  bbD: 0.01,        // Baseboard depth (1 cm inward)
  bbH: 0.075,       // Baseboard height (7.5 cm)
  winLeft: 0.45,    // North wall left pier
  winW: 1.40,       // Window width (0.45 + 1.40 + 0.56 = 2.41)
  winRight: 0.56,   // North wall right pier
  winSill: 0.99,    // Window sill height
  winH: 1.18,       // Window height (top at 2.17 m)
  eastWall: 2.25,   // 2.24 from north baseboard + 0.01 north baseboard
  doorH: 2.10,      // Door height
  doorLeaf: 0.74,   // Leaves 1.65 m clear along south baseboard
  freeSouthClear: 1.65
};
ROOM.winX1 = ROOM.winLeft;
ROOM.winX2 = ROOM.winLeft + ROOM.winW;
ROOM.winTop = ROOM.winSill + ROOM.winH;
ROOM.doorW = ROOM.L - ROOM.eastWall;

export function buildRoom(scene) {
  const root = new THREE.Group();
  root.name = 'RoomArchitecture';
  scene.add(root);

  // Floor materials cache
  const floorTextures = {
    'tile-beige': { map: createTileFloorTexture(), roughness: 0.35, metalness: 0.04 },
    'wood-light': { map: createWoodFloorTexture('#d5b58a', '#b69062'), roughness: 0.48, metalness: 0.02 },
    'wood-oak':   { map: createWoodFloorTexture('#a8794b', '#7d542d'), roughness: 0.52, metalness: 0.02 },
    'concrete':   { map: createConcreteFloorTexture(), roughness: 0.72, metalness: 0.05 }
  };

  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTextures['tile-beige'].map,
    roughness: 0.35,
    metalness: 0.04
  });

  // Floor mesh
  const floorGeo = new THREE.BoxGeometry(ROOM.W + ROOM.wallT * 2, 0.06, ROOM.L + ROOM.wallT * 2);
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.position.set(ROOM.W / 2, -0.03, ROOM.L / 2);
  floorMesh.receiveShadow = true;
  floorMesh.name = 'Floor';
  root.add(floorMesh);

  // Individual wall materials so user can paint accent walls independently
  const wallMaterials = {
    north: new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.88 }),
    south: new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.88 }),
    west:  new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.88 }),
    east:  new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.88 })
  };

  const bbMat = new THREE.MeshStandardMaterial({ color: 0xcabfaf, roughness: 0.45 });
  const alumMat = new THREE.MeshStandardMaterial({ color: 0xc2c7cc, roughness: 0.32, metalness: 0.55 });
  const louverMat = new THREE.MeshStandardMaterial({ color: 0xd5d9de, roughness: 0.38, metalness: 0.42 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xbfe7ff,
    transparent: true,
    opacity: 0.28,
    roughness: 0.08,
    metalness: 0.1
  });
  const doorWoodMat = new THREE.MeshStandardMaterial({ color: 0xe9e6e0, roughness: 0.55 });
  const doorFrameMat = new THREE.MeshStandardMaterial({ color: 0xdad5cc, roughness: 0.55 });
  const handleMat = new THREE.MeshStandardMaterial({ color: 0xb0b7c0, roughness: 0.25, metalness: 0.85 });

  function addBox(parent, w, h, d, x, y, z, mat, castShadow = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = castShadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  // Wall groups for auto-cutaway
  const wallGroups = {
    north: new THREE.Group(),
    south: new THREE.Group(),
    west:  new THREE.Group(),
    east:  new THREE.Group()
  };
  Object.entries(wallGroups).forEach(([k, g]) => {
    g.name = `Wall_${k}`;
    root.add(g);
  });

  const T = ROOM.wallT;
  const W = ROOM.W;
  const L = ROOM.L;
  const H = ROOM.H;

  // --- NORTH WALL (z = 0, extends outward to -T) with Window ---
  const nG = wallGroups.north;
  // Left pier (0 -> 0.45)
  addBox(nG, ROOM.winLeft + T, H, T, (ROOM.winLeft - T) / 2, H / 2, -T / 2, wallMaterials.north);
  // Right pier (1.85 -> 2.41)
  addBox(nG, ROOM.winRight + T, H, T, ROOM.winX2 + (ROOM.winRight + T) / 2, H / 2, -T / 2, wallMaterials.north);
  // Below window (0.45 -> 1.85, y: 0 -> 0.99)
  addBox(nG, ROOM.winW, ROOM.winSill, T, ROOM.winX1 + ROOM.winW / 2, ROOM.winSill / 2, -T / 2, wallMaterials.north);
  // Above window (0.45 -> 1.85, y: 2.17 -> 2.55)
  const headerH = H - ROOM.winTop;
  addBox(nG, ROOM.winW, headerH, T, ROOM.winX1 + ROOM.winW / 2, ROOM.winTop + headerH / 2, -T / 2, wallMaterials.north);

  // Window aluminum frame & louvered panels (veneziana from photos!)
  const winCenter = ROOM.winX1 + ROOM.winW / 2;
  const winMidY = ROOM.winSill + ROOM.winH / 2;
  const fThick = 0.045;
  addBox(nG, ROOM.winW, fThick, 0.08, winCenter, ROOM.winSill + fThick / 2, -0.04, alumMat);
  addBox(nG, ROOM.winW, fThick, 0.08, winCenter, ROOM.winTop - fThick / 2, -0.04, alumMat);
  addBox(nG, fThick, ROOM.winH, 0.08, ROOM.winX1 + fThick / 2, winMidY, -0.04, alumMat);
  addBox(nG, fThick, ROOM.winH, 0.08, ROOM.winX2 - fThick / 2, winMidY, -0.04, alumMat);
  // Center vertical mullion
  addBox(nG, 0.035, ROOM.winH - fThick * 2, 0.06, winCenter, winMidY, -0.04, alumMat);
  // Left glass pane (open sliding part visible in photo 2)
  addBox(nG, ROOM.winW / 2 - fThick, ROOM.winH - fThick * 2, 0.01, ROOM.winX1 + ROOM.winW * 0.25, winMidY, -0.05, glassMat, false);
  // Right louvered veneziana slats (visible in photos 1-3)
  const slatCount = 16;
  const innerH = ROOM.winH - fThick * 2;
  for (let i = 0; i < slatCount; i++) {
    const sy = ROOM.winSill + fThick + (i + 0.5) * (innerH / slatCount);
    const slat = new THREE.Mesh(
      new THREE.BoxGeometry(ROOM.winW / 2 - fThick, 0.045, 0.012),
      louverMat
    );
    slat.position.set(ROOM.winX1 + ROOM.winW * 0.75, sy, -0.035);
    slat.rotation.x = 0.35;
    slat.castShadow = true;
    nG.add(slat);
  }
  // Power outlet on North wall (visible on left side of Photo 1)
  addBox(nG, 0.075, 0.115, 0.015, 1.35, 0.34, 0.008, new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }), false);

  // North baseboard (1 cm deep, 7.5 cm tall)
  addBox(nG, W, ROOM.bbH, ROOM.bbD, W / 2, ROOM.bbH / 2, ROOM.bbD / 2, bbMat, false);

  // --- WEST WALL (x = 0, extends outward to -T) ---
  const wG = wallGroups.west;
  addBox(wG, T, H, L + T * 2, -T / 2, H / 2, L / 2, wallMaterials.west);
  addBox(wG, ROOM.bbD, ROOM.bbH, L, ROOM.bbD / 2, ROOM.bbH / 2, L / 2, bbMat, false);

  // --- EAST WALL (x = W, extends outward to W + T) with Door ---
  const eG = wallGroups.east;
  // Main wall segment (z: 0 -> 2.25)
  addBox(eG, T, H, ROOM.eastWall + T, W + T / 2, H / 2, (ROOM.eastWall - T) / 2, wallMaterials.east);
  // Door header (z: 2.25 -> 3.10, y: 2.10 -> 2.55)
  const dHeadH = H - ROOM.doorH;
  addBox(eG, T, dHeadH, ROOM.doorW + T, W + T / 2, ROOM.doorH + dHeadH / 2, ROOM.eastWall + (ROOM.doorW + T) / 2, wallMaterials.east);
  // Door jambs
  addBox(eG, 0.11, ROOM.doorH, 0.04, W + 0.05, ROOM.doorH / 2, ROOM.eastWall + 0.02, doorFrameMat);
  addBox(eG, 0.11, 0.04, ROOM.doorW, W + 0.05, ROOM.doorH - 0.02, ROOM.eastWall + ROOM.doorW / 2, doorFrameMat);
  addBox(eG, 0.11, ROOM.doorH, 0.04, W + 0.05, ROOM.doorH / 2, L - 0.02, doorFrameMat);
  // Light switch next to door (visible in Photo 4!)
  addBox(eG, 0.015, 0.115, 0.075, W - 0.008, 1.15, 2.02, new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }), false);
  // East baseboard (stops at door frame)
  addBox(eG, ROOM.bbD, ROOM.bbH, ROOM.eastWall, W - ROOM.bbD / 2, ROOM.bbH / 2, ROOM.eastWall / 2, bbMat, false);

  // --- SOUTH WALL (z = L, extends outward to L + T) ---
  const sG = wallGroups.south;
  addBox(sG, W + T * 2, H, T, W / 2, H / 2, L + T / 2, wallMaterials.south);
  addBox(sG, W, ROOM.bbH, ROOM.bbD, W / 2, ROOM.bbH / 2, L - ROOM.bbD / 2, bbMat, false);

  // --- ANIMATED DOOR LEAF (hinged at South-East corner, swings inward toward South wall) ---
  const doorPivot = new THREE.Group();
  doorPivot.position.set(W - 0.01, 0, L - 0.04);
  doorPivot.name = 'DoorPivot';
  root.add(doorPivot);

  const leafMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.038, ROOM.doorH - 0.02, ROOM.doorLeaf),
    doorWoodMat
  );
  leafMesh.position.set(0, (ROOM.doorH - 0.02) / 2, -ROOM.doorLeaf / 2);
  leafMesh.castShadow = true;
  leafMesh.receiveShadow = true;
  doorPivot.add(leafMesh);

  // Door handle
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.11), handleMat);
  handle.position.set(0, 1.02, -ROOM.doorLeaf + 0.08);
  doorPivot.add(handle);

  // Door swing arc indicator on floor
  const arcPts = [];
  for (let i = 0; i <= 32; i++) {
    const a = (Math.PI / 2) * (i / 32);
    arcPts.push(new THREE.Vector3(
      W - 0.01 - Math.sin(a) * ROOM.doorLeaf,
      0.005,
      L - 0.04 - Math.cos(a) * ROOM.doorLeaf
    ));
  }
  const arcGeo = new THREE.BufferGeometry().setFromPoints(arcPts);
  const arcLine = new THREE.Line(
    arcGeo,
    new THREE.LineDashedMaterial({ color: 0xf59e0b, dashSize: 0.05, gapSize: 0.04, transparent: true, opacity: 0.75 })
  );
  arcLine.computeLineDistances();
  root.add(arcLine);

  // --- FLOATING DIMENSION SPRITES (toggleable, default off for clean 3D look) ---
  const dimsGroup = new THREE.Group();
  dimsGroup.name = 'DimensionLabels';
  dimsGroup.visible = false;
  root.add(dimsGroup);

  const dimSpecs = [
    { text: '2,41 m (2,39 útil)', pos: [W / 2, H + 0.14, 0.02] },
    { text: 'Janela 1,40 × 1,18 m', pos: [winCenter, winMidY + 0.10, 0.08], accent: true },
    { text: 'Peitoril 0,99 m', pos: [winCenter, 0.50, 0.08] },
    { text: '3,10 m', pos: [0.06, 0.26, L * 0.62] },
    { text: '2,25 m', pos: [W - 0.06, H * 0.72, ROOM.eastWall / 2] },
    { text: 'H: 2,55 m', pos: [0.16, H * 0.90, 0.08] },
    { text: '1,65 m livres', pos: [0.84, 0.24, L - 0.18] }
  ];
  dimSpecs.forEach(d => {
    const sp = createDimensionSprite(d.text, d.accent);
    sp.position.set(...d.pos);
    dimsGroup.add(sp);
  });

  // --- CEILING LAMP (subtle modern flush LED panel) ---
  const ceilingLamp = new THREE.Mesh(
    new THREE.BoxGeometry(0.40, 0.025, 0.40),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff8e7, emissiveIntensity: 0.7 })
  );
  ceilingLamp.position.set(W / 2, H - 0.015, L / 2);
  root.add(ceilingLamp);

  // Public helpers
  function setAllWallsColor(hex) {
    Object.values(wallMaterials).forEach(m => m.color.set(hex));
  }

  function setWallColor(side, hex) {
    if (wallMaterials[side]) wallMaterials[side].color.set(hex);
  }

  function getWallColors() {
    return {
      north: '#' + wallMaterials.north.color.getHexString(),
      south: '#' + wallMaterials.south.color.getHexString(),
      west:  '#' + wallMaterials.west.color.getHexString(),
      east:  '#' + wallMaterials.east.color.getHexString()
    };
  }

  function setFloorPreset(presetKey) {
    const p = floorTextures[presetKey];
    if (!p) return;
    floorMat.map = p.map;
    floorMat.roughness = p.roughness;
    floorMat.metalness = p.metalness;
    floorMat.needsUpdate = true;
  }

  function updateCutaway(cameraPos, enabled, isTopDown = false) {
    if (isTopDown) {
      Object.values(wallGroups).forEach(g => { g.visible = true; g.scale.y = 0.22; });
      ceilingLamp.visible = false;
      return;
    }
    ceilingLamp.visible = true;
    if (!enabled) {
      Object.values(wallGroups).forEach(g => { g.visible = true; g.scale.y = 1; });
      return;
    }
    const cx = W / 2, cz = L / 2;
    const dx = cameraPos.x - cx;
    const dz = cameraPos.z - cz;

    // Show walls opposite the camera at full height; cut away near walls
    wallGroups.north.scale.y = dz < -0.55 ? 0.06 : 1;
    wallGroups.south.scale.y = dz > 0.55 ? 0.06 : 1;
    wallGroups.west.scale.y  = dx < -0.55 ? 0.06 : 1;
    wallGroups.east.scale.y  = dx > 0.55 ? 0.06 : 1;
  }

  return {
    root,
    doorPivot,
    doorOpenAngle: Math.PI * 0.46,
    dimsGroup,
    ceilingLamp,
    bounds: { W: ROOM.W, L: ROOM.L, H: ROOM.H },
    hasDoor: true,
    setAllWallsColor,
    setWallColor,
    getWallColors,
    setFloorPreset,
    updateCutaway
  };
}

// --- LIVING ROOM (SALA DE ESTAR) ---
export const LIVING_ROOM = {
  W: 6.28,          // X: 4.50 main + 1.78 right wing (6.26 clear between baseboards)
  mainW: 4.50,      // Main living room width (4.49 clear)
  rightW: 1.78,     // Right wing width (1.77 clear)
  L: 2.39,          // Z: 2.39 wall-to-wall (2.37 clear = 1.50 divider + 0.89 corridor!)
  H: 2.55,          // Ceiling height
  wallT: 0.12,      // Wall thickness
  bbD: 0.01,        // Baseboard depth (1 cm)
  bbH: 0.075,       // Baseboard height (7.5 cm)
  westTop: 0.40,    // Top solid pier next to sliding glass door
  westBot: 0.40,    // Bottom solid pier next to sliding glass door
  glassDoorW: 1.59, // 2.39 - 0.40 - 0.40 = 1.59 m double sliding glass door
  glassDoorH: 2.15,
  southLeft: 0.97,  // Bottom-left wall segment
  southOpen: 0.77,  // Passage opening (4.50 - 0.97 - 2.76 = 0.77)
  southRight: 2.76, // Bottom-right wall segment up to 1.50m divider
  divLen: 1.50,     // Vertical divider going up from south wall (z: 0.89 -> 2.39)
  corridorW: 0.89,  // Top-right corridor depth (z: 0 -> 0.89)
  eastStub: 0.71    // Horizontal stub jutting left from east wall at z = 0.89
};

export function buildLivingRoom(scene) {
  const root = new THREE.Group();
  root.name = 'LivingRoomArchitecture';
  scene.add(root);

  const floorTextures = {
    'tile-beige': { map: createTileFloorTexture(), roughness: 0.35, metalness: 0.04 },
    'wood-light': { map: createWoodFloorTexture('#d5b58a', '#b69062'), roughness: 0.48, metalness: 0.02 },
    'wood-oak':   { map: createWoodFloorTexture('#a8794b', '#7d542d'), roughness: 0.52, metalness: 0.02 },
    'concrete':   { map: createConcreteFloorTexture(), roughness: 0.72, metalness: 0.05 }
  };
  Object.values(floorTextures).forEach(ft => {
    ft.map.repeat.set(6.2, 2.4);
  });

  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTextures['tile-beige'].map,
    roughness: 0.35,
    metalness: 0.04
  });

  const W = LIVING_ROOM.W;
  const L = LIVING_ROOM.L;
  const H = LIVING_ROOM.H;
  const T = LIVING_ROOM.wallT;

  // Floor slab covering main room + right corridor/extension
  const floorMesh = new THREE.Mesh(
    new THREE.BoxGeometry(W + T * 2, 0.06, L + T * 2),
    floorMat
  );
  floorMesh.position.set(W / 2, -0.03, L / 2);
  floorMesh.receiveShadow = true;
  root.add(floorMesh);

  // Individual wall materials for accent painting
  const wallMaterials = {
    north:   new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.88 }),
    south:   new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.88 }),
    west:    new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.88 }),
    divider: new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.88 }),
    east:    new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.88 })
  };

  const bbMat = new THREE.MeshStandardMaterial({ color: 0xcabfaf, roughness: 0.45 });
  const alumMat = new THREE.MeshStandardMaterial({ color: 0xc2c7cc, roughness: 0.30, metalness: 0.58 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xc8ebff,
    transparent: true,
    opacity: 0.26,
    roughness: 0.06,
    metalness: 0.12
  });

  function addBox(parent, w, h, d, x, y, z, mat, castShadow = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = castShadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  const wallGroups = {
    north:   new THREE.Group(),
    south:   new THREE.Group(),
    west:    new THREE.Group(),
    divider: new THREE.Group(),
    east:    new THREE.Group()
  };
  Object.entries(wallGroups).forEach(([k, g]) => {
    g.name = `LR_Wall_${k}`;
    root.add(g);
  });

  // --- NORTH WALL (full 6.28 m along z = 0) ---
  const nG = wallGroups.north;
  addBox(nG, W + T * 2, H, T, W / 2, H / 2, -T / 2, wallMaterials.north);
  addBox(nG, W, LIVING_ROOM.bbH, LIVING_ROOM.bbD, W / 2, LIVING_ROOM.bbH / 2, LIVING_ROOM.bbD / 2, bbMat, false);

  // Apartment entry door inside top-right corridor (Photo 2)
  const entryDoorMat = new THREE.MeshStandardMaterial({ color: 0xefeee9, roughness: 0.5 });
  const handleMat = new THREE.MeshStandardMaterial({ color: 0xb0b7c0, roughness: 0.25, metalness: 0.85 });
  addBox(nG, 0.84, 2.12, 0.025, 5.14, 1.06, 0.012, new THREE.MeshStandardMaterial({ color: 0xdad5cc, roughness: 0.55 }), false);
  addBox(nG, 0.78, 2.08, 0.032, 5.14, 1.04, 0.018, entryDoorMat, false);
  addBox(nG, 0.10, 0.025, 0.05, 4.82, 1.02, 0.045, handleMat, false);
  // Light switch next to corridor entrance (Photo 2)
  addBox(nG, 0.075, 0.115, 0.015, 4.44, 1.15, 0.008, new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }), false);

  // Structural corridor soffit beam at x = 4.50 (visible in Photo 2)
  addBox(nG, 0.16, 0.36, LIVING_ROOM.corridorW, LIVING_ROOM.mainW + 0.08, H - 0.18, LIVING_ROOM.corridorW / 2, wallMaterials.north);

  // --- WEST WALL (x = 0, total 2.39 m: 0.40 pier + 1.59 double sliding glass door + 0.40 pier) ---
  const wG = wallGroups.west;
  const gStart = LIVING_ROOM.westTop;
  const gEnd = L - LIVING_ROOM.westBot;
  const gMidZ = (gStart + gEnd) / 2;
  const gH = LIVING_ROOM.glassDoorH;

  // Piers & header
  addBox(wG, T, H, LIVING_ROOM.westTop + T, -T / 2, H / 2, (LIVING_ROOM.westTop - T) / 2, wallMaterials.west);
  addBox(wG, T, H, LIVING_ROOM.westBot + T, -T / 2, H / 2, gEnd + (LIVING_ROOM.westBot + T) / 2, wallMaterials.west);
  addBox(wG, T, H - gH, LIVING_ROOM.glassDoorW, -T / 2, gH + (H - gH) / 2, gMidZ, wallMaterials.west);

  // Baseboards on piers only
  addBox(wG, LIVING_ROOM.bbD, LIVING_ROOM.bbH, LIVING_ROOM.westTop, LIVING_ROOM.bbD / 2, LIVING_ROOM.bbH / 2, LIVING_ROOM.westTop / 2, bbMat, false);
  addBox(wG, LIVING_ROOM.bbD, LIVING_ROOM.bbH, LIVING_ROOM.westBot, LIVING_ROOM.bbD / 2, LIVING_ROOM.bbH / 2, gEnd + LIVING_ROOM.westBot / 2, bbMat, false);

  // Double sliding glass balcony door (2 overlapping aluminum-framed glass panels + track)
  const fT = 0.045;
  addBox(wG, 0.09, 0.025, LIVING_ROOM.glassDoorW, -0.045, 0.0125, gMidZ, alumMat); // bottom track
  addBox(wG, 0.09, fT, LIVING_ROOM.glassDoorW, -0.045, gH - fT / 2, gMidZ, alumMat); // top track
  addBox(wG, 0.09, gH, fT, -0.045, gH / 2, gStart + fT / 2, alumMat); // north jamb
  addBox(wG, 0.09, gH, fT, -0.045, gH / 2, gEnd - fT / 2, alumMat);   // south jamb

  const panelW = LIVING_ROOM.glassDoorW / 2 + 0.02;
  const panelH = gH - 0.05;
  // Panel 1 (inner track, north half)
  const p1Z = gStart + panelW / 2;
  addBox(wG, 0.012, panelH, panelW - 0.06, -0.028, gH / 2, p1Z, glassMat, false);
  addBox(wG, 0.026, panelH, 0.036, -0.028, gH / 2, gStart + 0.04, alumMat);
  addBox(wG, 0.026, panelH, 0.036, -0.028, gH / 2, p1Z + panelW / 2 - 0.018, alumMat);
  // Panel 2 (outer track, south half)
  const p2Z = gEnd - panelW / 2;
  addBox(wG, 0.012, panelH, panelW - 0.06, -0.062, gH / 2, p2Z, glassMat, false);
  addBox(wG, 0.026, panelH, 0.036, -0.062, gH / 2, p2Z - panelW / 2 + 0.018, alumMat);
  addBox(wG, 0.026, panelH, 0.036, -0.062, gH / 2, gEnd - 0.04, alumMat);

  // Charcoal grey pleated curtain gathered on the North side of the balcony door (Photo 3)
  const curtainMat = new THREE.MeshStandardMaterial({ color: 0x4b4a4e, roughness: 0.94 });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, L - 0.12, 10), alumMat);
  rod.rotation.x = Math.PI / 2;
  rod.position.set(0.06, H - 0.05, L / 2);
  wG.add(rod);
  for (let i = 0; i < 8; i++) {
    const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, H - 0.08, 10), curtainMat);
    fold.scale.set(0.9, 1, 1.0);
    fold.position.set(0.065 + (i % 2) * 0.015, (H - 0.08) / 2 + 0.02, 0.06 + i * 0.075);
    fold.castShadow = true;
    wG.add(fold);
  }

  // --- SOUTH MAIN WALL (z = L, x: 0 -> 4.50: 0.97 wall + 0.77 opening + 2.76 wall) ---
  const sG = wallGroups.south;
  const openStart = LIVING_ROOM.southLeft;
  const openEnd = openStart + LIVING_ROOM.southOpen;
  // Left stub (0 -> 0.97)
  addBox(sG, LIVING_ROOM.southLeft + T, H, T, (LIVING_ROOM.southLeft - T) / 2, H / 2, L + T / 2, wallMaterials.south);
  addBox(sG, LIVING_ROOM.southLeft, LIVING_ROOM.bbH, LIVING_ROOM.bbD, LIVING_ROOM.southLeft / 2, LIVING_ROOM.bbH / 2, L - LIVING_ROOM.bbD / 2, bbMat, false);
  // Header above 0.77m opening (2.10 -> 2.55)
  addBox(sG, LIVING_ROOM.southOpen, H - 2.10, T, openStart + LIVING_ROOM.southOpen / 2, 2.10 + (H - 2.10) / 2, L + T / 2, wallMaterials.south);
  // Right main wall (1.74 -> 4.50 = 2.76 m)
  addBox(sG, LIVING_ROOM.southRight + T / 2, H, T, openEnd + (LIVING_ROOM.southRight + T / 2) / 2, H / 2, L + T / 2, wallMaterials.south);
  addBox(sG, LIVING_ROOM.southRight, LIVING_ROOM.bbH, LIVING_ROOM.bbD, openEnd + LIVING_ROOM.southRight / 2, LIVING_ROOM.bbH / 2, L - LIVING_ROOM.bbD / 2, bbMat, false);

  // --- INTERIOR VERTICAL DIVIDER WALL (x = 4.50, z: 0.89 -> 2.39 = 1.50 m) ---
  const dG = wallGroups.divider;
  const divX = LIVING_ROOM.mainW;
  const divZStart = LIVING_ROOM.corridorW; // 0.89
  addBox(dG, T, H, LIVING_ROOM.divLen + T, divX + T / 2, H / 2, divZStart + LIVING_ROOM.divLen / 2 + T / 2, wallMaterials.divider);
  // Baseboard on living-room face of divider
  addBox(dG, LIVING_ROOM.bbD, LIVING_ROOM.bbH, LIVING_ROOM.divLen, divX - LIVING_ROOM.bbD / 2, LIVING_ROOM.bbH / 2, divZStart + LIVING_ROOM.divLen / 2, bbMat, false);

  // --- EAST WALL (x = 6.28, z: 0 -> 2.39) + 0.71 m HORIZONTAL STUB at z = 0.89 ---
  const eG = wallGroups.east;
  addBox(eG, T, H, L + T * 2, W + T / 2, H / 2, L / 2, wallMaterials.east);
  addBox(eG, LIVING_ROOM.bbD, LIVING_ROOM.bbH, L, W - LIVING_ROOM.bbD / 2, LIVING_ROOM.bbH / 2, L / 2, bbMat, false);
  // 0.71 m horizontal stub jutting left from East wall at z = 0.89
  addBox(eG, LIVING_ROOM.eastStub, H, T, W - LIVING_ROOM.eastStub / 2, H / 2, LIVING_ROOM.corridorW + T / 2, wallMaterials.east);
  addBox(eG, LIVING_ROOM.eastStub, LIVING_ROOM.bbH, LIVING_ROOM.bbD, W - LIVING_ROOM.eastStub / 2, LIVING_ROOM.bbH / 2, LIVING_ROOM.corridorW - LIVING_ROOM.bbD / 2, bbMat, false);
  // Electrical breaker panel on East corridor wall (Photo 2)
  addBox(eG, 0.018, 0.28, 0.22, W - 0.009, 1.48, 0.44, new THREE.MeshStandardMaterial({ color: 0xe3d8b8, roughness: 0.55 }), false);

  // --- CEILING LAMPS (main living room + corridor) ---
  const ceilingLamp = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.025, 0.46),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff8e7, emissiveIntensity: 0.7 })
  );
  ceilingLamp.position.set(LIVING_ROOM.mainW / 2, H - 0.015, L / 2);
  root.add(ceilingLamp);

  const corridorLamp = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.025, 0.26),
    ceilingLamp.material
  );
  corridorLamp.position.set(LIVING_ROOM.mainW + LIVING_ROOM.rightW / 2, H - 0.015, LIVING_ROOM.corridorW / 2);
  root.add(corridorLamp);

  // --- DIMENSION SPRITES (toggleable) ---
  const dimsGroup = new THREE.Group();
  dimsGroup.name = 'LivingRoomDimensions';
  dimsGroup.visible = false;
  root.add(dimsGroup);

  const dimSpecs = [
    { text: '6,26 m (4,49 + 1,77)', pos: [W / 2, H + 0.14, 0.04] },
    { text: 'Porta Vidro 1,59 m', pos: [0.22, 1.20, L / 2], accent: true },
    { text: '2,76 m', pos: [openEnd + LIVING_ROOM.southRight / 2, 0.34, L - 0.16] },
    { text: '0,97 m', pos: [LIVING_ROOM.southLeft / 2, 0.34, L - 0.16] },
    { text: 'Vão 0,76 m', pos: [openStart + LIVING_ROOM.southOpen / 2, 1.05, L - 0.10], accent: true },
    { text: '1,50 m', pos: [divX - 0.14, H * 0.52, divZStart + LIVING_ROOM.divLen / 2] },
    { text: 'Corredor 0,89 m', pos: [W - 0.85, H * 0.65, LIVING_ROOM.corridorW / 2] },
    { text: '0,71 m', pos: [W - LIVING_ROOM.eastStub / 2, H * 0.40, LIVING_ROOM.corridorW - 0.10] }
  ];
  dimSpecs.forEach(d => {
    const sp = createDimensionSprite(d.text, d.accent);
    sp.position.set(...d.pos);
    dimsGroup.add(sp);
  });

  function setAllWallsColor(hex) {
    Object.values(wallMaterials).forEach(m => m.color.set(hex));
  }

  function setWallColor(side, hex) {
    if (wallMaterials[side]) wallMaterials[side].color.set(hex);
  }

  function getWallColors() {
    return {
      north:   '#' + wallMaterials.north.color.getHexString(),
      south:   '#' + wallMaterials.south.color.getHexString(),
      west:    '#' + wallMaterials.west.color.getHexString(),
      divider: '#' + wallMaterials.divider.color.getHexString(),
      east:    '#' + wallMaterials.east.color.getHexString()
    };
  }

  function setFloorPreset(presetKey) {
    const p = floorTextures[presetKey];
    if (!p) return;
    floorMat.map = p.map;
    floorMat.roughness = p.roughness;
    floorMat.metalness = p.metalness;
    floorMat.needsUpdate = true;
  }

  function updateCutaway(cameraPos, enabled, isTopDown = false) {
    if (isTopDown) {
      Object.values(wallGroups).forEach(g => { g.visible = true; g.scale.y = 0.22; });
      ceilingLamp.visible = false;
      corridorLamp.visible = false;
      return;
    }
    ceilingLamp.visible = true;
    corridorLamp.visible = true;
    if (!enabled) {
      Object.values(wallGroups).forEach(g => { g.visible = true; g.scale.y = 1; });
      return;
    }
    const cx = W / 2, cz = L / 2;
    const dx = cameraPos.x - cx;
    const dz = cameraPos.z - cz;

    wallGroups.north.scale.y = dz < -0.65 ? 0.06 : 1;
    wallGroups.south.scale.y = dz > 0.65 ? 0.06 : 1;
    wallGroups.west.scale.y  = dx < -2.60 ? 0.06 : 1;
    wallGroups.east.scale.y  = dx > 2.60 ? 0.06 : 1;
    wallGroups.divider.scale.y = 1;
  }

  return {
    root,
    doorPivot: null,
    doorOpenAngle: 0,
    dimsGroup,
    ceilingLamp,
    bounds: { W, L, H },
    hasDoor: false,
    setAllWallsColor,
    setWallColor,
    getWallColors,
    setFloorPreset,
    updateCutaway
  };
}

// --- BEDROOM (OUTRO QUARTO — MIRROR OF OFFICE, 2.67 × 3.10 m, WINDOW ON EAST 3.08 m WALL) ---
export const BEDROOM_ROOM = {
  W: 2.67,          // X: 2.65 clear + 0.02 baseboards
  L: 3.10,          // Z: 3.08 clear + 0.02 baseboards
  H: 2.55,          // Ceiling height
  wallT: 0.10,
  bbD: 0.01,
  bbH: 0.075,
  winNorth: 0.76,   // 0.75 from North baseboard + 0.01 baseboard
  winW: 1.40,       // 0.76 + 1.40 + 0.94 = 3.10 m
  winSouth: 0.94,
  winSill: 0.99,
  winH: 1.18,
  westWall: 2.25,   // 2.24 from North baseboard + 0.01 baseboard
  doorH: 2.10,
  doorLeaf: 0.75,   // 2.65 - 1.90 = 0.75 m leaf -> leaves 1.90 m free on South wall
  freeSouthClear: 1.90
};
BEDROOM_ROOM.winZ1 = BEDROOM_ROOM.winNorth;
BEDROOM_ROOM.winZ2 = BEDROOM_ROOM.winNorth + BEDROOM_ROOM.winW;
BEDROOM_ROOM.winTop = BEDROOM_ROOM.winSill + BEDROOM_ROOM.winH;
BEDROOM_ROOM.doorW = BEDROOM_ROOM.L - BEDROOM_ROOM.westWall;

export function buildBedroom(scene) {
  const root = new THREE.Group();
  root.name = 'BedroomArchitecture';
  scene.add(root);

  const floorTextures = {
    'tile-beige': { map: createTileFloorTexture(), roughness: 0.35, metalness: 0.04 },
    'wood-light': { map: createWoodFloorTexture('#d5b58a', '#b69062'), roughness: 0.48, metalness: 0.02 },
    'wood-oak':   { map: createWoodFloorTexture('#a8794b', '#7d542d'), roughness: 0.52, metalness: 0.02 },
    'concrete':   { map: createConcreteFloorTexture(), roughness: 0.72, metalness: 0.05 }
  };
  Object.values(floorTextures).forEach(ft => {
    ft.map.repeat.set(2.65, 3.1);
  });

  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTextures['tile-beige'].map,
    roughness: 0.35,
    metalness: 0.04
  });

  const W = BEDROOM_ROOM.W;
  const L = BEDROOM_ROOM.L;
  const H = BEDROOM_ROOM.H;
  const T = BEDROOM_ROOM.wallT;

  const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(W + T * 2, 0.06, L + T * 2), floorMat);
  floorMesh.position.set(W / 2, -0.03, L / 2);
  floorMesh.receiveShadow = true;
  root.add(floorMesh);

  const wallMaterials = {
    north: new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.88 }),
    south: new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.88 }),
    west:  new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.88 }),
    east:  new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.88 })
  };

  const bbMat = new THREE.MeshStandardMaterial({ color: 0xcabfaf, roughness: 0.45 });
  const alumMat = new THREE.MeshStandardMaterial({ color: 0xc2c7cc, roughness: 0.32, metalness: 0.55 });
  const louverMat = new THREE.MeshStandardMaterial({ color: 0xd5d9de, roughness: 0.38, metalness: 0.42 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xbfe7ff,
    transparent: true,
    opacity: 0.28,
    roughness: 0.08,
    metalness: 0.1
  });
  const doorWoodMat = new THREE.MeshStandardMaterial({ color: 0xe9e6e0, roughness: 0.55 });
  const doorFrameMat = new THREE.MeshStandardMaterial({ color: 0xdad5cc, roughness: 0.55 });
  const handleMat = new THREE.MeshStandardMaterial({ color: 0xb0b7c0, roughness: 0.25, metalness: 0.85 });

  function addBox(parent, w, h, d, x, y, z, mat, castShadow = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = castShadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  const wallGroups = {
    north: new THREE.Group(),
    south: new THREE.Group(),
    west:  new THREE.Group(),
    east:  new THREE.Group()
  };
  Object.entries(wallGroups).forEach(([k, g]) => {
    g.name = `BR_Wall_${k}`;
    root.add(g);
  });

  // --- NORTH WALL (solid 2.67 m) ---
  const nG = wallGroups.north;
  addBox(nG, W + T * 2, H, T, W / 2, H / 2, -T / 2, wallMaterials.north);
  addBox(nG, W, BEDROOM_ROOM.bbH, BEDROOM_ROOM.bbD, W / 2, BEDROOM_ROOM.bbH / 2, BEDROOM_ROOM.bbD / 2, bbMat, false);

  // --- SOUTH WALL (solid 2.67 m, 1.90 m free to right of open door) ---
  const sG = wallGroups.south;
  addBox(sG, W + T * 2, H, T, W / 2, H / 2, L + T / 2, wallMaterials.south);
  addBox(sG, W, BEDROOM_ROOM.bbH, BEDROOM_ROOM.bbD, W / 2, BEDROOM_ROOM.bbH / 2, L - BEDROOM_ROOM.bbD / 2, bbMat, false);

  // --- WEST WALL (2.25 m solid + 0.85 m door opening at bottom-left, mirrored from office) ---
  const wG = wallGroups.west;
  addBox(wG, T, H, BEDROOM_ROOM.westWall + T, -T / 2, H / 2, (BEDROOM_ROOM.westWall - T) / 2, wallMaterials.west);
  const dHeadH = H - BEDROOM_ROOM.doorH;
  addBox(wG, T, dHeadH, BEDROOM_ROOM.doorW + T, -T / 2, BEDROOM_ROOM.doorH + dHeadH / 2, BEDROOM_ROOM.westWall + (BEDROOM_ROOM.doorW + T) / 2, wallMaterials.west);
  // Door jambs
  addBox(wG, 0.11, BEDROOM_ROOM.doorH, 0.04, -0.05, BEDROOM_ROOM.doorH / 2, BEDROOM_ROOM.westWall + 0.02, doorFrameMat);
  addBox(wG, 0.11, 0.04, BEDROOM_ROOM.doorW, -0.05, BEDROOM_ROOM.doorH - 0.02, BEDROOM_ROOM.westWall + BEDROOM_ROOM.doorW / 2, doorFrameMat);
  addBox(wG, 0.11, BEDROOM_ROOM.doorH, 0.04, -0.05, BEDROOM_ROOM.doorH / 2, L - 0.02, doorFrameMat);
  // Light switch next to door
  addBox(wG, 0.015, 0.115, 0.075, 0.008, 1.15, 2.02, new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }), false);
  // West baseboard (stops at door)
  addBox(wG, BEDROOM_ROOM.bbD, BEDROOM_ROOM.bbH, BEDROOM_ROOM.westWall, BEDROOM_ROOM.bbD / 2, BEDROOM_ROOM.bbH / 2, BEDROOM_ROOM.westWall / 2, bbMat, false);

  // --- EAST WALL (3.10 m with 1.40 × 1.18 m louvered window: 0.76 North + 1.40 window + 0.94 South) ---
  const eG = wallGroups.east;
  const wz1 = BEDROOM_ROOM.winZ1;
  const wz2 = BEDROOM_ROOM.winZ2;
  const winMidZ = (wz1 + wz2) / 2;
  const winMidY = BEDROOM_ROOM.winSill + BEDROOM_ROOM.winH / 2;
  const winHeaderH = H - BEDROOM_ROOM.winTop;

  // North pier (0 -> 0.76)
  addBox(eG, T, H, wz1 + T, W + T / 2, H / 2, (wz1 - T) / 2, wallMaterials.east);
  // South pier (2.16 -> 3.10 = 0.94)
  addBox(eG, T, H, BEDROOM_ROOM.winSouth + T, W + T / 2, H / 2, wz2 + (BEDROOM_ROOM.winSouth + T) / 2, wallMaterials.east);
  // Below window
  addBox(eG, T, BEDROOM_ROOM.winSill, BEDROOM_ROOM.winW, W + T / 2, BEDROOM_ROOM.winSill / 2, winMidZ, wallMaterials.east);
  // Above window
  addBox(eG, T, winHeaderH, BEDROOM_ROOM.winW, W + T / 2, BEDROOM_ROOM.winTop + winHeaderH / 2, winMidZ, wallMaterials.east);

  // Aluminum louvered window on East wall
  const fT = 0.045;
  addBox(eG, 0.08, fT, BEDROOM_ROOM.winW, W + 0.04, BEDROOM_ROOM.winSill + fT / 2, winMidZ, alumMat);
  addBox(eG, 0.08, fT, BEDROOM_ROOM.winW, W + 0.04, BEDROOM_ROOM.winTop - fT / 2, winMidZ, alumMat);
  addBox(eG, 0.08, BEDROOM_ROOM.winH, fT, W + 0.04, winMidY, wz1 + fT / 2, alumMat);
  addBox(eG, 0.08, BEDROOM_ROOM.winH, fT, W + 0.04, winMidY, wz2 - fT / 2, alumMat);
  addBox(eG, 0.06, BEDROOM_ROOM.winH - fT * 2, 0.035, W + 0.04, winMidY, winMidZ, alumMat);
  // Glass half (South) + louvered half (North)
  addBox(eG, 0.01, BEDROOM_ROOM.winH - fT * 2, BEDROOM_ROOM.winW / 2 - fT, W + 0.05, winMidY, wz1 + BEDROOM_ROOM.winW * 0.75, glassMat, false);
  const innerH = BEDROOM_ROOM.winH - fT * 2;
  for (let i = 0; i < 16; i++) {
    const sy = BEDROOM_ROOM.winSill + fT + (i + 0.5) * (innerH / 16);
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.045, BEDROOM_ROOM.winW / 2 - fT), louverMat);
    slat.position.set(W + 0.035, sy, wz1 + BEDROOM_ROOM.winW * 0.25);
    slat.rotation.z = -0.35;
    slat.castShadow = true;
    eG.add(slat);
  }
  // East baseboard
  addBox(eG, BEDROOM_ROOM.bbD, BEDROOM_ROOM.bbH, L, W - BEDROOM_ROOM.bbD / 2, BEDROOM_ROOM.bbH / 2, L / 2, bbMat, false);

  // --- MIRRORED DOOR LEAF (hinged at South-West corner, swings INWARD toward South wall via negative rotY) ---
  const doorPivot = new THREE.Group();
  doorPivot.position.set(0.01, 0, L - 0.04);
  doorPivot.name = 'BedroomDoorPivot';
  root.add(doorPivot);

  const leafMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.038, BEDROOM_ROOM.doorH - 0.02, BEDROOM_ROOM.doorLeaf),
    doorWoodMat
  );
  leafMesh.position.set(0, (BEDROOM_ROOM.doorH - 0.02) / 2, -BEDROOM_ROOM.doorLeaf / 2);
  leafMesh.castShadow = true;
  leafMesh.receiveShadow = true;
  doorPivot.add(leafMesh);

  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.11), handleMat);
  handle.position.set(0, 1.02, -BEDROOM_ROOM.doorLeaf + 0.08);
  doorPivot.add(handle);

  // Door swing arc on floor (South-West corner sweeping +X)
  const arcPts = [];
  for (let i = 0; i <= 32; i++) {
    const a = (Math.PI / 2) * (i / 32);
    arcPts.push(new THREE.Vector3(
      0.01 + Math.sin(a) * BEDROOM_ROOM.doorLeaf,
      0.005,
      L - 0.04 - Math.cos(a) * BEDROOM_ROOM.doorLeaf
    ));
  }
  const arcLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(arcPts),
    new THREE.LineDashedMaterial({ color: 0xf59e0b, dashSize: 0.05, gapSize: 0.04, transparent: true, opacity: 0.75 })
  );
  arcLine.computeLineDistances();
  root.add(arcLine);

  // Ceiling lamp
  const ceilingLamp = new THREE.Mesh(
    new THREE.BoxGeometry(0.40, 0.025, 0.40),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff8e7, emissiveIntensity: 0.7 })
  );
  ceilingLamp.position.set(W / 2, H - 0.015, L / 2);
  root.add(ceilingLamp);

  // Dimension sprites (toggleable)
  const dimsGroup = new THREE.Group();
  dimsGroup.name = 'BedroomDimensions';
  dimsGroup.visible = false;
  root.add(dimsGroup);

  const dimSpecs = [
    { text: '2,67 m (2,65 útil)', pos: [W / 2, H + 0.14, 0.02] },
    { text: 'Janela 1,40 × 1,18 m', pos: [W - 0.10, winMidY + 0.10, winMidZ], accent: true },
    { text: '0,75 m', pos: [W - 0.08, H * 0.52, wz1 / 2] },
    { text: '0,94 m', pos: [W - 0.08, H * 0.52, wz2 + BEDROOM_ROOM.winSouth / 2] },
    { text: '2,25 m', pos: [0.08, H * 0.70, BEDROOM_ROOM.westWall / 2] },
    { text: '1,90 m livres', pos: [W - BEDROOM_ROOM.freeSouthClear / 2, 0.24, L - 0.16] }
  ];
  dimSpecs.forEach(d => {
    const sp = createDimensionSprite(d.text, d.accent);
    sp.position.set(...d.pos);
    dimsGroup.add(sp);
  });

  function setAllWallsColor(hex) {
    Object.values(wallMaterials).forEach(m => m.color.set(hex));
  }
  function setWallColor(side, hex) {
    if (wallMaterials[side]) wallMaterials[side].color.set(hex);
  }
  function getWallColors() {
    return {
      north: '#' + wallMaterials.north.color.getHexString(),
      south: '#' + wallMaterials.south.color.getHexString(),
      west:  '#' + wallMaterials.west.color.getHexString(),
      east:  '#' + wallMaterials.east.color.getHexString()
    };
  }
  function setFloorPreset(presetKey) {
    const p = floorTextures[presetKey];
    if (!p) return;
    floorMat.map = p.map;
    floorMat.roughness = p.roughness;
    floorMat.metalness = p.metalness;
    floorMat.needsUpdate = true;
  }
  function updateCutaway(cameraPos, enabled, isTopDown = false) {
    if (isTopDown) {
      Object.values(wallGroups).forEach(g => { g.visible = true; g.scale.y = 0.22; });
      ceilingLamp.visible = false;
      return;
    }
    ceilingLamp.visible = true;
    if (!enabled) {
      Object.values(wallGroups).forEach(g => { g.visible = true; g.scale.y = 1; });
      return;
    }
    const cx = W / 2, cz = L / 2;
    const dx = cameraPos.x - cx;
    const dz = cameraPos.z - cz;
    wallGroups.north.scale.y = dz < -0.55 ? 0.06 : 1;
    wallGroups.south.scale.y = dz > 0.55 ? 0.06 : 1;
    wallGroups.west.scale.y  = dx < -0.55 ? 0.06 : 1;
    wallGroups.east.scale.y  = dx > 0.55 ? 0.06 : 1;
  }

  return {
    root,
    doorPivot,
    doorOpenAngle: -Math.PI * 0.46,
    dimsGroup,
    ceilingLamp,
    bounds: { W, L, H },
    hasDoor: true,
    setAllWallsColor,
    setWallColor,
    getWallColors,
    setFloorPreset,
    updateCutaway
  };
}
