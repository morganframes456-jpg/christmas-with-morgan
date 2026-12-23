import * as THREE from './three.module.js';

(() => {
  const person = document.body.dataset.game || 'bonita';
  const config = {
    bonita: { title: 'Bonita’s North Pole Gift Dash', subtitle: 'Catch the glowing presents and chase the golden bonus gifts.', photo: 'red-gifts.jpg', mode: 'gifts' },
    gloria: { title: 'Gloria’s Enchanted Tree Studio', subtitle: 'Place ten colourful baubles on the branches and make your own sparkling tree.', photo: 'red-tree.jpg', mode: 'tree' },
    denise: { title: 'Aunt Denise’s Aurora Reindeer Rescue', subtitle: 'Pilot a flying sleigh through the northern lights. Rescue five lost reindeer, collect golden bells and dodge magical storm clouds.', photo: 'winter-village.jpg', mode: 'flight' },
    manku: { title: 'Aunt Manku’s Starlight Sleigh Run', subtitle: 'Collect falling stars, dodge snowballs and keep your sleigh safe.', photo: 'snowy-tree.jpg', mode: 'stars' }
  }[person] || { title: 'Christmas Adventure', subtitle: 'A little Christmas adventure is waiting.', photo: 'red-tree.jpg', mode: 'gifts' };

  const launchButtons = [...document.querySelectorAll('[data-launch-game]')];
  if (!launchButtons.length) return;

  let active = null;
  let cleanupScene = null;
  const toast = message => window.showChristmasToast?.(message);

  // Small original sound effects are synthesized locally; no audio downloads are needed.
  let soundEnabled = true;
  let audioContext = null;
  function playSfx(kind = 'collect') {
    if (!soundEnabled) return;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    try {
      audioContext ||= new AudioCtor();
      if (audioContext.state === 'suspended') audioContext.resume();
      const now = audioContext.currentTime;
      const patterns = {
        start: [[523,0],[659,.12],[784,.24]],
        collect: [[784,0],[1046,.08],[1318,.16]],
        bonus: [[659,0],[880,.1],[1175,.2],[1568,.3]],
        hit: [[220,0],[165,.1]],
        decorate: [[880,0],[1175,.1]],
        flip: [[660,0]],
        win: [[523,0],[659,.13],[784,.26],[1046,.4],[1318,.54]],
        click: [[740,0]],
        rescue: [[659,0],[784,.09],[988,.18],[1318,.3],[1568,.42]],
        boost: [[330,0],[494,.07],[740,.14],[988,.22]],
        shield: [[440,0],[660,.07],[880,.14]],
        miss: [[294,0],[247,.12],[196,.24]]
      };
      const notes = patterns[kind] || patterns.collect;
      notes.forEach(([frequency, offset], index) => {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.type = kind === 'hit' ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(frequency, now + offset);
        gain.gain.setValueAtTime(0.0001, now + offset);
        gain.gain.exponentialRampToValueAtTime(kind === 'hit' ? 0.12 : 0.075, now + offset + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + (kind === 'hit' ? 0.24 : 0.34));
        osc.connect(gain); gain.connect(audioContext.destination);
        osc.start(now + offset); osc.stop(now + offset + 0.36);
      });
    } catch (error) { /* Audio is an enhancement; gameplay remains available without it. */ }
  }

  function makeOverlay() {
    const overlay = document.createElement('section');
    overlay.className = 'game3d-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', config.title);
    overlay.style.setProperty('--game-photo', `url('assets/images/${config.photo}')`);
    overlay.innerHTML = `
      <header class="game3d-topbar">
        <div class="game3d-brand"><span class="game3d-mark">✦</span><span>CHRISTMAS WITH MORGAN</span></div>
        <div class="game3d-head-actions"><button class="game3d-sound" type="button" data-sound-toggle aria-pressed="true">SOUND ON</button><button class="game3d-close" type="button" aria-label="Close game">×</button></div>
      </header>
      <div class="game3d-layout">
        <div class="game3d-heading"><div class="game3d-kicker">A FULL-SCREEN CHRISTMAS SURPRISE</div><h1>${config.title}</h1><p>${config.subtitle}</p></div>
        <div class="game3d-hud" aria-live="polite">
          <div><small>SCORE</small><strong data-hud-score>0</strong></div>
          <div><small>TIME</small><strong data-hud-time>45</strong></div>
          <div class="hud-extra"><small>MISSION</small><strong data-hud-extra>Ready</strong></div>
        </div>
        <div class="game3d-stage"><canvas id="game3d-canvas" aria-label="Interactive three-dimensional Christmas game"></canvas>
          <div class="game3d-ready" data-ready-card><div class="ready-snowflake">❄</div><div class="ready-label">YOUR CHRISTMAS ADVENTURE</div><h2>Ready to play?</h2><p>${config.subtitle}</p><button type="button" class="game3d-start" data-game-start>START THE ADVENTURE <span>→</span></button></div>
          <div class="game3d-result" data-result-card hidden><div class="ready-snowflake">✦</div><div class="ready-label">WELL PLAYED</div><h2 data-result-title>Beautifully done!</h2><p data-result-copy>Your Christmas surprise is complete.</p><button type="button" class="game3d-start" data-game-restart>PLAY AGAIN <span>↻</span></button></div>
          <div class="game3d-tip" data-game-tip>Move with your mouse, touch or arrow keys.</div>
        </div>
        <div class="game3d-controls">
          <div class="move-controls" data-move-controls><button type="button" data-move="-1" aria-label="Move left">‹</button><span>MOVE</span><button type="button" data-move="1" aria-label="Move right">›</button></div>
          <div class="tree-palette" data-tree-palette hidden><span>CHOOSE AN ORNAMENT</span></div>
          <button class="game3d-secondary" data-game-reset type="button">RESET</button>
          <span class="game3d-note">A little magic, made by MORGAN FRAMES</span>
        </div>
      </div>`;
    const garland = document.createElement('div');
    garland.className = 'light-garland'; garland.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 42; i++) { const bulb = document.createElement('span'); bulb.className = 'bulb'; bulb.style.animationDelay = `${-(Math.random() * 2.4).toFixed(2)}s`; garland.appendChild(bulb); }
    overlay.appendChild(garland);
    document.body.appendChild(overlay);
    const soundButton = overlay.querySelector('[data-sound-toggle]');
    soundButton.textContent = soundEnabled ? 'SOUND ON' : 'SOUND OFF';
    soundButton.setAttribute('aria-pressed', String(soundEnabled));
    soundButton.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      soundButton.textContent = soundEnabled ? 'SOUND ON' : 'SOUND OFF';
      soundButton.setAttribute('aria-pressed', String(soundEnabled));
      if (soundEnabled) playSfx('click');
    });
    return overlay;
  }

  function createEnvironment(scene, colors = {}) {
    scene.add(new THREE.HemisphereLight(0xc3d9f1, 0x28303d, 1.3));
    const key = new THREE.DirectionalLight(0xffe1c0, 2.1);
    key.position.set(-5, 10, 8);
    scene.add(key);
    const rim = new THREE.PointLight(colors.rim || 0xe73a5f, 2.1, 28, 2);
    rim.position.set(4, 5, -3);
    scene.add(rim);
    const fill = new THREE.PointLight(0x7eb6ff, 1.1, 30, 2);
    fill.position.set(-6, 3, 2);
    scene.add(fill);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.MeshStandardMaterial({ color: 0xe7eef4, roughness: 0.98, metalness: 0 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1.45;
    scene.add(ground);
    const snowGeometry = new THREE.BufferGeometry();
    const count = 650;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - .5) * 26;
      positions[i * 3 + 1] = Math.random() * 13 - 1;
      positions[i * 3 + 2] = (Math.random() - .5) * 24 - 4;
    }
    snowGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const flakes = new THREE.Points(snowGeometry, new THREE.PointsMaterial({ color: 0xffffff, size: .055, transparent: true, opacity: .8, depthWrite: false }));
    scene.add(flakes);
    const trees = new THREE.Group();
    const pineMats = [0x133c30, 0x174632, 0x0e3027].map(color => new THREE.MeshStandardMaterial({ color, roughness: 1 }));
    for (let i = 0; i < 18; i++) {
      const x = (i % 2 ? 1 : -1) * (5.3 + Math.random() * 5.7);
      const z = -2 - Math.random() * 14;
      const scale = .7 + Math.random() * 1.3;
      const group = new THREE.Group();
      [1.35, 1.05, .72].forEach((r, tier) => {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(r * scale, 2.25 * scale, 9), pineMats[(i + tier) % pineMats.length]);
        cone.position.y = (tier * .76 + .55) * scale;
        group.add(cone);
      });
      group.position.set(x, -1.35, z);
      trees.add(group);
    }
    scene.add(trees);
    return { flakes, snowGeometry, count, trees, rim };
  }

  function animateSnow(env, delta) {
    if (!env) return;
    const positions = env.snowGeometry.attributes.position;
    for (let i = 0; i < env.count; i++) {
      let y = positions.getY(i) - delta * (1.8 + (i % 5) * .22);
      if (y < -1.7) y = 11.5;
      positions.setY(i, y);
    }
    positions.needsUpdate = true;
    env.flakes.rotation.y += delta * .012;
  }

  function createGift(scene, golden = false) {
    const group = new THREE.Group();
    const color = golden ? 0xf4c95d : [0xc6163e, 0x15523c, 0x244d78, 0x8a1743][Math.floor(Math.random() * 4)];
    const boxMat = new THREE.MeshStandardMaterial({ color, roughness: .26, metalness: .24 });
    const ribbonMat = new THREE.MeshStandardMaterial({ color: golden ? 0xfff0b2 : 0xffe0a0, metalness: .65, roughness: .23, emissive: golden ? 0xf2aa27 : 0x5b3110, emissiveIntensity: .2 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(.72, .64, .66), boxMat);
    box.castShadow = true;
    group.add(box);
    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(.14, .67, .68), ribbonMat);
    group.add(ribbon);
    const ribbonCross = new THREE.Mesh(new THREE.BoxGeometry(.74, .67, .13), ribbonMat);
    group.add(ribbonCross);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(.78, .13, .72), new THREE.MeshStandardMaterial({ color: golden ? 0xffdf80 : color, metalness: .34, roughness: .25 }));
    lid.position.y = .37;
    group.add(lid);
    [-.13, .13].forEach(x => {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(.14, .035, 8, 18, Math.PI * 1.65), ribbonMat);
      loop.position.set(x, .53, 0); loop.rotation.z = x < 0 ? .3 : -.3; group.add(loop);
    });
    if (golden) {
      const glow = new THREE.PointLight(0xffcf54, 2.5, 3, 2); glow.position.y = .4; group.add(glow);
    }
    group.userData.kind = 'gift';
    group.userData.value = golden ? 5 : 1;
    scene.add(group);
    return group;
  }

  function createStar(scene, size = .42) {
    const shape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const angle = -Math.PI / 2 + i * Math.PI / 5;
      const radius = i % 2 === 0 ? size : size * .43;
      const x = Math.cos(angle) * radius, y = Math.sin(angle) * radius;
      if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
    }
    shape.closePath();
    const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: .09, bevelEnabled: true, bevelSegments: 2, bevelSize: .025, bevelThickness: .025 }), new THREE.MeshStandardMaterial({ color: 0xffd66c, emissive: 0xffad22, emissiveIntensity: .5, metalness: .7, roughness: .2 }));
    const glow = new THREE.PointLight(0xffd365, 1.4, 2.3, 2); mesh.add(glow);
    mesh.userData.kind = 'star';
    mesh.userData.value = 1;
    scene.add(mesh);
    return mesh;
  }

  function createSnowball(scene) {
    const group = new THREE.Group();
    const ball = new THREE.Mesh(new THREE.SphereGeometry(.4, 20, 16), new THREE.MeshStandardMaterial({ color: 0xe8f3ff, roughness: .28, metalness: .08 }));
    group.add(ball);
    const band = new THREE.Mesh(new THREE.TorusGeometry(.405, .025, 8, 24), new THREE.MeshStandardMaterial({ color: 0x8fc6e8, emissive: 0x1c5679, emissiveIntensity: .35 }));
    band.rotation.x = Math.PI / 2; group.add(band);
    group.userData.kind = 'hazard';
    scene.add(group);
    return group;
  }

  function createSleigh(scene) {
    const group = new THREE.Group();
    const red = new THREE.MeshStandardMaterial({ color: 0xa90d31, roughness: .25, metalness: .28 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xf3cf7f, roughness: .22, metalness: .78 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, .38, .85), red);
    body.position.y = .15; group.add(body);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(.35, .72, 12), red);
    nose.rotation.z = -Math.PI / 2; nose.position.set(.78, .18, 0); group.add(nose);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(.75, .5, .67), new THREE.MeshStandardMaterial({ color: 0x3f1220, roughness: .5 }));
    seat.position.set(-.18, .52, 0); group.add(seat);
    const runnerCurve = (z) => new THREE.CatmullRomCurve3([new THREE.Vector3(-.9, -.12, z), new THREE.Vector3(-.65, -.32, z), new THREE.Vector3(.55, -.32, z), new THREE.Vector3(1.05, -.04, z), new THREE.Vector3(.98, .1, z)]);
    [-.37, .37].forEach(z => {
      const runner = new THREE.Mesh(new THREE.TubeGeometry(runnerCurve(z), 36, .055, 8, false), gold);
      group.add(runner);
    });
    const lamp = new THREE.PointLight(0xffcc7c, 1.6, 3, 2); lamp.position.set(.45, .5, .3); group.add(lamp);
    group.position.set(0, -.75, 3.4);
    scene.add(group);
    return group;
  }

  function createRenderer(stage) {
    const canvas = stage.querySelector('#game3d-canvas');
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.17;
    return renderer;
  }

  function runCatchGame(api, mode) {
    const { scene, camera, renderer, canvas, overlay } = api;
    const env = createEnvironment(scene, { rim: mode === 'stars' ? 0x8bc8ff : 0xff5473 });
    const player = createSleigh(scene);
    const falling = [];
    const scoreEl = overlay.querySelector('[data-hud-score]');
    const timeEl = overlay.querySelector('[data-hud-time]');
    const extraEl = overlay.querySelector('[data-hud-extra]');
    const ready = overlay.querySelector('[data-ready-card]');
    const result = overlay.querySelector('[data-result-card]');
    const resultTitle = overlay.querySelector('[data-result-title]');
    const resultCopy = overlay.querySelector('[data-result-copy]');
    const start = overlay.querySelector('[data-game-start]');
    const restart = overlay.querySelector('[data-game-restart]');
    const tip = overlay.querySelector('[data-game-tip]');
    const stage = overlay.querySelector('.game3d-stage');
    let score = 0, timeLeft = 45, lives = 3, combo = 0, spawn = 0, running = false, last = 0, raf = 0, pointerX = 0;
    const clock = new THREE.Clock();
    camera.position.set(0, 7.5, 14.8); camera.lookAt(0, 1.3, 0);
    player.position.x = 0;

    function placePlayer(nx) { pointerX = THREE.MathUtils.clamp(nx, -4.45, 4.45); }
    function pointerMove(event) {
      const rect = stage.getBoundingClientRect();
      placePlayer(((event.clientX - rect.left) / rect.width - .5) * 9.2);
    }
    stage.addEventListener('pointermove', pointerMove);
    stage.addEventListener('pointerdown', pointerMove);
    const keyHandler = event => {
      if (!running) return;
      if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') placePlayer(pointerX - .65);
      if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') placePlayer(pointerX + .65);
    };
    window.addEventListener('keydown', keyHandler);
    const moveButtons = [...overlay.querySelectorAll('[data-move]')];
    const moveListeners = moveButtons.map(button => {
      const fn = () => placePlayer(pointerX + Number(button.dataset.move) * .85);
      button.addEventListener('click', fn); return [button, fn];
    });
    function clearFalling() { falling.forEach(item => scene.remove(item.mesh)); falling.length = 0; }
    function spawnItem() {
      const isBonus = mode === 'gifts' && Math.random() < .18;
      const type = mode === 'gifts' ? 'gift' : (Math.random() < .33 ? 'hazard' : 'star');
      const mesh = type === 'gift' ? createGift(scene, isBonus) : type === 'hazard' ? createSnowball(scene) : createStar(scene, .36 + Math.random() * .12);
      mesh.position.set((Math.random() - .5) * 8.8, 6.8 + Math.random() * 1.8, -.6 + Math.random() * 1.4);
      mesh.rotation.set(Math.random() * .4, Math.random() * Math.PI, Math.random() * .4);
      falling.push({ mesh, type, speed: (2.0 + Math.random() * 1.4) * (1 + (45 - timeLeft) * .009), spin: (Math.random() - .5) * 2.8, golden: isBonus });
    }
    function updateHud() {
      scoreEl.textContent = score;
      timeEl.textContent = Math.max(0, Math.ceil(timeLeft));
      extraEl.textContent = mode === 'stars' ? `♥ ${lives} lives` : `${combo} streak`;
    }
    function finish(won = true) {
      running = false;
      result.hidden = false;
      resultTitle.textContent = mode === 'gifts' ? 'The presents are delivered!' : (won ? 'You made it through the snow!' : 'One more starlight flight?');
      resultCopy.textContent = mode === 'gifts' ? `You collected ${score} gift points. Your North Pole dash was wonderful!` : `You gathered ${score} stars and had ${lives} sleigh lives remaining. ${won ? 'Beautiful flying!' : 'Try again and chase a new high score!'}`;
      start.disabled = false;
      start.textContent = 'PLAY AGAIN';
      playSfx(won ? 'win' : 'hit');
      toast(mode === 'gifts' ? 'Bonita’s gift dash is complete!' : 'Aunt Manku’s starlight run is complete!');
    }
    function begin() {
      clearFalling(); score = 0; timeLeft = 45; lives = 3; combo = 0; spawn = 0; running = true; last = performance.now(); pointerX = 0;
      player.position.x = 0; ready.hidden = true; result.hidden = true; tip.textContent = 'Move across the snowy scene. Touch, drag or use ← →.'; updateHud(); playSfx('start');
      cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    }
    function frame(timestamp) {
      if (!running) return;
      const dt = Math.min((timestamp - last) / 1000 || 0, .04); last = timestamp;
      timeLeft -= dt; spawn += dt;
      animateSnow(env, dt);
      player.position.x += (pointerX - player.position.x) * Math.min(1, dt * 9);
      player.position.y = -.75 + Math.sin(timestamp * .003) * .07;
      player.rotation.z = (pointerX - player.position.x) * .055;
      const interval = Math.max(.34, (mode === 'gifts' ? .72 : .56) - (45 - timeLeft) * .006);
      if (spawn > interval) { spawn = 0; spawnItem(); }
      for (let i = falling.length - 1; i >= 0; i--) {
        const item = falling[i];
        item.mesh.position.y -= item.speed * dt;
        item.mesh.rotation.y += item.spin * dt;
        item.mesh.rotation.x += .55 * dt;
        if (item.mesh.position.y < -.05 && Math.abs(item.mesh.position.x - player.position.x) < 1.05) {
          if (mode === 'gifts') {
            score += item.mesh.userData.value || 1; combo += 1;
            playSfx(item.golden ? 'bonus' : 'collect');
            if (combo > 0 && combo % 4 === 0) { score += 3; playSfx('bonus'); toast('Gift streak! Bonus points!'); }
          } else if (item.type === 'hazard') {
            lives -= 1; combo = 0; playSfx('hit'); toast('Watch out for the snowballs!');
          } else { score += 1; combo += 1; playSfx('collect'); if (combo > 0 && combo % 5 === 0) { score += 3; lives = Math.min(5, lives + 1); playSfx('bonus'); toast('Starlight streak! A bonus life!'); } }
          scene.remove(item.mesh); falling.splice(i, 1); updateHud();
          if (mode === 'stars' && lives <= 0) { finish(false); return; }
          continue;
        }
        if (item.mesh.position.y < -2.7) {
          if (mode === 'gifts' && item.type === 'gift') combo = 0;
          scene.remove(item.mesh); falling.splice(i, 1);
        }
      }
      updateHud();
      renderer.render(scene, camera);
      if (timeLeft <= 0) { finish(); return; }
      raf = requestAnimationFrame(frame);
    }
    start.addEventListener('click', begin);
    restart.addEventListener('click', begin);
    overlay.querySelector('[data-game-reset]').addEventListener('click', begin);
    updateHud();
    renderer.render(scene, camera);
    const timer = setInterval(() => { if (!running && !overlay.classList.contains('is-open')) clearInterval(timer); }, 1000);
    return () => {
      running = false; cancelAnimationFrame(raf); clearInterval(timer); clearFalling();
      stage.removeEventListener('pointermove', pointerMove); stage.removeEventListener('pointerdown', pointerMove);
      window.removeEventListener('keydown', keyHandler); moveListeners.forEach(([button, fn]) => button.removeEventListener('click', fn));
    };
  }

  function runTreeGame(api) {
    const { scene, camera, renderer, canvas, overlay } = api;
    const env = createEnvironment(scene, { rim: 0xffbd6e });
    camera.position.set(0, 6.1, 13.5); camera.lookAt(0, 2.65, 0);
    const tree = new THREE.Group(); scene.add(tree);
    const foliage = [0x174d32, 0x13502e, 0x0d4228].map(color => new THREE.MeshStandardMaterial({ color, roughness: .87, metalness: .06, emissive: 0x08200f, emissiveIntensity: .2 }));
    const treeMeshes = [];
    [
      { r: 2.2, h: 2.75, y: .85 }, { r: 1.85, h: 2.55, y: 1.65 }, { r: 1.48, h: 2.3, y: 2.48 }, { r: 1.12, h: 2.05, y: 3.3 }, { r: .75, h: 1.7, y: 4.08 }
    ].forEach((tier, i) => {
      const mesh = new THREE.Mesh(new THREE.ConeGeometry(tier.r, tier.h, 48, 4), foliage[i % foliage.length]);
      mesh.position.y = tier.y; tree.add(mesh); treeMeshes.push(mesh);
    });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.24, .34, .95, 18), new THREE.MeshStandardMaterial({ color: 0x5b351d, roughness: .95 }));
    trunk.position.y = -.05; tree.add(trunk);
    const lights = [];
    const lightMat = [0xff2752, 0xffd46e, 0x5fe9ae, 0x5dbbff].map(color => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.15 }));
    for (let i = 0; i < 74; i++) {
      const t = i / 73, y = .1 + t * 4.65, radius = 1.95 * (1 - t) + .08, angle = t * Math.PI * 2 * 6.5;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(.055, 10, 8), lightMat[i % lightMat.length]);
      bulb.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius); tree.add(bulb); lights.push(bulb);
    }
    const topper = createStar(scene, .53); topper.position.set(0, 5.27, 0); topper.scale.setScalar(1.1);
    const palette = overlay.querySelector('[data-tree-palette]');
    const moveControls = overlay.querySelector('[data-move-controls]'); moveControls.hidden = true;
    palette.hidden = false;
    const colors = [0xda153d, 0xf2bc43, 0x4cae8b, 0x6d9ce7, 0xe9e9ef, 0xc26add];
    let selected = colors[0], count = 0, started = false;
    const scoreEl = overlay.querySelector('[data-hud-score]');
    const extraEl = overlay.querySelector('[data-hud-extra]');
    const timeEl = overlay.querySelector('[data-hud-time]');
    timeEl.textContent = '∞'; extraEl.textContent = '10 ornaments';
    colors.forEach((color, index) => {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'ornament-swatch'; button.style.setProperty('--swatch', `#${color.toString(16).padStart(6,'0')}`); button.setAttribute('aria-label', `Choose ornament colour ${index + 1}`); button.setAttribute('aria-pressed', String(index === 0));
      button.addEventListener('click', () => { playSfx('click'); selected = color; [...palette.querySelectorAll('.ornament-swatch')].forEach(b => b.setAttribute('aria-pressed', String(b === button))); }); palette.appendChild(button);
    });
    const start = overlay.querySelector('[data-game-start]');
    const ready = overlay.querySelector('[data-ready-card]');
    const result = overlay.querySelector('[data-result-card]');
    const resultTitle = overlay.querySelector('[data-result-title]');
    const resultCopy = overlay.querySelector('[data-result-copy]');
    const raycaster = new THREE.Raycaster(); const pointer = new THREE.Vector2();
    const ornaments = [];
    function addOrnament(event) {
      if (!started || count >= 10) return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(treeMeshes, false);
      if (!hits.length) return;
      const hit = hits[0];
      const point = tree.worldToLocal(hit.point.clone().add(hit.face.normal.clone().multiplyScalar(.085)));
      const mat = new THREE.MeshStandardMaterial({ color: selected, metalness: .68, roughness: .18, emissive: selected, emissiveIntensity: .25 });
      const ornament = new THREE.Mesh(new THREE.SphereGeometry(.16, 22, 18), mat);
      ornament.position.copy(point); ornament.scale.setScalar(.01); tree.add(ornament); ornaments.push(ornament); count++;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(.045, .05, .08, 9), new THREE.MeshStandardMaterial({ color: 0xe7c477, metalness: .85, roughness: .2 })); cap.position.copy(point).add(new THREE.Vector3(0, .16, 0)); tree.add(cap);
      scoreEl.textContent = `${count}/10`; extraEl.textContent = `${10-count} to go`;
      playSfx(count === 10 ? 'win' : 'decorate');
      toast(count === 10 ? 'Your Christmas tree is complete!' : 'A new ornament is sparkling on the tree!');
      if (count === 10) {
        result.hidden = false; resultTitle.textContent = 'A tree full of Christmas magic!'; resultCopy.textContent = 'You decorated every branch. Your own Christmas tree is ready to shine.';
      }
    }
    canvas.addEventListener('pointerdown', addOrnament);
    start.addEventListener('click', () => { playSfx('start'); started = true; ready.hidden = true; overlay.querySelector('[data-game-tip]').textContent = 'Choose a colour below, then tap a branch to hang an ornament.'; });
    function resetTreeGame() {
      ornaments.forEach(o => tree.remove(o));
      // Remove added ornament caps while preserving the tree, trunk and fixed lights.
      [...tree.children].slice(80).forEach(child => tree.remove(child));
      ornaments.length = 0; count = 0; scoreEl.textContent = '0/10'; extraEl.textContent = '10 ornaments'; result.hidden = true; started = true;
    }
    overlay.querySelector('[data-game-restart]').addEventListener('click', () => { resetTreeGame(); playSfx('start'); });
    let treeRaf = 0;
    let previousTreeTime = performance.now();
    function animate() {
      if (!overlay.classList.contains('is-open')) return;
      const now = performance.now();
      animateSnow(env, Math.min((now - previousTreeTime) / 1000, .04));
      previousTreeTime = now;
      tree.rotation.y = Math.sin(performance.now() * .0002) * .07;
      topper.rotation.y += .008;
      lights.forEach((light, i) => { light.material.emissiveIntensity = .55 + Math.sin(performance.now() * .004 + i) * .45; });
      ornaments.forEach(o => { o.scale.lerp(new THREE.Vector3(1,1,1), .16); });
      renderer.render(scene, camera);
      treeRaf = requestAnimationFrame(animate);
    }
    animate();
    scoreEl.textContent = '0/10';
    overlay.querySelector('[data-game-reset]').addEventListener('click', () => { resetTreeGame(); playSfx('click'); });
    return () => { cancelAnimationFrame(treeRaf); canvas.removeEventListener('pointerdown', addOrnament); };
  }



  function createMagicBell(scene) {
    const group = new THREE.Group();
    const gold = new THREE.MeshStandardMaterial({ color: 0xffcf62, metalness: .82, roughness: .18, emissive: 0x9b5a08, emissiveIntensity: .38 });
    const points = [new THREE.Vector2(0,0),new THREE.Vector2(.12,.05),new THREE.Vector2(.2,.16),new THREE.Vector2(.28,.37),new THREE.Vector2(.36,.48),new THREE.Vector2(.33,.54),new THREE.Vector2(.08,.58),new THREE.Vector2(0,.58)];
    const shell = new THREE.Mesh(new THREE.LatheGeometry(points,24),gold);
    shell.position.y=-.25; group.add(shell);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(.35,.045,10,24),new THREE.MeshStandardMaterial({color:0xffe8a8,metalness:.85,roughness:.16}));
    rim.rotation.x=Math.PI/2;rim.position.y=.25;group.add(rim);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(.09,14,12),gold);cap.position.y=.38;group.add(cap);
    const clapper = new THREE.Mesh(new THREE.SphereGeometry(.075,12,10),new THREE.MeshStandardMaterial({color:0xa96c19,metalness:.7,roughness:.22}));clapper.position.y=-.34;group.add(clapper);
    const glow = new THREE.PointLight(0xffc75e,1.7,3,2);glow.position.y=.2;group.add(glow);
    scene.add(group);return group;
  }

  function makeSnowmanObstacle(scene) {
    const group = new THREE.Group();
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xf1f7ff, roughness: .82 });
    const belly = new THREE.Mesh(new THREE.SphereGeometry(.62, 22, 18), snowMat);
    belly.position.y = -.05; group.add(belly);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.39, 20, 18), snowMat);
    head.position.y = .73; group.add(head);
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(.29, .32, .16, 20), new THREE.MeshStandardMaterial({ color: 0x8f102e, roughness: .45 }));
    hat.position.y = 1.08; group.add(hat);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .07, 20), new THREE.MeshStandardMaterial({ color: 0x1d2028, metalness: .2 }));
    brim.position.y = 1.0; group.add(brim);
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x17151a, roughness: .3 });
    [-.13,.13].forEach(x => { const eye = new THREE.Mesh(new THREE.SphereGeometry(.045, 10, 8), eyeMat); eye.position.set(x,.78,.34); group.add(eye); });
    const nose = new THREE.Mesh(new THREE.ConeGeometry(.075,.42,12), new THREE.MeshStandardMaterial({ color: 0xf18b2f, roughness: .6 }));
    nose.rotation.x = Math.PI/2; nose.position.set(0,.68,.43); group.add(nose);
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(.4,.075,8,24), new THREE.MeshStandardMaterial({ color: 0xb70e37, roughness: .5 }));
    scarf.position.y = .42; group.add(scarf);
    group.userData.kind = 'hazard';
    scene.add(group);
    return group;
  }

  function makeSnowDrift(scene) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(.82, 20, 16), new THREE.MeshStandardMaterial({ color: 0xe2f0fb, roughness: .9 }));
    mesh.scale.set(1.35,.54,1.08); mesh.position.y = -.92;
    mesh.userData.kind = 'hazard'; scene.add(mesh); return mesh;
  }

  function makeTrackLantern(scene, x, z) {
    const group = new THREE.Group();
    const post = new THREE.Mesh(new THREE.CylinderGeometry(.055,.07,1.25,8), new THREE.MeshStandardMaterial({ color: 0x34222a, metalness: .5, roughness: .45 }));
    post.position.y = -.78; group.add(post);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(.3,.35,.3), new THREE.MeshStandardMaterial({ color: 0xffd58c, emissive: 0xffa42d, emissiveIntensity: 1.2, transparent: true, opacity: .82 }));
    glass.position.y = -.12; group.add(glass);
    group.position.set(x,0,z); scene.add(group); return group;
  }

  function runDeniseFlight(api) {
    const { scene, camera, renderer, overlay } = api;
    const env = createEnvironment(scene, { rim: 0x8b72ff });
    const scoreEl = overlay.querySelector('[data-hud-score]');
    const timeEl = overlay.querySelector('[data-hud-time]');
    const extraEl = overlay.querySelector('[data-hud-extra]');
    const ready = overlay.querySelector('[data-ready-card]');
    const result = overlay.querySelector('[data-result-card]');
    const resultTitle = overlay.querySelector('[data-result-title]');
    const resultCopy = overlay.querySelector('[data-result-copy]');
    const start = overlay.querySelector('[data-game-start]');
    const restart = overlay.querySelector('[data-game-restart]');
    const tip = overlay.querySelector('[data-game-tip]');
    const stage = overlay.querySelector('.game3d-stage');
    const controls = overlay.querySelector('.game3d-controls');
    const oldMoveControls = overlay.querySelector('[data-move-controls]');
    oldMoveControls.hidden = true;
    camera.position.set(0, 7.6, 15.5);
    camera.lookAt(0, 2.55, -9.5);

    // Aurora ribbons add depth behind the flying route while the real photograph remains visible.
    const auroraMats = [0x53e4c0, 0x7d8dff, 0xff6eae].map(color => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false }));
    const auroras = [];
    for (let band = 0; band < 3; band++) {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const x = -17 + i * (34 / 24);
        const y = 7.2 + Math.sin(i * .48 + band * 1.3) * 1.15 + band * .66;
        const z = -22 - band * 3 + Math.cos(i * .28 + band) * 1.0;
        pts.push(new THREE.Vector3(x, y, z));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const ribbon = new THREE.Mesh(new THREE.TubeGeometry(curve, 90, .14 + band * .035, 8, false), auroraMats[band]);
      scene.add(ribbon); auroras.push(ribbon);
    }

    // A sleigh with a small team of reindeer in front makes Denise's mission feel like a flight.
    const player = createSleigh(scene);
    player.position.set(0, 2.0, 5.15);
    player.rotation.y = Math.PI / 2;
    player.scale.setScalar(.88);
    const sleighGlow = new THREE.PointLight(0xffc979, 1.8, 5, 2);
    sleighGlow.position.set(0, .85, -.15); player.add(sleighGlow);
    const boostAura = new THREE.Mesh(new THREE.TorusGeometry(1.02, .055, 9, 44), new THREE.MeshBasicMaterial({ color: 0x6de7ff, transparent: true, opacity: .8, blending: THREE.AdditiveBlending }));
    boostAura.rotation.x = Math.PI / 2; boostAura.visible = false; player.add(boostAura);

    function makeTinyDeer(parent, x, y, z, scale = 1) {
      const deer = new THREE.Group();
      const brown = new THREE.MeshStandardMaterial({ color: 0x9b5d36, roughness: .78 });
      const lightBrown = new THREE.MeshStandardMaterial({ color: 0xc58a59, roughness: .72 });
      const dark = new THREE.MeshStandardMaterial({ color: 0x382019, roughness: .65 });
      const body = new THREE.Mesh(new THREE.SphereGeometry(.28, 14, 12), brown); body.scale.set(1.45,.78,.72); body.position.y=.12; deer.add(body);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(.10,.14,.38,10), lightBrown); neck.position.set(.27,.35,0); neck.rotation.z=-.36; deer.add(neck);
      const head = new THREE.Mesh(new THREE.SphereGeometry(.16,14,12), lightBrown); head.position.set(.39,.52,0); deer.add(head);
      const nose = new THREE.Mesh(new THREE.SphereGeometry(.045,10,8), dark); nose.position.set(.51,.49,.02); deer.add(nose);
      for (const lx of [-.16,.19]) for (const lz of [-.12,.12]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,.3,7), dark); leg.position.set(lx,-.12,lz); deer.add(leg); }
      const antlerMat = new THREE.MeshStandardMaterial({ color: 0xe3c99a, roughness: .52 });
      [-1,1].forEach(side => {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(.018,.03,.24,6), antlerMat); stem.position.set(.34,.72,side*.10); stem.rotation.z=-.25; deer.add(stem);
        const tine = new THREE.Mesh(new THREE.CylinderGeometry(.012,.02,.14,6), antlerMat); tine.position.set(.43,.79,side*.16); tine.rotation.z=.45; deer.add(tine);
      });
      deer.scale.setScalar(scale); deer.position.set(x,y,z); parent.add(deer); return deer;
    }
    const team = new THREE.Group();
    makeTinyDeer(team, .05, .2, -.9, .82); makeTinyDeer(team, .05, .2, .58, .82);
    team.position.set(.55, 1.9, 4.12); team.rotation.y = Math.PI / 2; scene.add(team);

    function makeRescueBeacon() {
      const group = new THREE.Group();
      const gold = new THREE.MeshStandardMaterial({ color: 0xffd875, metalness: .62, roughness: .2, emissive: 0xffa91d, emissiveIntensity: .85 });
      const aqua = new THREE.MeshBasicMaterial({ color: 0x8bffe5, transparent: true, opacity: .82 });
      const outer = new THREE.Mesh(new THREE.TorusGeometry(1.05,.075,12,48),gold); group.add(outer);
      const inner = new THREE.Mesh(new THREE.TorusGeometry(.84,.025,8,48),aqua); group.add(inner);
      const deerHolder = new THREE.Group(); makeTinyDeer(deerHolder,0,-.32,.03,.94); group.add(deerHolder);
      const glow = new THREE.PointLight(0xffd26c,2.2,5,2); group.add(glow);
      const orbit = new THREE.Mesh(new THREE.TorusGeometry(1.28,.025,7,48),new THREE.MeshBasicMaterial({color:0xff8fc1,transparent:true,opacity:.75})); orbit.rotation.x=.65; group.add(orbit);
      group.userData.kind='rescue'; return group;
    }
    function makeStormCloud() {
      const group = new THREE.Group();
      const cloudMat = new THREE.MeshStandardMaterial({color:0x242847,roughness:.9,emissive:0x341444,emissiveIntensity:.34});
      [[-.48,0,0,.58],[0,.2,.02,.72],[.48,.02,0,.55],[-.08,-.12,.16,.62]].forEach(([x,y,z,r])=>{const puff=new THREE.Mesh(new THREE.SphereGeometry(r,14,12),cloudMat);puff.position.set(x,y,z);puff.scale.y=.72;group.add(puff);});
      const flash = new THREE.MeshStandardMaterial({color:0xff76d3,emissive:0xff37a8,emissiveIntensity:1.8});
      const boltPts=[new THREE.Vector3(.05,-.28,.04),new THREE.Vector3(-.18,-.62,.06),new THREE.Vector3(.04,-.65,.06),new THREE.Vector3(-.12,-1.02,.08)];
      group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(boltPts),12,.045,6,false),flash));
      group.userData.kind='storm'; const light=new THREE.PointLight(0xd75dff,1.6,4,2); light.position.y=-.5;group.add(light);
      return group;
    }
    function makeFlightStar() {
      const star=createStar(scene,.37); star.userData.kind='bell'; star.userData.value=5; return star;
    }

    let flightControls = document.createElement('div');
    flightControls.className = 'flight-control-pad';
    flightControls.innerHTML = `<div class="flight-dpad" aria-label="Flight controls"><button type="button" data-flight-dy="1" aria-label="Fly up">▲</button><div><button type="button" data-flight-dx="-1" aria-label="Fly left">◀</button><button type="button" data-flight-dy="-1" aria-label="Fly down">▼</button><button type="button" data-flight-dx="1" aria-label="Fly right">▶</button></div></div><button type="button" class="flight-boost" data-flight-boost><span>✦</span> BOOST</button>`;
    controls.insertBefore(flightControls, controls.firstChild);

    let targetX=0, targetY=2.0, score=0, timeLeft=65, lives=3, rescues=0, streak=0;
    let spawnClock=0, running=false, invulnerable=0, boostTime=0, boostCooldown=0, last=0, raf=0, difficulty=1;
    const entities=[];
    function move(dx,dy){targetX=THREE.MathUtils.clamp(targetX+dx,-4.2,4.2);targetY=THREE.MathUtils.clamp(targetY+dy,.25,5.2);}
    const keyHandler=e=>{
      if(!running)return;
      if(['ArrowLeft','a','A'].includes(e.key)){e.preventDefault();move(-.65,0);}
      if(['ArrowRight','d','D'].includes(e.key)){e.preventDefault();move(.65,0);}
      if(['ArrowUp','w','W'].includes(e.key)){e.preventDefault();move(0,.55);}
      if(['ArrowDown','s','S'].includes(e.key)){e.preventDefault();move(0,-.55);}
      if(e.code==='Space'){e.preventDefault();activateBoost();}
    };
    window.addEventListener('keydown',keyHandler);
    const controlListeners=[];
    flightControls.querySelectorAll('[data-flight-dx],[data-flight-dy]').forEach(button=>{
      const fn=()=>move(Number(button.dataset.flightDx||0)*.75,Number(button.dataset.flightDy||0)*.62);
      button.addEventListener('click',fn);controlListeners.push([button,fn]);
    });
    const boostButton=flightControls.querySelector('[data-flight-boost]');
    const boostClick=()=>activateBoost();boostButton.addEventListener('click',boostClick);
    let pointerActive=false;
    const pointerDown=e=>{if(!running)return;pointerActive=true;stage.setPointerCapture?.(e.pointerId);pointerMove(e);};
    const pointerMove=e=>{if(!running||!pointerActive)return;const rect=stage.getBoundingClientRect();const px=(e.clientX-rect.left)/rect.width;const py=(e.clientY-rect.top)/rect.height;targetX=THREE.MathUtils.clamp((px-.5)*9.0,-4.2,4.2);targetY=THREE.MathUtils.clamp(5.25-py*5.0,.25,5.2);};
    const pointerUp=()=>{pointerActive=false;};
    stage.addEventListener('pointerdown',pointerDown);stage.addEventListener('pointermove',pointerMove);stage.addEventListener('pointerup',pointerUp);stage.addEventListener('pointercancel',pointerUp);

    function activateBoost(){if(!running||boostCooldown>0)return;boostTime=2.4;boostCooldown=8;invulnerable=Math.max(invulnerable,2.4);boostAura.visible=true;playSfx('boost');toast('Aurora boost activated!');}
    function updateHud(){scoreEl.textContent=score;timeEl.textContent=`${Math.max(0,Math.ceil(timeLeft))}s`;extraEl.textContent=`♥ ${lives} · ${rescues}/5 rescued`;boostButton.innerHTML=boostCooldown>0?`<span>✦</span> ${boostCooldown.toFixed(0)}s`:'<span>✦</span> BOOST';boostButton.disabled=boostCooldown>0;}
    function spawnEntity(){
      const roll=Math.random();let type,mesh;
      if(roll<.34){type='rescue';mesh=makeRescueBeacon();}
      else if(roll<.72){type='bell';mesh=makeFlightStar();}
      else {type='storm';mesh=makeStormCloud();scene.add(mesh);}
      const x=(Math.random()-.5)*7.4;const y=.65+Math.random()*3.9;
      mesh.position.set(x,y,-31-Math.random()*4);mesh.userData.baseY=y;
      mesh.userData.kind=type;entities.push({mesh,type,passed:false,phase:Math.random()*Math.PI*2});
    }
    function clearEntities(){entities.forEach(item=>scene.remove(item.mesh));entities.length=0;}
    function finish(success){running=false;result.hidden=false;resultTitle.textContent=success?'Five Reindeer Are Home!':'The Aurora Needs One More Flight';resultCopy.textContent=`You rescued ${rescues} of 5 reindeer and collected ${score} points. ${success?'The North Pole lights are shining again — what a wonderful rescue!':'Try again, gather more bells and guide every little reindeer home.'}`;playSfx(success?'win':'miss');}
    function begin(){clearEntities();score=0;timeLeft=65;lives=3;rescues=0;streak=0;spawnClock=0;invulnerable=0;boostTime=0;boostCooldown=0;difficulty=1;targetX=0;targetY=2.0;player.position.set(0,2.0,5.15);team.position.set(.55,1.9,4.12);boostAura.visible=false;running=true;ready.hidden=true;result.hidden=true;tip.textContent='Fly in every direction: arrows or W A S D. Drag across the scene on touch. Press SPACE or BOOST to shield yourself.';last=performance.now();updateHud();playSfx('start');cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);}
    function frame(t){
      if(!running)return;const dt=Math.min((t-last)/1000||0,.04);last=t;timeLeft-=dt;spawnClock+=dt;difficulty=Math.min(2.05,1+(65-timeLeft)/62);animateSnow(env,dt);
      auroras.forEach((ribbon,i)=>{ribbon.rotation.z=Math.sin(t*.00018+i)*.035;ribbon.material.opacity=.15+(.08*Math.sin(t*.001+i));});
      player.position.x+=(targetX-player.position.x)*Math.min(1,dt*7.5);player.position.y+=(targetY-player.position.y)*Math.min(1,dt*7.5);player.position.z=5.15+Math.sin(t*.0028)*.08;player.rotation.z=(player.position.x-targetX)*.045;player.rotation.x=(targetY-player.position.y)*.06;
      team.position.x=player.position.x+.55;team.position.y=player.position.y-.1;team.position.z=player.position.z-1.0;team.rotation.z=Math.sin(t*.004)*.025;
      if(boostTime>0){boostTime-=dt;boostAura.rotation.z+=dt*2.4;boostAura.material.opacity=.55+Math.sin(t*.02)*.2;sleighGlow.intensity=3.6;}else{sleighGlow.intensity=1.8;boostAura.visible=false;}
      if(boostCooldown>0)boostCooldown=Math.max(0,boostCooldown-dt);
      if(invulnerable>0){invulnerable-=dt;player.visible=Math.floor(t/85)%2===0;team.visible=player.visible;}else{player.visible=true;team.visible=true;}
      if(spawnClock>Math.max(.62,1.22/difficulty)){spawnClock=0;spawnEntity();}
      for(let i=entities.length-1;i>=0;i--){const item=entities[i];const speed=(7.3+Math.min(5,(difficulty-1)*4.5))*(boostTime>0?1.18:1);item.mesh.position.z+=dt*speed;item.mesh.rotation.y+=dt*(item.type==='storm'?.45:1.4);item.mesh.position.y=item.mesh.userData.baseY+Math.sin(t*.0035+item.phase)*.22;
        const near=Math.abs(item.mesh.position.z-player.position.z)<.72;
        if(!item.passed&&near&&Math.abs(item.mesh.position.x-player.position.x)<1.12&&Math.abs(item.mesh.position.y-player.position.y)<1.25){item.passed=true;
          if(item.type==='storm'){
            if(invulnerable<=0){lives--;streak=0;invulnerable=1.55;playSfx('hit');toast('A storm cloud! Steer around the purple lightning.');if(lives<=0){updateHud();finish(false);return;}}
            else {score+=2;playSfx('shield');}
          }else if(item.type==='rescue'){rescues++;score+=15;streak++;playSfx('rescue');toast(`Reindeer rescued! ${rescues} of 5 are home.`);}
          else {score+=5;streak++;playSfx('collect');if(streak&&streak%5===0){score+=10;playSfx('bonus');toast('Aurora streak! Ten bonus points!');}}
          updateHud();scene.remove(item.mesh);entities.splice(i,1);if(rescues>=5){finish(true);return;}continue;
        }
        if(item.mesh.position.z>8){if(item.type==='rescue'&&!item.passed)playSfx('miss');scene.remove(item.mesh);entities.splice(i,1);}
      }
      updateHud();renderer.render(scene,camera);if(timeLeft<=0){finish(rescues>=3);return;}raf=requestAnimationFrame(frame);
    }
    start.addEventListener('click',begin);restart.addEventListener('click',begin);overlay.querySelector('[data-game-reset]').addEventListener('click',begin);
    updateHud();renderer.render(scene,camera);
    return ()=>{running=false;cancelAnimationFrame(raf);clearEntities();window.removeEventListener('keydown',keyHandler);controlListeners.forEach(([b,fn])=>b.removeEventListener('click',fn));boostButton.removeEventListener('click',boostClick);stage.removeEventListener('pointerdown',pointerDown);stage.removeEventListener('pointermove',pointerMove);stage.removeEventListener('pointerup',pointerUp);stage.removeEventListener('pointercancel',pointerUp);flightControls.remove();};
  }

  function openGame(event) {
    if (active) return;
    const triggerButton = event?.currentTarget || launchButtons[0];
    const overlay = makeOverlay();
    document.body.classList.add('game3d-open');
    overlay.classList.add('is-open');
    const close = overlay.querySelector('.game3d-close');
    const stage = overlay.querySelector('.game3d-stage');
    const canvas = overlay.querySelector('#game3d-canvas');
    const renderer = createRenderer(stage);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, 1, .1, 100);
    const api = { overlay, stage, canvas, renderer, scene, camera, raf: 0 };
    let resizeTimer;
    function resize() {
      const rect = stage.getBoundingClientRect();
      renderer.setSize(Math.max(320, rect.width), Math.max(300, rect.height), false);
      camera.aspect = Math.max(320, rect.width) / Math.max(300, rect.height);
      camera.updateProjectionMatrix();
    }
    window.addEventListener('resize', resize);
    resize();
    if (config.mode === 'gifts') cleanupScene = runCatchGame(api, 'gifts');
    else if (config.mode === 'stars') cleanupScene = runCatchGame(api, 'stars');
    else if (config.mode === 'tree') cleanupScene = runTreeGame(api);
    else if (config.mode === 'flight') cleanupScene = runDeniseFlight(api);
    else cleanupScene = runCatchGame(api, 'gifts');
    function closeGame() {
      cleanupScene?.(); cleanupScene = null;
      window.removeEventListener('resize', resize);
      clearTimeout(resizeTimer);
      renderer.dispose();
      overlay.remove(); document.body.classList.remove('game3d-open'); active = null;
      triggerButton?.focus();
    }
    close.addEventListener('click', closeGame);
    overlay.addEventListener('click', event => { if (event.target === overlay) closeGame(); });
    const escapeHandler = event => { if (event.key === 'Escape') closeGame(); };
    document.addEventListener('keydown', escapeHandler, { once: true });
    active = { overlay, close: closeGame };
    close.focus();
  }

  launchButtons.forEach(button => button.addEventListener('click', openGame));
})();
