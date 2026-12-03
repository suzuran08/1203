import * as THREE from 'three'; // 匯入 Three.js 核心函式庫
import { createTownScene, CITIES, CAR_COLORS } from './scene.js';

const {
  scene, update, setNightMode, getIsNight, cities, spawnPlayer, enterCar, exitCar,
  getPlayerCameraData, playerState, setSpawnPreviewVisible, updateSpawnPreview,
  spawnGodCarAt, minWorldX, maxWorldX,
} = createTownScene();

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.domElement.style.position = 'fixed'; renderer.domElement.style.top = '0'; renderer.domElement.style.left = '0'; renderer.domElement.style.zIndex = '0';
document.body.appendChild(renderer.domElement);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.2, 1200);
const targetCenter = new THREE.Vector3(0, 2, 0);
let viewSize = 55;
let camYaw = -Math.PI / 2;
let camPitchDeg = 45;
let isFPV = false;
let isGodMode = false;
let gameStarted = false;

// 上帝模式「自由選點生成車輛」狀態（支援切換 平面 / 1號高架 / 2號高架 三種高度）
let isPlacingCar = false;
let placeLevel = 0; // 0: 平面, 1: 1號高架, 2: 2號高架
const LEVEL_NAMES = ['平面', '1號高架', '2號高架'];
const LEVEL_PLANES = [
  new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.09),
  new THREE.Plane(new THREE.Vector3(0, 1, 0), -5.5),
  new THREE.Plane(new THREE.Vector3(0, 1, 0), -8.8),
];
let lastPreviewPos = { x: 0, y: 0.09, z: 0 };
const raycaster = new THREE.Raycaster();

function updateOverviewCamera() {
  const pitchRad = THREE.MathUtils.degToRad(camPitchDeg);
  const horizDist = viewSize * Math.cos(pitchRad);
  camera.position.set(targetCenter.x + horizDist * Math.sin(camYaw), targetCenter.y + viewSize * Math.sin(pitchRad), targetCenter.z + horizDist * Math.cos(camYaw));
  camera.lookAt(targetCenter);
}
updateOverviewCamera();

new p5((p) => {
  let lastTime = 0;
  let nightBtn, fpvBtn, modeBtn, startModal, godPanel;

  function styleBtn(btn, bg, fg) {
    btn.style('z-index', '10'); btn.style('padding', '8px 13px'); btn.style('border', 'none');
    btn.style('border-radius', '8px'); btn.style('background', bg); btn.style('color', fg);
    btn.style('font-size', '13px'); btn.style('font-weight', 'bold'); btn.style('cursor', 'pointer');
    btn.style('box-shadow', '0 3px 8px rgba(0,0,0,0.22)');
  }

  function setPlacementMode(active) {
    isPlacingCar = active;
    setSpawnPreviewVisible(active);
    const btn = document.getElementById('btnPickSpawn');
    if (btn) {
      btn.textContent = active ? '❌ 取消選點（左鍵放置）' : '📍 自由選點生成車輛';
      btn.style.background = active ? '#c1121f' : '#f2c230';
      btn.style.color = active ? '#ffffff' : '#22223b';
    }
  }

  function cycleLevel() {
    placeLevel = (placeLevel + 1) % 3;
    const eb = document.getElementById('btnElevToggle');
    if (eb) eb.textContent = `高度：${LEVEL_NAMES[placeLevel]} (E)`;
  }

  function createStartMenu() {
    startModal = p.createDiv(`
      <h2 style="margin:0 0 12px;color:#22223b;">🚗 11 島高速廊道 — 角色設定</h2>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:13px;color:#333;">
        <label>出發城市：<select id="selCity" style="width:100%;padding:4px;">${CITIES.map((c, i) => `<option value="${i}">${c}</option>`).join('')}</select></label>
        <label>車輛顏色：<select id="selCar" style="width:100%;padding:4px;">
          <option value="#f2f4f3">珍珠白 (#f2f4f3)</option><option value="#22223b">深夜藍 (#22223b)</option>
          <option value="#bde0fe">天空藍 (#bde0fe)</option><option value="#f2e8cf">奶油米 (#f2e8cf)</option>
          <option value="#c1121f">競速紅 (#c1121f)</option><option value="#0a0908">曜石黑 (#0a0908)</option>
        </select></label>
        <label>上衣顏色：<input type="color" id="inpShirt" value="#e8743b" style="width:100%;height:28px;border:none;"></label>
        <label>頭髮顏色：<input type="color" id="inpHair" value="#2b1d14" style="width:100%;height:28px;border:none;"></label>
        <label style="display:flex;align-items:center;gap:6px;"><input type="checkbox" id="chkHat" checked> 戴帽子</label>
        <label style="display:flex;align-items:center;gap:6px;"><input type="checkbox" id="chkBag" checked> 背背包</label>
      </div>
      <button id="btnStartGame" style="margin-top:16px;width:100%;padding:10px;border:none;border-radius:8px;background:#c1121f;color:#fff;font-size:15px;font-weight:bold;cursor:pointer;">開始探索</button>
    `);
    startModal.style('position', 'fixed'); startModal.style('top', '50%'); startModal.style('left', '50%');
    startModal.style('transform', 'translate(-50%, -50%)'); startModal.style('z-index', '20');
    startModal.style('background', 'rgba(255,255,255,0.96)'); startModal.style('padding', '22px 26px');
    startModal.style('border-radius', '14px'); startModal.style('box-shadow', '0 10px 30px rgba(0,0,0,0.3)');
    startModal.style('width', '340px'); startModal.style('font-family', 'sans-serif');

    document.getElementById('btnStartGame').onclick = () => {
      const startX = spawnPlayer({
        cityIdx: parseInt(document.getElementById('selCity').value, 10),
        carColor: document.getElementById('selCar').value,
        shirt: document.getElementById('inpShirt').value,
        hair: document.getElementById('inpHair').value,
        hasHat: document.getElementById('chkHat').checked,
        hasBag: document.getElementById('chkBag').checked,
      });
      targetCenter.set(startX, 2, 0);
      camYaw = -Math.PI / 2;
      gameStarted = true;
      startModal.remove();
    };
  }

  function createGodPanel() {
    godPanel = p.createDiv(`
      <div style="font-weight:bold;margin-bottom:8px;color:#22223b;">👑 上帝模式：自由選點生成車輛</div>
      <div style="display:flex;gap:6px;align-items:center;font-size:12px;margin-bottom:8px;">
        <label>目的地：<select id="godTo" style="padding:4px;">${CITIES.map((c, i) => `<option value="${i}" ${i === 10 ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
        <label>車色：<select id="godColor" style="padding:4px;">
          <option value="random">隨機 6 色</option>
          <option value="0xf2f4f3">珍珠白</option><option value="0x22223b">深夜藍</option>
          <option value="0xbde0fe">天空藍</option><option value="0xf2e8cf">奶油米</option>
          <option value="0xc1121f">競速紅</option><option value="0x0a0908">曜石黑</option>
        </select></label>
      </div>
      <div style="display:flex;gap:6px;align-items:center;">
        <button id="btnPickSpawn" style="flex:1;padding:6px 10px;border:none;border-radius:6px;background:#f2c230;color:#22223b;font-weight:bold;cursor:pointer;">📍 自由選點生成車輛</button>
        <button id="btnElevToggle" style="padding:6px 8px;border:none;border-radius:6px;background:#457b9d;color:#fff;font-size:12px;cursor:pointer;">高度：平面 (E)</button>
      </div>
    `);
    godPanel.style('position', 'fixed'); godPanel.style('top', '182px'); godPanel.style('left', '16px');
    godPanel.style('z-index', '15'); godPanel.style('background', 'rgba(255,255,255,0.94)');
    godPanel.style('padding', '10px 14px'); godPanel.style('border-radius', '10px');
    godPanel.style('box-shadow', '0 4px 12px rgba(0,0,0,0.2)'); godPanel.style('font-family', 'sans-serif');
    godPanel.hide();

    document.getElementById('btnPickSpawn').onclick = () => setPlacementMode(!isPlacingCar);
    document.getElementById('btnElevToggle').onclick = cycleLevel;
  }

  p.setup = () => {
    const cnv = p.createCanvas(p.windowWidth, p.windowHeight);
    cnv.style('position', 'fixed'); cnv.style('top', '0'); cnv.style('left', '0'); cnv.style('z-index', '1');
    p.textFont('sans-serif'); lastTime = p.millis();

    nightBtn = p.createButton('🌙 夜晚');
    nightBtn.position(16, 138); styleBtn(nightBtn, '#22223b', '#ffffff');
    nightBtn.mousePressed(() => {
      const next = !getIsNight(); setNightMode(next);
      nightBtn.html(next ? '☀️ 白天' : '🌙 夜晚');
      nightBtn.style('background', next ? '#f2c230' : '#22223b'); nightBtn.style('color', next ? '#22223b' : '#ffffff');
    });

    fpvBtn = p.createButton('🚗 第一視角');
    fpvBtn.position(98, 138); styleBtn(fpvBtn, '#c1121f', '#ffffff');
    fpvBtn.mousePressed(() => {
      if (isGodMode) return;
      isFPV = !isFPV;
      camera.fov = isFPV ? 68 : 45; camera.updateProjectionMatrix();
      fpvBtn.html(isFPV ? '🚁 高空視角' : '🚗 第一視角');
      fpvBtn.style('background', isFPV ? '#2a9d8f' : '#c1121f');
    });

    modeBtn = p.createButton('👑 切換上帝模式');
    modeBtn.position(202, 138); styleBtn(modeBtn, '#457b9d', '#ffffff');
    modeBtn.mousePressed(() => {
      isGodMode = !isGodMode;
      setPlacementMode(false);
      if (isGodMode) {
        isFPV = false; camera.fov = 45; camera.updateProjectionMatrix();
        fpvBtn.html('🚗 第一視角'); fpvBtn.style('background', '#c1121f');
        modeBtn.html('🚶 切換玩家模式'); modeBtn.style('background', '#2a9d8f');
        godPanel.show();
      } else {
        modeBtn.html('👑 切換上帝模式'); modeBtn.style('background', '#457b9d');
        godPanel.hide();
      }
    });

    createStartMenu();
    createGodPanel();
  };

  p.keyPressed = () => {
    if (!gameStarted) return;
    if (isGodMode) {
      if (p.key === 'e' || p.key === 'E') cycleLevel();
      if (p.keyCode === p.ESCAPE && isPlacingCar) setPlacementMode(false);
      return;
    }
    if (p.key === 'f' || p.key === 'F') enterCar();
    if (p.keyCode === 32) { exitCar(); return false; }
  };

  p.mousePressed = () => {
    if (gameStarted && isGodMode && isPlacingCar && p.mouseButton === p.LEFT) {
      if (p.mouseX < 415 && p.mouseY < 295) return;
      const endIdx = parseInt(document.getElementById('godTo').value, 10);
      const colVal = document.getElementById('godColor').value;
      const colorHex = colVal === 'random' ? CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)] : parseInt(colVal, 16);
      spawnGodCarAt(lastPreviewPos.x, lastPreviewPos.y, lastPreviewPos.z, endIdx, colorHex);
      setPlacementMode(false);
    }
  };

  p.windowResized = () => {
    p.resizeCanvas(p.windowWidth, p.windowHeight);
    camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };

  p.mouseMoved = () => { if (!isFPV && gameStarted) camPitchDeg = p.map(p.mouseY, 0, p.height, 50, 20, true); };
  p.mouseWheel = (e) => { if (!isFPV && gameStarted) viewSize = THREE.MathUtils.clamp(viewSize + e.delta * 0.05, 18, 360); return false; };

  function getNearestCityName(xPos) {
    let best = cities[0], minD = Infinity;
    cities.forEach((c) => { const d = Math.abs(c.x - xPos); if (d < minD) { minD = d; best = c; } });
    return best.name;
  }

  function drawHUD(pCam) {
    p.clear();
    const night = getIsNight();
    p.noStroke(); p.fill(night ? 'rgba(18,26,46,0.86)' : 'rgba(255,255,255,0.88)');
    p.rect(16, 16, 405, 112, 12);

    p.fill(night ? '#f8f9fa' : '#22223b'); p.textSize(14); p.textStyle(p.BOLD);
    p.text(`${isGodMode ? '👑 上帝模式' : '🚶 玩家模式'}｜目前區域：${getNearestCityName(targetCenter.x)}`, 28, 38);

    p.textStyle(p.NORMAL); p.textSize(12); p.fill(night ? '#cbd5e1' : '#555c63');
    if (isGodMode) {
      p.text(isPlacingCar ? '📍 選點中：滑鼠選位｜WASD 移視野｜E 切平面/1號/2號｜左鍵生成' : '操作：WASD 自由移動視角｜←/→ 旋轉視角｜滾輪縮放', 28, 60);
    } else {
      p.text(playerState.inCar ? '🚗 駕駛中：W 油門｜S 煞車倒車｜A/D 轉向｜可開上1號與2號高架' : '🚶 步行中：WASD 依玩家朝向前後左右｜←/→ 轉身｜F 上車', 28, 60);
    }
    p.text('路網：1號高架（中央）＋ 2號高架（兩旁分離雙向＋長途分流）', 28, 78);
    p.text('人口：🚗400｜🛵500｜🚲100｜🚶200（總計 1,200 人）', 28, 98);

    if (isFPV && !isGodMode && pCam && pCam.inCar) {
      p.fill(15, 23, 42, 180); p.rect(p.width / 2 - 140, p.height - 92, 280, 74, 16);
      p.fill('#38bdf8'); p.textAlign(p.CENTER, p.CENTER); p.textSize(28); p.textStyle(p.BOLD);
      p.text(`${Math.round(pCam.speedKmh)} km/h`, p.width / 2, p.height - 62);
      p.fill('#cbd5e1'); p.textSize(12); p.textStyle(p.NORMAL);
      p.text('W 油門 ｜ S 煞車/倒車 ｜ A/D 轉向 ｜ 空白鍵 下車', p.width / 2, p.height - 32);
      p.textAlign(p.LEFT, p.BASELINE);
    }
  }

  p.draw = () => {
    const now = p.millis(); const dt = Math.min((now - lastTime) / 1000, 0.05); lastTime = now;

    const leftArrow = p.keyIsDown(p.LEFT_ARROW);
    const rightArrow = p.keyIsDown(p.RIGHT_ARROW);

    if (gameStarted && !isFPV && (isGodMode || playerState.inCar)) {
      if (leftArrow) camYaw += 2.0 * dt;
      if (rightArrow) camYaw -= 2.0 * dt;
    }

    const input = gameStarted ? {
      w: p.keyIsDown(87), s: p.keyIsDown(83), a: p.keyIsDown(65), d: p.keyIsDown(68),
      leftArrow, rightArrow,
    } : { w: false, s: false, a: false, d: false, leftArrow: false, rightArrow: false };

    if (gameStarted && isGodMode) {
      const panSpd = 110 * dt;
      const fwdX = -Math.sin(camYaw), fwdZ = -Math.cos(camYaw);
      const rgtX = Math.cos(camYaw), rgtZ = -Math.sin(camYaw);
      if (input.w) { targetCenter.x += fwdX * panSpd; targetCenter.z += fwdZ * panSpd; }
      if (input.s) { targetCenter.x -= fwdX * panSpd; targetCenter.z -= fwdZ * panSpd; }
      if (input.d) { targetCenter.x += rgtX * panSpd; targetCenter.z += rgtZ * panSpd; }
      if (input.a) { targetCenter.x -= rgtX * panSpd; targetCenter.z -= rgtZ * panSpd; }
      targetCenter.x = THREE.MathUtils.clamp(targetCenter.x, minWorldX + 20, maxWorldX - 20);
    }

    update(dt, input, targetCenter.x, isGodMode);

    const pCam = getPlayerCameraData();
    if (gameStarted && !isGodMode && pCam) {
      targetCenter.lerp(pCam.target, 0.18);
      if (!playerState.inCar) camYaw = pCam.yaw - Math.PI / 2;
      if (isFPV) {
        camera.position.copy(pCam.pos); camera.lookAt(pCam.lookAt);
      } else {
        updateOverviewCamera();
      }
    } else {
      updateOverviewCamera();
    }

    if (gameStarted && isGodMode && isPlacingCar) {
      const ndc = new THREE.Vector2((p.mouseX / p.width) * 2 - 1, -(p.mouseY / p.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hit = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(LEVEL_PLANES[placeLevel], hit)) {
        const endIdx = parseInt(document.getElementById('godTo').value, 10);
        lastPreviewPos = updateSpawnPreview(hit.x, hit.z, placeLevel, endIdx);
      }
    }

    renderer.render(scene, camera);
    drawHUD(pCam);
  };
});