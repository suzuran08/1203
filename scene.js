import * as THREE from 'three'; // 匯入 Three.js 核心函式庫

export const CITIES = ['基隆', '汐止', '內湖', '圓山', '三重', '五股', '林口', '桃園', '中壢', '楊梅', '湖口']; // 11 座直線排列城市
export const CAR_COLORS = [0xf2f4f3, 0x22223b, 0xbde0fe, 0xf2e8cf, 0xc1121f, 0x0a0908]; // 指定 6 種隨機車輛配色

const C = { // 場景調色盤
  dayWater: 0x9bdbf0, nightWater: 0x0b1628, nightSky: 0x070d1a,
  asphalt: 0x3b4046, localRoad: 0x4a5058, concrete: 0xcbd2d9,
  yellow: 0xf2c230, white: 0xf8f9fa, dark: 0x22262a, gray: 0x8c949c,
  skin: 0xffd7b5, wood: 0xb07d52, red: 0xc1121f, blue: 0x2a6f97,
  greenLeaves: [0x9cc77a, 0x7fb069, 0xb5d99c],
  purpleLeaves: [0x9b72cf, 0x7b52ab, 0xb896e0],
  buildings: [0xe9ecef, 0xdce4ec, 0xc9d6df, 0xe8dfd5, 0xb8c5d6, 0xd8c3a5],
  apts: [0xe8d8c3, 0xd9c5b2, 0xe2cfc4, 0xcfd8dc, 0xdfccb7],
  shirts: [0xe8743b, 0xf2a6b8, 0x4d9de0, 0x70c1b3, 0xf2c230, 0x9b72cf, 0xe63946, 0x52b788],
};

const matCache = new Map();
function getMat(color, flat = true) {
  const key = `${color}_${flat}`;
  if (!matCache.has(key)) matCache.set(key, new THREE.MeshLambertMaterial({ color, flatShading: flat }));
  return matCache.get(key);
}

function box(scene, w, h, d, color, x = 0, y = 0, z = 0, parent = scene, shadow = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), getMat(color));
  m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = shadow;
  parent.add(m); return m;
}

function cyl(scene, rt, rb, h, color, x = 0, y = 0, z = 0, parent = scene, seg = 8, shadow = true) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), getMat(color));
  m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = shadow;
  parent.add(m); return m;
}

function ball(scene, r, color, x = 0, y = 0, z = 0, parent = scene, detail = 1, shadow = true) {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, detail), getMat(color, true));
  m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = shadow;
  parent.add(m); return m;
}

function createCanvasTexture(type, repeatX = 1, repeatY = 1, baseHex = '#dce4ec') {
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64;
  const ctx = cv.getContext('2d');
  if (type === 'hazard') {
    ctx.fillStyle = '#f2c230'; ctx.fillRect(0, 0, 64, 64); ctx.fillStyle = '#24272c';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(24, 0); ctx.lineTo(0, 24); ctx.fill();
    ctx.beginPath(); ctx.moveTo(64, 0); ctx.lineTo(64, 24); ctx.lineTo(24, 64); ctx.lineTo(0, 64); ctx.lineTo(0, 40); ctx.lineTo(40, 0); ctx.fill();
  } else if (type === 'cityGround') {
    ctx.fillStyle = '#dfe3e8'; ctx.fillRect(0, 0, 64, 64);
    ctx.strokeStyle = '#c5ccd4'; ctx.lineWidth = 2; ctx.strokeRect(1, 1, 62, 62);
    ctx.fillStyle = '#d3d9e0'; ctx.fillRect(4, 4, 26, 26); ctx.fillRect(34, 34, 26, 26);
  } else if (type === 'road') {
    ctx.fillStyle = '#3b4046'; ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#f8f9fa'; ctx.fillRect(0, 3, 64, 3); ctx.fillRect(0, 58, 64, 3);
    ctx.fillStyle = '#f2c230'; ctx.fillRect(8, 30, 36, 4);
  } else if (type === 'oneWayRoad') { // 2號高架單向雙線馬路貼圖（白色虛線）
    ctx.fillStyle = '#3b4046'; ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#f8f9fa'; ctx.fillRect(0, 4, 64, 3); ctx.fillRect(0, 57, 64, 3);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(10, 30, 28, 3);
  } else if (type === 'localRoad') {
    ctx.fillStyle = '#4a5058'; ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#e9ecef'; ctx.fillRect(0, 4, 64, 3); ctx.fillRect(0, 57, 64, 3);
    ctx.fillStyle = '#dee2e6'; ctx.fillRect(14, 30, 20, 3);
  } else if (type === 'windowsDay') {
    ctx.fillStyle = baseHex; ctx.fillRect(0, 0, 64, 64);
    for (let y = 6; y < 60; y += 16) for (let x = 6; x < 60; x += 16) {
      ctx.fillStyle = (x + y) % 32 === 0 ? '#a8dadc' : '#5c809e'; ctx.fillRect(x, y, 10, 10);
    }
  } else if (type === 'windowsNight') {
    ctx.fillStyle = '#182030'; ctx.fillRect(0, 0, 64, 64);
    for (let y = 6; y < 60; y += 16) for (let x = 6; x < 60; x += 16) {
      const lit = ((x * 7 + y * 13 + baseHex.charCodeAt(1)) % 5) !== 0;
      ctx.fillStyle = lit ? ((x + y) % 32 === 0 ? '#ffe58f' : '#ffd166') : '#232e42'; ctx.fillRect(x, y, 10, 10);
    }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(repeatX, repeatY);
  return tex;
}

function createHighwaySignTexture(text) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 112;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#006d44'; ctx.fillRect(0, 0, 256, 112);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8; ctx.strokeRect(8, 8, 240, 96);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 40px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 108, 58);
  ctx.font = 'bold 34px sans-serif'; ctx.fillStyle = '#ffe066'; ctx.fillText('↘', 214, 58);
  return new THREE.CanvasTexture(cv);
}

function buildRoadSign(scene, x, y, z, text, signMats, span = 5.8) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  cyl(scene, 0.1, 0.12, 3.8, C.concrete, 0, 1.9, -span / 2, g, 6, false);
  cyl(scene, 0.1, 0.12, 3.8, C.concrete, 0, 1.9, span / 2, g, 6, false);
  box(scene, 0.15, 0.15, span + 0.2, C.concrete, 0, 3.7, 0, g, false);
  const faceMat = new THREE.MeshLambertMaterial({ map: createHighwaySignTexture(text), emissive: 0x112218, emissiveIntensity: 0.2 });
  signMats.push(faceMat);
  const sideMat = getMat(0x004d30);
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.4, 3.4), [faceMat, faceMat, sideMat, sideMat, sideMat, sideMat]);
  board.position.set(0, 3.75, 0); g.add(board); scene.add(g);
}

// ==========================================
// 連續平滑 3D 實體道路／匝道建模（供車輛物理行駛與 Raycaster 偵測）
// ==========================================
function buildSolidRamp(scene, points, width, roadMat, drivableMeshes, segs = 24) {
  const curve = new THREE.CatmullRomCurve3(points);
  const totalLen = curve.getLength();
  const up = new THREE.Vector3(0, 1, 0);
  const thickness = 0.32;

  const topPos = [], topUV = [], topIdx = [];
  const bodyPos = [], bodyIdx = [];
  const halfW = width / 2;

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const p = curve.getPoint(t);
    const tan = curve.getTangent(t).normalize();
    const right = new THREE.Vector3().crossVectors(tan, up).normalize();

    const lx = p.x - right.x * halfW, lz = p.z - right.z * halfW;
    const rx = p.x + right.x * halfW, rz = p.z + right.z * halfW;
    const u = (t * totalLen) / 5.0;

    // 頂部可行駛實體路面頂點
    topPos.push(lx, p.y, lz, rx, p.y, rz);
    topUV.push(u, 0, u, 1);

    // 實體橋體側面與底面頂點（每截面 4 點：上左、上右、下左、下右）
    bodyPos.push(lx, p.y, lz, rx, p.y, rz, lx, p.y - thickness, lz, rx, p.y - thickness, rz);

    if (i < segs) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      topIdx.push(a, b, c, b, d, c); // 法線朝 +Y

      const k = i * 4, k2 = (i + 1) * 4;
      // 左側面、右側面、底面
      bodyIdx.push(k, k2, k + 2, k2, k2 + 2, k + 2);
      bodyIdx.push(k + 1, k + 3, k2 + 1, k2 + 1, k + 3, k2 + 3);
      bodyIdx.push(k + 2, k2 + 2, k + 3, k2 + 2, k2 + 3, k + 3);
    }

    // 視覺水泥護欄與橋墩（不放入 drivableMeshes，避免車輪跳上護欄）
    if (i < segs) {
      const pNext = curve.getPoint((i + 1) / segs);
      const mid = p.clone().add(pNext).multiplyScalar(0.5);
      const sLen = p.distanceTo(pNext) + 0.08;
      const g = new THREE.Group();
      g.position.copy(mid); g.lookAt(pNext);
      box(scene, 0.14, 0.42, sLen, C.concrete, halfW + 0.05, 0.18, 0, g, false);
      box(scene, 0.14, 0.42, sLen, C.concrete, -halfW - 0.05, 0.18, 0, g, false);
      scene.add(g);
    }
    if ((i === Math.floor(segs * 0.35) || i === Math.floor(segs * 0.7)) && p.y > 1.0) {
      cyl(scene, 0.24, 0.3, p.y, C.concrete, p.x, p.y / 2, p.z, scene, 6, false);
    }
  }

  // 建立頂部可行駛路面網格並加入 drivableMeshes
  const topGeo = new THREE.BufferGeometry();
  topGeo.setAttribute('position', new THREE.Float32BufferAttribute(topPos, 3));
  topGeo.setAttribute('uv', new THREE.Float32BufferAttribute(topUV, 2));
  topGeo.setIndex(topIdx);
  topGeo.computeVertexNormals();
  const topMesh = new THREE.Mesh(topGeo, roadMat);
  topMesh.receiveShadow = true;
  topMesh.castShadow = true;
  scene.add(topMesh);
  drivableMeshes.push(topMesh);

  // 建立下方水泥實體結構
  const bodyGeo = new THREE.BufferGeometry();
  bodyGeo.setAttribute('position', new THREE.Float32BufferAttribute(bodyPos, 3));
  bodyGeo.setIndex(bodyIdx);
  bodyGeo.computeVertexNormals();
  const bodyMesh = new THREE.Mesh(bodyGeo, getMat(C.concrete));
  bodyMesh.castShadow = true; bodyMesh.receiveShadow = true;
  scene.add(bodyMesh);
}

function buildTree(scene, x, z, isPurple = false, scale = 0.9) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const pal = isPurple ? C.purpleLeaves : C.greenLeaves;
  cyl(scene, 0.15 * scale, 0.22 * scale, 1.35 * scale, C.wood, 0, 0.68 * scale, 0, g, 6, false);
  ball(scene, 0.9 * scale, pal[0], 0, 1.8 * scale, 0, g, 0, false);
  ball(scene, 0.68 * scale, pal[1], 0.5 * scale, 1.5 * scale, 0.32 * scale, g, 0, false);
  ball(scene, 0.58 * scale, pal[2], -0.45 * scale, 2.05 * scale, -0.3 * scale, g, 0, false);
  scene.add(g);
}

function buildStreetLamp(scene, x, y, z, faceZ, bulbMat, glowPoolGeo, glowPoolMat, glowMeshes) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  cyl(scene, 0.06, 0.09, 3.2, C.dark, 0, 1.6, 0, g, 6, false);
  const armDir = faceZ > 0 ? 1 : -1;
  box(scene, 0.08, 0.08, 0.9, C.dark, 0, 3.2, armDir * 0.4, g, false);
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.45), bulbMat);
  bulb.position.set(0, 3.12, armDir * 0.78); g.add(bulb);
  const pool = new THREE.Mesh(glowPoolGeo, glowPoolMat);
  pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.08, armDir * 0.78); pool.visible = false;
  g.add(pool); glowMeshes.push(pool); scene.add(g);
}

function buildBuilding(scene, x, z, w, d, h, colorHex, hasSpire, buildingMatList, isLowRise = false) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const hexStr = `#${colorHex.toString(16).padStart(6, '0')}`;
  const rx = Math.max(1, Math.round(w / 2.2)), rz = Math.max(1, Math.round(d / 2.2)), ry = Math.max(1, Math.round(h / 2.5));
  const dX = createCanvasTexture('windowsDay', rx, ry, hexStr), nX = createCanvasTexture('windowsNight', rx, ry, hexStr);
  const dZ = createCanvasTexture('windowsDay', rz, ry, hexStr), nZ = createCanvasTexture('windowsNight', rz, ry, hexStr);
  const matX = new THREE.MeshLambertMaterial({ map: dX, emissive: 0x000000, emissiveIntensity: 0 });
  const matZ = new THREE.MeshLambertMaterial({ map: dZ, emissive: 0x000000, emissiveIntensity: 0 });
  buildingMatList.push({ mat: matX, dayMap: dX, nightMap: nX }, { mat: matZ, dayMap: dZ, nightMap: nZ });
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [matZ, matZ, getMat(colorHex), getMat(colorHex), matX, matX]);
  body.position.y = h / 2; body.castShadow = true; body.receiveShadow = true; g.add(body);
  if (isLowRise && h < 4.5) {
    cyl(scene, 0.2, Math.max(w, d) * 0.72, 1.4, 0xb56576, 0, h + 0.7, 0, g, 4, false).rotation.y = Math.PI / 4;
  } else {
    box(scene, w * 0.58, 0.5, d * 0.58, C.gray, 0, h + 0.25, 0, g, false);
  }
  if (hasSpire) {
    cyl(scene, 0.05, 0.12, 3.2, C.white, 0, h + 2.1, 0, g, 5, false);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.2, 6, 6), new THREE.MeshBasicMaterial({ color: 0xff2a2a }));
    beacon.position.set(0, h + 3.7, 0); g.add(beacon);
  }
  scene.add(g);
}

function buildKeelungPort(scene, pf) { // 基隆港都
  const px = pf.x - 18, pz = 34;
  box(scene, 42, 0.6, 18, 0x9aa5b1, px, 0.3, pz, scene, true);
  const containerColors = [0xc1121f, 0x2a6f97, 0xf2c230, 0x2a9d8f, 0xe8743b];
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 5; c++) {
      const col = containerColors[(r * 5 + c) % containerColors.length];
      box(scene, 4.6, 1.6, 2.0, col, px - 14 + c * 6.5, 1.4, pz - 4 + r * 3.5, scene, true);
      if ((r + c) % 2 === 0) box(scene, 4.6, 1.6, 2.0, containerColors[(c + 2) % 5], px - 14 + c * 6.5, 3.0, pz - 4 + r * 3.5, scene, true);
    }
  }
  [-8, 8].forEach((ox) => {
    const cg = new THREE.Group(); cg.position.set(px + ox, 0.6, pz + 6);
    box(scene, 0.7, 11, 0.7, C.red, -2, 5.5, 0, cg, false);
    box(scene, 0.7, 11, 0.7, C.red, 2, 5.5, 0, cg, false);
    box(scene, 5.5, 0.8, 12, C.white, 0, 10.5, 3.5, cg, false);
    scene.add(cg);
  });
  const ship = new THREE.Group(); ship.position.set(px, -0.2, pf.d / 2 + 8);
  box(scene, 24, 2.2, 6.2, 0x1d3557, 0, 1.1, 0, ship, true);
  box(scene, 4.5, 4.2, 5.2, C.white, -7.5, 4.2, 0, ship, true);
  for (let i = 0; i < 3; i++) box(scene, 4.2, 1.8, 4.6, containerColors[i], -1 + i * 4.8, 3.1, 0, ship, false);
  scene.add(ship);
}

function buildHukouSciencePark(scene, pf, buildingMatList) { // 湖口科學園區
  const sx = pf.x + 16, sz = 30;
  box(scene, 46, 0.2, 28, 0xcbd5e1, sx, 0.1, sz, scene, false);
  buildBuilding(scene, sx - 12, sz - 4, 14, 9, 6.5, 0xe2e8f0, false, buildingMatList);
  buildBuilding(scene, sx + 10, sz - 4, 15, 9, 7.5, 0xdbeafe, false, buildingMatList);
  box(scene, 22, 2.4, 2.8, 0x93c5fd, sx - 1, 4.2, sz - 4, scene, false);
  cyl(scene, 2.4, 2.8, 5.2, C.white, sx - 12, 2.6, sz + 7, scene, 12, false);
  cyl(scene, 2.4, 2.8, 5.2, C.white, sx - 5, 2.6, sz + 7, scene, 12, false);
  buildBuilding(scene, sx + 10, sz + 7, 14, 7, 5.5, 0xf1f5f9, false, buildingMatList);
  buildRoadSign(scene, sx - 20, 0, sz - 12, '湖口園區', []);
}

const sharedGeo = {
  carBody: new THREE.BoxGeometry(1.55, 0.44, 0.86),
  carCabin: new THREE.BoxGeometry(0.86, 0.36, 0.74),
  carWheel: new THREE.CylinderGeometry(0.18, 0.18, 0.14, 6),
  carLight: new THREE.BoxGeometry(0.08, 0.14, 0.7),
  scooterBody: new THREE.BoxGeometry(0.95, 0.36, 0.42),
  bikeBody: new THREE.BoxGeometry(0.9, 0.22, 0.18),
  pedBody: new THREE.CapsuleGeometry(0.18, 0.24, 2, 5),
  pedHead: new THREE.IcosahedronGeometry(0.26, 0),
  pedLeg: new THREE.CapsuleGeometry(0.06, 0.2, 2, 4),
};

function createCar(scene, colorHex, headlightMat, taillightMat) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(sharedGeo.carBody, getMat(colorHex)); body.position.y = 0.36; body.castShadow = true; g.add(body);
  const cabin = new THREE.Mesh(sharedGeo.carCabin, getMat(0x2b3035)); cabin.position.set(-0.08, 0.72, 0); g.add(cabin);
  const hl = new THREE.Mesh(sharedGeo.carLight, headlightMat); hl.position.set(0.78, 0.38, 0); g.add(hl);
  const tl = new THREE.Mesh(sharedGeo.carLight, taillightMat); tl.position.set(-0.78, 0.38, 0); g.add(tl);
  for (const wx of [-0.46, 0.46]) for (const wz of [-0.4, 0.4]) {
    const w = new THREE.Mesh(sharedGeo.carWheel, getMat(C.dark)); w.rotation.x = Math.PI / 2; w.position.set(wx, 0.18, wz); g.add(w);
  }
  scene.add(g); return g;
}

function createGhostCar(scene) {
  const g = new THREE.Group();
  const ghostMat = new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.65 });
  const body = new THREE.Mesh(sharedGeo.carBody, ghostMat); body.position.y = 0.38; g.add(body);
  const cabin = new THREE.Mesh(sharedGeo.carCabin, ghostMat); cabin.position.set(-0.08, 0.74, 0); g.add(cabin);
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.5, 24), new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.08; g.add(ring);
  g.visible = false; scene.add(g); return g;
}

function createFastAgent(scene, type, colorHex) {
  const g = new THREE.Group();
  if (type === 'scooter') {
    const s = new THREE.Mesh(sharedGeo.scooterBody, getMat(colorHex)); s.position.y = 0.32; g.add(s);
    const r = new THREE.Mesh(sharedGeo.pedBody, getMat(C.shirts[Math.floor(Math.random() * C.shirts.length)])); r.position.set(-0.1, 0.78, 0); g.add(r);
    const h = new THREE.Mesh(sharedGeo.pedHead, getMat(C.white)); h.position.set(-0.08, 1.25, 0); g.add(h);
  } else if (type === 'bike') {
    const b = new THREE.Mesh(sharedGeo.bikeBody, getMat(colorHex)); b.position.y = 0.3; g.add(b);
    const r = new THREE.Mesh(sharedGeo.pedBody, getMat(C.shirts[Math.floor(Math.random() * C.shirts.length)])); r.position.set(-0.08, 0.75, 0); g.add(r);
    const h = new THREE.Mesh(sharedGeo.pedHead, getMat(C.skin)); h.position.set(-0.05, 1.2, 0); g.add(h);
  } else {
    const body = new THREE.Mesh(sharedGeo.pedBody, getMat(colorHex)); body.position.y = 0.62; g.add(body);
    const head = new THREE.Mesh(sharedGeo.pedHead, getMat(C.skin)); head.position.y = 1.12; g.add(head);
  }
  scene.add(g); return g;
}

function createCustomPlayerMesh(scene, { shirt, hair, hasHat, hasBag }) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(sharedGeo.pedBody, getMat(shirt)); body.position.y = 0.68; body.castShadow = true; g.add(body);
  const head = new THREE.Mesh(sharedGeo.pedHead, getMat(C.skin)); head.position.y = 1.24; head.castShadow = true; g.add(head);
  ball(scene, 0.04, 0x111111, 0.24, 1.27, -0.09, g, 0, false);
  ball(scene, 0.04, 0x111111, 0.24, 1.27, 0.09, g, 0, false);
  const hairMesh = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), getMat(hair));
  hairMesh.position.set(-0.02, 1.27, 0); g.add(hairMesh);
  if (hasHat) {
    cyl(scene, 0.32, 0.32, 0.12, C.yellow, 0, 1.48, 0, g, 10, false);
    box(scene, 0.26, 0.05, 0.34, C.yellow, 0.22, 1.44, 0, g, false);
  }
  if (hasBag) box(scene, 0.18, 0.38, 0.32, 0x3a86ff, -0.24, 0.72, 0, g, true);
  const legL = new THREE.Mesh(sharedGeo.pedLeg, getMat(C.dark)); legL.position.set(0, 0.3, -0.1); g.add(legL);
  const legR = new THREE.Mesh(sharedGeo.pedLeg, getMat(C.dark)); legR.position.set(0, 0.3, 0.1); g.add(legR);
  g.userData = { legL, legR, phase: 0 };
  scene.add(g); return g;
}

export function createTownScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(C.dayWater);

  const hemiLight = new THREE.HemisphereLight(0xffffff, 0xb0c4b1, 1.35); scene.add(hemiLight);
  const sun = new THREE.DirectionalLight(0xfff5e4, 1.6);
  sun.position.set(45, 72, 42); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 10; sun.shadow.camera.far = 260;
  sun.shadow.camera.left = -95; sun.shadow.camera.right = 95; sun.shadow.camera.top = 75; sun.shadow.camera.bottom = -75;
  sun.shadow.radius = 3; sun.shadow.bias = -0.0005;
  scene.add(sun); scene.add(sun.target);

  const waterMat = new THREE.MeshLambertMaterial({ color: C.dayWater });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(1800, 750), waterMat);
  water.rotation.x = -Math.PI / 2; water.position.y = -0.9; water.receiveShadow = true; scene.add(water);

  // 可行駛實體路面網格清單（供玩家車輛與角色進行真實 3D 物理射線碰撞偵測）
  const drivableMeshes = [];

  const SEA_GAP = 16;
  const ELEV1_Y = 5.5;   // 1號高架高度（原有高架）
  const ELEV2_Y = 8.8;   // 2號高架高度（雙向分離設於 1號高架南北兩旁）
  const ELEV2_Z = 8.4;   // 2號高架位於 1號高架兩側之 Z 座標（+8.4 東行往湖口，-8.4 西行往基隆）

  let curX = 0;
  const rawPlatforms = CITIES.map((name, i) => {
    const isEnd = i === 0 || i === CITIES.length - 1;
    const size = isEnd ? 104 : 52;
    const x = curX + size / 2; curX += size + SEA_GAP;
    return { index: i, name, x, z: 0, w: size, d: size, isEnd };
  });
  const centerOffset = rawPlatforms[5].x;
  const platforms = rawPlatforms.map((p) => ({ ...p, x: p.x - centerOffset }));

  const minWorldX = platforms[0].x - platforms[0].w / 2;
  const maxWorldX = platforms[platforms.length - 1].x + platforms[platforms.length - 1].w / 2;
  const totalRoadLen = maxWorldX - minWorldX;
  const midWorldX = (minWorldX + maxWorldX) / 2;

  const keelungTermStart = platforms[0].x - 24;
  const keelungTermTop = platforms[0].x + 2;
  const hukouTermTop = platforms[10].x - 2;
  const hukouTermEnd = platforms[10].x + 24;

  const buildingMatList = [], signMats = [], lampGlowMeshes = [], nightPointLights = [];
  const lampBulbMat = new THREE.MeshLambertMaterial({ color: 0xfff3b0, emissive: 0xffe066, emissiveIntensity: 0.25 });
  const glowPoolGeo = new THREE.CircleGeometry(2.1, 10);
  const glowPoolMat = new THREE.MeshBasicMaterial({ color: 0xffe680, transparent: true, opacity: 0.26, depthWrite: false });
  const headlightMat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.35 });
  const taillightMat = new THREE.MeshLambertMaterial({ color: 0xff2a2a, emissive: 0xff1111, emissiveIntensity: 0.4 });

  const mainRoadMat = new THREE.MeshLambertMaterial({ map: createCanvasTexture('road', totalRoadLen / 6, 1) });
  const elev1Len = hukouTermTop - keelungTermTop;
  const elev1RoadMat = new THREE.MeshLambertMaterial({ map: createCanvasTexture('road', elev1Len / 6, 1) });
  const rampRoadMat = new THREE.MeshLambertMaterial({ map: createCanvasTexture('localRoad', 1, 1), side: THREE.DoubleSide });

  // 1. 平面主幹道實體（頂面高度 Y = 0.09）
  const groundRoad = new THREE.Mesh(new THREE.BoxGeometry(totalRoadLen, 0.14, 5.2), [getMat(C.asphalt), getMat(C.asphalt), mainRoadMat, getMat(C.asphalt), getMat(C.asphalt), getMat(C.asphalt)]);
  groundRoad.position.set(midWorldX, 0.02, 0); groundRoad.receiveShadow = true;
  scene.add(groundRoad); drivableMeshes.push(groundRoad);

  // 2. 1號高架（原有高架）實體主線（頂面高度 Y = 5.5）
  const elev1Mesh = new THREE.Mesh(new THREE.BoxGeometry(elev1Len, 0.32, 5.2), [getMat(C.concrete), getMat(C.concrete), elev1RoadMat, getMat(C.concrete), getMat(C.concrete), getMat(C.concrete)]);
  elev1Mesh.position.set((keelungTermTop + hukouTermTop) / 2, ELEV1_Y - 0.16, 0);
  elev1Mesh.castShadow = true; elev1Mesh.receiveShadow = true;
  scene.add(elev1Mesh); drivableMeshes.push(elev1Mesh);
  box(scene, elev1Len, 0.46, 0.16, C.concrete, (keelungTermTop + hukouTermTop) / 2, ELEV1_Y + 0.22, 2.68, scene, false);
  box(scene, elev1Len, 0.46, 0.16, C.concrete, (keelungTermTop + hukouTermTop) / 2, ELEV1_Y + 0.22, -2.68, scene, false);

  // 基隆與湖口終端式匝道實體建模（直接銜接平面 Y=0.09 與 1號高架 Y=5.5）
  buildSolidRamp(scene, [
    new THREE.Vector3(keelungTermStart - 0.5, 0.09, 0), new THREE.Vector3(keelungTermStart + 8, ELEV1_Y * 0.35, 0),
    new THREE.Vector3(keelungTermTop - 8, ELEV1_Y * 0.78, 0), new THREE.Vector3(keelungTermTop + 0.5, ELEV1_Y, 0),
  ], 5.2, rampRoadMat, drivableMeshes, 20);
  buildRoadSign(scene, keelungTermStart - 2, 0, 0, '1號高架 起點', signMats);

  buildSolidRamp(scene, [
    new THREE.Vector3(hukouTermTop - 0.5, ELEV1_Y, 0), new THREE.Vector3(hukouTermTop + 8, ELEV1_Y * 0.78, 0),
    new THREE.Vector3(hukouTermEnd - 8, ELEV1_Y * 0.35, 0), new THREE.Vector3(hukouTermEnd + 0.5, 0.09, 0),
  ], 5.2, rampRoadMat, drivableMeshes, 20);
  buildRoadSign(scene, hukouTermTop - 3, ELEV1_Y, 0, '1號高架 終點', signMats);

  // 3. 2號高架（汐止-內湖間分岔 ➔ 中壢-楊梅間匯回，雙向車道分離設置於 1號高架南北兩旁）
  const xBranchStart = (platforms[1].x + platforms[2].x) / 2;
  const xBranchEnd = (platforms[8].x + platforms[9].x) / 2;
  const xIC1 = (platforms[4].x + platforms[5].x) / 2; // 三重-五股系統交流道
  const xIC2 = (platforms[7].x + platforms[8].x) / 2; // 桃園-中壢系統交流道

  const bypassLen = (xBranchEnd - 14) - (xBranchStart + 14);
  const bypassMidX = (xBranchStart + xBranchEnd) / 2;
  const elev2RoadMat = new THREE.MeshLambertMaterial({ map: createCanvasTexture('oneWayRoad', bypassLen / 6, 1) });

  // 2號高架：南側東行線 (+ELEV2_Z) 與北側西行線 (-ELEV2_Z)
  [ELEV2_Z, -ELEV2_Z].forEach((zPos) => {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(bypassLen, 0.34, 3.6), [getMat(C.concrete), getMat(C.concrete), elev2RoadMat, getMat(C.concrete), getMat(C.concrete), getMat(C.concrete)]);
    deck.position.set(bypassMidX, ELEV2_Y - 0.17, zPos); deck.castShadow = true; deck.receiveShadow = true;
    scene.add(deck); drivableMeshes.push(deck);
    box(scene, bypassLen, 0.46, 0.16, C.concrete, bypassMidX, ELEV2_Y + 0.22, zPos + 1.88, scene, false);
    box(scene, bypassLen, 0.46, 0.16, C.concrete, bypassMidX, ELEV2_Y + 0.22, zPos - 1.88, scene, false);
    for (let px = xBranchStart + 18; px <= xBranchEnd - 18; px += 30) {
      cyl(scene, 0.38, 0.46, ELEV2_Y + 0.9, C.concrete, px, (ELEV2_Y - 0.9) / 2, zPos, scene, 8, false);
      buildStreetLamp(scene, px, ELEV2_Y, zPos + (zPos > 0 ? 1.7 : -1.7), zPos > 0 ? -1 : 1, lampBulbMat, glowPoolGeo, glowPoolMat, lampGlowMeshes);
    }
  });

  // 2號高架起點（汐止-內湖間）雙向分岔／匯回實體匝道
  buildSolidRamp(scene, [ // 南側東行：1號高架 ➔ 2號高架南線
    new THREE.Vector3(xBranchStart - 16, ELEV1_Y, 1.8), new THREE.Vector3(xBranchStart - 5, ELEV1_Y + 1.0, 4.4),
    new THREE.Vector3(xBranchStart + 5, ELEV2_Y - 0.7, 7.2), new THREE.Vector3(xBranchStart + 15, ELEV2_Y, ELEV2_Z),
  ], 3.2, rampRoadMat, drivableMeshes, 22);
  buildSolidRamp(scene, [ // 北側西行：2號高架北線 ➔ 1號高架
    new THREE.Vector3(xBranchStart + 15, ELEV2_Y, -ELEV2_Z), new THREE.Vector3(xBranchStart + 5, ELEV2_Y - 0.7, -7.2),
    new THREE.Vector3(xBranchStart - 5, ELEV1_Y + 1.0, -4.4), new THREE.Vector3(xBranchStart - 16, ELEV1_Y, -1.8),
  ], 3.2, rampRoadMat, drivableMeshes, 22);
  buildRoadSign(scene, xBranchStart - 18, ELEV1_Y, 0, '2號高架 分岔', signMats);

  // 2號高架終點（中壢-楊梅間）雙向匯回／分岔實體匝道
  buildSolidRamp(scene, [ // 南側東行：2號高架南線 ➔ 1號高架
    new THREE.Vector3(xBranchEnd - 15, ELEV2_Y, ELEV2_Z), new THREE.Vector3(xBranchEnd - 5, ELEV2_Y - 0.7, 7.2),
    new THREE.Vector3(xBranchEnd + 5, ELEV1_Y + 1.0, 4.4), new THREE.Vector3(xBranchEnd + 16, ELEV1_Y, 1.8),
  ], 3.2, rampRoadMat, drivableMeshes, 22);
  buildSolidRamp(scene, [ // 北側西行：1號高架 ➔ 2號高架北線
    new THREE.Vector3(xBranchEnd + 16, ELEV1_Y, -1.8), new THREE.Vector3(xBranchEnd + 5, ELEV1_Y + 1.0, -4.4),
    new THREE.Vector3(xBranchEnd - 5, ELEV2_Y - 0.7, -7.2), new THREE.Vector3(xBranchEnd - 15, ELEV2_Y, -ELEV2_Z),
  ], 3.2, rampRoadMat, drivableMeshes, 22);
  buildRoadSign(scene, xBranchEnd - 17, ELEV2_Y, ELEV2_Z, '2號高架 匯入', signMats, 4.0);

  // 三重-五股與桃園-中壢「先出後進」系統交流道實體匝道（連接 1號與 2號高架）
  [{ x: xIC1, label: '五股系統' }, { x: xIC2, label: '中壢系統' }].forEach((ic) => {
    // 南側東行（先下 1號，後上 2號）
    buildSolidRamp(scene, [
      new THREE.Vector3(ic.x - 20, ELEV2_Y, ELEV2_Z), new THREE.Vector3(ic.x - 13, ELEV2_Y - 0.8, 6.8),
      new THREE.Vector3(ic.x - 7, ELEV1_Y + 0.9, 4.0), new THREE.Vector3(ic.x - 1, ELEV1_Y, 1.8),
    ], 2.6, rampRoadMat, drivableMeshes, 18);
    buildSolidRamp(scene, [
      new THREE.Vector3(ic.x + 1, ELEV1_Y, 1.8), new THREE.Vector3(ic.x + 7, ELEV1_Y + 0.9, 4.0),
      new THREE.Vector3(ic.x + 13, ELEV2_Y - 0.8, 6.8), new THREE.Vector3(ic.x + 20, ELEV2_Y, ELEV2_Z),
    ], 2.6, rampRoadMat, drivableMeshes, 18);
    // 北側西行（先下 1號，後上 2號）
    buildSolidRamp(scene, [
      new THREE.Vector3(ic.x + 20, ELEV2_Y, -ELEV2_Z), new THREE.Vector3(ic.x + 13, ELEV2_Y - 0.8, -6.8),
      new THREE.Vector3(ic.x + 7, ELEV1_Y + 0.9, -4.0), new THREE.Vector3(ic.x + 1, ELEV1_Y, -1.8),
    ], 2.6, rampRoadMat, drivableMeshes, 18);
    buildSolidRamp(scene, [
      new THREE.Vector3(ic.x - 1, ELEV1_Y, -1.8), new THREE.Vector3(ic.x - 7, ELEV1_Y + 0.9, -4.0),
      new THREE.Vector3(ic.x - 13, ELEV2_Y - 0.8, -6.8), new THREE.Vector3(ic.x - 20, ELEV2_Y, -ELEV2_Z),
    ], 2.6, rampRoadMat, drivableMeshes, 18);
    buildRoadSign(scene, ic.x - 2, ELEV1_Y, 0, ic.label, signMats);
  });

  const lowRiseCities = new Set(['汐止', '楊梅', '中壢', '湖口']);
  const highDensityCities = new Set(['內湖', '林口', '桃園']);

  platforms.forEach((pf, i) => {
    const sideMat = new THREE.MeshLambertMaterial({ map: createCanvasTexture('hazard', pf.w / 2, 1) });
    const topMat = new THREE.MeshLambertMaterial({ map: createCanvasTexture('cityGround', pf.w / 3, pf.d / 3) });
    const island = new THREE.Mesh(new THREE.BoxGeometry(pf.w, 1.5, pf.d), [sideMat, sideMat, topMat, getMat(C.gray), sideMat, sideMat]);
    island.position.set(pf.x, -0.75, 0); island.castShadow = true; island.receiveShadow = true;
    scene.add(island); drivableMeshes.push(island); // 島嶼平面加入實體碰撞

    if (i < platforms.length - 1) {
      const nextPf = platforms[i + 1];
      const bx = (pf.x + pf.w / 2 + nextPf.x - nextPf.w / 2) / 2;
      const bridgeDeck = box(scene, SEA_GAP, 0.3, 7.2, C.gray, bx, -0.16, 0, scene, true);
      drivableMeshes.push(bridgeDeck);
      for (const rz of [-3.5, 3.5]) {
        box(scene, SEA_GAP, 0.1, 0.1, C.yellow, bx, 0.8, rz, scene, false);
        for (let p = -SEA_GAP / 2 + 1; p <= SEA_GAP / 2 - 1; p += 2.5) box(scene, 0.1, 0.8, 0.1, C.yellow, bx + p, 0.4, rz, scene, false);
      }
      cyl(scene, 0.38, 0.46, ELEV1_Y + 0.9, C.concrete, bx, (ELEV1_Y - 0.9) / 2, -2.3, scene, 8, false);
      cyl(scene, 0.38, 0.46, ELEV1_Y + 0.9, C.concrete, bx, (ELEV1_Y - 0.9) / 2, 2.3, scene, 8, false);
    }

    // 中間 9 座島的鑽石型立體交流道實體匝道（銜接 1號高架 Y=5.5 與平面 Y=0.09）
    if (!pf.isEnd) {
      buildSolidRamp(scene, [new THREE.Vector3(pf.x - 19.5, ELEV1_Y, 2.0), new THREE.Vector3(pf.x - 14.5, ELEV1_Y - 0.2, 4.3), new THREE.Vector3(pf.x - 7.5, ELEV1_Y * 0.45, 5.1), new THREE.Vector3(pf.x - 2.0, 0.09, 4.8)], 2.4, rampRoadMat, drivableMeshes, 18);
      buildSolidRamp(scene, [new THREE.Vector3(pf.x + 2.0, 0.09, 4.8), new THREE.Vector3(pf.x + 7.5, ELEV1_Y * 0.45, 5.1), new THREE.Vector3(pf.x + 14.5, ELEV1_Y - 0.2, 4.3), new THREE.Vector3(pf.x + 19.5, ELEV1_Y, 2.0)], 2.4, rampRoadMat, drivableMeshes, 18);
      buildSolidRamp(scene, [new THREE.Vector3(pf.x + 19.5, ELEV1_Y, -2.0), new THREE.Vector3(pf.x + 14.5, ELEV1_Y - 0.2, -4.3), new THREE.Vector3(pf.x + 7.5, ELEV1_Y * 0.45, -5.1), new THREE.Vector3(pf.x + 2.0, 0.09, -4.8)], 2.4, rampRoadMat, drivableMeshes, 18);
      buildSolidRamp(scene, [new THREE.Vector3(pf.x - 2.0, 0.09, -4.8), new THREE.Vector3(pf.x - 7.5, ELEV1_Y * 0.45, -5.1), new THREE.Vector3(pf.x - 14.5, ELEV1_Y - 0.2, -4.3), new THREE.Vector3(pf.x - 19.5, ELEV1_Y, -2.0)], 2.4, rampRoadMat, drivableMeshes, 18);
      buildRoadSign(scene, pf.x - 21.0, ELEV1_Y, 0, pf.name, signMats);
      buildRoadSign(scene, pf.x + 1.5, 0, 0, pf.name, signMats);
    }

    // 島內小條平面道路實體
    const localMatNS = new THREE.MeshLambertMaterial({ map: createCanvasTexture('localRoad', pf.d / 5, 1) });
    const localMatEW = new THREE.MeshLambertMaterial({ map: createCanvasTexture('localRoad', pf.w / 5, 1) });
    const nsRoads = pf.isEnd ? [-34, -17, 0, 17, 34] : [-16, 0, 16];
    const ewRoads = pf.isEnd ? [-36, -20, 20, 36] : [-18, 18];
    nsRoads.forEach((dx) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(dx === 0 ? 3.4 : 2.4, 0.08, pf.d - 2), [getMat(C.localRoad), getMat(C.localRoad), localMatNS, getMat(C.localRoad), getMat(C.localRoad), getMat(C.localRoad)]);
      m.position.set(pf.x + dx, 0.015, 0); m.receiveShadow = true; scene.add(m); drivableMeshes.push(m);
    });
    ewRoads.forEach((rz) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(pf.w - 2, 0.08, 2.4), [getMat(C.localRoad), getMat(C.localRoad), localMatEW, getMat(C.localRoad), getMat(C.localRoad), getMat(C.localRoad)]);
      m.position.set(pf.x, 0.018, rz); m.receiveShadow = true; scene.add(m); drivableMeshes.push(m);
    });

    for (const lx of [-18, 0, 18]) {
      buildStreetLamp(scene, pf.x + lx, 0, 6.2, -1, lampBulbMat, glowPoolGeo, glowPoolMat, lampGlowMeshes);
      buildStreetLamp(scene, pf.x + lx, 0, -6.2, 1, lampBulbMat, glowPoolGeo, glowPoolMat, lampGlowMeshes);
    }
    const cityLight = new THREE.PointLight(0xffd27d, 0, pf.isEnd ? 85 : 55, 1.3);
    cityLight.position.set(pf.x, 12, 0); scene.add(cityLight); nightPointLights.push(cityLight);

    if (pf.name === '基隆') buildKeelungPort(scene, pf);
    if (pf.name === '湖口') buildHukouSciencePark(scene, pf, buildingMatList);

    // 建築街區避開兩側 2號高架（Z = ±8.4，外緣約 ±10.5）
    const isLow = lowRiseCities.has(pf.name), isHigh = highDensityCities.has(pf.name);
    const blockXs = pf.isEnd ? [-42, -25.5, -8.5, 8.5, 25.5, 42] : (isHigh ? [-21, -11, -4, 4, 11, 21] : [-21, -8, 8, 21]);
    const blockZs = pf.isEnd ? [-44, -28, -14.5, 14.5, 28, 44] : [-22, -14, 14, 22];

    blockXs.forEach((bx, xi) => {
      blockZs.forEach((bz, zi) => {
        if (pf.name === '基隆' && bz > 20 && bx < 10) return;
        if (pf.name === '湖口' && bz > 14 && bx > -10) return;
        const seed = i * 17 + xi * 7 + zi * 13;
        if (!isHigh && seed % 5 === 0) {
          buildTree(scene, pf.x + bx - 1.5, bz - 1.5, seed % 2 === 0, 0.95);
          buildTree(scene, pf.x + bx + 1.8, bz + 1.5, seed % 2 === 1, 0.85);
        } else if (isLow) {
          buildBuilding(scene, pf.x + bx, bz, 4.2 + (seed % 3) * 0.9, 3.8 + ((seed + 1) % 3) * 0.8, 2.6 + (seed % 4) * 1.4, C.apts[seed % C.apts.length], false, buildingMatList, true);
        } else if (isHigh) {
          const bh = 14 + (seed % 6) * 4.2;
          buildBuilding(scene, pf.x + bx, bz, 3.8 + (seed % 3) * 0.7, 3.8 + ((seed + 2) % 3) * 0.8, bh, C.buildings[seed % C.buildings.length], bh > 22, buildingMatList, false);
        } else {
          const bh = 7.5 + (seed % 5) * 3.0;
          buildBuilding(scene, pf.x + bx, bz, 4.2 + (seed % 4) * 1.0, 3.8 + ((seed + 2) % 3) * 1.0, bh, C.buildings[seed % C.buildings.length], bh > 17, buildingMatList, false);
        }
      });
    });
  });

  // ==========================================
  // 真實 3D 實體路面射線偵測（解決玩家車輛開不上高架橋問題）
  // ==========================================
  const downRay = new THREE.Raycaster();
  const downDir = new THREE.Vector3(0, -1, 0);
  const rayOrigin = new THREE.Vector3();

  function sampleSolidRoadY(x, z, refY) {
    // 從車身目前高度上方 1.8 單位往下射線，確保不會誤撞正上方的高架橋，但能順利爬升斜坡
    rayOrigin.set(x, refY + 1.8, z);
    downRay.set(rayOrigin, downDir);
    downRay.far = 25;
    const hits = downRay.intersectObjects(drivableMeshes, false);
    if (hits.length > 0) return hits[0].point.y;
    return 0.08; // 若開出路面外緣則落回基準高度
  }

  // ==========================================
  // 400 輛 AI 汽車（部分長途車改行駛兩側 2號高架）
  // ==========================================
  function createCarRoute(startIdx, fixedEndIdx = null) {
    let endIdx = fixedEndIdx !== null ? fixedEndIdx : startIdx;
    while (endIdx === startIdx) endIdx = Math.floor(Math.random() * platforms.length);
    const dir = endIdx > startIdx ? 1 : -1;
    const sx = platforms[startIdx].x, ex = platforms[endIdx].x;
    const laneZ = dir === 1 ? 1.3 : -1.3;
    const rampZ = dir === 1 ? 4.8 : -4.8;
    const elev2Z = dir === 1 ? ELEV2_Z : -ELEV2_Z; // 東行走南側 2號高架，西行走北側 2號高架
    const pts = [];

    const isLongHaul = Math.abs(endIdx - startIdx) >= 4;
    const spansFullBypass = (startIdx <= 1 && endIdx >= 9) || (startIdx >= 9 && endIdx <= 1);
    const useElev2 = isLongHaul && Math.random() < 0.65 && (spansFullBypass || (dir === 1 && startIdx <= 4 && endIdx >= 8) || (dir === -1 && startIdx >= 8 && endIdx <= 4));

    if (useElev2) { // 長途車改行駛 2號高架（設於 1號高架兩旁）
      pts.push(new THREE.Vector3(sx, 0.09, laneZ));
      // 先上 1號高架
      if (startIdx === 0) pts.push(new THREE.Vector3(keelungTermStart, 0.09, laneZ), new THREE.Vector3(keelungTermTop, ELEV1_Y, laneZ));
      else if (startIdx === 10) pts.push(new THREE.Vector3(hukouTermEnd, 0.09, laneZ), new THREE.Vector3(hukouTermTop, ELEV1_Y, laneZ));
      else pts.push(new THREE.Vector3(sx + dir * 2.0, 0.09, rampZ), new THREE.Vector3(sx + dir * 19.5, ELEV1_Y, dir * 2.0), new THREE.Vector3(sx + dir * 21.5, ELEV1_Y, laneZ));

      // 切入 2號高架（依出發地選擇起點分岔或系統交流道）
      if (dir === 1) {
        if (startIdx <= 1) pts.push(new THREE.Vector3(xBranchStart - 16, ELEV1_Y, 1.8), new THREE.Vector3(xBranchStart + 15, ELEV2_Y, elev2Z));
        else pts.push(new THREE.Vector3(xIC1 + 1, ELEV1_Y, 1.8), new THREE.Vector3(xIC1 + 20, ELEV2_Y, elev2Z));

        if (endIdx >= 9) pts.push(new THREE.Vector3(xBranchEnd - 15, ELEV2_Y, elev2Z), new THREE.Vector3(xBranchEnd + 16, ELEV1_Y, 1.8));
        else pts.push(new THREE.Vector3(xIC2 - 20, ELEV2_Y, elev2Z), new THREE.Vector3(xIC2 - 1, ELEV1_Y, 1.8));
      } else {
        if (startIdx >= 9) pts.push(new THREE.Vector3(xBranchEnd + 16, ELEV1_Y, -1.8), new THREE.Vector3(xBranchEnd - 15, ELEV2_Y, elev2Z));
        else pts.push(new THREE.Vector3(xIC2 - 1, ELEV1_Y, -1.8), new THREE.Vector3(xIC2 - 20, ELEV2_Y, elev2Z));

        if (endIdx <= 1) pts.push(new THREE.Vector3(xBranchStart + 15, ELEV2_Y, elev2Z), new THREE.Vector3(xBranchStart - 16, ELEV1_Y, -1.8));
        else pts.push(new THREE.Vector3(xIC1 + 20, ELEV2_Y, elev2Z), new THREE.Vector3(xIC1 + 1, ELEV1_Y, -1.8));
      }

      // 下 1號高架抵達終點城市
      if (endIdx === 0) pts.push(new THREE.Vector3(keelungTermTop, ELEV1_Y, laneZ), new THREE.Vector3(keelungTermStart, 0.09, laneZ));
      else if (endIdx === 10) pts.push(new THREE.Vector3(hukouTermTop, ELEV1_Y, laneZ), new THREE.Vector3(hukouTermEnd, 0.09, laneZ));
      else pts.push(new THREE.Vector3(ex - dir * 21.5, ELEV1_Y, laneZ), new THREE.Vector3(ex - dir * 19.5, ELEV1_Y, dir * 2.0), new THREE.Vector3(ex - dir * 2.0, 0.09, rampZ));
      pts.push(new THREE.Vector3(ex, 0.09, laneZ));
    } else if (Math.random() < 0.78) { // 行駛 1號高架
      pts.push(new THREE.Vector3(sx, 0.09, laneZ));
      if (startIdx === 0) pts.push(new THREE.Vector3(keelungTermStart, 0.09, laneZ), new THREE.Vector3(keelungTermTop, ELEV1_Y, laneZ));
      else if (startIdx === 10) pts.push(new THREE.Vector3(hukouTermEnd, 0.09, laneZ), new THREE.Vector3(hukouTermTop, ELEV1_Y, laneZ));
      else pts.push(new THREE.Vector3(sx + dir * 2.0, 0.09, rampZ), new THREE.Vector3(sx + dir * 19.5, ELEV1_Y, dir * 2.0), new THREE.Vector3(sx + dir * 21.5, ELEV1_Y, laneZ));

      if (endIdx === 0) pts.push(new THREE.Vector3(keelungTermTop, ELEV1_Y, laneZ), new THREE.Vector3(keelungTermStart, 0.09, laneZ));
      else if (endIdx === 10) pts.push(new THREE.Vector3(hukouTermTop, ELEV1_Y, laneZ), new THREE.Vector3(hukouTermEnd, 0.09, laneZ));
      else pts.push(new THREE.Vector3(ex - dir * 21.5, ELEV1_Y, laneZ), new THREE.Vector3(ex - dir * 19.5, ELEV1_Y, dir * 2.0), new THREE.Vector3(ex - dir * 2.0, 0.09, rampZ));
      pts.push(new THREE.Vector3(ex, 0.09, laneZ));
    } else { // 平面馬路
      pts.push(new THREE.Vector3(sx, 0.09, laneZ), new THREE.Vector3(ex, 0.09, laneZ));
    }
    return { pts, startIdx, endIdx };
  }

  const cars = [];
  for (let i = 0; i < 400; i++) {
    const mesh = createCar(scene, CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)], headlightMat, taillightMat);
    const route = createCarRoute(i % platforms.length);
    const segIdx = Math.floor(Math.random() * (route.pts.length - 1));
    mesh.position.lerpVectors(route.pts[segIdx], route.pts[segIdx + 1], Math.random());
    cars.push({ mesh, pts: route.pts, segIdx: segIdx + 1, startIdx: route.startIdx, endIdx: route.endIdx, speed: (20 + Math.random() * 12) * 0.85 });
  }

  const spawnPreview = createGhostCar(scene);
  function setSpawnPreviewVisible(visible) { spawnPreview.visible = visible; }
  function updateSpawnPreview(x, z, levelIdx, targetCityIdx) {
    const clampedX = THREE.MathUtils.clamp(x, minWorldX + 3, maxWorldX - 3);
    const y = levelIdx === 2 ? ELEV2_Y : (levelIdx === 1 ? ELEV1_Y : 0.09);
    spawnPreview.position.set(clampedX, y, z);
    spawnPreview.rotation.y = platforms[targetCityIdx].x >= clampedX ? 0 : Math.PI;
    return { x: clampedX, y, z };
  }

  function spawnGodCarAt(x, y, z, endIdx, colorHex) {
    const mesh = createCar(scene, colorHex, headlightMat, taillightMat);
    mesh.position.set(x, y, z);
    const ex = platforms[endIdx].x;
    const dir = ex >= x ? 1 : -1;
    const laneZ = dir === 1 ? 1.3 : -1.3;
    const pts = [new THREE.Vector3(x, y, z)];
    if (y > 7.0) { // 生成於 2號高架
      const e2z = dir === 1 ? ELEV2_Z : -ELEV2_Z;
      pts.push(new THREE.Vector3(x + dir * 4, ELEV2_Y, e2z));
      if (dir === 1) pts.push(new THREE.Vector3(xBranchEnd - 15, ELEV2_Y, e2z), new THREE.Vector3(xBranchEnd + 16, ELEV1_Y, 1.8));
      else pts.push(new THREE.Vector3(xBranchStart + 15, ELEV2_Y, e2z), new THREE.Vector3(xBranchStart - 16, ELEV1_Y, -1.8));
      pts.push(new THREE.Vector3(ex, 0.09, laneZ));
    } else if (y > 2.5) { // 生成於 1號高架
      pts.push(new THREE.Vector3(x + dir * 4, ELEV1_Y, laneZ), new THREE.Vector3(ex, 0.09, laneZ));
    } else {
      pts.push(new THREE.Vector3(x + dir * 4, 0.09, laneZ), new THREE.Vector3(ex, 0.09, laneZ));
    }
    cars.push({ mesh, pts, segIdx: 1, startIdx: 0, endIdx, speed: 24 * 0.85 });
  }

  // 500 騎機車（每城>=30）、100 騎腳踏車（每城>=7）、200 行人（每城>=12）
  const localAgents = [];
  function addAgents(type, total, minPerCity, baseSpeed) {
    for (let i = 0; i < total; i++) {
      const cityIdx = i < minPerCity * platforms.length ? Math.floor(i / minPerCity) : i % platforms.length;
      const pf = platforms[cityIdx];
      const mesh = createFastAgent(scene, type, C.shirts[i % C.shirts.length]);
      const axis = i % 2 === 0 ? 'x' : 'z';
      const spread = pf.w * 0.42;
      const fixedCoord = (Math.random() - 0.5) * spread * 2;
      const startPos = (Math.random() - 0.5) * spread * 2;
      if (axis === 'x') mesh.position.set(pf.x + startPos, 0.06, fixedCoord);
      else mesh.position.set(pf.x + fixedCoord, 0.06, startPos);
      const spd = (baseSpeed + Math.random() * (baseSpeed * 0.4)) * (type === 'ped' ? 1 : 0.85);
      localAgents.push({ mesh, pf, axis, dir: Math.random() < 0.5 ? 1 : -1, speed: spd, limit: spread });
    }
  }
  addAgents('scooter', 500, 30, 7.5);
  addAgents('bike', 100, 7, 3.8);
  addAgents('ped', 200, 12, 1.5);

  const playerState = { active: false, inCar: false, mesh: null, carMesh: null, yaw: 0, carYaw: 0, carSpeed: 0 };

  function spawnPlayer(config) {
    if (playerState.mesh) scene.remove(playerState.mesh);
    if (playerState.carMesh) scene.remove(playerState.carMesh);
    const startPf = platforms[config.cityIdx];
    playerState.mesh = createCustomPlayerMesh(scene, {
      shirt: parseInt(config.shirt.replace('#', '0x'), 16), hair: parseInt(config.hair.replace('#', '0x'), 16),
      hasHat: config.hasHat, hasBag: config.hasBag,
    });
    playerState.mesh.position.set(startPf.x, 0.08, 6.2); playerState.yaw = 0;
    playerState.carMesh = createCar(scene, parseInt(config.carColor.replace('#', '0x'), 16), headlightMat, taillightMat);
    playerState.carMesh.position.set(startPf.x + 3.2, 0.09, 1.3); playerState.carYaw = 0; playerState.carSpeed = 0;
    playerState.inCar = false; playerState.active = true;
    return startPf.x;
  }

  function enterCar() {
    if (!playerState.active || playerState.inCar) return false;
    playerState.inCar = true; playerState.mesh.visible = false; return true;
  }
  function exitCar() {
    if (!playerState.active || !playerState.inCar) return false;
    playerState.inCar = false; playerState.carSpeed = 0; playerState.mesh.visible = true;
    playerState.yaw = playerState.carYaw;
    const ex = playerState.carMesh.position.x, ez = playerState.carMesh.position.z + 1.8;
    const ey = sampleSolidRoadY(ex, ez, playerState.carMesh.position.y);
    playerState.mesh.position.set(ex, ey, ez);
    return true;
  }

  let isNight = false;
  function setNightMode(night) {
    isNight = night;
    scene.background.setHex(night ? C.nightSky : C.dayWater); waterMat.color.setHex(night ? C.nightWater : C.dayWater);
    hemiLight.color.setHex(night ? 0x2a3b5c : 0xffffff); hemiLight.groundColor.setHex(night ? 0x0b1220 : 0xb0c4b1); hemiLight.intensity = night ? 0.55 : 1.35;
    sun.color.setHex(night ? 0x7b9acc : 0xfff5e4); sun.intensity = night ? 0.42 : 1.6;
    buildingMatList.forEach((b) => {
      b.mat.map = night ? b.nightMap : b.dayMap; b.mat.emissive.setHex(night ? 0xffffff : 0x000000);
      b.mat.emissiveMap = night ? b.nightMap : null; b.mat.emissiveIntensity = night ? 0.95 : 0; b.mat.needsUpdate = true;
    });
    lampBulbMat.emissiveIntensity = night ? 2.2 : 0.2;
    lampGlowMeshes.forEach((m) => { m.visible = night; });
    nightPointLights.forEach((l) => { l.intensity = night ? 22 : 0; });
    signMats.forEach((m) => { m.emissiveIntensity = night ? 0.75 : 0.15; });
    headlightMat.emissiveIntensity = night ? 2.5 : 0.35; taillightMat.emissiveIntensity = night ? 2.2 : 0.4;
  }

  const moveVec = new THREE.Vector3();

  function update(dt, input, focusX = 0, isGodMode = false) {
    sun.position.set(focusX + 45, 72, 42); sun.target.position.set(focusX, 0, 0);

    if (playerState.active && !isGodMode) {
      if (playerState.inCar) {
        const accel = 26 * 0.85, maxFwd = 42 * 0.85, maxRev = -16 * 0.85;
        if (input.w) playerState.carSpeed = Math.min(maxFwd, playerState.carSpeed + accel * dt);
        else if (input.s) playerState.carSpeed = Math.max(maxRev, playerState.carSpeed - accel * 1.4 * dt);
        else playerState.carSpeed *= Math.pow(0.25, dt);

        if (Math.abs(playerState.carSpeed) > 0.25) {
          const turnDir = playerState.carSpeed >= 0 ? 1 : -1;
          if (input.a) playerState.carYaw += 2.1 * dt * turnDir;
          if (input.d) playerState.carYaw -= 2.1 * dt * turnDir;
        }
        const cosY = Math.cos(playerState.carYaw), sinY = Math.sin(playerState.carYaw);
        const nx = THREE.MathUtils.clamp(playerState.carMesh.position.x + cosY * playerState.carSpeed * dt, minWorldX + 2, maxWorldX - 2);
        const nz = playerState.carMesh.position.z - sinY * playerState.carSpeed * dt;
        const curY = playerState.carMesh.position.y;

        // 透過實體路面網格進行前、中、後三點高度與坡度偵測
        const yMid = sampleSolidRoadY(nx, nz, curY);
        const yFront = sampleSolidRoadY(nx + cosY * 0.75, nz - sinY * 0.75, yMid);
        const yRear = sampleSolidRoadY(nx - cosY * 0.75, nz + sinY * 0.75, yMid);

        // 上坡緊密貼合實體路面，下墜則平滑降落
        const nextY = yMid >= curY ? yMid : THREE.MathUtils.lerp(curY, yMid, Math.min(1, dt * 16));
        playerState.carMesh.position.set(nx, nextY, nz);
        const pitch = THREE.MathUtils.clamp(Math.atan2(yFront - yRear, 1.5), -0.42, 0.42);
        playerState.carMesh.rotation.set(0, playerState.carYaw, pitch, 'YXZ');
      } else {
        if (input.leftArrow) playerState.yaw += 2.0 * dt;
        if (input.rightArrow) playerState.yaw -= 2.0 * dt;

        const walkSpeed = 9.0;
        const fwdX = Math.cos(playerState.yaw), fwdZ = -Math.sin(playerState.yaw);
        const rightX = Math.sin(playerState.yaw), rightZ = Math.cos(playerState.yaw);
        let mx = 0, mz = 0;
        if (input.w) { mx += fwdX; mz += fwdZ; }
        if (input.s) { mx -= fwdX; mz -= fwdZ; }
        if (input.d) { mx += rightX; mz += rightZ; }
        if (input.a) { mx -= rightX; mz -= rightZ; }

        if (mx !== 0 || mz !== 0) {
          const len = Math.hypot(mx, mz); mx /= len; mz /= len;
          const nx = THREE.MathUtils.clamp(playerState.mesh.position.x + mx * walkSpeed * dt, minWorldX + 2, maxWorldX - 2);
          const nz = playerState.mesh.position.z + mz * walkSpeed * dt;
          const ny = sampleSolidRoadY(nx, nz, playerState.mesh.position.y);
          playerState.mesh.position.set(nx, ny, nz);
          const u = playerState.mesh.userData; u.phase += dt * 12;
          const sw = Math.sin(u.phase) * 0.65; u.legL.rotation.z = sw; u.legR.rotation.z = -sw;
        }
        playerState.mesh.rotation.y = playerState.yaw;
      }
    }

    for (let i = 0; i < cars.length; i++) {
      const c = cars[i], target = c.pts[c.segIdx];
      moveVec.subVectors(target, c.mesh.position);
      const dist = moveVec.length();
      if (dist < 0.9) {
        c.segIdx++;
        if (c.segIdx >= c.pts.length) {
          const next = createCarRoute(c.endIdx);
          c.pts = next.pts; c.startIdx = next.startIdx; c.endIdx = next.endIdx; c.segIdx = 1; c.mesh.position.copy(c.pts[0]);
        }
      } else {
        moveVec.divideScalar(dist);
        c.mesh.position.addScaledVector(moveVec, c.speed * dt);
        c.mesh.rotation.set(0, Math.atan2(-moveVec.z, moveVec.x), Math.atan2(moveVec.y, Math.hypot(moveVec.x, moveVec.z)), 'YXZ');
      }
    }

    for (let i = 0; i < localAgents.length; i++) {
      const a = localAgents[i];
      if (a.axis === 'x') {
        a.mesh.position.x += a.dir * a.speed * dt;
        if (a.mesh.position.x > a.pf.x + a.limit) a.dir = -1;
        if (a.mesh.position.x < a.pf.x - a.limit) a.dir = 1;
        a.mesh.rotation.y = a.dir === 1 ? 0 : Math.PI;
      } else {
        a.mesh.position.z += a.dir * a.speed * dt;
        if (a.mesh.position.z > a.limit) a.dir = -1;
        if (a.mesh.position.z < -a.limit) a.dir = 1;
        a.mesh.rotation.y = a.dir === 1 ? -Math.PI / 2 : Math.PI / 2;
      }
    }
  }

  function getPlayerCameraData() {
    if (!playerState.active) return null;
    if (playerState.inCar) {
      const fwd = new THREE.Vector3(Math.cos(playerState.carYaw), 0, -Math.sin(playerState.carYaw));
      const pos = playerState.carMesh.position.clone().add(new THREE.Vector3(0, 1.25, 0)).addScaledVector(fwd, 0.35);
      const lookAt = pos.clone().addScaledVector(fwd, 20); lookAt.y -= 0.35;
      return { pos, lookAt, target: playerState.carMesh.position, speedKmh: Math.abs(playerState.carSpeed) * 3.2, inCar: true, yaw: playerState.carYaw };
    }
    const fwd = new THREE.Vector3(Math.cos(playerState.yaw), 0, -Math.sin(playerState.yaw));
    const pos = playerState.mesh.position.clone().add(new THREE.Vector3(0, 1.45, 0));
    const lookAt = pos.clone().addScaledVector(fwd, 12);
    return { pos, lookAt, target: playerState.mesh.position, speedKmh: 0, inCar: false, yaw: playerState.yaw };
  }

  return {
    scene, update, setNightMode, getIsNight: () => isNight, cities: platforms,
    spawnPlayer, enterCar, exitCar, getPlayerCameraData, playerState,
    setSpawnPreviewVisible, updateSpawnPreview, spawnGodCarAt, minWorldX, maxWorldX,
  };
}