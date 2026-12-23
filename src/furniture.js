import * as THREE from 'three';
import {
  createMonitorScreenTexture,
  createArtTexture,
  createRugTexture,
  createPosterVariantTexture,
  createPikachuPillowTexture,
  createMirrorTexture,
  createNavyQuiltTexture
} from './textures.js';

function box(w, h, d, mat, castShadow = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = castShadow;
  m.receiveShadow = true;
  return m;
}

function addTubeSegment(parent, p1, p2, radius, mat) {
  const dir = new THREE.Vector3().subVectors(p2, p1);
  const len = dir.length();
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 10), mat);
  mesh.position.copy(p1).add(p2).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

/**
 * User's exact Desk + Multi-Monitor Setup
 * Dimensions: 1.50 m W × 0.75 m D × 0.75 m H (5 cm back gap to wall)
 * Max setup height: 1.27 m
 */
export function createDeskSetup() {
  const group = new THREE.Group();
  group.userData = {
    id: 'desk-setup',
    name: 'Mesa + Setup (1,50×0,75m)',
    isCore: true,
    footprint: { w: 1.50, d: 0.75, h: 1.27 },
    elevatable: false
  };

  const whiteDeskMat = new THREE.MeshStandardMaterial({ color: 0xf0efec, roughness: 0.55 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x1c2026, roughness: 0.42, metalness: 0.65 });
  const blackPlasticMat = new THREE.MeshStandardMaterial({ color: 0x17191e, roughness: 0.5 });
  const deskmatMat = new THREE.MeshStandardMaterial({ color: 0x181a1f, roughness: 0.92 });
  const redMouseMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.35 });
  const micFoamMat = new THREE.MeshStandardMaterial({ color: 0x525862, roughness: 0.95 });

  const W = 1.50, D = 0.75, H = 0.75, boardT = 0.026;

  // Tabletop
  const top = box(W, boardT, D, whiteDeskMat);
  top.position.set(0, H - boardT / 2, 0);
  group.add(top);

  // Slab side legs (matching photos)
  const legL = box(boardT, H - boardT, D - 0.02, whiteDeskMat);
  legL.position.set(-W / 2 + boardT / 2, (H - boardT) / 2, 0);
  group.add(legL);

  const legR = box(boardT, H - boardT, D - 0.02, whiteDeskMat);
  legR.position.set(W / 2 - boardT / 2, (H - boardT) / 2, 0);
  group.add(legR);

  // Back modesty panel
  const backPanel = box(W - boardT * 2, 0.34, 0.02, whiteDeskMat);
  backPanel.position.set(0, H - boardT - 0.17, -D / 2 + 0.08);
  group.add(backPanel);

  // Small white under-desk drawer on right (visible in Photo 1)
  const miniDrawer = box(0.24, 0.065, 0.28, whiteDeskMat);
  miniDrawer.position.set(0.36, H - boardT - 0.035, 0.18);
  group.add(miniDrawer);

  // Black Deskmat
  const mat = box(1.26, 0.004, 0.56, deskmatMat, false);
  mat.position.set(0.08, H + 0.002, 0.06);
  group.add(mat);

  // Alice ergonomic black keyboard
  const kb = box(0.36, 0.024, 0.14, blackPlasticMat);
  kb.position.set(-0.10, H + 0.015, 0.18);
  group.add(kb);

  // Red wireless mouse
  const mouse = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.05, 6, 12), redMouseMat);
  mouse.rotation.x = Math.PI / 2;
  mouse.scale.set(1.2, 1, 0.72);
  mouse.position.set(0.24, H + 0.018, 0.15);
  mouse.castShadow = true;
  group.add(mouse);

  // Black tablet on right
  const tablet = box(0.25, 0.01, 0.17, blackPlasticMat);
  tablet.position.set(0.54, H + 0.008, 0.22);
  group.add(tablet);

  // Echo Dot smart speaker
  const echo = new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 12), blackPlasticMat);
  echo.position.set(0.16, H + 0.04, -0.22);
  echo.castShadow = true;
  group.add(echo);

  // Black bottle on far left (Photo 5)
  const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.23, 14), darkMetalMat);
  bottle.position.set(-0.67, H + 0.115, 0.16);
  bottle.castShadow = true;
  group.add(bottle);

  // --- MONITOR 1: Main 24" Center (0.54 × 0.32 m, bottom 20cm above desk -> top 1.27 m, 32cm from wall) ---
  const m1Y = H + 0.20 + 0.16; // 1.11 m center -> 0.95 bottom, 1.27 top
  const m1Z = -D / 2 + (0.32 - 0.05); // -0.105 m
  const m1Group = new THREE.Group();
  m1Group.position.set(-0.06, m1Y, m1Z);
  group.add(m1Group);

  const m1Body = box(0.54, 0.32, 0.022, blackPlasticMat);
  m1Group.add(m1Body);
  const m1Screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.522, 0.296),
    new THREE.MeshStandardMaterial({
      map: createMonitorScreenTexture('main'),
      emissive: 0xffffff,
      emissiveMap: createMonitorScreenTexture('main'),
      emissiveIntensity: 0.45,
      roughness: 0.2
    })
  );
  m1Screen.position.set(0, 0.004, 0.012);
  m1Group.add(m1Screen);

  // Webcam on top-left of main monitor
  const camMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 12), darkMetalMat);
  camMesh.rotation.x = Math.PI / 2;
  camMesh.position.set(-0.20, 0.175, 0.006);
  m1Group.add(camMesh);

  // Gas-spring arm for Monitor 1
  const c1 = new THREE.Vector3(0.10, H + 0.02, -D / 2 + 0.02);
  const j1 = new THREE.Vector3(0.08, H + 0.22, -D / 2 + 0.06);
  const v1 = new THREE.Vector3(-0.06, m1Y, m1Z - 0.02);
  addTubeSegment(group, c1, j1, 0.018, darkMetalMat);
  addTubeSegment(group, j1, v1, 0.015, darkMetalMat);

  // --- MONITOR 2: Right 24" Philips (angled 32cm -> 68cm from wall) ---
  // Inner edge at (x = 0.21, z = -0.105), outer edge at (x = 0.612, z = +0.255)
  const m2Group = new THREE.Group();
  m2Group.position.set(0.411, m1Y, 0.075);
  m2Group.rotation.y = -Math.atan2(0.36, 0.402); // ~-41.8 deg facing user
  group.add(m2Group);

  const m2Body = box(0.54, 0.32, 0.026, blackPlasticMat);
  m2Group.add(m2Body);
  const m2Screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.515, 0.29),
    new THREE.MeshStandardMaterial({
      map: createMonitorScreenTexture('right'),
      emissive: 0xffffff,
      emissiveMap: createMonitorScreenTexture('right'),
      emissiveIntensity: 0.45,
      roughness: 0.2
    })
  );
  m2Screen.position.set(0, 0.005, 0.014);
  m2Group.add(m2Screen);

  // Gas-spring arm for Monitor 2 (clamped near back-right corner, clearly visible in Photo 2!)
  const c2 = new THREE.Vector3(0.62, H + 0.02, -D / 2 + 0.03);
  const j2 = new THREE.Vector3(0.56, H + 0.24, -0.12);
  const v2 = new THREE.Vector3(0.43, m1Y, 0.05);
  addTubeSegment(group, c2, j2, 0.018, darkMetalMat);
  addTubeSegment(group, j2, v2, 0.016, darkMetalMat);

  // --- PORTABLE SCREEN 15" (under main 24" monitor) ---
  const pScreenGroup = new THREE.Group();
  pScreenGroup.position.set(-0.06, H + 0.105, -0.025);
  pScreenGroup.rotation.x = -0.26;
  group.add(pScreenGroup);
  pScreenGroup.add(box(0.35, 0.20, 0.012, blackPlasticMat));
  const pScreenFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.335, 0.186),
    new THREE.MeshStandardMaterial({
      map: createMonitorScreenTexture('portable'),
      emissive: 0xffffff,
      emissiveMap: createMonitorScreenTexture('portable'),
      emissiveIntensity: 0.45,
      roughness: 0.2
    })
  );
  pScreenFace.position.set(0, 0, 0.007);
  pScreenGroup.add(pScreenFace);

  // --- LAPTOP 15" (left side on articulated arm, 20cm above desk) ---
  const lapGroup = new THREE.Group();
  lapGroup.position.set(-0.52, H + 0.20 + 0.015, -0.10);
  lapGroup.rotation.y = 0.18;
  group.add(lapGroup);
  // Tray + closed ThinkPad
  lapGroup.add(box(0.32, 0.01, 0.25, darkMetalMat));
  const laptop = box(0.36, 0.022, 0.24, blackPlasticMat);
  laptop.position.set(0, 0.016, 0);
  lapGroup.add(laptop);

  // Arm for laptop
  const c3 = new THREE.Vector3(-0.46, H + 0.02, -D / 2 + 0.03);
  const j3 = new THREE.Vector3(-0.48, H + 0.17, -0.22);
  const v3 = new THREE.Vector3(-0.52, H + 0.20, -0.10);
  addTubeSegment(group, c3, j3, 0.016, darkMetalMat);
  addTubeSegment(group, j3, v3, 0.014, darkMetalMat);

  // --- BOOM MIC ARM + MICROPHONE (front-left clamp, Photo 5) ---
  const mc = new THREE.Vector3(-0.73, H + 0.02, 0.29);
  const mj = new THREE.Vector3(-0.68, H + 0.46, 0.06);
  const mp = new THREE.Vector3(-0.35, H + 0.18, 0.10);
  addTubeSegment(group, mc, mj, 0.009, darkMetalMat);
  addTubeSegment(group, mj, mp, 0.009, darkMetalMat);
  const micBody = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.12, 12), micFoamMat);
  micBody.position.copy(mp);
  micBody.rotation.z = 0.55;
  micBody.rotation.x = 0.35;
  group.add(micBody);

  // --- REAR DESK LED STRIP (toggleable!) ---
  const ledBarMat = new THREE.MeshStandardMaterial({
    color: 0xff9b42,
    emissive: 0xff9b42,
    emissiveIntensity: 0
  });
  const ledBar = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.016, 0.012), ledBarMat);
  ledBar.position.set(0, H - 0.012, -D / 2 - 0.005);
  group.add(ledBar);

  const ledLight = new THREE.PointLight(0xff9b42, 0, 2.8, 1.8);
  ledLight.position.set(0, H + 0.12, -D / 2 - 0.02);
  group.add(ledLight);

  group.userData.setLed = (enabled, colorHex) => {
    ledBarMat.color.set(colorHex);
    ledBarMat.emissive.set(colorHex);
    ledBarMat.emissiveIntensity = enabled ? 2.5 : 0;
    ledLight.color.set(colorHex);
    ledLight.intensity = enabled ? 2.6 : 0;
  };

  return group;
}

/**
 * User's exact Gaveteiro (40×51×43 cm) + Lian Li PC Tower (24×45×48.5 cm)
 * Total height: 0.915 m
 */
export function createGaveteiroPC() {
  const group = new THREE.Group();
  group.userData = {
    id: 'gaveteiro-pc',
    name: 'Gaveteiro + PC (40×51×91,5cm)',
    isCore: true,
    footprint: { w: 0.40, d: 0.51, h: 0.915 },
    elevatable: false
  };

  const wengeMat = new THREE.MeshStandardMaterial({ color: 0x463228, roughness: 0.58 });
  const wengeDrawerMat = new THREE.MeshStandardMaterial({ color: 0x513b30, roughness: 0.52 });
  const grooveMat = new THREE.MeshStandardMaterial({ color: 0x1a120f, roughness: 0.9 });
  const pcBlackMat = new THREE.MeshStandardMaterial({ color: 0x2c323d, roughness: 0.38, metalness: 0.58 });
  const pcTrimMat = new THREE.MeshStandardMaterial({ color: 0x434c5c, roughness: 0.35, metalness: 0.7 });
  const pcGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1f2937,
    transparent: true,
    opacity: 0.36,
    roughness: 0.08,
    metalness: 0.18
  });
  const greenRamMat = new THREE.MeshStandardMaterial({
    color: 0x4ade80,
    emissive: 0x22c55e,
    emissiveIntensity: 2.2
  });

  // Gaveteiro: W=0.40, D=0.51, H=0.43
  const gw = 0.40, gd = 0.51, gh = 0.43;
  const cab = box(gw, gh, gd, wengeMat);
  cab.position.set(0, gh / 2, 0);
  group.add(cab);

  // Two drawer front seams on +Z face (facing room)
  const d1 = box(gw - 0.028, 0.165, 0.014, wengeDrawerMat);
  d1.position.set(0, 0.105, gd / 2 + 0.005);
  group.add(d1);
  const d2 = box(gw - 0.028, 0.165, 0.014, wengeDrawerMat);
  d2.position.set(0, 0.295, gd / 2 + 0.005);
  group.add(d2);
  const gap = box(gw - 0.036, 0.016, 0.016, grooveMat, false);
  gap.position.set(0, 0.20, gd / 2 + 0.005);
  group.add(gap);

  // PC Gabinete Lian Li on top: W=0.24, D=0.45, H=0.485
  const pw = 0.24, pd = 0.45, ph = 0.485;
  const pcGroup = new THREE.Group();
  pcGroup.position.set(-0.01, gh, 0.01);
  pcGroup.rotation.y = 0.08; // slight natural angle like Photo 3
  group.add(pcGroup);

  // Chassis base, back, right solid wall, top frame
  const pcBottom = box(pw, 0.03, pd, pcBlackMat);
  pcBottom.position.set(0, 0.015, 0);
  pcGroup.add(pcBottom);

  const pcTop = box(pw, 0.025, pd, pcBlackMat);
  pcTop.position.set(0, ph - 0.0125, 0);
  pcGroup.add(pcTop);

  // Top mesh vent slats
  for (let i = -5; i <= 5; i++) {
    const vent = box(pw - 0.05, 0.006, 0.014, grooveMat, false);
    vent.position.set(0, ph + 0.002, i * 0.034);
    pcGroup.add(vent);
  }

  const pcBack = box(pw, ph, 0.02, pcBlackMat);
  pcBack.position.set(0, ph / 2, -pd / 2 + 0.01);
  pcGroup.add(pcBack);

  const pcRight = box(0.02, ph, pd, pcBlackMat);
  pcRight.position.set(pw / 2 - 0.01, ph / 2, 0);
  pcGroup.add(pcRight);

  // Internal motherboard & green RAM sticks glow (matching Photo 4!)
  const mobo = box(0.02, 0.30, 0.30, new THREE.MeshStandardMaterial({ color: 0x1e222b, roughness: 0.6 }));
  mobo.position.set(pw / 2 - 0.05, ph * 0.52, -0.02);
  pcGroup.add(mobo);

  const gpu = box(0.11, 0.045, 0.28, pcBlackMat);
  gpu.position.set(0.01, ph * 0.40, -0.03);
  pcGroup.add(gpu);

  const ram1 = box(0.008, 0.11, 0.012, greenRamMat, false);
  ram1.position.set(0.04, ph * 0.60, 0.05);
  pcGroup.add(ram1);
  const ram2 = box(0.008, 0.11, 0.012, greenRamMat, false);
  ram2.position.set(0.04, ph * 0.60, 0.08);
  pcGroup.add(ram2);

  // Tempered glass front & left side + sleek metallic corner trim
  const glassFront = box(pw - 0.014, ph - 0.05, 0.008, pcGlassMat, false);
  glassFront.position.set(0, ph / 2, pd / 2 - 0.004);
  pcGroup.add(glassFront);

  const glassSide = box(0.008, ph - 0.05, pd - 0.02, pcGlassMat, false);
  glassSide.position.set(-pw / 2 + 0.004, ph / 2, 0);
  pcGroup.add(glassSide);

  // Crisp corner rails so the glass box silhouette reads clearly
  [[-pw/2+0.006, pd/2-0.006], [pw/2-0.006, pd/2-0.006], [-pw/2+0.006, -pd/2+0.006]].forEach(([rx, rz]) => {
    const rail = box(0.012, ph, 0.012, pcTrimMat, false);
    rail.position.set(rx, ph / 2, rz);
    pcGroup.add(rail);
  });

  return group;
}

/**
 * User's exact Ergonomic Chair (grey mesh + navy seat + blue wheels)
 */
export function createOfficeChair() {
  const group = new THREE.Group();
  group.userData = {
    id: 'chair',
    name: 'Cadeira Ergonômica',
    isCore: true,
    footprint: { w: 0.64, d: 0.64, h: 1.24 },
    elevatable: false
  };

  const frameGrey = new THREE.MeshStandardMaterial({ color: 0x454a52, roughness: 0.55 });
  const meshGrey = new THREE.MeshStandardMaterial({ color: 0x383d45, roughness: 0.85, transparent: true, opacity: 0.92 });
  const navySeat = new THREE.MeshStandardMaterial({ color: 0x1e2b45, roughness: 0.78 });
  const blackBase = new THREE.MeshStandardMaterial({ color: 0x1c1f24, roughness: 0.5 });
  const blueWheel = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 });

  // 5-star base with blue casters (iconic from photos 1-3!)
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const arm = box(0.04, 0.03, 0.30, blackBase);
    arm.position.set(Math.sin(a) * 0.14, 0.085, Math.cos(a) * 0.14);
    arm.rotation.y = a;
    group.add(arm);

    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 12), blueWheel);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(Math.sin(a) * 0.28, 0.03, Math.cos(a) * 0.28);
    wheel.castShadow = true;
    group.add(wheel);
  }

  // Piston
  const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.36, 12), blackBase);
  piston.position.set(0, 0.26, 0);
  group.add(piston);

  // Navy seat cushion
  const seat = box(0.48, 0.085, 0.47, navySeat);
  seat.position.set(0, 0.47, 0.02);
  group.add(seat);

  // Armrests (T-shaped)
  [-0.27, 0.27].forEach(sx => {
    const post = box(0.04, 0.24, 0.045, frameGrey);
    post.position.set(sx, 0.56, 0.02);
    group.add(post);
    const pad = box(0.085, 0.03, 0.24, frameGrey);
    pad.position.set(sx, 0.68, 0.04);
    group.add(pad);
  });

  // Curved backrest + headrest (local -Z is front facing desk, +Z is back of chair)
  const backSpine = box(0.14, 0.48, 0.04, frameGrey);
  backSpine.position.set(0, 0.68, 0.25);
  backSpine.rotation.x = 0.12;
  group.add(backSpine);

  const backMesh = box(0.44, 0.54, 0.035, meshGrey);
  backMesh.position.set(0, 0.78, 0.24);
  backMesh.rotation.x = 0.14;
  group.add(backMesh);

  // Headrest
  const neck = box(0.08, 0.14, 0.03, frameGrey);
  neck.position.set(0, 1.07, 0.27);
  group.add(neck);

  const headPad = box(0.27, 0.15, 0.045, navySeat);
  headPad.position.set(0, 1.17, 0.255);
  headPad.rotation.x = -0.1;
  group.add(headPad);

  return group;
}

/**
 * User's exact Industrial Steel Rack + Left Workbench + 3D Printer Bay
 * Total: 2.58 m W × 0.60 m D × 2.00 m H
 * 3 pillars of 6 cm each (0.18 m) + 1.20 m left desk (H=0.76 m) + 1.20 m right shelves (H=0.50, 1.00, 1.85 m)
 */
export function createIndustrialRack() {
  const group = new THREE.Group();
  group.userData = {
    id: 'industrial-rack',
    name: 'Estante Industrial (2,58×0,60×2,00m)',
    isCore: true,
    footprint: { w: 2.58, d: 0.60, h: 2.00 },
    elevatable: false
  };

  const steelMat = new THREE.MeshStandardMaterial({ color: 0x1d2128, roughness: 0.42, metalness: 0.68 });
  const boardMat = new THREE.MeshStandardMaterial({ color: 0xf1f2f0, roughness: 0.55 });
  const woodEdgeMat = new THREE.MeshStandardMaterial({ color: 0xd4c3a3, roughness: 0.7 });
  const cardboardMat = new THREE.MeshStandardMaterial({ color: 0xb98b5c, roughness: 0.88 });
  const darkFabricMat = new THREE.MeshStandardMaterial({ color: 0x2a2e35, roughness: 0.92 });
  const printerBodyMat = new THREE.MeshStandardMaterial({ color: 0x3b4049, roughness: 0.42, metalness: 0.5 });
  const printerGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x111827,
    transparent: true,
    opacity: 0.45,
    roughness: 0.12,
    metalness: 0.15
  });
  const binPlasticMat = new THREE.MeshPhysicalMaterial({
    color: 0xe5e7eb,
    transparent: true,
    opacity: 0.55,
    roughness: 0.25
  });

  const W = 2.58, D = 0.60, pW = 0.06;
  const frontZ = D / 2 - pW / 2;   // +0.27
  const backZ = -D / 2 + pW / 2;   // -0.27

  // Helper: build an upright ladder frame (2 posts + foot plates + horizontal & diagonal braces)
  function addPillarFrame(xCenter, height) {
    // Front & back vertical posts (6 cm wide × 4.5 cm deep steel C-profile look)
    [frontZ, backZ].forEach(pz => {
      const post = box(pW, height, 0.045, steelMat);
      post.position.set(xCenter, height / 2, pz);
      group.add(post);

      // Foot plate
      const foot = box(0.08, 0.012, 0.075, steelMat);
      foot.position.set(xCenter, 0.006, pz);
      group.add(foot);
    });

    // Bottom horizontal tie bar
    const botTie = box(0.028, 0.035, D - 0.06, steelMat);
    botTie.position.set(xCenter, 0.09, 0);
    group.add(botTie);

    // Top horizontal tie bar
    const topTie = box(0.028, 0.035, D - 0.06, steelMat);
    topTie.position.set(xCenter, height - 0.06, 0);
    group.add(topTie);

    // Diagonal truss bracing (matching Photos 1 & 2)
    if (height <= 1.1) {
      addTubeSegment(
        group,
        new THREE.Vector3(xCenter, 0.12, frontZ),
        new THREE.Vector3(xCenter, height - 0.10, backZ),
        0.012,
        steelMat
      );
    } else {
      const levels = [0.12, 0.72, 1.32, height - 0.08];
      for (let i = 0; i < levels.length - 1; i++) {
        const z1 = i % 2 === 0 ? frontZ : backZ;
        const z2 = i % 2 === 0 ? backZ : frontZ;
        addTubeSegment(
          group,
          new THREE.Vector3(xCenter, levels[i], z1),
          new THREE.Vector3(xCenter, levels[i + 1], z2),
          0.012,
          steelMat
        );
      }
    }
  }

  // 3 Upright Frames: Left (1.00 m workbench end), Middle (2.00 m), Right (2.00 m)
  addPillarFrame(-1.26, 1.00);
  addPillarFrame(0.00, 2.00);
  addPillarFrame(1.26, 2.00);

  // Helper: build a 1.20 m wide shelf/tabletop with top at exact yTop
  function addShelfBay(xCenter, yTop) {
    const bayW = 1.20;
    const boardT = 0.018;
    const beamH = 0.072;

    // White melamine board (top sits at exact yTop)
    const board = box(bayW, boardT, D - 0.03, boardMat);
    board.position.set(xCenter, yTop - boardT / 2, 0);
    group.add(board);

    // Subtle raw edge trim on front
    const edge = box(bayW, boardT, 0.004, woodEdgeMat, false);
    edge.position.set(xCenter, yTop - boardT / 2, (D - 0.03) / 2 + 0.002);
    group.add(edge);

    // Front & back black steel support beams underneath board
    [frontZ, backZ].forEach(bz => {
      const beam = box(bayW, beamH, 0.032, steelMat);
      beam.position.set(xCenter, yTop - boardT - beamH / 2, bz);
      group.add(beam);
    });
  }

  // Left Bay: Workbench desk at y = 0.76 m (center x = -0.63, width = 1.20 m)
  addShelfBay(-0.63, 0.76);

  // Right Bay: 3 Shelves at y = 0.50 m, 1.00 m, 1.85 m (center x = +0.63, width = 1.20 m)
  addShelfBay(0.63, 0.50);
  addShelfBay(0.63, 1.00);
  addShelfBay(0.63, 1.85);

  // --- REALISTIC DETAILS FROM PHOTOS 1 & 2 ---

  // 1. Warm LED under-shelf light bar (under 1.85 m shelf illuminating 3D printer!)
  const ledWarmMat = new THREE.MeshStandardMaterial({
    color: 0xfff1d6,
    emissive: 0xffd296,
    emissiveIntensity: 1.8
  });
  const topLedBar = box(1.12, 0.014, 0.022, ledWarmMat, false);
  topLedBar.position.set(0.63, 1.825, -0.22);
  group.add(topLedBar);

  const rackLight = new THREE.PointLight(0xffdca8, 1.1, 2.2, 1.8);
  rackLight.position.set(0.63, 1.72, -0.08);
  group.add(rackLight);

  // Subtle warm LED glow under left workbench back edge (Photo 2)
  const deskUnderLight = new THREE.PointLight(0xffd296, 0.55, 1.5, 2.0);
  deskUnderLight.position.set(-0.63, 0.64, -0.20);
  group.add(deskUnderLight);

  // 2. Creality 3D Printer on middle shelf (y = 1.00 m, left side of right bay)
  const pGroup = new THREE.Group();
  pGroup.position.set(0.30, 1.00, 0.02);
  group.add(pGroup);
  const pw = 0.36, ph = 0.46, pd = 0.36;
  // Base & top frame
  const pBase = box(pw, 0.055, pd, printerBodyMat);
  pBase.position.set(0, 0.0275, 0);
  pGroup.add(pBase);
  const pTop = box(pw, 0.04, pd, printerBodyMat);
  pTop.position.set(0, ph - 0.02, 0);
  pGroup.add(pTop);
  // Top riser lid
  const pLid = box(pw - 0.04, 0.045, pd - 0.04, printerGlassMat, false);
  pLid.position.set(0, ph + 0.022, 0);
  pGroup.add(pLid);
  // 4 corner columns + back wall
  [[-pw/2+0.02, -pd/2+0.02], [pw/2-0.02, -pd/2+0.02], [-pw/2+0.02, pd/2-0.02], [pw/2-0.02, pd/2-0.02]].forEach(([px, pz]) => {
    const col = box(0.036, ph, 0.036, printerBodyMat);
    col.position.set(px, ph / 2, pz);
    pGroup.add(col);
  });
  const pBack = box(pw - 0.02, ph - 0.06, 0.02, printerBodyMat);
  pBack.position.set(0, ph / 2, -pd / 2 + 0.01);
  pGroup.add(pBack);
  // Smoked glass front door & sides
  const pFrontGlass = box(pw - 0.05, ph - 0.08, 0.008, printerGlassMat, false);
  pFrontGlass.position.set(0, ph / 2, pd / 2 - 0.005);
  pGroup.add(pFrontGlass);
  const pLeftGlass = box(0.008, ph - 0.08, pd - 0.05, printerGlassMat, false);
  pLeftGlass.position.set(-pw / 2 + 0.005, ph / 2, 0);
  pGroup.add(pLeftGlass);
  // Print bed & toolhead inside
  const pBed = box(0.22, 0.012, 0.22, steelMat);
  pBed.position.set(0, 0.14, 0);
  pGroup.add(pBed);
  const pHead = box(0.06, 0.08, 0.06, new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.4 }));
  pHead.position.set(0, 0.34, 0);
  pGroup.add(pHead);
  // Front touchscreen sticking out on right corner
  const pLcd = box(0.11, 0.065, 0.02, steelMat);
  pLcd.position.set(0.11, 0.04, pd / 2 + 0.035);
  pLcd.rotation.x = -0.35;
  pGroup.add(pLcd);

  // Framed anime/art prints leaning on middle shelf right side (Photo 1)
  const artFrame1 = box(0.32, 0.42, 0.018, boardMat);
  artFrame1.position.set(0.76, 1.21, -0.22);
  artFrame1.rotation.x = -0.10;
  group.add(artFrame1);
  const artPrint1 = new THREE.Mesh(
    new THREE.PlaneGeometry(0.28, 0.38),
    new THREE.MeshStandardMaterial({ map: createArtTexture(), roughness: 0.6 })
  );
  artPrint1.position.set(0.76, 1.21, -0.209);
  artPrint1.rotation.x = -0.10;
  group.add(artPrint1);

  // 3. Lower shelf (y = 0.50 m): translucent storage box + filament spools + boxes + grey bin
  const storageBin = box(0.38, 0.26, 0.34, binPlasticMat, false);
  storageBin.position.set(0.95, 0.63, -0.04);
  group.add(storageBin);
  const binLid = box(0.40, 0.025, 0.36, new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.4 }));
  binLid.position.set(0.95, 0.765, -0.04);
  group.add(binLid);

  const cardBox1 = box(0.22, 0.20, 0.22, cardboardMat);
  cardBox1.position.set(0.84, 0.60, 0.14);
  group.add(cardBox1);
  const cardBox2 = box(0.22, 0.18, 0.22, cardboardMat);
  cardBox2.position.set(0.56, 0.59, -0.10);
  group.add(cardBox2);

  // Filament spools
  const spoolMat = new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.5 });
  const filMat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.4 });
  [0.58, 0.66].forEach(sx => {
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.065, 18), spoolMat);
    sp.rotation.z = Math.PI / 2;
    sp.position.set(sx, 0.60, 0.12);
    sp.castShadow = true;
    group.add(sp);
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.052, 16), filMat);
    core.rotation.z = Math.PI / 2;
    core.position.set(sx, 0.60, 0.12);
    group.add(core);
  });

  // Small grey cylindrical bin
  const greyBin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.068, 0.18, 16),
    new THREE.MeshStandardMaterial({ color: 0xb5bac2, roughness: 0.55 })
  );
  greyBin.position.set(0.36, 0.59, 0.14);
  greyBin.castShadow = true;
  group.add(greyBin);

  // 4. Workbench (y = 0.76 m) details from Photo 2: backpack, cutting mat, power strip, posters, heater
  const cutMat = box(0.38, 0.004, 0.26, new THREE.MeshStandardMaterial({ color: 0x16191f, roughness: 0.85 }), false);
  cutMat.position.set(-0.34, 0.762, 0.10);
  group.add(cutMat);

  const backpack = box(0.30, 0.42, 0.18, darkFabricMat);
  backpack.position.set(-0.26, 0.97, -0.05);
  backpack.rotation.x = -0.14;
  group.add(backpack);

  const wbPoster = box(0.42, 0.52, 0.016, boardMat);
  wbPoster.position.set(-0.48, 1.02, -0.24);
  wbPoster.rotation.x = -0.08;
  group.add(wbPoster);

  const powerStrip = box(0.24, 0.032, 0.06, steelMat);
  powerStrip.position.set(-0.82, 0.776, -0.14);
  group.add(powerStrip);

  // Small white floor heater under workbench (Photo 2)
  const heater = box(0.20, 0.24, 0.12, new THREE.MeshStandardMaterial({ color: 0xe7e5e0, roughness: 0.5 }));
  heater.position.set(-0.92, 0.12, -0.16);
  heater.rotation.y = 0.22;
  group.add(heater);

  return group;
}

/**
 * User's exact Portable AC (Philco: 40 cm W × 28 cm D × 71 cm H)
 * + 15 cm diameter corrugated exhaust hose going from the back up to the window
 */
export function createPortableAC() {
  const group = new THREE.Group();
  group.userData = {
    id: 'portable-ac',
    name: 'Ar Portátil Philco (40×28×71cm)',
    isCore: true,
    footprint: { w: 0.40, d: 0.28, h: 0.71 },
    elevatable: false
  };

  const bodyWhite = new THREE.MeshStandardMaterial({ color: 0xf1f4f8, roughness: 0.34, metalness: 0.04 });
  const topGrey = new THREE.MeshStandardMaterial({ color: 0xcbd2db, roughness: 0.45 });
  const darkVent = new THREE.MeshStandardMaterial({ color: 0x1e232a, roughness: 0.75 });
  const hoseMat = new THREE.MeshStandardMaterial({ color: 0xe6e4de, roughness: 0.68 });
  const plateMat = new THREE.MeshStandardMaterial({ color: 0xf4f5f6, roughness: 0.5 });

  // Note: Local X = 0.40 m (width), Local Z = 0.28 m (depth), Local Y = 0.71 m (height)
  // Front (Philco logo) faces +Z; back (exhaust hose) faces -Z toward North window wall
  const w = 0.40, d = 0.28, h = 0.71;

  // Main body
  const body = box(w, h - 0.03, d, bodyWhite);
  body.position.set(0, 0.03 + (h - 0.03) / 2, 0);
  group.add(body);

  // 4 small casters under base
  [[-w/2+0.05, -d/2+0.05], [w/2-0.05, -d/2+0.05], [-w/2+0.05, d/2-0.05], [w/2-0.05, d/2-0.05]].forEach(([cx, cz]) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.025, 10), darkVent);
    c.position.set(cx, 0.015, cz);
    group.add(c);
  });

  // Top recessed control panel & air vent with tilted flap (Photo 3)
  const ctrl = box(w - 0.06, 0.012, 0.08, topGrey, false);
  ctrl.position.set(0, h + 0.002, -0.07);
  group.add(ctrl);

  const ventHole = box(w - 0.10, 0.016, 0.10, darkVent, false);
  ventHole.position.set(0, h + 0.001, 0.04);
  group.add(ventHole);

  const flap = box(w - 0.10, 0.008, 0.095, bodyWhite);
  flap.position.set(0, h + 0.036, 0.035);
  flap.rotation.x = -0.75;
  group.add(flap);

  // Side intake grille
  const sideGrille = box(0.008, 0.34, d - 0.07, darkVent, false);
  sideGrille.position.set(-w / 2 - 0.002, 0.24, 0);
  group.add(sideGrille);

  // --- 15 cm DIAMETER CORRUGATED EXHAUST HOSE (radius = 0.075 m) ---
  // Exits back of AC (z = -0.14, y = 0.34) and curves cleanly up to left edge of window!
  // With AC positioned at (x = 0.46, z = 0.34), window left opening is at world (0.53, 1.13, -0.01)
  // => local target = (+0.07, 1.13, -0.35), staying strictly inside the room during vertical rise
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.02, 0.32, -d / 2),
    new THREE.Vector3(-0.02, 0.46, -0.22),
    new THREE.Vector3(0.01, 0.76, -0.22),
    new THREE.Vector3(0.04, 1.04, -0.23),
    new THREE.Vector3(0.07, 1.13, -0.35)
  ]);

  const hoseGeo = new THREE.TubeGeometry(curve, 36, 0.075, 16, false);
  const hoseMesh = new THREE.Mesh(hoseGeo, hoseMat);
  hoseMesh.castShadow = true;
  hoseMesh.receiveShadow = true;
  group.add(hoseMesh);

  // Corrugated accordion rings along the hose for unmistakable realism
  const ringMat = new THREE.MeshStandardMaterial({ color: 0xd0cdc5, roughness: 0.75 });
  const ringGeo = new THREE.TorusGeometry(0.0755, 0.0045, 6, 16);
  for (let i = 1; i < 24; i++) {
    const t = i / 24;
    const pt = curve.getPoint(t);
    const tan = curve.getTangent(t);
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.copy(pt);
    ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
    group.add(ring);
  }

  // White window seal adapter collar flush inside window recess (x_local = +0.07, z = -0.36)
  const winPlate = box(0.18, 1.14, 0.016, plateMat, false);
  winPlate.position.set(0.07, 1.57, -0.36);
  group.add(winPlate);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.028, 16), plateMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0.07, 1.13, -0.345);
  group.add(collar);

  return group;
}

// --- LIVING ROOM CORE EXISTING FURNITURE (FROM USER PHOTOS & MEASUREMENTS) ---

/**
 * Honey wood rectangular dining table (1.30 m × 0.80 m × 0.76 m) + 3 curved wooden chairs
 * Matching Photo 3: 2 chairs on +Z long edge (grey cushion left, black cushion right) + 1 chair on -Z
 */
export function createLivingDiningTable() {
  const group = new THREE.Group();
  group.userData = {
    id: 'lr-dining',
    name: 'Mesa de Jantar (1,30×0,80m)',
    isCore: true,
    footprint: { w: 1.30, d: 0.80, h: 0.76 },
    elevatable: false
  };

  const honeyWood = new THREE.MeshStandardMaterial({ color: 0xb0753c, roughness: 0.48 });
  const chairWood = new THREE.MeshStandardMaterial({ color: 0x9c6230, roughness: 0.45 });
  const greyCush = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.92 });
  const blackCush = new THREE.MeshStandardMaterial({ color: 0x1c1f24, roughness: 0.92 });

  const W = 1.30, D = 0.80, H = 0.76, topT = 0.036;
  // Tabletop + apron
  const top = box(W, topT, D, honeyWood);
  top.position.set(0, H - topT / 2, 0);
  group.add(top);
  const apron = box(W - 0.12, 0.065, D - 0.12, honeyWood);
  apron.position.set(0, H - topT - 0.032, 0);
  group.add(apron);

  // 4 solid square wood legs
  [[-W/2+0.04, -D/2+0.04], [W/2-0.04, -D/2+0.04], [-W/2+0.04, D/2-0.04], [W/2-0.04, D/2-0.04]].forEach(([lx, lz]) => {
    const leg = box(0.06, H - topT, 0.06, honeyWood);
    leg.position.set(lx, (H - topT) / 2, lz);
    group.add(leg);
  });

  function addBentwoodChair(cx, cz, rotY, cushMat) {
    const cg = new THREE.Group();
    cg.position.set(cx, 0, cz);
    cg.rotation.y = rotY;
    group.add(cg);

    // Round/curved seat
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.03, 18), chairWood);
    seat.position.set(0, 0.45, 0);
    seat.castShadow = true;
    cg.add(seat);

    if (cushMat) {
      const cush = box(0.36, 0.05, 0.36, cushMat);
      cush.position.set(0, 0.49, 0);
      cg.add(cush);
    }

    // 4 tapered wooden legs
    [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.012, 0.45, 8), chairWood);
      leg.position.set(lx, 0.225, lz);
      leg.castShadow = true;
      cg.add(leg);
    });

    // Curved backrest posts + top rail (facing -Z toward table)
    [-0.15, 0.15].forEach(bx => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.015, 0.38, 8), chairWood);
      post.position.set(bx, 0.64, 0.17);
      post.rotation.x = 0.10;
      cg.add(post);
    });
    const rail = box(0.36, 0.065, 0.025, chairWood);
    rail.position.set(0, 0.81, 0.19);
    cg.add(rail);
  }

  // 2 foreground chairs on +Z side (grey on -X / South, black on +X / North)
  addBentwoodChair(-0.30, D / 2 + 0.14, 0, greyCush);
  addBentwoodChair( 0.30, D / 2 + 0.14, 0, blackCush);
  // 1 chair tucked on -Z side (by the curtain)
  addBentwoodChair( 0.15, -D / 2 - 0.12, Math.PI, null);

  return group;
}

/**
 * Navy blue armless tufted sofa-bed (1.91 m × 0.94 m × 0.86 m) + Pikachu & cream tasseled pillows
 */
export function createLivingSofa() {
  const group = new THREE.Group();
  group.userData = {
    id: 'lr-sofa',
    name: 'Sofá Azul Marinho (1,91×0,94m)',
    isCore: true,
    footprint: { w: 1.91, d: 0.94, h: 0.86 },
    elevatable: false
  };

  const navyFabric = new THREE.MeshStandardMaterial({ color: 0x26354d, roughness: 0.92 });
  const navyTuft = new THREE.MeshStandardMaterial({ color: 0x1d293d, roughness: 0.95 });
  const woodLeg = new THREE.MeshStandardMaterial({ color: 0x9c6230, roughness: 0.5 });
  const creamPillowMat = new THREE.MeshStandardMaterial({ color: 0xd8cdb8, roughness: 0.94 });
  const pikachuMat = new THREE.MeshStandardMaterial({ map: createPikachuPillowTexture(), roughness: 0.88 });

  const W = 1.91, D = 0.94;

  // 4 caramel wood legs
  [[-W/2+0.14, -D/2+0.14], [W/2-0.14, -D/2+0.14], [-W/2+0.14, D/2-0.14], [W/2-0.14, D/2-0.14]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.016, 0.18, 10), woodLeg);
    leg.position.set(lx, 0.09, lz);
    leg.castShadow = true;
    group.add(leg);
  });

  // Lower wooden frame
  const baseFrame = box(W - 0.16, 0.09, D - 0.18, navyTuft);
  baseFrame.position.set(0, 0.22, 0);
  group.add(baseFrame);

  // Thick tufted seat mattress (slightly overhanging & pillowy like Photos 1 & 4)
  const seat = box(W, 0.19, 0.66, navyFabric);
  seat.position.set(0, 0.35, 0.14);
  group.add(seat);

  // Reclined tufted backrest (no armrests, angled gently back)
  const back = box(W, 0.50, 0.21, navyFabric);
  back.position.set(0, 0.59, -0.27);
  back.rotation.x = -0.26;
  group.add(back);

  // Subtle vertical tuft seams dividing the 3 plush bays
  [-0.32, 0.32].forEach(sx => {
    const s1 = box(0.015, 0.02, 0.65, navyTuft, false);
    s1.position.set(sx, 0.448, 0.14);
    group.add(s1);
    const s2 = box(0.015, 0.48, 0.02, navyTuft, false);
    s2.position.set(sx, 0.59, -0.165);
    s2.rotation.x = -0.26;
    group.add(s2);
  });

  // Bright yellow Pikachu pillow (on -X local -> closer to 1.50m divider at rotY = PI!)
  const pika = box(0.36, 0.34, 0.10, pikachuMat);
  pika.position.set(-0.52, 0.56, -0.06);
  pika.rotation.set(-0.22, 0.14, -0.10);
  group.add(pika);

  // Cream woven diamond pillow with tassels (right-center)
  const cream = box(0.42, 0.40, 0.12, creamPillowMat);
  cream.position.set(0.18, 0.54, 0.02);
  cream.rotation.set(-0.48, -0.18, 0.18);
  group.add(cream);

  return group;
}

/**
 * Round navy upholstered ottoman / puff with 3 angled wooden legs (Photos 1 & 2)
 */
export function createLivingPuff() {
  const group = new THREE.Group();
  group.userData = {
    id: 'lr-puff',
    name: 'Puff Redondo Azul',
    isCore: true,
    footprint: { w: 0.38, d: 0.38, h: 0.42 },
    elevatable: false
  };

  const navy = new THREE.MeshStandardMaterial({ color: 0x1e2d4a, roughness: 0.88 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x9c5f2e, roughness: 0.48 });

  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.185, 0.22, 24), navy);
  drum.position.set(0, 0.31, 0);
  drum.castShadow = true;
  group.add(drum);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.194, 0.194, 0.018, 24), wood);
  belt.position.set(0, 0.28, 0);
  group.add(belt);

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = box(0.036, 0.30, 0.024, wood);
    leg.position.set(Math.sin(a) * 0.175, 0.15, Math.cos(a) * 0.175);
    leg.rotation.y = a;
    leg.rotation.x = -0.12;
    group.add(leg);
  }

  return group;
}

/**
 * Walnut floating shelf above sofa (60 × 20 cm) with exact collectibles from Photo 4
 */
export function createLivingSofaShelf(variant = 'low') {
  const isLow = variant === 'low';
  const group = new THREE.Group();
  group.userData = {
    id: isLow ? 'lr-shelf-low' : 'lr-shelf-high',
    name: isLow ? 'Prateleira Sofá Baixa (60×20cm)' : 'Prateleira Sofá Alta (60×20cm)',
    isCore: true,
    footprint: { w: 0.60, d: 0.20, h: 0.45 },
    elevatable: true
  };

  const walnut = new THREE.MeshStandardMaterial({ color: 0x8a5e3c, roughness: 0.52 });
  const blackBracket = new THREE.MeshStandardMaterial({ color: 0x1a1d22, roughness: 0.45, metalness: 0.6 });
  const whiteFrame = new THREE.MeshStandardMaterial({ color: 0xf4f5f6, roughness: 0.5 });

  // Board (bottom at y = 0, top at y = 0.024)
  const board = box(0.60, 0.024, 0.20, walnut);
  board.position.set(0, 0.012, 0);
  group.add(board);

  // 2 small black brackets
  [-0.20, 0.20].forEach(bx => {
    const br = box(0.025, 0.035, 0.18, blackBracket);
    br.position.set(bx, 0.012, 0.005);
    group.add(br);
  });

  if (isLow) {
    // Spider-Verse framed red print leaning on left
    const fr = box(0.24, 0.34, 0.015, whiteFrame);
    fr.position.set(-0.08, 0.19, -0.06);
    fr.rotation.x = -0.08;
    group.add(fr);
    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(0.21, 0.30),
      new THREE.MeshStandardMaterial({ color: 0xc94a4a, roughness: 0.65 })
    );
    art.position.set(-0.08, 0.19, -0.051);
    art.rotation.x = -0.08;
    group.add(art);

    // Mini collectible figurines along front
    const figColors = [0x3b82f6, 0x22c55e, 0xef4444, 0xf8fafc, 0xf59e0b];
    figColors.forEach((col, i) => {
      const fig = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.018, 0.075, 10),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 })
      );
      fig.position.set(-0.21 + i * 0.068, 0.062, 0.04);
      group.add(fig);
    });

    // Clear glass cylinder on right
    const cyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.22, 14),
      new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.38, roughness: 0.1 })
    );
    cyl.position.set(0.18, 0.134, 0.01);
    group.add(cyl);
  } else {
    // Upper shelf: Acrylic display box with dragon figure on left + Luffy Gear 5 poster + mini lamp on right
    const acrylic = box(0.24, 0.28, 0.17, new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc, transparent: true, opacity: 0.28, roughness: 0.08
    }), false);
    acrylic.position.set(-0.15, 0.164, 0);
    group.add(acrylic);
    const ped = box(0.09, 0.014, 0.09, blackBracket);
    ped.position.set(-0.15, 0.031, 0);
    group.add(ped);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.09, 8), blackBracket);
    stem.position.set(-0.15, 0.08, 0);
    group.add(stem);
    const dragon = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.065),
      new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.55 })
    );
    dragon.scale.set(1.5, 0.85, 0.7);
    dragon.position.set(-0.15, 0.145, 0);
    group.add(dragon);

    // Gear 5 framed poster on right
    const fr = box(0.26, 0.38, 0.016, whiteFrame);
    fr.position.set(0.14, 0.21, -0.06);
    fr.rotation.x = -0.08;
    group.add(fr);
    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(0.23, 0.34),
      new THREE.MeshStandardMaterial({ map: createPosterVariantTexture(3), roughness: 0.65 })
    );
    art.position.set(0.14, 0.21, -0.05);
    art.rotation.x = -0.08;
    group.add(art);

    // Small white-dome ambient lamp on front-right
    const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.04, 14), blackBracket);
    lBase.position.set(0.18, 0.044, 0.045);
    group.add(lBase);
    const lTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.034, 0.036, 0.065, 14),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3d6, emissiveIntensity: 0.9 })
    );
    lTop.position.set(0.18, 0.095, 0.045);
    group.add(lTop);
  }

  return group;
}

/**
 * 8 A3 White-Framed Posters (33 × 45 cm each, 2.5 cm gap, 4 cols × 2 rows = 1.395 × 0.925 m)
 * Bottom edge at local y = 0 (placed at y = 0.97 m, right edge 2.11 m from East wall)
 */
export function createLivingGallery8() {
  const group = new THREE.Group();
  const fw = 0.33, fh = 0.45, gap = 0.025;
  const totalW = 4 * fw + 3 * gap; // 1.395
  const totalH = 2 * fh + gap;     // 0.925

  group.userData = {
    id: 'lr-gallery-8',
    name: 'Galeria 8 Quadros A3 (1,40×0,93m)',
    isCore: true,
    footprint: { w: totalW, d: 0.03, h: totalH },
    elevatable: true
  };

  const whiteFrame = new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.45 });
  const border = 0.018;

  for (let row = 0; row < 2; row++) {
    // row 0 = top row, row 1 = bottom row (matches Photo 2 order)
    const yCenter = row === 0 ? (fh + gap + fh / 2) : (fh / 2);
    for (let col = 0; col < 4; col++) {
      const idx = row * 4 + col;
      const xCenter = -totalW / 2 + fw / 2 + col * (fw + gap);

      const frame = box(fw, fh, 0.020, whiteFrame);
      frame.position.set(xCenter, yCenter, 0);
      group.add(frame);

      const art = new THREE.Mesh(
        new THREE.PlaneGeometry(fw - border * 2, fh - border * 2),
        new THREE.MeshStandardMaterial({ map: createPosterVariantTexture(idx), roughness: 0.65 })
      );
      art.position.set(xCenter, yCenter, 0.011);
      group.add(art);
    }
  }

  return group;
}

// --- BEDROOM CORE EXISTING FURNITURE (FROM USER PHOTOS & MEASUREMENTS) ---

/**
 * Bedroom box bed (1.90 m L × 1.80 m W × 0.65 m H) with black base & navy geometric quilt
 */
export function createBedroomBed() {
  const group = new THREE.Group();
  group.userData = {
    id: 'br-bed',
    name: 'Cama Box (1,90×1,80×0,65m)',
    isCore: true,
    footprint: { w: 1.80, d: 1.90, h: 0.65 },
    elevatable: false
  };

  const blackBase = new THREE.MeshStandardMaterial({ color: 0x181a1f, roughness: 0.85 });
  const quiltMat = new THREE.MeshStandardMaterial({ map: createNavyQuiltTexture(), roughness: 0.90 });
  const pillowMat = new THREE.MeshStandardMaterial({ color: 0x9aa3b2, roughness: 0.88 });

  const W = 1.80, L = 1.90, H = 0.65;

  // Box spring base (0.04..0.34)
  const base = box(W - 0.04, 0.30, L - 0.04, blackBase);
  base.position.set(0, 0.19, 0);
  group.add(base);

  // Feet
  [[-W/2+0.08, -L/2+0.08], [W/2-0.08, -L/2+0.08], [-W/2+0.08, L/2-0.08], [W/2-0.08, L/2-0.08]].forEach(([fx, fz]) => {
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.04, 8), blackBase);
    f.position.set(fx, 0.02, fz);
    group.add(f);
  });

  // Mattress covered by navy geometric quilted bedspread (up to 0.65 m!)
  const mattress = box(W, 0.31, L, quiltMat);
  mattress.position.set(0, 0.34 + 0.155, 0);
  group.add(mattress);

  // Slight draped bedspread skirt around all visible edges
  const drapeL = box(W + 0.03, 0.22, 0.02, quiltMat);
  drapeL.position.set(0, 0.33, L / 2 + 0.006);
  group.add(drapeL);
  const drapeSideL = box(0.02, 0.22, L + 0.02, quiltMat);
  drapeSideL.position.set(-W / 2 - 0.006, 0.33, 0);
  group.add(drapeSideL);
  const drapeSideR = box(0.02, 0.22, L + 0.02, quiltMat);
  drapeSideR.position.set(W / 2 + 0.006, 0.33, 0);
  group.add(drapeSideR);

  // Grey pillows at -Z head end
  [-0.42, 0.36].forEach((px, idx) => {
    const pil = box(0.62, 0.13, 0.38, pillowMat);
    pil.position.set(px, H + 0.04, -L / 2 + 0.24);
    pil.rotation.x = idx === 1 ? 0.18 : 0.08;
    group.add(pil);
  });

  return group;
}

/**
 * White 2-sliding-door wardrobe (1.50 m W × 0.55 m D × 2.20 m H) with full mirror on left door (Photo 4)
 */
export function createBedroomWardrobe() {
  const group = new THREE.Group();
  group.userData = {
    id: 'br-wardrobe',
    name: 'Guarda-Roupa Espelhado (1,50×0,55×2,20m)',
    isCore: true,
    footprint: { w: 1.50, d: 0.55, h: 2.20 },
    elevatable: false
  };

  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f3f5, roughness: 0.45 });
  const alumMat = new THREE.MeshStandardMaterial({ color: 0xc2c7cc, roughness: 0.32, metalness: 0.6 });
  const mirrorMat = new THREE.MeshStandardMaterial({
    map: createMirrorTexture(),
    color: 0xffffff,
    metalness: 0.68,
    roughness: 0.08
  });

  const W = 1.50, D = 0.55, H = 2.20;

  // Main wardrobe carcass
  const body = box(W, H, D - 0.04, whiteMat);
  body.position.set(0, H / 2, -0.02);
  group.add(body);

  // Top & bottom rail trim
  const topTrim = box(W, 0.075, D, whiteMat);
  topTrim.position.set(0, H - 0.0375, 0);
  group.add(topTrim);
  const botTrim = box(W, 0.075, D, whiteMat);
  botTrim.position.set(0, 0.0375, 0);
  group.add(botTrim);

  // Left sliding door (-X -> East/window side at rotY = PI!): FULL MIRROR with aluminum trim
  const doorH = H - 0.16;
  const doorW = W / 2 - 0.01;
  const mirrorDoorFrame = box(doorW, doorH, 0.022, alumMat);
  mirrorDoorFrame.position.set(-W / 4, H / 2, D / 2 - 0.025);
  group.add(mirrorDoorFrame);

  const mirrorGlass = new THREE.Mesh(new THREE.PlaneGeometry(doorW - 0.035, doorH - 0.035), mirrorMat);
  mirrorGlass.position.set(-W / 4, H / 2, D / 2 - 0.013);
  group.add(mirrorGlass);

  // Right sliding door (+X): matte white panel with aluminum side pulls
  const whiteDoor = box(doorW, doorH, 0.024, whiteMat);
  whiteDoor.position.set(W / 4, H / 2, D / 2 - 0.012);
  group.add(whiteDoor);
  const pullL = box(0.022, doorH, 0.028, alumMat);
  pullL.position.set(0.01, H / 2, D / 2 - 0.01);
  group.add(pullL);
  const pullR = box(0.022, doorH, 0.028, alumMat);
  pullR.position.set(W / 2 - 0.015, H / 2, D / 2 - 0.01);
  group.add(pullR);

  // Storage boxes tucked cleanly inside top of wardrobe (matching Photo 4!)
  const box1 = box(0.36, 0.20, 0.30, new THREE.MeshStandardMaterial({ color: 0xb98b5c, roughness: 0.85 }));
  box1.position.set(-0.42, H + 0.10, 0.04);
  group.add(box1);
  const box2 = box(0.34, 0.22, 0.28, new THREE.MeshStandardMaterial({ color: 0x1e4d36, roughness: 0.78 }));
  box2.position.set(0.44, H + 0.11, 0.04);
  group.add(box2);

  return group;
}

/**
 * Stepped wall-mounted industrial bookshelf (1.50 m W × 0.29 m D × 0.72 m H; top shelf 1.00 m on North/+X side)
 * Matching Photos 2 & 3!
 */
export function createBedroomSteppedShelf() {
  const group = new THREE.Group();
  group.userData = {
    id: 'br-step-shelf',
    name: 'Estante Suspensa (1,50×0,29×0,72m)',
    isCore: true,
    footprint: { w: 1.50, d: 0.29, h: 0.72 },
    elevatable: true
  };

  const steel = new THREE.MeshStandardMaterial({ color: 0x191c22, roughness: 0.42, metalness: 0.65 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x9b724b, roughness: 0.56 });
  const W = 1.50, D = 0.29, H = 0.72;
  const barT = 0.020;

  // Bottom shelf (1.50 m, y = 0) & Middle shelf (1.50 m, y = 0.36)
  const sBot = box(W, 0.020, D, wood);
  sBot.position.set(0, 0.01, 0);
  group.add(sBot);

  const sMid = box(W, 0.020, D, wood);
  sMid.position.set(0, 0.36, 0);
  group.add(sMid);

  // Top shelf (1.00 m ONLY on +X / North corner side: x = -0.25..+0.75, center x = +0.25, y = 0.71)
  const sTop = box(1.00, 0.020, D, wood);
  sTop.position.set(0.25, H - 0.01, 0);
  group.add(sTop);

  // 4 black metal rectangular side frames:
  // Far-left (-0.74) is half-height (0..0.37); other 3 (-0.25, +0.25, +0.74) are full height (0..0.72)
  function addRectFrame(fx, fh) {
    const front = box(barT, fh, barT, steel);
    front.position.set(fx, fh / 2, D / 2 - barT / 2);
    group.add(front);
    const back = box(barT, fh, barT, steel);
    back.position.set(fx, fh / 2, -D / 2 + barT / 2);
    group.add(back);
    const topBar = box(barT, barT, D, steel);
    topBar.position.set(fx, fh - barT / 2, 0);
    group.add(topBar);
    const botBar = box(barT, barT, D, steel);
    botBar.position.set(fx, barT / 2, 0);
    group.add(botBar);
  }
  addRectFrame(-0.74, 0.37);
  addRectFrame(-0.25, H);
  addRectFrame( 0.25, H);
  addRectFrame( 0.74, H);

  // Fun shelf details from Photos 2 & 3 (books, Pokéball cube, black Spider-Man tube, collector boxes on top)
  const bookCols = [0x1e293b, 0x3b82f6, 0x64748b, 0xd97706, 0x0f172a, 0x38bdf8];
  for (let i = 0; i < 6; i++) {
    const bk = box(0.026, 0.19, 0.16, new THREE.MeshStandardMaterial({ color: bookCols[i], roughness: 0.7 }));
    bk.position.set(-0.56 + i * 0.032, 0.115, 0);
    group.add(bk);
  }
  // Pokéball red/white cube on middle shelf
  const pokeW = box(0.09, 0.045, 0.09, new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }));
  pokeW.position.set(-0.08, 0.393, 0.02);
  group.add(pokeW);
  const pokeR = box(0.09, 0.045, 0.09, new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 }));
  pokeR.position.set(-0.08, 0.438, 0.02);
  group.add(pokeR);
  // Tall black collector tube
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.28, 14), steel);
  tube.position.set(0.11, 0.51, 0);
  group.add(tube);
  // Collector boxes on top shelf
  [[-0.08, 0.13, 0.16, 0x7c5c44], [0.14, 0.16, 0.21, 0xd6cfc2], [0.46, 0.24, 0.24, 0x261d19]].forEach(([bx, bw, bh, col]) => {
    const cb = box(bw, bh, 0.16, new THREE.MeshStandardMaterial({ color: col, roughness: 0.72 }));
    cb.position.set(bx, H + bh / 2, 0);
    group.add(cb);
  });

  return group;
}

/**
 * 3 White-framed A3 posters (33 × 45 cm each) on West wall beside doorway & stepped shelf (Photo 3)
 */
export function createBedroomPosters3() {
  const group = new THREE.Group();
  group.userData = {
    id: 'br-posters-3',
    name: '3 Quadros A3 Parede (33×45cm)',
    isCore: true,
    footprint: { w: 0.72, d: 0.03, h: 0.94 },
    elevatable: true
  };

  const whiteFrame = new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.45 });
  const fw = 0.33, fh = 0.45, border = 0.018;

  const specs = [
    { x: -0.19, y: 0.45 / 2,         texIdx: 1 }, // lower-left (Spirited Away blue)
    { x: -0.19, y: 0.48 + 0.45 / 2,  texIdx: 3 }, // upper-left (Ghibli sky clouds)
    { x:  0.17, y: 0.14 + 0.45 / 2,  texIdx: 7 }  // right beside stepped shelf (Snorlax green)
  ];

  specs.forEach(sp => {
    const fr = box(fw, fh, 0.020, whiteFrame);
    fr.position.set(sp.x, sp.y, 0);
    group.add(fr);
    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(fw - border * 2, fh - border * 2),
      new THREE.MeshStandardMaterial({ map: createPosterVariantTexture(sp.texIdx), roughness: 0.65 })
    );
    art.position.set(sp.x, sp.y, 0.011);
    group.add(art);
  });

  return group;
}

/**
 * Stacked translucent acrylic shoe organizer (27 × 32 × 56 cm, Photo 1)
 */
export function createBedroomShoeBox(index = 1) {
  const group = new THREE.Group();
  group.userData = {
    id: `br-shoe-${index}`,
    name: `Guarda-Sapato ${index} (27×32×56cm)`,
    isCore: true,
    footprint: { w: 0.27, d: 0.32, h: 0.56 },
    elevatable: false
  };

  const clearMat = new THREE.MeshPhysicalMaterial({
    color: 0xe8edf2,
    transparent: true,
    opacity: 0.42,
    roughness: 0.18
  });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xd5dce3, roughness: 0.4 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: index === 1 ? 0xe5e0d8 : 0x2c323d, roughness: 0.85 });

  const W = 0.27, D = 0.32, H = 0.56;
  const tiers = 3;
  const th = H / tiers;

  for (let i = 0; i < tiers; i++) {
    const cy = i * th + th / 2;
    const tier = box(W, th - 0.008, D, clearMat, false);
    tier.position.set(0, cy, 0);
    group.add(tier);

    // Subtle divider plate
    const plate = box(W, 0.008, D, rimMat, false);
    plate.position.set(0, (i + 1) * th - 0.004, 0);
    group.add(plate);

    // Sneaker silhouette inside
    const sh = box(W * 0.62, th * 0.45, D * 0.72, shoeMat);
    sh.position.set(0, i * th + th * 0.32, 0);
    group.add(sh);
  }

  // Detail on top: black pouch on #1 or folded clothes on #2 (Photo 1)
  if (index === 1) {
    const pouch = box(0.11, 0.025, 0.16, new THREE.MeshStandardMaterial({ color: 0x181b20, roughness: 0.6 }));
    pouch.position.set(0, H + 0.012, 0);
    pouch.rotation.y = 0.35;
    group.add(pouch);
  } else {
    const clothes = box(0.22, 0.08, 0.24, new THREE.MeshStandardMaterial({ color: 0x242a34, roughness: 0.92 }));
    clothes.position.set(0, H + 0.04, 0);
    group.add(clothes);
  }

  return group;
}

// --- PARAMETRIC DECORATION CATALOG & FINISH PALETTE ---

export const DECOR_FINISHES = [
  { id: 'oak-light',  name: 'Freijó Claro',   hex: '#cfa374' },
  { id: 'oak-honey',  name: 'Carvalho Mel',   hex: '#b68656' },
  { id: 'walnut',     name: 'Nogueira',       hex: '#6b472e' },
  { id: 'wenge',      name: 'Tabaco Escuro',  hex: '#3b261d' },
  { id: 'white',      name: 'Branco Fosco',   hex: '#f1f5f9' },
  { id: 'sand',       name: 'Areia / Bege',   hex: '#d6cbb8' },
  { id: 'grey',       name: 'Cinza Urbano',   hex: '#64748b' },
  { id: 'black',      name: 'Preto Fosco',    hex: '#1e222a' },
  { id: 'sage',       name: 'Verde Sálvia',   hex: '#6e8c74' },
  { id: 'petrol',     name: 'Azul Petróleo',  hex: '#2e5266' },
  { id: 'terracotta', name: 'Terracota',      hex: '#b5674f' }
];

export const DECOR_LED_COLORS = [
  { name: 'Âmbar Quente', hex: '#ff9b42' },
  { name: 'Branco Quente', hex: '#ffd9a0' },
  { name: 'Branco Neutro', hex: '#f8fafc' },
  { name: 'Azul Gelo',    hex: '#38bdf8' },
  { name: 'Roxo',         hex: '#a855f7' },
  { name: 'Verde',        hex: '#22c55e' },
  { name: 'Rosa/Verm.',   hex: '#f43f5e' }
];

export const CATALOG = [
  {
    type: 'ripado', icon: '▥', title: 'Painel Ripado', dim: '1,20×0,90 m',
    elevatable: true, defaultY: 0.75, defaultColor: '#6b472e',
    defaults: { w: 1.20, h: 0.90, d: 0.04 },
    axes: {
      w: { label: 'Larg', min: 0.25, max: 3.10 },
      h: { label: 'Alt',  min: 0.25, max: 2.55 },
      d: { label: 'Prof', min: 0.02, max: 0.12 }
    }
  },
  {
    type: 'shelf', icon: '▭', title: 'Prateleira', dim: '1,20×0,25 m',
    elevatable: true, defaultY: 1.50, defaultColor: '#b68656', hasShelfLed: true,
    defaults: { w: 1.20, h: 0.036, d: 0.25 },
    axes: {
      w: { label: 'Larg', min: 0.30, max: 2.80 },
      d: { label: 'Prof', min: 0.12, max: 0.55 },
      h: { label: 'Esp',  min: 0.02, max: 0.08 }
    }
  },
  {
    type: 'wall_spot', icon: '◉', title: 'Spot de Parede', dim: '14–160 cm',
    elevatable: true, defaultY: 1.98, defaultColor: '#1e222a', hasLightColor: true,
    defaults: { w: 0.14, h: 0.15, d: 0.12 },
    axes: {
      w: { label: 'Larg', min: 0.12, max: 1.80 },
      h: { label: 'Alt',  min: 0.10, max: 0.28 }
    }
  },
  {
    type: 'desk_lamp', icon: '◒', title: 'Luminária Mesa', dim: 'Ø18×42 cm',
    elevatable: true, defaultY: 0.75, defaultColor: '#1e222a', hasLightColor: true,
    defaults: { w: 0.18, h: 0.42, d: 0.18 },
    axes: {
      w: { label: 'Diâm', min: 0.12, max: 0.36 },
      h: { label: 'Alt',  min: 0.24, max: 0.70 }
    }
  },
  {
    type: 'wall_rack', icon: '⊤', title: 'Cabideiro Parede', dim: '60×10 cm',
    elevatable: true, defaultY: 1.65, defaultColor: '#1e222a',
    defaults: { w: 0.60, h: 0.10, d: 0.06 },
    axes: {
      w: { label: 'Larg', min: 0.25, max: 1.50 },
      h: { label: 'Alt',  min: 0.06, max: 0.22 }
    }
  },
  {
    type: 'bookcase', icon: '▤', title: 'Estante Alta', dim: '0,80×0,32×1,85m',
    elevatable: false, defaultY: 0, defaultColor: '#b68656',
    defaults: { w: 0.80, h: 1.85, d: 0.32 },
    axes: {
      w: { label: 'Larg', min: 0.40, max: 2.40 },
      h: { label: 'Alt',  min: 0.55, max: 2.50 },
      d: { label: 'Prof', min: 0.20, max: 0.65 }
    }
  },
  {
    type: 'bed', icon: '🛏', title: 'Cama', dim: '1,40×1,90 m',
    elevatable: false, defaultY: 0, defaultColor: '#64748b',
    defaults: { w: 1.40, h: 1.10, d: 1.90 },
    axes: {
      w: { label: 'Larg', min: 0.85, max: 2.05 },
      d: { label: 'Comp', min: 1.85, max: 2.15 },
      h: { label: 'Cabec.', min: 0.70, max: 1.50 }
    }
  },
  {
    type: 'wardrobe', icon: '▯', title: 'Guarda-Roupa', dim: '1,60×0,55×2,20m',
    elevatable: false, defaultY: 0, defaultColor: '#f1f5f9',
    defaults: { w: 1.60, h: 2.20, d: 0.55 },
    axes: {
      w: { label: 'Larg', min: 0.70, max: 2.65 },
      d: { label: 'Prof', min: 0.40, max: 0.68 },
      h: { label: 'Alt',  min: 1.60, max: 2.50 }
    }
  },
  {
    type: 'curtain', icon: '‖', title: 'Cortina Teto-Chão', dim: '2,20×2,52 m',
    elevatable: false, defaultY: 0, defaultColor: '#d6cbb8',
    defaults: { w: 2.20, h: 2.52, d: 0.12 },
    axes: {
      w: { label: 'Larg', min: 1.00, max: 3.08 },
      h: { label: 'Alt',  min: 1.60, max: 2.54 }
    }
  },
  {
    type: 'headboard_shelf', icon: '⌺', title: 'Cabeceira c/ Apoio', dim: '1,85×1,08×0,16m',
    elevatable: true, defaultY: 0, defaultColor: '#b68656', hasBackLed: true,
    defaults: { w: 1.85, h: 1.08, d: 0.16 },
    axes: {
      w: { label: 'Larg', min: 0.90, max: 2.65 },
      h: { label: 'Alt',  min: 0.70, max: 1.55 },
      d: { label: 'Prof', min: 0.10, max: 0.28 }
    }
  },
  {
    type: 'headboard', icon: '▤', title: 'Cabeceira Estofada', dim: '1,85×1,15 m',
    elevatable: true, defaultY: 0, defaultColor: '#d6cbb8', hasBackLed: true,
    defaults: { w: 1.85, h: 1.15, d: 0.08 },
    axes: {
      w: { label: 'Larg', min: 0.90, max: 2.65 },
      h: { label: 'Alt',  min: 0.55, max: 1.65 },
      d: { label: 'Prof', min: 0.04, max: 0.14 }
    }
  },
  {
    type: 'nightstand', icon: '◫', title: 'Criado-Mudo', dim: '38×35×56 cm',
    elevatable: false, defaultY: 0, defaultColor: '#b68656',
    defaults: { w: 0.38, h: 0.56, d: 0.35 },
    axes: {
      w: { label: 'Larg', min: 0.26, max: 0.75 },
      d: { label: 'Prof', min: 0.24, max: 0.55 },
      h: { label: 'Alt',  min: 0.35, max: 0.75 }
    }
  },
  {
    type: 'mirror_organic', icon: '◐', title: 'Espelho Orgânico', dim: '95×75 cm',
    elevatable: true, defaultY: 1.00, defaultColor: '#1e222a', hasBackLed: true,
    defaults: { w: 0.95, h: 0.75, d: 0.03 },
    axes: {
      w: { label: 'Larg', min: 0.40, max: 1.60 },
      h: { label: 'Alt',  min: 0.40, max: 1.60 }
    }
  },
  {
    type: 'mirror_round', icon: '◯', title: 'Espelho Redondo', dim: 'Ø70 cm',
    elevatable: true, defaultY: 1.08, defaultColor: '#1e222a', hasBackLed: true,
    defaults: { w: 0.70, h: 0.70, d: 0.03 },
    axes: {
      w: { label: 'Diâm', min: 0.35, max: 1.35 }
    }
  },
  {
    type: 'pendant_lamp', icon: '⏚', title: 'Pendente Teto', dim: 'Ø42 cm',
    elevatable: true, defaultY: 1.56, defaultColor: '#1e222a', hasLightColor: true,
    defaults: { w: 0.42, h: 0.22, d: 0.42 },
    axes: {
      w: { label: 'Diâm', min: 0.18, max: 0.85 },
      h: { label: 'Cúpula', min: 0.12, max: 0.45 }
    }
  },
  {
    type: 'floating_rack', icon: '▭', title: 'Aparador Suspenso', dim: '1,80×0,30×0,20m',
    elevatable: true, defaultY: 0.50, defaultColor: '#b68656', hasShelfLed: true,
    defaults: { w: 1.80, h: 0.20, d: 0.30 },
    axes: {
      w: { label: 'Larg', min: 0.90, max: 2.60 },
      d: { label: 'Prof', min: 0.20, max: 0.45 },
      h: { label: 'Alt',  min: 0.14, max: 0.45 }
    }
  },
  {
    type: 'projector_screen', icon: '▣', title: 'Tela Projetor', dim: '1,80×1,05 m',
    elevatable: true, defaultY: 0.92, defaultColor: '#1e222a',
    defaults: { w: 1.80, h: 1.05, d: 0.08 },
    axes: {
      w: { label: 'Larg', min: 1.20, max: 2.40 },
      h: { label: 'Alt',  min: 0.70, max: 1.45 }
    }
  },
  {
    type: 'tv_unit', icon: '📺', title: 'Rack + TV', dim: '1,80×0,40 m',
    elevatable: false, defaultY: 0, defaultColor: '#b68656',
    defaults: { w: 1.80, h: 0.55, d: 0.40 },
    axes: {
      w: { label: 'Larg', min: 1.00, max: 3.00 },
      d: { label: 'Prof', min: 0.28, max: 0.58 },
      h: { label: 'Alt',  min: 0.35, max: 0.80 }
    }
  },
  {
    type: 'coffee_table', icon: '▭', title: 'Mesa de Centro', dim: '0,90×0,55 m',
    elevatable: false, defaultY: 0, defaultColor: '#b68656',
    defaults: { w: 0.90, h: 0.38, d: 0.55 },
    axes: {
      w: { label: 'Larg', min: 0.45, max: 1.50 },
      d: { label: 'Prof', min: 0.35, max: 1.00 },
      h: { label: 'Alt',  min: 0.25, max: 0.55 }
    }
  },
  {
    type: 'dining_table', icon: '⊞', title: 'Mesa de Jantar', dim: '1,40×0,80 m',
    elevatable: false, defaultY: 0, defaultColor: '#cfa374',
    defaults: { w: 1.40, h: 0.76, d: 0.80 },
    axes: {
      w: { label: 'Larg', min: 0.80, max: 2.20 },
      d: { label: 'Prof', min: 0.65, max: 1.10 },
      h: { label: 'Alt',  min: 0.72, max: 0.82 }
    }
  },
  {
    type: 'sofa', icon: '⌸', title: 'Sofá / Poltrona', dim: '1,45×0,80 m',
    elevatable: false, defaultY: 0, defaultColor: '#64748b',
    defaults: { w: 1.45, h: 0.78, d: 0.80 },
    axes: {
      w: { label: 'Larg', min: 0.70, max: 2.20 },
      d: { label: 'Prof', min: 0.60, max: 1.10 },
      h: { label: 'Alt',  min: 0.65, max: 1.05 }
    }
  },
  {
    type: 'cabinet', icon: '⊟', title: 'Aparador / Cômoda', dim: '1,20×0,40×0,78m',
    elevatable: false, defaultY: 0, defaultColor: '#f1f5f9',
    defaults: { w: 1.20, h: 0.78, d: 0.40 },
    axes: {
      w: { label: 'Larg', min: 0.40, max: 2.40 },
      h: { label: 'Alt',  min: 0.35, max: 1.50 },
      d: { label: 'Prof', min: 0.25, max: 0.65 }
    }
  },
  {
    type: 'rug', icon: '▦', title: 'Tapete', dim: '1,50×2,00 m',
    elevatable: false, defaultY: 0, defaultColor: '#d6cbb8',
    defaults: { w: 1.50, h: 0.01, d: 2.00 },
    axes: {
      w: { label: 'Larg', min: 0.50, max: 2.38 },
      d: { label: 'Comp', min: 0.50, max: 3.06 }
    }
  },
  {
    type: 'plant', icon: '✿', title: 'Planta Vaso', dim: '0,38×1,10 m',
    elevatable: false, defaultY: 0, defaultColor: '#d6cbb8',
    defaults: { w: 0.38, h: 1.10, d: 0.38 },
    axes: {
      w: { label: 'Diâm', min: 0.18, max: 0.75 },
      h: { label: 'Alt',  min: 0.30, max: 2.10 }
    }
  },
  {
    type: 'art', icon: '▣', title: 'Quadro Parede', dim: '0,60×0,80 m',
    elevatable: true, defaultY: 1.32, defaultColor: '#1e222a',
    defaults: { w: 0.60, h: 0.80, d: 0.028 },
    axes: {
      w: { label: 'Larg', min: 0.20, max: 2.00 },
      h: { label: 'Alt',  min: 0.20, max: 1.80 }
    }
  },
  {
    type: 'lamp', icon: '☀', title: 'Luminária Piso', dim: '0,32×1,55 m',
    elevatable: false, defaultY: 0, defaultColor: '#1e222a', hasLightColor: true,
    defaults: { w: 0.32, h: 1.55, d: 0.32 },
    axes: {
      w: { label: 'Diâm', min: 0.20, max: 0.55 },
      h: { label: 'Alt',  min: 0.75, max: 2.20 }
    }
  },
  {
    type: 'pegboard', icon: '⊞', title: 'Pegboard', dim: '0,76×0,56 m',
    elevatable: true, defaultY: 1.32, defaultColor: '#1e222a',
    defaults: { w: 0.76, h: 0.56, d: 0.018 },
    axes: {
      w: { label: 'Larg', min: 0.30, max: 2.00 },
      h: { label: 'Alt',  min: 0.25, max: 1.50 }
    }
  }
];

export function getCatalogMeta(type) {
  return CATALOG.find(c => c.type === type) || null;
}

let decorCounter = 1;

function fmtM(v) {
  return v.toFixed(2).replace('.', ',');
}

function formatDecorName(type, dims) {
  const meta = getCatalogMeta(type);
  const base = meta ? meta.title : type;
  if (type === 'rug') return `${base} (${fmtM(dims.w)}×${fmtM(dims.d)}m)`;
  if (type === 'ripado' || type === 'art' || type === 'pegboard' || type === 'wall_rack' || type === 'wall_spot' || type === 'projector_screen' || type === 'mirror_organic' || type === 'headboard' || type === 'curtain') {
    return `${base} (${fmtM(dims.w)}×${fmtM(dims.h)}m)`;
  }
  if (type === 'mirror_round') {
    return `${base} (Ø${Math.round(dims.w * 100)}cm)`;
  }
  if (type === 'pendant_lamp') {
    return `${base} (Ø${Math.round(dims.w * 100)}cm)`;
  }
  if (type === 'plant' || type === 'lamp' || type === 'desk_lamp') {
    return `${base} (Ø${Math.round(dims.w * 100)}×${Math.round(dims.h * 100)}cm)`;
  }
  return `${base} (${fmtM(dims.w)}×${fmtM(dims.d)}×${fmtM(dims.h)}m)`;
}

function disposeGroupChildren(group) {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    if (child.geometry) child.geometry.dispose();
    if (child.material) {
      if (Array.isArray(child.material)) child.material.forEach(m => m.dispose());
      else child.material.dispose();
    }
  }
}

/**
 * Procedurally rebuilds any catalog decoration item to exact custom dimensions,
 * custom color/wood finish, and optional LED strips (top/bottom on shelves)
 * without distorting slats, frames, posts, legs, cushions, or textures.
 * All items place their bottom edge cleanly at local y = 0.
 */
export function rebuildCatalogItemGeometry(group, type, rawDims, rawStyle = null) {
  const meta = getCatalogMeta(type);
  const dims = { ...(meta ? meta.defaults : { w: 1, h: 1, d: 0.4 }), ...(rawDims || {}) };
  const prevStyle = group.userData.style || {};
  const style = {
    color: (rawStyle && rawStyle.color) || prevStyle.color || (meta ? meta.defaultColor : '#b68656'),
    ledTop: rawStyle && rawStyle.ledTop !== undefined ? !!rawStyle.ledTop : !!prevStyle.ledTop,
    ledBottom: rawStyle && rawStyle.ledBottom !== undefined ? !!rawStyle.ledBottom : !!prevStyle.ledBottom,
    ledColor: (rawStyle && rawStyle.ledColor) || prevStyle.ledColor || '#ffd9a0'
  };

  // Clamp to safe physical bounds
  if (meta && meta.axes) {
    Object.entries(meta.axes).forEach(([axis, cfg]) => {
      dims[axis] = Math.max(cfg.min, Math.min(cfg.max, Number(dims[axis]) || meta.defaults[axis]));
    });
  }
  if (type === 'plant' || type === 'lamp' || type === 'desk_lamp' || type === 'pendant_lamp') {
    dims.d = dims.w;
  }
  if (type === 'mirror_round') {
    dims.h = dims.w;
  }

  disposeGroupChildren(group);

  const primaryColor = new THREE.Color(style.color);
  const primaryMat = new THREE.MeshStandardMaterial({ color: primaryColor, roughness: 0.56 });
  const primaryMetalMat = new THREE.MeshStandardMaterial({ color: primaryColor, roughness: 0.38, metalness: 0.52 });
  const oakMat = new THREE.MeshStandardMaterial({ color: 0xb68656, roughness: 0.58 });
  const walnutMat = new THREE.MeshStandardMaterial({ color: 0x6b472e, roughness: 0.52 });
  const blackMetal = new THREE.MeshStandardMaterial({ color: 0x1e222a, roughness: 0.45, metalness: 0.65 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.55 });
  const darkFelt = new THREE.MeshStandardMaterial({ color: 0x191715, roughness: 0.94 });

  const { w, h, d } = dims;

  if (type === 'bed') {
    // Parametric bed (Solteiro / Casal / Queen / King) with headboard, mattress, blanket & 1-2 pillows
    const baseH = 0.28;
    const matH = 0.22;
    const headD = 0.08;
    const sheetMat = new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.90 });
    const duvetMat = new THREE.MeshStandardMaterial({ color: primaryColor, roughness: 0.92 });
    const headMat = new THREE.MeshStandardMaterial({ color: primaryColor, roughness: 0.72 });

    // Upholstered/wood headboard at -Z back
    const head = box(w + 0.04, h, headD, headMat);
    head.position.set(0, h / 2, -d / 2 + headD / 2);
    group.add(head);

    // Bed box base + short legs
    const boxBase = box(w, baseH - 0.06, d - headD, headMat);
    boxBase.position.set(0, 0.06 + (baseH - 0.06) / 2, headD / 2);
    group.add(boxBase);

    [[-w/2+0.06, -d/2+0.12], [w/2-0.06, -d/2+0.12], [-w/2+0.06, d/2-0.06], [w/2-0.06, d/2-0.06]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.06, 8), walnutMat);
      leg.position.set(lx, 0.03, lz);
      group.add(leg);
    });

    // Crisp white mattress
    const mattress = box(w - 0.02, matH, d - headD - 0.02, sheetMat);
    mattress.position.set(0, baseH + matH / 2, headD / 2);
    group.add(mattress);

    // Folded colored blanket/duvet covering lower 65% of mattress
    const duvetL = (d - headD) * 0.62;
    const duvet = box(w + 0.01, matH * 0.45, duvetL, duvetMat);
    duvet.position.set(0, baseH + matH * 0.85, d / 2 - duvetL / 2);
    group.add(duvet);

    // 1 pillow (< 1.15 m single) or 2 pillows (>= 1.15 m double/queen/king)
    const pCount = w < 1.15 ? 1 : 2;
    const pw = pCount === 1 ? Math.min(0.62, w * 0.68) : Math.min(0.62, (w - 0.16) / 2);
    for (let i = 0; i < pCount; i++) {
      const px = pCount === 1 ? 0 : (i === 0 ? -w * 0.24 : w * 0.24);
      const pil = box(pw, 0.12, 0.36, sheetMat);
      pil.position.set(px, baseH + matH + 0.055, -d / 2 + headD + 0.24);
      pil.rotation.x = 0.12;
      group.add(pil);
    }
  }

  else if (type === 'wardrobe') {
    // Tall wardrobe with auto-calculated doors (2 to 6) + vertical sleek handles
    const plinthH = 0.07;
    const body = box(w, h, d, primaryMat);
    body.position.set(0, h / 2, 0);
    group.add(body);

    const plinth = box(w - 0.02, plinthH, d - 0.02, darkFelt, false);
    plinth.position.set(0, plinthH / 2, 0.005);
    group.add(plinth);

    const doors = Math.max(2, Math.min(6, Math.round(w / 0.48)));
    const seamMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9, transparent: true, opacity: 0.32 });
    const handleMat = style.color.toLowerCase() === '#1e222a' ? oakMat : blackMetal;
    for (let i = 1; i < doors; i++) {
      const sx = -w / 2 + (i / doors) * w;
      const seam = box(0.006, h - plinthH - 0.04, 0.006, seamMat, false);
      seam.position.set(sx, plinthH + (h - plinthH) / 2, d / 2 + 0.003);
      group.add(seam);
    }
    for (let i = 0; i < doors; i++) {
      const doorCenter = -w / 2 + ((i + 0.5) / doors) * w;
      const offset = (i % 2 === 0 ? 1 : -1) * Math.min(0.14, (w / doors) * 0.32);
      const hBar = box(0.014, 0.28, 0.022, handleMat);
      hBar.position.set(doorCenter + offset, Math.min(1.15, h * 0.52), d / 2 + 0.012);
      group.add(hBar);
    }
  }

  else if (type === 'curtain') {
    // Ceiling rail + translucent sheer voil across center + pleated fabric blackout panels on both sides
    const rail = box(w + 0.04, 0.022, 0.04, whiteMat, false);
    rail.position.set(0, h - 0.011, 0);
    group.add(rail);

    const sheerMat = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      transparent: true,
      opacity: 0.42,
      roughness: 0.9
    });
    const sheer = box(w * 0.92, h - 0.04, 0.012, sheerMat, false);
    sheer.position.set(0, (h - 0.04) / 2 + 0.01, -0.015);
    group.add(sheer);

    const drapeMat = new THREE.MeshStandardMaterial({ color: primaryColor, roughness: 0.94 });
    const sideW = Math.min(0.42, w * 0.22);
    const foldsPerSide = Math.max(3, Math.round(sideW / 0.075));
    [-1, 1].forEach(side => {
      for (let i = 0; i < foldsPerSide; i++) {
        const fx = side * (w / 2 - 0.04 - i * (sideW / foldsPerSide));
        const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, h - 0.04, 10), drapeMat);
        fold.position.set(fx, (h - 0.04) / 2 + 0.01, 0.015 + (i % 2) * 0.012);
        fold.castShadow = true;
        group.add(fold);
      }
    });
  }

  else if (type === 'headboard') {
    // Modular vertical-channel upholstered headboard (procedural panel count, zero stretching!)
    const cushionMat = new THREE.MeshStandardMaterial({ color: primaryColor, roughness: 0.88 });
    const seamMat = new THREE.MeshStandardMaterial({ color: 0x11151c, roughness: 0.95, transparent: true, opacity: 0.35 });

    // Slim solid backing board
    const backT = Math.min(0.02, d * 0.28);
    const padD = Math.max(0.025, d - backT);
    const back = box(w, h, backT, darkFelt);
    back.position.set(0, h / 2, -d / 2 + backT / 2);
    group.add(back);

    // Cushioned vertical modules (~22-26 cm wide each)
    const panels = Math.max(3, Math.round(w / 0.24));
    const pw = w / panels;
    for (let i = 0; i < panels; i++) {
      const px = -w / 2 + (i + 0.5) * pw;
      const pad = box(pw - 0.008, h - 0.008, padD, cushionMat);
      pad.position.set(px, h / 2, -d / 2 + backT + padD / 2);
      group.add(pad);
      if (i > 0) {
        const seam = box(0.008, h - 0.01, padD * 0.85, seamMat, false);
        seam.position.set(-w / 2 + i * pw, h / 2, -d / 2 + backT + padD * 0.45);
        group.add(seam);
      }
    }

    if (style.ledBottom) {
      // Rear warm ambient LED halo along top edge
      const ledCol = new THREE.Color(style.ledColor);
      const bar = box(w - 0.08, 0.012, 0.012, new THREE.MeshStandardMaterial({
        color: ledCol, emissive: ledCol, emissiveIntensity: 2.8
      }), false);
      bar.position.set(0, h - 0.015, -d / 2 - 0.004);
      group.add(bar);
      const glow = new THREE.PointLight(ledCol, 1.8, 2.8, 1.7);
      glow.position.set(0, h + 0.08, -d / 2 + 0.04);
      group.add(glow);
    }
  }

  else if (type === 'headboard_shelf') {
    // Headboard with top shelf ledge & upper open niche for phone, charger, lamp, glasses!
    const boardT = 0.022;
    const nicheY = Math.min(h - 0.22, Math.max(0.68, h * 0.66));
    const nicheH = h - nicheY - boardT;

    // Solid lower backing & front panel up to nicheY (flush behind mattress)
    const lowerBox = box(w, nicheY, d, primaryMat);
    lowerBox.position.set(0, nicheY / 2, 0);
    group.add(lowerBox);

    // Back wall of upper niche
    const backWall = box(w, nicheH + boardT, boardT, primaryMat);
    backWall.position.set(0, nicheY + (nicheH + boardT) / 2, -d / 2 + boardT / 2);
    group.add(backWall);

    // Left & right vertical cheeks + center divider inside upper niche
    [-w / 2 + boardT / 2, 0, w / 2 - boardT / 2].forEach(cx => {
      const cheek = box(boardT, nicheH, d, primaryMat);
      cheek.position.set(cx, nicheY + nicheH / 2, 0);
      group.add(cheek);
    });

    // Top flat ledge (perfect for phone, small lamp, alarm, glasses!)
    const topLedge = box(w + 0.01, boardT, d + 0.01, primaryMat);
    topLedge.position.set(0, h - boardT / 2, 0);
    group.add(topLedge);

    // Subtle smartphone & mini bedside lamp accents resting cleanly on top ledge
    const phone = box(0.075, 0.01, 0.145, blackMetal);
    phone.position.set(w * 0.28, h + 0.005, 0);
    phone.rotation.y = 0.18;
    group.add(phone);

    // Optional warm LED along top-back edge & inside open niche!
    if (style.ledBottom) {
      const ledCol = new THREE.Color(style.ledColor);
      const ledMat = new THREE.MeshStandardMaterial({ color: ledCol, emissive: ledCol, emissiveIntensity: 2.8 });
      const topBar = box(w - 0.06, 0.010, 0.012, ledMat, false);
      topBar.position.set(0, h - 0.006, -d / 2 - 0.004);
      group.add(topBar);

      const nicheBar = box(w - 0.08, 0.008, 0.010, ledMat, false);
      nicheBar.position.set(0, h - boardT - 0.005, 0);
      group.add(nicheBar);

      const glow = new THREE.PointLight(ledCol, 1.9, 3.0, 1.6);
      glow.position.set(0, h + 0.08, 0.04);
      group.add(glow);
    }
  }

  else if (type === 'nightstand') {
    // 2-drawer bedside table on slim wooden legs
    const legH = Math.min(0.14, h * 0.26);
    const bodyH = Math.max(0.20, h - legH);
    const lx = Math.max(0.05, w / 2 - 0.045);
    const lz = Math.max(0.05, d / 2 - 0.045);
    [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([x, z]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.011, legH, 10), walnutMat);
      leg.position.set(x, legH / 2, z);
      leg.castShadow = true;
      group.add(leg);
    });

    const body = box(w, bodyH, d, primaryMat);
    body.position.set(0, legH + bodyH / 2, 0);
    group.add(body);

    const seamMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9, transparent: true, opacity: 0.32 });
    const seam = box(w - 0.02, 0.006, 0.006, seamMat, false);
    seam.position.set(0, legH + bodyH / 2, d / 2 + 0.003);
    group.add(seam);

    const knobMat = style.color.toLowerCase() === '#1e222a' ? oakMat : blackMetal;
    [legH + bodyH * 0.25, legH + bodyH * 0.75].forEach(ky => {
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.016, 10), knobMat);
      knob.rotation.x = Math.PI / 2;
      knob.position.set(0, ky, d / 2 + 0.008);
      group.add(knob);
    });
  }

  else if (type === 'mirror_round') {
    // Sleek round mirror with constant 1.8 cm frame bezel + glossy reflective glass + optional rear halo LED
    const radius = w / 2;
    const rimT = 0.018;
    const mirrorTex = createMirrorTexture();
    const mirrorMat = new THREE.MeshStandardMaterial({
      map: mirrorTex,
      color: 0xffffff,
      metalness: 0.65,
      roughness: 0.08
    });

    // Outer frame cylinder + inner glossy mirror disc
    const frameCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, 0.024, 48),
      primaryMetalMat
    );
    frameCyl.rotation.x = Math.PI / 2;
    frameCyl.position.set(0, radius, 0.014);
    frameCyl.castShadow = true;
    group.add(frameCyl);

    const glassDisc = new THREE.Mesh(
      new THREE.CircleGeometry(Math.max(0.08, radius - rimT), 48),
      mirrorMat
    );
    glassDisc.position.set(0, radius, 0.027);
    group.add(glassDisc);

    if (style.ledBottom) {
      // Rear ambient LED halo ring + warm wall-wash PointLight
      const ledCol = new THREE.Color(style.ledColor);
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(Math.max(0.08, radius - 0.02), 0.008, 8, 48),
        new THREE.MeshStandardMaterial({ color: ledCol, emissive: ledCol, emissiveIntensity: 2.8 })
      );
      halo.position.set(0, radius, 0.004);
      group.add(halo);

      const glow = new THREE.PointLight(ledCol, 1.5, 2.4, 1.8);
      glow.position.set(0, radius, 0.06);
      group.add(glow);
    }
  }

  else if (type === 'mirror_organic') {
    // Modern asymmetric organic pebble silhouette scaled smoothly to exact w × h (zero distortion!)
    const mirrorTex = createMirrorTexture();
    const mirrorMat = new THREE.MeshStandardMaterial({
      map: mirrorTex,
      color: 0xffffff,
      metalness: 0.65,
      roughness: 0.08
    });

    function makeOrganicShape(sw, sh) {
      // Smooth modern organic pebble loop centered at (0, 0), spanning [-sw/2..sw/2, -sh/2..sh/2]
      const rx = sw / 2;
      const ry = sh / 2;
      const shape = new THREE.Shape();
      shape.moveTo(-0.82 * rx, -0.35 * ry);
      shape.bezierCurveTo(-1.05 * rx, 0.15 * ry, -0.78 * rx, 0.88 * ry, -0.10 * rx, 0.98 * ry);
      shape.bezierCurveTo( 0.55 * rx, 1.06 * ry,  1.02 * rx, 0.66 * ry,  0.98 * rx, 0.08 * ry);
      shape.bezierCurveTo( 0.94 * rx, -0.42 * ry,  0.64 * rx, -0.95 * ry,  0.04 * rx, -0.98 * ry);
      shape.bezierCurveTo(-0.48 * rx, -1.00 * ry, -0.62 * rx, -0.78 * ry, -0.82 * rx, -0.35 * ry);
      return shape;
    }

    const outerShape = makeOrganicShape(w, h);
    const frameGeo = new THREE.ExtrudeGeometry(outerShape, {
      depth: 0.022,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2,
      curveSegments: 32
    });
    const frameMesh = new THREE.Mesh(frameGeo, primaryMetalMat);
    frameMesh.position.set(0, h / 2, 0.004);
    frameMesh.castShadow = true;
    group.add(frameMesh);

    // Recessed glossy organic mirror face (constant ~1.8 cm inset rim!)
    const innerShape = makeOrganicShape(Math.max(0.14, w - 0.036), Math.max(0.14, h - 0.036));
    const glassGeo = new THREE.ShapeGeometry(innerShape, 32);
    // Normalize UVs cleanly to [0..1] for mirror reflection texture
    glassGeo.computeBoundingBox();
    const bb = glassGeo.boundingBox;
    const posAttr = glassGeo.attributes.position;
    const uvArr = new Float32Array(posAttr.count * 2);
    for (let i = 0; i < posAttr.count; i++) {
      uvArr[i * 2] = (posAttr.getX(i) - bb.min.x) / (bb.max.x - bb.min.x || 1);
      uvArr[i * 2 + 1] = (posAttr.getY(i) - bb.min.y) / (bb.max.y - bb.min.y || 1);
    }
    glassGeo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));

    const glassMesh = new THREE.Mesh(glassGeo, mirrorMat);
    glassMesh.position.set(0, h / 2, 0.029);
    group.add(glassMesh);

    if (style.ledBottom) {
      const ledCol = new THREE.Color(style.ledColor);
      const backShape = makeOrganicShape(w * 0.96, h * 0.96);
      const ledMesh = new THREE.Mesh(
        new THREE.ShapeGeometry(backShape, 24),
        new THREE.MeshStandardMaterial({ color: ledCol, emissive: ledCol, emissiveIntensity: 2.5, side: THREE.DoubleSide })
      );
      ledMesh.position.set(0, h / 2, 0.002);
      group.add(ledMesh);

      const glow = new THREE.PointLight(ledCol, 1.6, 2.5, 1.8);
      glow.position.set(0, h / 2, 0.06);
      group.add(glow);
    }
  }

  else if (type === 'pendant_lamp') {
    // Architectural dining pendant lamp: bottom of shade at local y = 0, suspension cord extends up to ceiling (~2.55 m)
    const r = w / 2;
    const bulbCol = new THREE.Color(style.ledColor);

    // Sleek matte dome/cone lampshade
    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.24, r, h, 28, 1, false),
      primaryMetalMat
    );
    shade.position.set(0, h / 2, 0);
    shade.castShadow = true;
    group.add(shade);

    // Warm glowing inner diffuser disc at bottom of shade
    const diffuser = new THREE.Mesh(
      new THREE.CircleGeometry(r * 0.92, 24),
      new THREE.MeshStandardMaterial({ color: bulbCol, emissive: bulbCol, emissiveIntensity: 2.8 })
    );
    diffuser.rotation.x = Math.PI / 2;
    diffuser.position.set(0, 0.015, 0);
    group.add(diffuser);

    // Suspension cord extending upward to reach 2.55 m ceiling from any realistic mounting height
    const cordLen = 1.60;
    const cord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.005, 0.005, cordLen, 8),
      blackMetal
    );
    cord.position.set(0, h + cordLen / 2, 0);
    group.add(cord);

    // Warm downward dining-table light pool
    const downLight = new THREE.PointLight(bulbCol, 2.0, 3.6, 1.6);
    downLight.position.set(0, -0.06, 0);
    group.add(downLight);
  }

  else if (type === 'ripado') {
    const backT = Math.min(0.012, d * 0.32);
    const slatD = Math.max(0.012, d - backT);
    const back = box(w, h, backT, darkFelt);
    back.position.set(0, h / 2, -d / 2 + backT / 2);
    group.add(back);

    const pitch = 0.052;
    const slats = Math.max(3, Math.round(w / pitch));
    const step = w / slats;
    const slatW = step * 0.64;
    for (let i = 0; i < slats; i++) {
      const sx = -w / 2 + (i + 0.5) * step;
      const s = box(slatW, h, slatD, primaryMat);
      s.position.set(sx, h / 2, -d / 2 + backT + slatD / 2);
      group.add(s);
    }
  }

  else if (type === 'shelf') {
    const board = box(w, h, d, primaryMat);
    board.position.set(0, h / 2, 0);
    group.add(board);

    // Optional LED strips on bottom and/or top of the shelf
    const ledCol = new THREE.Color(style.ledColor);
    const ledMat = new THREE.MeshStandardMaterial({
      color: ledCol,
      emissive: ledCol,
      emissiveIntensity: 2.6
    });
    const stripW = Math.max(0.16, w - 0.04);

    if (style.ledBottom) {
      const barB = box(stripW, 0.009, 0.014, ledMat, false);
      barB.position.set(0, -0.004, -d / 2 + 0.03);
      group.add(barB);

      const lightB = new THREE.PointLight(ledCol, 1.5, 2.6, 1.8);
      lightB.position.set(0, -0.08, -d / 2 + 0.08);
      group.add(lightB);
    }

    if (style.ledTop) {
      const barT = box(stripW, 0.009, 0.014, ledMat, false);
      barT.position.set(0, h + 0.004, -d / 2 + 0.025);
      group.add(barT);

      const lightT = new THREE.PointLight(ledCol, 1.4, 2.4, 1.8);
      lightT.position.set(0, h + 0.10, -d / 2 + 0.07);
      group.add(lightT);
    }

    // Real-sized decorative books on left & tiny plant on right
    if (w >= 0.48 && d >= 0.15) {
      const colors = [0x3b82f6, 0xef4444, 0xf59e0b, 0x10b981, 0x6366f1];
      const bookCount = Math.min(5, Math.max(2, Math.floor((w * 0.42) / 0.04)));
      const bookD = Math.min(0.16, d - 0.04);
      const startX = -w / 2 + 0.08;
      for (let i = 0; i < bookCount; i++) {
        const bh = 0.17 + (i % 2) * 0.035;
        const b = box(0.030, bh, bookD, new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.72 }));
        b.position.set(startX + i * 0.036, h + bh / 2, 0.01);
        group.add(b);
      }
      const potR = Math.min(0.052, d * 0.34);
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(potR, potR * 0.78, 0.085, 12), whiteMat);
      pot.position.set(w / 2 - potR - 0.06, h + 0.0425, 0.01);
      pot.castShadow = true;
      group.add(pot);
      const leaf = new THREE.Mesh(
        new THREE.DodecahedronGeometry(potR * 1.15),
        new THREE.MeshStandardMaterial({ color: 0x2f7d4b, roughness: 0.8 })
      );
      leaf.position.set(w / 2 - potR - 0.06, h + 0.105, 0.01);
      group.add(leaf);
    }
  }

  else if (type === 'wall_spot') {
    // Single architectural wall spot (w <= 0.30) OR multi-spot rail (w > 0.30)!
    const spotCount = w < 0.32 ? 1 : Math.max(2, Math.min(6, Math.round(w / 0.34)));
    const railH = Math.min(0.055, h * 0.42);
    const rail = box(w, railH, 0.024, primaryMetalMat);
    rail.position.set(0, h - railH / 2, 0.012);
    group.add(rail);

    const bulbCol = new THREE.Color(style.ledColor);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: bulbCol,
      emissive: bulbCol,
      emissiveIntensity: 3.0
    });

    const headR = Math.min(0.034, Math.max(0.022, h * 0.21));
    const headLen = Math.min(0.11, Math.max(0.075, h * 0.62));

    for (let i = 0; i < spotCount; i++) {
      const sx = spotCount === 1 ? 0 : -w / 2 + 0.09 + (i / (spotCount - 1)) * (w - 0.18);

      // Swivel bracket
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.045, 8), primaryMetalMat);
      stem.rotation.x = Math.PI / 2;
      stem.position.set(sx, h - railH / 2, 0.036);
      group.add(stem);

      // Cylindrical directional spot head tilted downward toward wall/objects below
      const spotHead = new THREE.Group();
      spotHead.position.set(sx, h - railH / 2 - 0.018, 0.072);
      spotHead.rotation.x = 0.55; // angled downward & slightly forward
      group.add(spotHead);

      const can = new THREE.Mesh(new THREE.CylinderGeometry(headR * 0.92, headR, headLen, 16), primaryMetalMat);
      can.castShadow = true;
      spotHead.add(can);

      const lens = new THREE.Mesh(new THREE.CircleGeometry(headR * 0.85, 16), bulbMat);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(0, -headLen / 2 - 0.001, 0);
      spotHead.add(lens);
    }

    // Warm wall-wash light casting below the spot(s)
    const washLight = new THREE.PointLight(bulbCol, spotCount > 1 ? 1.8 : 1.3, 3.0, 1.7);
    washLight.position.set(0, h - 0.14, 0.16);
    group.add(washLight);
  }

  else if (type === 'desk_lamp') {
    // Modern architectural desk lamp (base + angled stem + tilted shade + warm bulb + light)
    const baseR = Math.min(0.14, Math.max(0.06, w * 0.44));
    const baseH = 0.018;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(baseR * 0.95, baseR, baseH, 20), primaryMetalMat);
    base.position.set(0, baseH / 2, 0);
    base.castShadow = true;
    group.add(base);

    const p0 = new THREE.Vector3(0, baseH, -baseR * 0.25);
    const p1 = new THREE.Vector3(0, h * 0.58, -baseR * 0.55);
    const p2 = new THREE.Vector3(0, h * 0.92, baseR * 0.20);
    addTubeSegment(group, p0, p1, 0.0085, primaryMetalMat);
    addTubeSegment(group, p1, p2, 0.0075, primaryMetalMat);

    // Joint ring
    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 10), primaryMetalMat);
    joint.position.copy(p1);
    group.add(joint);

    // Dome / cone shade tilted toward front
    const shadeR = Math.min(0.14, Math.max(0.055, w * 0.42));
    const shadeH = Math.min(0.14, Math.max(0.075, h * 0.24));
    const shadeGroup = new THREE.Group();
    shadeGroup.position.set(0, h * 0.86, baseR * 0.36);
    shadeGroup.rotation.x = 0.28;
    group.add(shadeGroup);

    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(shadeR * 0.36, shadeR, shadeH, 20, 1, false),
      primaryMetalMat
    );
    shade.castShadow = true;
    shadeGroup.add(shade);

    const bulbCol = new THREE.Color(style.ledColor);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(shadeR * 0.34, 12, 10),
      new THREE.MeshStandardMaterial({ color: bulbCol, emissive: bulbCol, emissiveIntensity: 3.0 })
    );
    bulb.position.set(0, -shadeH * 0.32, 0);
    shadeGroup.add(bulb);

    const deskPt = new THREE.PointLight(bulbCol, 1.35, 2.4, 1.8);
    deskPt.position.set(0, h * 0.70, baseR * 0.45);
    group.add(deskPt);
  }

  else if (type === 'wall_rack') {
    // Minimalist wall coat/gear rack (slim depth <= 6 cm so doors clear cleanly!)
    const boardD = 0.020;
    const rail = box(w, h, boardD, primaryMat);
    rail.position.set(0, h / 2, boardD / 2);
    group.add(rail);

    const pegCount = Math.max(2, Math.min(12, Math.round(w / 0.11)));
    const pegMat = style.color.toLowerCase() === '#1e222a' ? primaryMetalMat : blackMetal;
    const pegLen = 0.044;
    for (let i = 0; i < pegCount; i++) {
      const px = -w / 2 + 0.06 + (pegCount === 1 ? 0 : (i / (pegCount - 1)) * (w - 0.12));
      const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.008, pegLen, 10), pegMat);
      peg.rotation.x = Math.PI / 2 - 0.28; // angled slightly upward like real wall pegs
      peg.position.set(px, h * 0.52, boardD + pegLen * 0.44);
      peg.castShadow = true;
      group.add(peg);
    }
  }

  else if (type === 'bookcase') {
    const postT = 0.025;
    const shelfT = 0.024;
    const frameMat = style.color.toLowerCase() === '#f1f5f9' ? whiteMat : blackMetal;
    [
      [-w / 2 + postT / 2, -d / 2 + postT / 2],
      [ w / 2 - postT / 2, -d / 2 + postT / 2],
      [-w / 2 + postT / 2,  d / 2 - postT / 2],
      [ w / 2 - postT / 2,  d / 2 - postT / 2]
    ].forEach(([px, pz]) => {
      const post = box(postT, h, postT, frameMat);
      post.position.set(px, h / 2, pz);
      group.add(post);
    });

    const shelfCount = Math.max(2, Math.round((h - 0.12) / 0.41) + 1);
    const botY = 0.08;
    const topY = h - 0.04;
    for (let i = 0; i < shelfCount; i++) {
      const sy = shelfCount === 1 ? topY : botY + (i / (shelfCount - 1)) * (topY - botY);
      const sh = box(w - 0.016, shelfT, d - 0.016, primaryMat);
      sh.position.set(0, sy, 0);
      group.add(sh);

      if (i > 0 && i < shelfCount - 1 && w >= 0.45) {
        const bw = Math.min(0.24, w * 0.35);
        const bh = Math.min(0.20, (topY - botY) / (shelfCount - 1) - 0.08);
        if (bh > 0.08) {
          const bk = box(
            bw, bh, Math.min(0.18, d - 0.06),
            new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x334155 : 0x475569, roughness: 0.75 })
          );
          bk.position.set((i % 2 === 0 ? -1 : 1) * (w / 2 - bw / 2 - 0.06), sy + shelfT / 2 + bh / 2, 0);
          group.add(bk);
        }
      }
    }
  }

  else if (type === 'floating_rack') {
    // Sleek floating sideboard (Apolo style: rounded front end-caps, seamless drawers, optional top/bottom LED)
    const r = Math.min(0.06, d * 0.22, w * 0.08);
    const innerW = Math.max(0.20, w - r * 2);

    // Center rectangular body + flush back
    const mainBody = box(innerW, h, d, primaryMat);
    mainBody.position.set(0, h / 2, 0);
    group.add(mainBody);

    // Rounded vertical front corners on left & right ends + rear return wings
    [-1, 1].forEach(side => {
      const rearWing = box(r, h, d - r, primaryMat);
      rearWing.position.set(side * (innerW / 2 + r / 2), h / 2, -r / 2);
      group.add(rearWing);

      const cornerCyl = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 16), primaryMat);
      cornerCyl.position.set(side * (innerW / 2), h / 2, d / 2 - r);
      cornerCyl.castShadow = true;
      cornerCyl.receiveShadow = true;
      group.add(cornerCyl);
    });

    // Subtle top tray lip along back/sides (like Apolo detail!)
    const lipH = 0.012;
    const lipBack = box(w - r, lipH, 0.015, primaryMat);
    lipBack.position.set(0, h + lipH / 2, -d / 2 + 0.0075);
    group.add(lipBack);

    // Drawer vertical division lines (3 drawers for ~1.80 m, scales naturally with width)
    const drawers = Math.max(2, Math.min(4, Math.round(w / 0.58)));
    const seamMat = new THREE.MeshStandardMaterial({ color: 0x1a120b, roughness: 0.9, transparent: true, opacity: 0.42 });
    for (let i = 1; i < drawers; i++) {
      const sx = -innerW / 2 + (i / drawers) * innerW;
      const seam = box(0.005, h - 0.01, 0.004, seamMat, false);
      seam.position.set(sx, h / 2, d / 2 + 0.002);
      group.add(seam);
    }

    // Optional bottom and/or top LED strip
    const ledCol = new THREE.Color(style.ledColor);
    const ledMat = new THREE.MeshStandardMaterial({
      color: ledCol,
      emissive: ledCol,
      emissiveIntensity: 2.6
    });
    const stripW = Math.max(0.40, w - 0.14);

    if (style.ledBottom) {
      const barB = box(stripW, 0.009, 0.014, ledMat, false);
      barB.position.set(0, -0.004, -d / 2 + 0.04);
      group.add(barB);
      const lightB = new THREE.PointLight(ledCol, 1.7, 2.8, 1.7);
      lightB.position.set(0, -0.09, -d / 2 + 0.08);
      group.add(lightB);
    }
    if (style.ledTop) {
      const barT = box(stripW, 0.009, 0.014, ledMat, false);
      barT.position.set(0, h + 0.004, -d / 2 + 0.03);
      group.add(barT);
      const lightT = new THREE.PointLight(ledCol, 1.4, 2.4, 1.8);
      lightT.position.set(0, h + 0.10, -d / 2 + 0.08);
      group.add(lightT);
    }
  }

  else if (type === 'projector_screen') {
    // Retractable ceiling projector screen housing + matte white 16:9 screen + black borders + bottom bar
    const caseH = 0.075;
    const housing = box(w + 0.10, caseH, 0.075, primaryMetalMat);
    housing.position.set(0, h + caseH / 2, 0);
    group.add(housing);

    const blackBorder = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.85 });
    const whiteScreen = new THREE.MeshStandardMaterial({ color: 0xf7f8fa, roughness: 0.65 });

    const borderBack = box(w, h, 0.008, blackBorder, false);
    borderBack.position.set(0, h / 2, 0);
    group.add(borderBack);

    const viewArea = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.08, h - 0.08), whiteScreen);
    viewArea.position.set(0, h / 2, 0.005);
    group.add(viewArea);

    const botBar = box(w + 0.04, 0.022, 0.022, primaryMetalMat);
    botBar.position.set(0, 0.011, 0);
    group.add(botBar);
  }

  else if (type === 'tv_unit') {
    // Low media console / rack + proportionally sized smart TV mounted/resting above it
    const legH = 0.12;
    const bodyH = Math.max(0.22, h - legH);
    const lx = Math.max(0.08, w / 2 - 0.10);
    const lz = Math.max(0.05, d / 2 - 0.06);
    [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([x, z]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.013, legH, 10), blackMetal);
      leg.position.set(x, legH / 2, z);
      leg.castShadow = true;
      group.add(leg);
    });

    const consoleBox = box(w, bodyH, d, primaryMat);
    consoleBox.position.set(0, legH + bodyH / 2, 0);
    group.add(consoleBox);

    // Center dark media niche
    const nicheW = Math.min(0.55, w * 0.34);
    const niche = box(nicheW, bodyH * 0.44, 0.02, darkFelt, false);
    niche.position.set(0, legH + bodyH * 0.56, d / 2 - 0.004);
    group.add(niche);

    // Slim 4K TV above console (sized nicely ~72% of rack width, capped 1.45 m ~65")
    const tvW = Math.min(1.45, Math.max(0.85, w * 0.72));
    const tvH = tvW * 0.5625;
    const tvY = h + 0.16 + tvH / 2;
    const tvStand = box(0.28, 0.012, 0.18, blackMetal);
    tvStand.position.set(0, h + 0.006, -0.02);
    group.add(tvStand);
    const tvNeck = box(0.05, 0.16, 0.03, blackMetal);
    tvNeck.position.set(0, h + 0.08, -0.05);
    group.add(tvNeck);
    const tvFrame = box(tvW, tvH, 0.026, blackMetal);
    tvFrame.position.set(0, tvY, -0.04);
    group.add(tvFrame);
    const tvScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(tvW - 0.026, tvH - 0.026),
      new THREE.MeshStandardMaterial({ color: 0x11151d, roughness: 0.12, metalness: 0.35 })
    );
    tvScreen.position.set(0, tvY, -0.026);
    group.add(tvScreen);
  }

  else if (type === 'coffee_table') {
    const topT = 0.032;
    const top = box(w, topT, d, primaryMat);
    top.position.set(0, h - topT / 2, 0);
    group.add(top);

    // Sleek slim metal frame + lower shelf
    const lx = w / 2 - 0.04;
    const lz = d / 2 - 0.04;
    [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([x, z]) => {
      const leg = box(0.024, h - topT, 0.024, blackMetal);
      leg.position.set(x, (h - topT) / 2, z);
      group.add(leg);
    });
    const shelf = box(w - 0.08, 0.016, d - 0.08, primaryMat);
    shelf.position.set(0, h * 0.32, 0);
    group.add(shelf);
  }

  else if (type === 'dining_table') {
    const topT = 0.035;
    const top = box(w, topT, d, primaryMat);
    top.position.set(0, h - topT / 2, 0);
    group.add(top);

    const lx = w / 2 - 0.07;
    const lz = d / 2 - 0.07;
    [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([x, z]) => {
      const leg = box(0.045, h - topT, 0.045, blackMetal);
      leg.position.set(x, (h - topT) / 2, z);
      group.add(leg);
    });

    // Proportional dining chairs tucked cleanly along both long sides
    const chairsPerSide = Math.max(1, Math.min(3, Math.floor(w / 0.58)));
    const chairMat = new THREE.MeshStandardMaterial({ color: 0x3b4252, roughness: 0.85 });
    for (let side of [-1, 1]) {
      for (let i = 0; i < chairsPerSide; i++) {
        const cx = chairsPerSide === 1 ? 0 : -w * 0.34 + (i / (chairsPerSide - 1)) * (w * 0.68);
        const cz = side * (d / 2 + 0.14);
        const seat = box(0.42, 0.045, 0.40, chairMat);
        seat.position.set(cx, 0.45, cz);
        group.add(seat);
        const back = box(0.42, 0.40, 0.04, chairMat);
        back.position.set(cx, 0.66, cz + side * 0.18);
        group.add(back);
        [[-0.18, -0.16], [0.18, -0.16], [-0.18, 0.16], [0.18, 0.16]].forEach(([ox, oz]) => {
          const cl = box(0.025, 0.44, 0.025, blackMetal);
          cl.position.set(cx + ox, 0.22, cz + oz);
          group.add(cl);
        });
      }
    }
  }

  else if (type === 'sofa') {
    const fabric = new THREE.MeshStandardMaterial({ color: primaryColor, roughness: 0.92 });
    const legH = 0.12;
    const armW = Math.min(0.15, w * 0.18);
    const backD = Math.min(0.16, d * 0.24);
    const baseH = 0.18;
    const seatH = 0.13;

    const lx = Math.max(0.06, w / 2 - 0.08);
    const lz = Math.max(0.06, d / 2 - 0.08);
    [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([x, z]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.014, legH, 10), walnutMat);
      leg.position.set(x, legH / 2, z);
      leg.castShadow = true;
      group.add(leg);
    });

    const base = box(w, baseH, d, fabric);
    base.position.set(0, legH + baseH / 2, 0);
    group.add(base);

    const innerW = Math.max(0.35, w - armW * 2);
    const cushionCount = innerW < 0.85 ? 1 : innerW < 1.55 ? 2 : 3;
    const cw = (innerW - 0.02 * (cushionCount - 1)) / cushionCount;
    for (let i = 0; i < cushionCount; i++) {
      const cx = -innerW / 2 + cw / 2 + i * (cw + 0.02);
      const c = box(cw, seatH, d - backD - 0.02, fabric);
      c.position.set(cx, legH + baseH + seatH / 2, backD / 2);
      group.add(c);
    }

    const backH = Math.max(0.28, h - legH - baseH);
    const back = box(w, backH, backD, fabric);
    back.position.set(0, legH + baseH + backH / 2, -d / 2 + backD / 2);
    group.add(back);

    const armH = Math.max(0.20, backH * 0.72);
    [-w / 2 + armW / 2, w / 2 - armW / 2].forEach(ax => {
      const arm = box(armW, armH, d - 0.02, fabric);
      arm.position.set(ax, legH + baseH + armH / 2, 0.01);
      group.add(arm);
    });

    const pil = box(0.30, 0.28, 0.09, new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.9 }));
    pil.position.set(-innerW / 2 + 0.18, legH + baseH + seatH + 0.13, -d / 2 + backD + 0.08);
    pil.rotation.z = 0.14;
    group.add(pil);
  }

  else if (type === 'cabinet') {
    const legH = Math.min(0.14, h * 0.22);
    const topT = 0.026;
    const bodyH = Math.max(0.18, h - legH - topT);
    const topMat = style.color.toLowerCase() === '#f1f5f9' ? oakMat : primaryMat;

    const lx = Math.max(0.06, w / 2 - 0.07);
    const lz = Math.max(0.05, d / 2 - 0.06);
    [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([x, z]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.012, legH, 10), oakMat);
      leg.position.set(x, legH / 2, z);
      leg.castShadow = true;
      group.add(leg);
    });

    const body = box(w, bodyH, d, primaryMat);
    body.position.set(0, legH + bodyH / 2, 0);
    group.add(body);

    const top = box(w + 0.016, topT, d + 0.016, topMat);
    top.position.set(0, legH + bodyH + topT / 2, 0);
    group.add(top);

    const doors = Math.max(1, Math.min(5, Math.round(w / 0.45)));
    const seamMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9, transparent: true, opacity: 0.28 });
    for (let i = 1; i < doors; i++) {
      const sx = -w / 2 + (i / doors) * w;
      const seam = box(0.005, bodyH - 0.02, 0.006, seamMat, false);
      seam.position.set(sx, legH + bodyH / 2, d / 2 + 0.002);
      group.add(seam);
    }
    for (let i = 0; i < doors; i++) {
      const hx = -w / 2 + ((i + 0.5) / doors) * w;
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.016, 10), oakMat);
      knob.rotation.x = Math.PI / 2;
      knob.position.set(hx, legH + bodyH * 0.72, d / 2 + 0.008);
      group.add(knob);
    }
  }

  else if (type === 'rug') {
    const tex = createRugTexture();
    tex.repeat.set(Math.max(1, w / 1.4), Math.max(1, d / 1.8));
    const rug = box(w, 0.01, d, new THREE.MeshStandardMaterial({ map: tex, color: primaryColor, roughness: 0.96 }), false);
    rug.position.set(0, 0.005, 0);
    group.add(rug);
  }

  else if (type === 'plant') {
    const potMat = new THREE.MeshStandardMaterial({ color: primaryColor, roughness: 0.58 });
    const soilMat = new THREE.MeshStandardMaterial({ color: 0x3b2c20, roughness: 0.95 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.65 });

    const potH = Math.min(0.42, Math.max(0.14, h * 0.31));
    const potTopR = Math.min(w * 0.40, 0.24);
    const potBotR = potTopR * 0.74;
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(potTopR, potBotR, potH, 18), potMat);
    pot.position.set(0, potH / 2, 0);
    pot.castShadow = true;
    group.add(pot);

    const soil = new THREE.Mesh(new THREE.CylinderGeometry(potTopR * 0.93, potTopR * 0.93, 0.018, 16), soilMat);
    soil.position.set(0, potH - 0.01, 0);
    group.add(soil);

    const foliageBase = potH;
    const foliageSpan = Math.max(0.16, h - potH);
    const spread = w * 0.34;
    const leafR = Math.min(0.18, Math.max(0.065, Math.min(w, foliageSpan) * 0.30));
    const clusters = [
      [0, foliageBase + foliageSpan * 0.56, 0, leafR * 1.05],
      [-spread, foliageBase + foliageSpan * 0.42, spread * 0.65, leafR * 0.85],
      [spread, foliageBase + foliageSpan * 0.48, -spread * 0.5, leafR * 0.90],
      [-spread * 0.65, foliageBase + foliageSpan * 0.78, -spread * 0.65, leafR * 0.90],
      [spread * 0.78, foliageBase + foliageSpan * 0.82, spread * 0.62, leafR * 0.95],
      [0, foliageBase + foliageSpan * 0.94, 0, leafR * 0.78]
    ];
    clusters.forEach(([cx, cy, cz, r]) => {
      addTubeSegment(group, new THREE.Vector3(0, potH - 0.01, 0), new THREE.Vector3(cx, cy, cz), Math.min(0.012, r * 0.08), leafMat);
      const lf = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), leafMat);
      lf.scale.set(1.2, 0.58, 1.2);
      lf.position.set(cx, cy, cz);
      lf.castShadow = true;
      group.add(lf);
    });
  }

  else if (type === 'art') {
    const border = Math.min(0.032, Math.min(w, h) * 0.12);
    const frameD = 0.028;

    const topBar = box(w, border, frameD, primaryMat);
    topBar.position.set(0, h - border / 2, 0);
    group.add(topBar);
    const botBar = box(w, border, frameD, primaryMat);
    botBar.position.set(0, border / 2, 0);
    group.add(botBar);
    const leftBar = box(border, h - border * 2, frameD, primaryMat);
    leftBar.position.set(-w / 2 + border / 2, h / 2, 0);
    group.add(leftBar);
    const rightBar = box(border, h - border * 2, frameD, primaryMat);
    rightBar.position.set(w / 2 - border / 2, h / 2, 0);
    group.add(rightBar);

    const backing = box(w - border * 1.6, h - border * 1.6, 0.01, whiteMat, false);
    backing.position.set(0, h / 2, -0.004);
    group.add(backing);

    const artCanvas = new THREE.Mesh(
      new THREE.PlaneGeometry(w - border * 2.1, h - border * 2.1),
      new THREE.MeshStandardMaterial({ map: createArtTexture(), roughness: 0.68 })
    );
    artCanvas.position.set(0, h / 2, 0.004);
    group.add(artCanvas);
  }

  else if (type === 'lamp') {
    const baseR = Math.min(0.22, Math.max(0.11, w * 0.45));
    const shadeH = Math.min(0.32, Math.max(0.16, h * 0.16));
    const shadeBotR = w * 0.48;
    const shadeTopR = shadeBotR * 0.70;
    const poleH = Math.max(0.40, h - shadeH * 0.65);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(baseR * 0.94, baseR, 0.025, 18), primaryMetalMat);
    base.position.set(0, 0.0125, 0);
    group.add(base);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, poleH, 10), primaryMetalMat);
    pole.position.set(0, poleH / 2, 0);
    pole.castShadow = true;
    group.add(pole);

    const bulbCol = new THREE.Color(style.ledColor);
    const shadeY = h - shadeH / 2;
    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(shadeTopR, shadeBotR, shadeH, 20, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: bulbCol, emissiveIntensity: 0.65, side: THREE.DoubleSide })
    );
    shade.position.set(0, shadeY, 0);
    group.add(shade);

    const pt = new THREE.PointLight(bulbCol, 1.4, 3.8, 1.6);
    pt.position.set(0, shadeY - 0.03, 0);
    group.add(pt);
  }

  else if (type === 'pegboard') {
    const board = box(w, h, 0.018, primaryMat);
    board.position.set(0, h / 2, 0);
    group.add(board);

    const miniW = Math.min(0.24, w * 0.36);
    if (w >= 0.42 && h >= 0.32) {
      const s1 = box(miniW, 0.015, 0.09, oakMat);
      s1.position.set(-w * 0.24, h * 0.65, 0.052);
      group.add(s1);
      const s2 = box(miniW * 0.85, 0.015, 0.09, oakMat);
      s2.position.set(w * 0.24, h * 0.34, 0.052);
      group.add(s2);
    }
  }

  group.userData.dims = dims;
  group.userData.style = style;
  group.userData.footprint = { w: dims.w, d: dims.d, h: dims.h };
  group.userData.name = formatDecorName(type, dims);
  return group;
}

export function createCatalogItem(type, customId = null, customDims = null, customStyle = null) {
  const id = customId || `${type}-${decorCounter++}`;
  const meta = getCatalogMeta(type);
  const group = new THREE.Group();
  group.userData = {
    id,
    type,
    name: meta ? meta.title : type,
    isCore: false,
    elevatable: meta ? !!meta.elevatable : false,
    dims: { ...(meta ? meta.defaults : { w: 1, h: 1, d: 0.4 }), ...(customDims || {}) },
    style: {
      color: (customStyle && customStyle.color) || (meta ? meta.defaultColor : '#b68656'),
      ledTop: !!(customStyle && customStyle.ledTop),
      ledBottom: !!(customStyle && customStyle.ledBottom),
      ledColor: (customStyle && customStyle.ledColor) || '#ffd9a0'
    }
  };
  rebuildCatalogItemGeometry(group, type, group.userData.dims, group.userData.style);
  return group;
}
