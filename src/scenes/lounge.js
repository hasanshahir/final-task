import * as THREE from 'three';
import { CONFIG } from '../config.js';

function createColabsCarpetTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');

  // Medium-gray plush base matching the real COLABS carpet photo
  ctx.fillStyle = '#787a7f';
  ctx.fillRect(0, 0, 1024, 768);

  // Subtle plush carpet grain
  for (let i = 0; i < 4000; i++) {
    const shade = 110 + (i * 19) % 24;
    ctx.fillStyle = `rgba(${shade},${shade},${shade + 4},0.22)`;
    ctx.fillRect((i * 97) % 1024, (i * 173) % 768, 4, 4);
  }

  // Charcoal/black angular corner blocks
  ctx.fillStyle = '#1b1c20';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(290, 0);
  ctx.lineTo(150, 210);
  ctx.lineTo(0, 160);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(1024, 768);
  ctx.lineTo(740, 768);
  ctx.lineTo(880, 560);
  ctx.lineTo(1024, 610);
  ctx.closePath();
  ctx.fill();

  // Light-gray geometric diagonal panels (where the COLABS logos sit)
  ctx.fillStyle = '#cfd1d4';
  ctx.beginPath();
  ctx.moveTo(170, 90);
  ctx.lineTo(860, 260);
  ctx.lineTo(780, 560);
  ctx.lineTo(120, 390);
  ctx.closePath();
  ctx.fill();

  // Center seam line like the tiled carpet panels in the photo
  ctx.strokeStyle = 'rgba(25,25,30,0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(145, 240);
  ctx.lineTo(820, 410);
  ctx.stroke();

  // Secondary light-gray accent block at bottom-left
  ctx.fillStyle = '#c4c6ca';
  ctx.beginPath();
  ctx.moveTo(140, 540);
  ctx.lineTo(440, 620);
  ctx.lineTo(390, 768);
  ctx.lineTo(80, 768);
  ctx.closePath();
  ctx.fill();

  // Draw the iconic black COLABS logo (• ^ •) in two opposing orientations like the photo
  const drawColabsMark = (cx, cy, scale, rot) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#111216';
    // Top dot
    ctx.beginPath();
    ctx.arc(0, -48, 12, 0, Math.PI * 2);
    ctx.fill();
    // Bottom dot
    ctx.beginPath();
    ctx.arc(0, 48, 12, 0, Math.PI * 2);
    ctx.fill();
    // Chevron A-frame
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#111216';
    ctx.beginPath();
    ctx.moveTo(-30, 32);
    ctx.lineTo(0, -26);
    ctx.lineTo(30, 32);
    ctx.stroke();
    ctx.restore();
  };

  drawColabsMark(420, 270, 0.95, -0.35);
  drawColabsMark(610, 380, 0.95, Math.PI - 0.35);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWhiteboard() {
  const g = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x2a2d36, roughness: 0.5 });

  // Board canvas with AI Baithak flow diagram & sticky notes
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#faf9f5';
  ctx.fillRect(0, 0, 256, 160);
  ctx.fillStyle = '#12131a';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('AI BAITHAK @ COLABS', 16, 28);
  // Sticky notes
  ctx.fillStyle = '#FFC629';
  ctx.fillRect(18, 44, 46, 40);
  ctx.fillStyle = '#00d9ff';
  ctx.fillRect(74, 44, 46, 40);
  ctx.fillStyle = '#ff6b9d';
  ctx.fillRect(130, 44, 46, 40);
  // Diagram arrows
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 102, 58, 34);
  ctx.strokeRect(102, 102, 58, 34);
  ctx.strokeRect(184, 102, 54, 34);
  ctx.beginPath();
  ctx.moveTo(78, 119);
  ctx.lineTo(102, 119);
  ctx.moveTo(160, 119);
  ctx.lineTo(184, 119);
  ctx.stroke();

  const boardTex = new THREE.CanvasTexture(c);
  const board = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 1.3),
    new THREE.MeshBasicMaterial({ map: boardTex })
  );
  board.position.set(0, 1.55, 0.04);
  const backing = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, 0.06), frameMat);
  backing.position.set(0, 1.55, 0);

  // Rolling stand legs
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.6, 0.07), frameMat);
  legL.position.set(-1.05, 0.8, 0);
  const legR = legL.clone();
  legR.position.x = 1.05;
  const footL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.7), frameMat);
  footL.position.set(-1.05, 0.03, 0);
  const footR = footL.clone();
  footR.position.x = 1.05;

  g.add(backing, board, legL, legR, footL, footR);
  return g;
}

function createPottedPlant() {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.24, 0.48, 14),
    new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.7 })
  );
  pot.position.y = 0.24;
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.05, 0.75, 8),
    new THREE.MeshStandardMaterial({ color: 0x5c4028, roughness: 0.8 })
  );
  stem.position.y = 0.75;
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f7d4a, roughness: 0.75 });
  const top = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), leafMat);
  top.position.y = 1.25;
  const side = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), leafMat);
  side.position.set(0.22, 1.0, 0.12);
  g.add(pot, stem, top, side);
  return g;
}

function createBackpackProp() {
  const g = new THREE.Group();
  const bagMat = new THREE.MeshStandardMaterial({ color: 0x8a8c90, roughness: 0.85 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.24, 0.68), bagMat);
  body.position.y = 0.12;
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.26), new THREE.MeshStandardMaterial({ color: 0x6f7176, roughness: 0.85 }));
  pocket.position.set(0, 0.24, 0.14);
  g.add(body, pocket);
  return g;
}

function createStudioFloorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Warm light-oak / architectural terrazzo studio floor
  ctx.fillStyle = '#e7e2d8';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle architectural tile grid
  ctx.strokeStyle = 'rgba(120, 112, 100, 0.14)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Subtle terrazzo speckles
  const specks = ['#d4cdc0', '#c8c0b2', '#f4f1ea', '#e5c46b'];
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = specks[i % specks.length];
    const x = (i * 89) % 512;
    const y = (i * 151) % 512;
    ctx.fillRect(x, y, 3, 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 6);
  return tex;
}

function createWallTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f4f2ee';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle architectural panel seams
  ctx.strokeStyle = 'rgba(0,0,0,0.05)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 256; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 2);
  return tex;
}

function createTextTexture(text, bg = '#12131A', fg = '#FFC629', w = 512, h = 128, fontSize = 48) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, w - 8, h - 8);
  ctx.fillStyle = fg;
  ctx.font = `italic 700 ${fontSize}px "Chakra Petch", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + 2);
  return new THREE.CanvasTexture(canvas);
}

// Modern architectural armchair matching the reference floor plan
function createArmchair(rotY = 0) {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xb9946b, roughness: 0.65 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: 0x7c8089, roughness: 0.85 });

  // Seat cushion
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.16, 0.82), cushionMat);
  seat.position.y = 0.44;
  g.add(seat);

  // Backrest cushion
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.62, 0.16), cushionMat);
  back.position.set(0, 0.78, -0.34);
  back.rotation.x = -0.12;
  g.add(back);

  // Wooden legs & armrests
  const legGeo = new THREE.BoxGeometry(0.07, 0.48, 0.07);
  [[-0.4, -0.35], [0.4, -0.35], [-0.4, 0.35], [0.4, 0.35]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, woodMat);
    leg.position.set(lx, 0.24, lz);
    g.add(leg);
  });

  const armGeo = new THREE.BoxGeometry(0.07, 0.07, 0.78);
  const armL = new THREE.Mesh(armGeo, woodMat);
  armL.position.set(-0.4, 0.64, 0);
  const armR = armL.clone();
  armR.position.x = 0.4;
  g.add(armL, armR);

  g.rotation.y = rotY;
  return g;
}

// Low round collaborative ottoman / coffee table from the floor plan
function createRoundOttoman(radius = 1.15) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 1.04, 0.46, 28),
    new THREE.MeshStandardMaterial({ color: 0x6f747d, roughness: 0.85 })
  );
  base.position.y = 0.23;
  const top = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.96, radius * 0.96, 0.06, 28),
    new THREE.MeshStandardMaterial({ color: 0xd9d5cc, roughness: 0.4 })
  );
  top.position.y = 0.48;
  g.add(base, top);
  return g;
}

// Small round side table
function createSideTable() {
  const g = new THREE.Group();
  const top = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.38, 0.05, 20),
    new THREE.MeshStandardMaterial({ color: 0xf6f4ef, roughness: 0.4 })
  );
  top.position.y = 0.56;
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 0.55, 10),
    new THREE.MeshStandardMaterial({ color: 0x3a3d45, roughness: 0.5 })
  );
  pole.position.y = 0.28;
  const foot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.03, 16),
    new THREE.MeshStandardMaterial({ color: 0x3a3d45, roughness: 0.5 })
  );
  foot.position.y = 0.015;
  g.add(top, pole, foot);
  return g;
}

// Low console divider with greenery between back-to-back seating rows
function createConsoleDivider(length = 3.2) {
  const g = new THREE.Group();
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(length, 0.85, 0.48),
    new THREE.MeshStandardMaterial({ color: 0xf3f1ec, roughness: 0.5 })
  );
  box.position.y = 0.52;
  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(length + 0.04, 0.06, 0.52),
    new THREE.MeshStandardMaterial({ color: 0xc29e74, roughness: 0.6 })
  );
  trim.position.y = 0.96;
  g.add(box, trim);

  // Small potted plants on top for learning-studio warmth
  const plantMat = new THREE.MeshStandardMaterial({ color: 0x3d8b55, roughness: 0.8 });
  [-length * 0.3, 0, length * 0.3].forEach((px) => {
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), plantMat);
    bush.position.set(px, 1.12, 0);
    g.add(bush);
  });
  return g;
}

// Lower-left architectural study pod with slatted roof & modular bench seating
function createStudyPod() {
  const g = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf5f3ef, roughness: 0.55 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x2c2f38, roughness: 0.5 });
  const benchMat = new THREE.MeshStandardMaterial({ color: 0x7a7f8a, roughness: 0.85 });
  const oakMat = new THREE.MeshStandardMaterial({ color: 0xb9946b, roughness: 0.6 });

  // Main acoustic pod walls (open on one side)
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.7, 0.16), whiteMat);
  frontWall.position.set(0, 1.35, 1.1);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.7, 2.2), whiteMat);
  rightWall.position.set(2.22, 1.35, 0);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.7, 2.2), whiteMat);
  leftWall.position.set(-2.22, 1.35, 0);
  g.add(frontWall, rightWall, leftWall);

  // Slatted pergola roof (matching the reference drawing!)
  for (let x = -2.1; x <= 2.1; x += 0.35) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 2.25), frameMat);
    slat.position.set(x, 2.72, 0);
    g.add(slat);
  }

  // Modular cushioned bench along the front of the pod (4 cushions)
  for (let i = 0; i < 4; i++) {
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.44, 0.78), benchMat);
    cushion.position.set(-1.65 + i * 1.1, 0.22, 1.62);
    g.add(cushion);
  }

  // Interior study desk inside the pod
  const desk = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.08, 0.9), oakMat);
  desk.position.set(0, 0.76, 0.2);
  g.add(desk);

  return g;
}

// Crisp 16x24 pixel-art NPC sprite generator matching the player-sheet.png style
// Supports female & male, senior (silver hair, glasses, blazer) & junior (casual/hoodie)
function createPixelNpcSprite(profile) {
  const group = new THREE.Group();

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.55, 20),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  group.add(shadow);

  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 24;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const px = (x, y, w, h, col) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  };

  const outline = '#111218';
  const skin = profile.skin || '#f0be96';
  const hair = profile.age === 'senior' ? (profile.hair || '#cfd4dc') : (profile.hair || '#2b1e16');
  const shirt = profile.shirt || '#4e6766';
  const pants = profile.pants || '#233154';
  const shoes = '#1a1b22';

  // Hair / Head outline
  px(4, 1, 8, 8, outline);
  if (profile.gender === 'female') {
    // Longer hair framing the face/shoulders
    px(3, 2, 10, 9, outline);
    px(4, 2, 8, 8, hair);
    px(4, 9, 2, 4, hair);
    px(10, 9, 2, 4, hair);
  } else {
    px(5, 2, 6, 3, hair);
  }

  // Face
  px(5, 4, 6, 4, skin);
  // Eyes
  px(6, 5, 1, 2, outline);
  px(9, 5, 1, 2, outline);

  // Senior glasses
  if (profile.age === 'senior') {
    px(5, 5, 3, 1, '#3b4252');
    px(8, 5, 3, 1, '#3b4252');
    px(7, 5, 2, 1, '#3b4252');
  }

  // Mouth / Beard
  if (profile.gender === 'male' && profile.beard) {
    px(5, 7, 6, 2, hair);
    px(7, 7, 2, 1, '#d98a7c');
  } else {
    px(7, 7, 2, 1, '#c97668');
  }

  // Neck
  px(7, 9, 2, 1, skin);

  // Torso outline + outfit
  px(3, 9, 10, 8, outline);
  px(4, 10, 8, 6, shirt);

  // Senior blazer lapel / Junior hoodie stripe
  if (profile.age === 'senior') {
    px(7, 10, 2, 5, '#f4f2ee');
    px(7, 11, 2, 3, '#ffc629');
  } else {
    px(4, 14, 8, 1, 'rgba(0,0,0,0.22)');
  }

  // Hands
  px(3, 15, 2, 2, outline);
  px(11, 15, 2, 2, outline);
  px(4, 15, 1, 1, skin);
  px(11, 15, 1, 1, skin);

  // Legs / Skirt / Pants
  px(4, 17, 8, 5, outline);
  if (profile.gender === 'female' && profile.skirt) {
    px(5, 17, 6, 2, pants);
    px(5, 19, 2, 2, skin);
    px(9, 19, 2, 2, skin);
  } else {
    px(5, 17, 2, 4, pants);
    px(9, 17, 2, 4, pants);
  }

  // Shoes
  px(4, 21, 3, 2, shoes);
  px(9, 21, 3, 2, shoes);

  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;

  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  sprite.scale.set(1.35, 2.0, 1);
  sprite.position.y = 1.02;
  group.add(sprite);

  group.userData = { sprite, baseY: 0 };
  return group;
}

function createMascot3D() {
  const g = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
  const yellowMat = new THREE.MeshStandardMaterial({
    color: 0xffc629,
    emissive: 0x443000,
    roughness: 0.3,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x111118, roughness: 0.4 });
  const cyanGlow = new THREE.MeshBasicMaterial({ color: 0x00d9ff });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.65, 0.5), whiteMat);
  body.position.y = 0.75;
  g.add(body);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.65, 0.6), whiteMat);
  head.position.y = 1.45;
  g.add(head);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.36, 0.08), darkMat);
  visor.position.set(0, 1.46, 0.3);
  g.add(visor);

  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), cyanGlow);
  eyeL.position.set(-0.14, 1.47, 0.35);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.14;
  g.add(eyeL, eyeR);

  const earL = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 14), yellowMat);
  earL.rotation.z = Math.PI / 2;
  earL.position.set(-0.48, 1.45, 0);
  const earR = earL.clone();
  earR.position.x = 0.48;
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.055, 8, 20, Math.PI), yellowMat);
  band.position.set(0, 1.48, 0);
  g.add(earL, earR, band);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.25, 8), yellowMat);
  stem.position.y = 2.02;
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xffc629 })
  );
  bulb.position.y = 2.2;
  g.add(stem, bulb);

  const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.35), darkMat);
  laptopBase.position.set(0, 0.92, 0.55);
  const laptopScreen = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.3, 0.04), cyanGlow);
  laptopScreen.position.set(0, 1.07, 0.39);
  laptopScreen.rotation.x = -0.2;
  g.add(laptopBase, laptopScreen);

  return g;
}

// Modern Interactive Learning Station / Study Kiosk (replaces arcade cabinet)
function createLearningStation(label, accentHex, animatedScreens) {
  const st = new THREE.Group();
  const oakMat = new THREE.MeshStandardMaterial({ color: 0xc29e74, roughness: 0.55 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x222530, roughness: 0.45 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf7f5f0, roughness: 0.5 });

  // Modern studio desk
  const tabletop = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.09, 0.95), oakMat);
  tabletop.position.y = 0.84;
  st.add(tabletop);

  // Desk legs
  const legGeo = new THREE.BoxGeometry(0.08, 0.84, 0.08);
  [[-0.78, -0.38], [0.78, -0.38], [-0.78, 0.38], [0.78, 0.38]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, frameMat);
    leg.position.set(lx, 0.42, lz);
    st.add(leg);
  });

  // Sleek display stand & interactive monitor
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 0.12), frameMat);
  stand.position.set(0, 1.32, -0.22);
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.88, 0.07), frameMat);
  bezel.position.set(0, 1.56, -0.16);
  st.add(stand, bezel);

  // Animated learning dashboard screen
  const scrCanvas = document.createElement('canvas');
  scrCanvas.width = 128;
  scrCanvas.height = 96;
  const scrCtx = scrCanvas.getContext('2d');
  const scrTex = new THREE.CanvasTexture(scrCanvas);
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.26, 0.76),
    new THREE.MeshBasicMaterial({ map: scrTex })
  );
  screen.position.set(0, 1.56, -0.12);
  st.add(screen);

  animatedScreens.push({
    ctx: scrCtx,
    tex: scrTex,
    color: `#${accentHex.toString(16).padStart(6, '0')}`,
    phase: Math.random() * 10,
  });

  // Clean header sign above monitor
  const signTex = createTextTexture(label, '#12131A', `#${accentHex.toString(16).padStart(6, '0')}`, 320, 64, 24);
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.42, 0.28),
    new THREE.MeshBasicMaterial({ map: signTex })
  );
  sign.position.set(0, 2.22, -0.15);
  st.add(sign);

  // Notebook & laptop on desk
  const laptop = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.03, 0.32), whiteMat);
  laptop.position.set(-0.35, 0.9, 0.18);
  st.add(laptop);

  // Floor interaction indicator ring
  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(0.82, 0.96, 28),
    new THREE.MeshBasicMaterial({ color: accentHex, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
  );
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.set(0, 0.03, 1.15);
  st.add(floorRing);

  return st;
}

export class LoungeScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xd6cbbd);
    this.scene.fog = new THREE.FogExp2(0xd6cbbd, 0.017);

    this.camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
    this.camera.position.set(0, 9.5, 19);

    this.animatedScreens = [];
    this.npcs = [];
    this.interactables = [];
    this.colliders = [];
    this.floatingEntities = [];
    this.zoomTarget = null;
    this.emoteTimer = 0;
    this.elapsed = 0;

    this.setupLights();
    this.buildEnvironment();
    this.buildStudioFurniture();
    this.buildCenterHub();
    this.buildInfoDesk();
    this.buildStationsAndNpcs();
    this.buildPlayer();

    window.addEventListener('resize', () => this.onResize());
  }

  setupLights() {
    // Warm, cozy golden-hour COLABS studio ambience
    const hemi = new THREE.HemisphereLight(0xfff1dc, 0x9c8b78, 1.15);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xffdfb0, 1.05);
    sun.position.set(14, 18, 12);
    this.scene.add(sun);

    const fill = new THREE.DirectionalLight(0xcfe0ff, 0.38);
    fill.position.set(-14, 10, -8);
    this.scene.add(fill);

    // Warm overhead pendant lights hanging across the studio
    const pendantPositions = [
      [-8, 5.6, -2],
      [8, 5.6, -2],
      [0, 5.8, 3.5],
      [0, 5.8, -6.5],
    ];
    const cordMat = new THREE.MeshBasicMaterial({ color: 0x222228 });
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe4a8 });
    pendantPositions.forEach(([x, y, z]) => {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.2, 6), cordMat);
      cord.position.set(x, y + 1.1, z);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), bulbMat);
      orb.position.set(x, y, z);
      const pl = new THREE.PointLight(0xffd28a, 1.35, 16);
      pl.position.set(x, y - 0.3, z);
      this.scene.add(cord, orb, pl);
    });

    // Subtle floating warm ambient light motes drifting through the room
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 32;
      positions[i * 3 + 1] = 0.6 + Math.random() * 5.2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 24;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffe5a3,
      size: 0.14,
      transparent: true,
      opacity: 0.55,
    });
    this.ambientMotes = new THREE.Points(geo, mat);
    this.scene.add(this.ambientMotes);
  }

  buildEnvironment() {
    const { halfW, halfD, wallH } = CONFIG.lounge;

    // Warm architectural terrazzo/oak floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(halfW * 2, halfD * 2),
      new THREE.MeshStandardMaterial({ map: createStudioFloorTexture(), roughness: 0.85 })
    );
    floor.rotation.x = -Math.PI / 2;
    this.scene.add(floor);

    // Clean architectural studio walls
    const wallMat = new THREE.MeshStandardMaterial({ map: createWallTexture(), roughness: 0.9 });
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(halfW * 2, wallH), wallMat);
    backWall.position.set(0, wallH / 2, -halfD);
    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(halfD * 2, wallH), wallMat);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-halfW, wallH / 2, 0);
    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(halfD * 2, wallH), wallMat);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(halfW, wallH / 2, 0);
    this.scene.add(backWall, leftWall, rightWall);

    // Clean wooden baseboard & AI Baithak yellow architectural accent strip
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x222530, roughness: 0.6 });
    const yellowMat = new THREE.MeshBasicMaterial({ color: 0xffc629 });
    const backTrim = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2, 0.18, 0.1), trimMat);
    backTrim.position.set(0, 0.09, -halfD + 0.05);
    const backAccent = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2, 0.1, 0.08), yellowMat);
    backAccent.position.set(0, wallH - 0.5, -halfD + 0.06);
    this.scene.add(backTrim, backAccent);

    // Back wall AI Baithak Learning Studio banner + COLABS venue logos
    const bannerTex = createTextTexture('AI BAITHAK @ COLABS • COME, BUILD, TOGETHER!', '#12131A', '#FFC629', 1024, 150, 36);
    const banner = new THREE.Mesh(
      new THREE.PlaneGeometry(12.2, 1.75),
      new THREE.MeshBasicMaterial({ map: bannerTex })
    );
    banner.position.set(0, 4.7, -halfD + 0.12);
    this.scene.add(banner);

    // Load COLABS venue logo onto back wall & study pod
    const colabsTex = new THREE.TextureLoader().load('/sprites/colabs-logo.png');
    colabsTex.colorSpace = THREE.SRGBColorSpace;
    const colabsMat = new THREE.MeshBasicMaterial({ map: colabsTex });

    const logoFrameMat = new THREE.MeshStandardMaterial({ color: 0x12131a, roughness: 0.5 });
    [-8.2, 8.2].forEach((lx) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.3, 0.08), logoFrameMat);
      frame.position.set(lx, 4.65, -halfD + 0.08);
      const logoPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 2.05), colabsMat);
      logoPlane.position.set(lx, 4.65, -halfD + 0.14);
      this.scene.add(frame, logoPlane);
    });

    // COLABS sign on the right wall
    const rightLogo = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), colabsMat);
    rightLogo.rotation.y = -Math.PI / 2;
    rightLogo.position.set(halfW - 0.12, 4.3, -2);
    this.scene.add(rightLogo);
  }

  buildStudioFurniture() {
    // 0. Iconic COLABS geometric gray/black carpet with woven COLABS logos!
    const colabsCarpet = new THREE.Mesh(
      new THREE.PlaneGeometry(16.5, 12.2),
      new THREE.MeshStandardMaterial({ map: createColabsCarpetTexture(), roughness: 0.96 })
    );
    colabsCarpet.rotation.x = -Math.PI / 2;
    colabsCarpet.position.set(0.5, 0.012, -1.2);
    this.scene.add(colabsCarpet);

    // Gray laptop backpack & floor cushions resting on the carpet edge (matching photo!)
    const bag = createBackpackProp();
    bag.position.set(6.8, 0.015, 3.9);
    bag.rotation.y = -0.45;
    this.scene.add(bag);

    const cushionMat = new THREE.MeshStandardMaterial({ color: 0x3b3e47, roughness: 0.9 });
    [[-6.2, 4.2], [7.6, -1.2]].forEach(([cx, cz]) => {
      const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.58, 0.2, 18), cushionMat);
      cushion.position.set(cx, 0.11, cz);
      this.scene.add(cushion);
    });

    // Rolling Whiteboard & Potted Plants for authentic COLABS co-working feel
    const wb = createWhiteboard();
    wb.position.set(14.5, 0, -10.8);
    wb.rotation.y = -0.55;
    this.scene.add(wb);
    this.colliders.push({ x: 14.5, z: -10.8, r: 1.2 });

    [[-15.8, -12.4], [15.8, -12.4], [-15.8, 4.8], [15.8, 9.2]].forEach(([px, pz]) => {
      const plant = createPottedPlant();
      plant.position.set(px, 0, pz);
      this.scene.add(plant);
    });

    // 1. Lower-left architectural Study Pod (matching the floor plan)
    const pod = createStudyPod();
    pod.position.set(-12.5, 0, 9.2);
    pod.rotation.y = 0.25;
    this.scene.add(pod);
    this.colliders.push({ x: -12.5, z: 9.2, r: 2.6 });

    // 2. Two round collaborative ottomans (front-center & back-right)
    const ott1 = createRoundOttoman(1.15);
    ott1.position.set(-4.2, 0, 2.5);
    const ott2 = createRoundOttoman(1.15);
    ott2.position.set(4.5, 0, -4.8);
    this.scene.add(ott1, ott2);
    this.colliders.push({ x: -4.2, z: 2.5, r: 1.25 }, { x: 4.5, z: -4.8, r: 1.25 });

    // 3. Back-to-back armchair rows with console dividers (center-left & center-right)
    const div1 = createConsoleDivider(2.8);
    div1.position.set(-3.2, 0, -2.2);
    div1.rotation.y = 0.2;
    this.scene.add(div1);
    this.colliders.push({ x: -3.2, z: -2.2, r: 1.35 });

    const div2 = createConsoleDivider(2.8);
    div2.position.set(3.4, 0, 2.2);
    div2.rotation.y = -0.2;
    this.scene.add(div2);
    this.colliders.push({ x: 3.4, z: 2.2, r: 1.35 });

    // Armchairs tucked along the dividers
    this.scene.add(
      createArmchair(0.2).translateX(-3.9).translateZ(-1.4),
      createArmchair(0.2).translateX(-2.5).translateZ(-1.6),
      createArmchair(-0.2).translateX(2.7).translateZ(3.0),
      createArmchair(-0.2).translateX(4.1).translateZ(2.8)
    );

    // 4. Perimeter armchairs & side tables along back-right & right wall (matching floor plan)
    const backSeats = [-4.5, -2.5, -0.5, 1.5, 3.5, 5.5, 7.5];
    backSeats.forEach((x, idx) => {
      const chair = createArmchair(0);
      chair.position.set(x, 0, -12.3);
      this.scene.add(chair);
      if (idx % 2 === 1) {
        const tbl = createSideTable();
        tbl.position.set(x + 1.0, 0, -12.3);
        this.scene.add(tbl);
      }
    });

    // Privacy partition screen on right side
    const partition = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 1.75, 2.2),
      new THREE.MeshStandardMaterial({ color: 0xf4f2ee, roughness: 0.6 })
    );
    partition.position.set(15.2, 0.88, -6.5);
    this.scene.add(partition);
  }

  buildCenterHub() {
    const hub = new THREE.Group();
    hub.position.set(CONFIG.finalCup.pos.x, 0, CONFIG.finalCup.pos.z);

    // Warm architectural rug under the central Baithak Cup hub
    const rug = new THREE.Mesh(
      new THREE.CircleGeometry(3.4, 36),
      new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.95 })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.y = 0.015;
    hub.add(rug);

    const rugRing = new THREE.Mesh(
      new THREE.RingGeometry(3.25, 3.45, 36),
      new THREE.MeshBasicMaterial({ color: 0xffc629, side: THREE.DoubleSide })
    );
    rugRing.rotation.x = -Math.PI / 2;
    rugRing.position.y = 0.02;
    hub.add(rugRing);

    // Sleek central kiosk column
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.55, 4.6, 20),
      new THREE.MeshStandardMaterial({ color: 0x1a1c24, roughness: 0.4 })
    );
    pillar.position.y = 2.3;
    hub.add(pillar);

    // Circular BAITHAK CUP overhead signage ring
    const signTex = createTextTexture('★  BAITHAK CUP  ★  BAITHAK CUP  ', '#12131A', '#FFC629', 1024, 128, 44);
    signTex.wrapS = THREE.RepeatWrapping;
    const signCylinder = new THREE.Mesh(
      new THREE.CylinderGeometry(2.7, 2.7, 0.65, 36, 1, true),
      new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide })
    );
    signCylinder.position.y = 4.6;
    hub.add(signCylinder);

    this.hubSign = signCylinder;
    this.scene.add(hub);

    this.colliders.push({ x: CONFIG.finalCup.pos.x, z: CONFIG.finalCup.pos.z, r: 0.9 });
    this.interactables.push({
      id: 'cup',
      type: 'cup',
      x: CONFIG.finalCup.pos.x,
      z: CONFIG.finalCup.pos.z + 1.8,
      label: 'BAITHAK CUP (Requires 4 Badges)',
      camPos: new THREE.Vector3(0, 3.4, 3.2),
      camLook: new THREE.Vector3(0, 2.2, -1.5),
    });
  }

  buildInfoDesk() {
    const deskGroup = new THREE.Group();
    deskGroup.position.set(-11.5, 0, -10.2);
    deskGroup.rotation.y = 0.35;

    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 1.05, 1.25),
      new THREE.MeshStandardMaterial({ color: 0xf4f2ee, roughness: 0.5 })
    );
    desk.position.y = 0.525;
    deskGroup.add(desk);

    const counterTop = new THREE.Mesh(
      new THREE.BoxGeometry(4.3, 0.08, 1.35),
      new THREE.MeshStandardMaterial({ color: 0xc29e74, roughness: 0.5 })
    );
    counterTop.position.y = 1.06;
    deskGroup.add(counterTop);

    const infoTex = createTextTexture('INFORMATION', '#12131A', '#FFC629', 512, 128, 54);
    const infoSign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 0.68),
      new THREE.MeshBasicMaterial({ map: infoTex })
    );
    infoSign.position.set(0, 0.56, 0.64);
    deskGroup.add(infoSign);

    this.mascot3D = createMascot3D();
    this.mascot3D.position.set(0, 0.25, -0.35);
    deskGroup.add(this.mascot3D);

    this.scene.add(deskGroup);
    this.colliders.push({ x: -11.5, z: -10.2, r: 2.1 });
    this.interactables.push({
      id: 'info',
      type: 'info',
      x: -10.6,
      z: -8.2,
      label: 'Talk to Byte the Mascot',
      speaker: 'BYTE (INFORMATION)',
      speech: 'Welcome to AI Baithak Learning Studio! Visit all 4 learning stations (LEARN, BUILD, CONNECT, GROW) to unlock the BAITHAK CUP!',
    });

    this.floatingEntities.push({
      id: 'mascot',
      name: 'BYTE_MASCOT',
      status: 'INFORMATION',
      isHost: true,
      getPos: () => new THREE.Vector3(-11.5, 2.8, -10.2),
    });
  }

  buildStationsAndNpcs() {
    // Diverse cast of female & male, senior & junior pixel-art sprites
    const hostProfiles = [
      { gender: 'female', age: 'senior', shirt: '#1e6f8c', hair: '#cfd4dc', skin: '#e8b48a', skirt: false }, // LEARN Senior Female
      { gender: 'male', age: 'senior', shirt: '#3a4052', hair: '#c5cbd4', skin: '#d89f74', beard: true },    // BUILD Senior Male
      { gender: 'female', age: 'junior', shirt: '#c9387a', hair: '#2a1826', skin: '#f2c39e', skirt: true },  // CONNECT Junior Female
      { gender: 'male', age: 'junior', shirt: '#2b8a4e', hair: '#2c1e16', skin: '#e0aa80', beard: false },   // GROW Junior Male
    ];

    // 4 Pillar Interactive Learning Stations + Host NPCs
    CONFIG.pillars.forEach((p, idx) => {
      const station = createLearningStation(`${p.pillar}: ${p.gameTitle}`, p.hex, this.animatedScreens);
      station.position.set(p.pos.x, 0, p.pos.z);
      station.rotation.y = p.rotY;
      this.scene.add(station);

      this.colliders.push({ x: p.pos.x, z: p.pos.z, r: 1.05 });

      const forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), p.rotY);
      const interactX = p.pos.x + forward.x * 1.6;
      const interactZ = p.pos.z + forward.z * 1.6;

      this.interactables.push({
        id: p.id,
        type: 'minigame',
        pillar: p,
        x: interactX,
        z: interactZ,
        label: `Start ${p.pillar}: ${p.gameTitle}`,
        camPos: new THREE.Vector3(p.pos.x + forward.x * 2.5, 2.1, p.pos.z + forward.z * 2.5),
        camLook: new THREE.Vector3(p.pos.x, 1.4, p.pos.z),
      });

      const right = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), p.rotY);
      const npc = createPixelNpcSprite(hostProfiles[idx % hostProfiles.length]);
      npc.position.set(p.pos.x + right.x * 1.45 + forward.x * 0.4, 0, p.pos.z + right.z * 1.45 + forward.z * 0.4);
      this.scene.add(npc);
      this.npcs.push({ mesh: npc, phase: Math.random() * 6, wave: true });

      this.floatingEntities.push({
        id: p.id,
        name: p.npcName,
        status: `${p.pillar} • ${p.gameTitle}`,
        isHost: true,
        getPos: () => new THREE.Vector3(npc.position.x, 2.25, npc.position.z),
      });
    });

    const socialProfiles = [
      { gender: 'female', age: 'junior', shirt: '#7048c9', hair: '#1d1824', skin: '#f0be96', skirt: true },
      { gender: 'male', age: 'senior', shirt: '#495867', hair: '#d2d6de', skin: '#d9a176', beard: true },
      { gender: 'female', age: 'senior', shirt: '#2b7a78', hair: '#cfd4dc', skin: '#e5b28a', skirt: false },
      { gender: 'male', age: 'junior', shirt: '#d97b29', hair: '#2b1d12', skin: '#e8b68e', beard: false },
      { gender: 'female', age: 'junior', shirt: '#2e8bc0', hair: '#3b2418', skin: '#d49a70', skirt: false },
    ];

    // Social / Mentor NPCs
    CONFIG.socialNpcs.forEach((s, idx) => {
      const npc = createPixelNpcSprite(socialProfiles[idx % socialProfiles.length]);
      npc.position.set(s.pos.x, 0, s.pos.z);
      this.scene.add(npc);
      this.npcs.push({ mesh: npc, phase: Math.random() * 6, wave: false });
      this.colliders.push({ x: s.pos.x, z: s.pos.z, r: 0.65 });

      this.interactables.push({
        id: s.id,
        type: 'npc',
        x: s.pos.x,
        z: s.pos.z,
        label: `Chat with ${s.name}`,
        speaker: s.name,
        speech: s.speech,
      });

      this.floatingEntities.push({
        id: s.id,
        name: s.name,
        status: s.status === 'In Online Battle' ? 'In Study Session' : s.status,
        isHost: false,
        getPos: () => new THREE.Vector3(s.pos.x, 2.25, s.pos.z),
      });
    });
  }

  buildPlayer() {
    this.playerGroup = new THREE.Group();
    this.playerGroup.position.set(CONFIG.player.spawn.x, 0, CONFIG.player.spawn.z);

    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.58, 24),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25 })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.025;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.58, 0.72, 28),
      new THREE.MeshBasicMaterial({ color: 0xffc629, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.03;
    this.playerGroup.add(shadow, ring);

    // 8-direction pixel-art sprite sheet (0:S, 1:SW, 2:W, 3:NW, 4:N, 5:NE, 6:E, 7:SE)
    const spriteMat = new THREE.SpriteMaterial({ color: 0xffffff, transparent: true });
    this.playerSprite = new THREE.Sprite(spriteMat);
    this.playerSprite.scale.set(1.85, 1.85, 1);
    this.playerSprite.position.y = 0.96;
    this.playerGroup.add(this.playerSprite);

    this.playerFrames = [];
    this.playerDirFrame = 0;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const fullCanvas = document.createElement('canvas');
      fullCanvas.width = img.width;
      fullCanvas.height = img.height;
      const fullCtx = fullCanvas.getContext('2d');
      fullCtx.drawImage(img, 0, 0);

      const fullData = fullCtx.getImageData(0, 0, img.width, img.height);
      const d = fullData.data;
      const bgR = d[0], bgG = d[1], bgB = d[2];
      for (let i = 0; i < d.length; i += 4) {
        if (
          Math.abs(d[i] - bgR) <= 10 &&
          Math.abs(d[i + 1] - bgG) <= 10 &&
          Math.abs(d[i + 2] - bgB) <= 10
        ) {
          d[i + 3] = 0;
        }
      }
      fullCtx.putImageData(fullData, 0, 0);

      const frameCount = 8;
      const fw = Math.floor(img.width / frameCount);
      const fh = img.height;
      this.playerFrames = [];
      for (let f = 0; f < frameCount; f++) {
        const fc = document.createElement('canvas');
        fc.width = fw;
        fc.height = fh;
        const fctx = fc.getContext('2d');
        fctx.imageSmoothingEnabled = false;
        fctx.drawImage(fullCanvas, f * fw, 0, fw, fh, 0, 0, fw, fh);
        const tex = new THREE.CanvasTexture(fc);
        tex.magFilter = THREE.NearestFilter;
        tex.minFilter = THREE.NearestFilter;
        tex.colorSpace = THREE.SRGBColorSpace;
        this.playerFrames.push(tex);
      }

      if (this.playerFrames.length > 0) {
        spriteMat.map = this.playerFrames[0];
        spriteMat.needsUpdate = true;
      }
    };
    img.src = '/sprites/player-sheet.png';

    this.scene.add(this.playerGroup);

    this.floatingEntities.push({
      id: 'player',
      name: CONFIG.brand.playerId,
      status: '',
      isPlayer: true,
      getPos: () => new THREE.Vector3(this.playerGroup.position.x, 2.2, this.playerGroup.position.z),
    });
  }

  triggerEmote() {
    this.emoteTimer = 1.6;
  }

  setZoomTarget(target) {
    this.zoomTarget = target;
  }

  update(dt, moveVec) {
    this.elapsed += dt;

    const moving = moveVec.x !== 0 || moveVec.y !== 0;
    if (!this.zoomTarget && moving) {
      const len = Math.hypot(moveVec.x, moveVec.y);
      const nx = moveVec.x / len;
      const nz = moveVec.y / len;
      const speed = CONFIG.player.speed * Math.min(1, len);
      let nextX = this.playerGroup.position.x + nx * speed * dt;
      let nextZ = this.playerGroup.position.z + nz * speed * dt;

      nextX = THREE.MathUtils.clamp(nextX, -CONFIG.lounge.halfW + 1.2, CONFIG.lounge.halfW - 1.2);
      nextZ = THREE.MathUtils.clamp(nextZ, -CONFIG.lounge.halfD + 1.6, CONFIG.lounge.halfD - 1.2);

      for (const c of this.colliders) {
        const dx = nextX - c.x;
        const dz = nextZ - c.z;
        const dist = Math.hypot(dx, dz);
        const minD = c.r + CONFIG.player.radius;
        if (dist < minD && dist > 0.001) {
          nextX = c.x + (dx / dist) * minD;
          nextZ = c.z + (dz / dist) * minD;
        }
      }

      this.playerGroup.position.x = nextX;
      this.playerGroup.position.z = nextZ;

      const angle = Math.atan2(-nx, nz);
      this.playerDirFrame = ((Math.round((angle / (Math.PI * 2)) * 8) % 8) + 8) % 8;
      this.playerSprite.scale.x = 1.85;
    }

    if (this.emoteTimer > 0) {
      this.emoteTimer = Math.max(0, this.emoteTimer - dt);
      const bounce = Math.abs(Math.sin(this.elapsed * 14)) * 0.5;
      this.playerSprite.position.y = 0.96 + bounce;
      this.playerSprite.scale.y = 1.85 + bounce * 0.25;
      if (this.playerFrames.length === 8) {
        const spinFrame = Math.floor(this.elapsed * 14) % 8;
        this.playerSprite.material.map = this.playerFrames[spinFrame];
      }
    } else {
      if (this.playerFrames.length === 8) {
        this.playerSprite.material.map = this.playerFrames[this.playerDirFrame];
      }
      if (moving) {
        const bob = Math.abs(Math.sin(this.elapsed * 12)) * 0.14;
        this.playerSprite.position.y = 0.96 + bob;
        this.playerSprite.scale.y = 1.85 + bob * 0.15;
      } else {
        this.playerSprite.position.y = 0.96 + Math.sin(this.elapsed * 3) * 0.03;
        this.playerSprite.scale.y = 1.85;
      }
    }

    if (this.hubSign) this.hubSign.rotation.y += dt * 0.3;
    if (this.mascot3D) this.mascot3D.position.y = 0.25 + Math.sin(this.elapsed * 3.2) * 0.08;
    if (this.ambientMotes) {
      this.ambientMotes.rotation.y += dt * 0.015;
      this.ambientMotes.position.y = Math.sin(this.elapsed * 0.5) * 0.18;
    }

    for (const n of this.npcs) {
      n.mesh.position.y = Math.sin(this.elapsed * 2.6 + n.phase) * 0.05;
      if (n.wave && n.mesh.userData.armR) {
        n.mesh.userData.armR.rotation.z = -0.35 + Math.sin(this.elapsed * 4.5 + n.phase) * 0.35;
      }
    }

    // Animated learning station dashboards (clean charts & code lines)
    if (Math.floor(this.elapsed * 12) !== Math.floor((this.elapsed - dt) * 12)) {
      for (const s of this.animatedScreens) {
        const ctx = s.ctx;
        ctx.fillStyle = '#121520';
        ctx.fillRect(0, 0, 128, 96);
        ctx.fillStyle = s.color;
        for (let i = 0; i < 4; i++) {
          const w = 36 + Math.sin(this.elapsed * 2.5 + s.phase + i) * 24 + 24;
          ctx.fillRect(12, 16 + i * 18, w, 9);
        }
        ctx.fillStyle = '#FFC629';
        ctx.fillRect(98, 16, 18, 62);
        s.tex.needsUpdate = true;
      }
    }

    const desiredPos = new THREE.Vector3();
    const desiredLook = new THREE.Vector3();
    if (this.zoomTarget) {
      desiredPos.copy(this.zoomTarget.camPos);
      desiredLook.copy(this.zoomTarget.camLook);
    } else {
      desiredPos.set(
        this.playerGroup.position.x + CONFIG.camera.offset.x,
        CONFIG.camera.offset.y,
        this.playerGroup.position.z + CONFIG.camera.offset.z
      );
      desiredLook.set(
        this.playerGroup.position.x + CONFIG.camera.lookAhead.x,
        CONFIG.camera.lookAhead.y,
        this.playerGroup.position.z + CONFIG.camera.lookAhead.z
      );
    }
    const alpha = 1 - Math.exp(-CONFIG.camera.lerpSpeed * dt);
    this.camera.position.lerp(desiredPos, alpha);
    if (!this.currentLook) this.currentLook = desiredLook.clone();
    this.currentLook.lerp(desiredLook, alpha);
    this.camera.lookAt(this.currentLook);
  }

  getNearestInteractable() {
    let best = null;
    let bestDist = CONFIG.player.interactRadius;
    const px = this.playerGroup.position.x;
    const pz = this.playerGroup.position.z;
    for (const item of this.interactables) {
      const d = Math.hypot(px - item.x, pz - item.z);
      if (d < bestDist) {
        bestDist = d;
        best = item;
      }
    }
    return best;
  }

  projectToScreen(vec3) {
    const v = vec3.clone().project(this.camera);
    return {
      x: (v.x * 0.5 + 0.5) * window.innerWidth,
      y: (-v.y * 0.5 + 0.5) * window.innerHeight,
      visible: v.z < 1 && v.x >= -1.1 && v.x <= 1.1 && v.y >= -1.1 && v.y <= 1.1,
    };
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }
}
