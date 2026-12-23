import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { c, ctx: c.getContext('2d') };
}

export function createTileFloorTexture() {
  const { c, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#ddd3c4';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle porcelain stone mottling
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 8 + Math.random() * 28;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,250,242,0.06)' : 'rgba(175,160,140,0.05)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Grout lines (2x2 tiles per repeat = ~0.50 m each)
  ctx.strokeStyle = '#beb3a3';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 252);
  ctx.strokeRect(258, 2, 252, 252);
  ctx.strokeRect(2, 258, 252, 252);
  ctx.strokeRect(258, 258, 252, 252);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.4, 3.1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWoodFloorTexture(base = '#c8a67e', grain = '#a98258') {
  const { c, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);

  const plankCount = 6;
  const ph = 512 / plankCount;
  for (let i = 0; i < plankCount; i++) {
    const y = i * ph;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)';
    ctx.fillRect(0, y, 512, ph);

    // Wood grain streaks
    ctx.strokeStyle = grain;
    ctx.globalAlpha = 0.22;
    for (let s = 0; s < 14; s++) {
      ctx.lineWidth = 1 + Math.random() * 1.5;
      ctx.beginPath();
      const sy = y + Math.random() * ph;
      ctx.moveTo(0, sy);
      ctx.bezierCurveTo(170, sy + (Math.random() - 0.5) * 6, 340, sy + (Math.random() - 0.5) * 6, 512, sy);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Plank seam
    ctx.strokeStyle = 'rgba(40,25,12,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();

    // Vertical staggered joint
    const jx = ((i * 173) % 400) + 56;
    ctx.beginPath();
    ctx.moveTo(jx, y);
    ctx.lineTo(jx, y + ph);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.2, 2.8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createConcreteFloorTexture() {
  const { c, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#9aa0a6';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 4 + Math.random() * 24;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(30,35,42,0.055)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMonitorScreenTexture(variant = 'main') {
  const { c, ctx } = makeCanvas(512, 300);
  ctx.fillStyle = '#11141a';
  ctx.fillRect(0, 0, 512, 300);

  if (variant === 'main') {
    // Dark IDE / chat layout
    ctx.fillStyle = '#171c24';
    ctx.fillRect(0, 0, 108, 300);
    ctx.fillStyle = '#1e2430';
    ctx.fillRect(118, 18, 376, 150);
    // Little 3D room card glow inside screen
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(260, 44, 96, 86);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(320, 74, 24, 48);
    // Text lines
    ctx.fillStyle = '#94a3b8';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(130, 186 + i * 14, 220 + ((i * 53) % 130), 6);
    }
  } else if (variant === 'right') {
    // Browser / dashboard dark blue-purple theme
    ctx.fillStyle = '#1b1d2e';
    ctx.fillRect(0, 0, 512, 28);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(14, 42, 484, 34);
    ctx.fillStyle = '#1d2236';
    ctx.fillRect(14, 90, 232, 188);
    ctx.fillRect(260, 90, 238, 188);
    ctx.fillStyle = '#60a5fa';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(28, 106 + i * 26, 180, 10);
      ctx.fillRect(274, 106 + i * 26, 190, 10);
    }
  } else {
    // Portable 15" screen (split music lyrics + app widgets)
    const grad = ctx.createLinearGradient(0, 0, 240, 300);
    grad.addColorStop(0, '#7c2d3a');
    grad.addColorStop(1, '#4c1d28');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 250, 300);
    ctx.fillStyle = '#18202c';
    ctx.fillRect(250, 0, 262, 300);
    ctx.fillStyle = '#fde68a';
    for (let i = 0; i < 8; i++) {
      ctx.fillRect(20, 28 + i * 28, 175 + (i % 3) * 18, 9);
    }
    ctx.fillStyle = '#38bdf8';
    for (let r = 0; r < 2; r++) {
      for (let col = 0; col < 4; col++) {
        ctx.fillRect(270 + col * 54, 150 + r * 54, 42, 42);
      }
    }
  }

  // Taskbar
  ctx.fillStyle = '#090c10';
  ctx.fillRect(0, 284, 512, 16);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createArtTexture() {
  const { c, ctx } = makeCanvas(256, 340);
  const grad = ctx.createLinearGradient(0, 0, 256, 340);
  grad.addColorStop(0, '#1e293b');
  grad.addColorStop(1, '#0f172a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 340);

  // Minimalist geometric art
  ctx.fillStyle = '#e07a5f';
  ctx.beginPath();
  ctx.arc(155, 118, 52, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f2cc8f';
  ctx.beginPath();
  ctx.moveTo(28, 290);
  ctx.lineTo(130, 145);
  ctx.lineTo(228, 290);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#81b29a';
  ctx.fillRect(36, 230, 184, 24);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPosterVariantTexture(index = 0) {
  const { c, ctx } = makeCanvas(220, 300);
  const palettes = [
    ['#1d2438', '#c43e3e', '#f59e0b', '#60a5fa'], // Cyberpunk / Akira dark red
    ['#ece8df', '#2d5a7b', '#d97706', '#94a3b8'], // Spirited Away bathhouse
    ['#f3efe6', '#b91c1c', '#1e293b', '#e2a336'], // Ghibli collage light
    ['#e05a5a', '#f9d5a7', '#2b1f27', '#ffffff'], // Red torii gate sunset
    ['#1e2030', '#e04f5f', '#f4a261', '#cbd5e1'], // Tokyo tower night sky
    ['#e8ecf0', '#3b82f6', '#1e293b', '#64748b'], // Howl's Moving Castle collage
    ['#2a1719', '#dc2626', '#facc15', '#f8fafc'], // Daruma dolls red/gold
    ['#1b3544', '#4ade80', '#fde047', '#38bdf8']  // Totoro / forest night
  ];
  const p = palettes[index % palettes.length];
  ctx.fillStyle = p[0];
  ctx.fillRect(0, 0, 220, 300);

  if (index === 2 || index === 5) {
    // Collage grid style (like Ghibli posters in Photo 2!)
    for (let r = 0; r < 5; r++) {
      for (let col = 0; col < 3; col++) {
        ctx.fillStyle = p[(r + col + 1) % 4];
        ctx.fillRect(18 + col * 64, 18 + r * 48, 52, 38);
      }
    }
    ctx.fillStyle = p[2];
    ctx.fillRect(24, 266, 172, 12);
  } else if (index === 6) {
    // Red Daruma grid
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 3; col++) {
        ctx.fillStyle = p[1];
        ctx.beginPath();
        ctx.arc(46 + col * 64, 48 + r * 66, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = p[3];
        ctx.fillRect(36 + col * 64, 38 + r * 66, 20, 10);
      }
    }
  } else {
    // Scenic illustration (sky, sun/moon, buildings/torii)
    const grad = ctx.createLinearGradient(0, 0, 0, 300);
    grad.addColorStop(0, p[0]);
    grad.addColorStop(1, p[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 220, 300);
    ctx.fillStyle = p[2];
    ctx.beginPath();
    ctx.arc(110, 95, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p[0];
    ctx.fillRect(0, 195, 220, 105);
    ctx.fillStyle = p[3];
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(14 + i * 33, 150 + ((i * 29) % 45), 24, 140);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPikachuPillowTexture() {
  const { c, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 256, 256);
  // Eyes
  ctx.fillStyle = '#18181b';
  ctx.beginPath(); ctx.arc(82, 105, 16, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(174, 105, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(87, 99, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(179, 99, 5, 0, Math.PI * 2); ctx.fill();
  // Red cheeks
  ctx.fillStyle = '#ef4444';
  ctx.beginPath(); ctx.arc(54, 148, 22, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(202, 148, 22, 0, Math.PI * 2); ctx.fill();
  // Cute smile
  ctx.fillStyle = '#dc2626';
  ctx.beginPath(); ctx.arc(128, 150, 18, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#18181b';
  ctx.beginPath(); ctx.arc(128, 126, 4, 0, Math.PI * 2); ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMirrorTexture() {
  const { c, ctx } = makeCanvas(512, 512);
  // Subtle realistic glass mirror reflection gradient (window sky sheen + soft room bounce)
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0.0, '#eef5fb');
  grad.addColorStop(0.28, '#d4e2ee');
  grad.addColorStop(0.52, '#f8fbff');
  grad.addColorStop(0.75, '#c2d3e2');
  grad.addColorStop(1.0, '#dce8f2');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Diagonal architectural light reflection streaks
  ctx.save();
  ctx.rotate(-0.45);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
  ctx.fillRect(-120, 120, 760, 48);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.fillRect(-120, 190, 760, 20);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fillRect(-120, 320, 760, 70);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createNavyQuiltTexture() {
  const { c, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#334d66';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle quilted diamond stitch texture
  ctx.strokeStyle = 'rgba(20, 32, 46, 0.25)';
  ctx.lineWidth = 1.5;
  for (let i = -512; i < 1024; i += 28) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 512, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(i, 512); ctx.lineTo(i + 512, 0); ctx.stroke();
  }

  // Crisp white geometric intersecting lines (exact pattern from bedroom Photos 1-3!)
  ctx.strokeStyle = 'rgba(241, 245, 249, 0.82)';
  ctx.lineWidth = 3.5;
  const lines = [
    [0, 65, 512, 195],
    [0, 290, 512, 110],
    [0, 420, 512, 330],
    [120, 0, 290, 512],
    [360, 0, 145, 512],
    [470, 0, 410, 512]
  ];
  lines.forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.3, 1.3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRugTexture() {
  const { c, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#cfc7ba';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(90, 82, 72, 0.28)';
  ctx.lineWidth = 3;
  for (let i = 16; i < 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(60, 54, 48, 0.35)';
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 232, 232);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createDimensionSprite(text, accent = false) {
  const { c, ctx } = makeCanvas(320, 68);
  ctx.fillStyle = accent ? 'rgba(37, 99, 235, 0.92)' : 'rgba(15, 23, 42, 0.86)';
  ctx.strokeStyle = accent ? 'rgba(147, 197, 253, 0.9)' : 'rgba(148, 163, 184, 0.55)';
  ctx.lineWidth = 3;
  const r = 14;
  ctx.beginPath();
  ctx.moveTo(r, 4);
  ctx.arcTo(316, 4, 316, 64, r);
  ctx.arcTo(316, 64, 4, 64, r);
  ctx.arcTo(4, 64, 4, 4, r);
  ctx.arcTo(4, 4, 316, 4, r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 28px ui-monospace, SFMono-Regular, Menlo, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 160, 36);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.48, 0.105, 1);
  sprite.renderOrder = 999;
  return sprite;
}
