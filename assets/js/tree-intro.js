import * as THREE from './three.module.js';

(() => {
  'use strict';
  const canvas = document.getElementById('tree-canvas');
  const shell = document.getElementById('intro-shell');
  const ignite = document.getElementById('ignite-button');
  const enter = document.getElementById('enter-button');
  const message = document.getElementById('intro-message');
  const scrollHint = document.getElementById('intro-scroll-hint');
  const fallbackOn = (error) => {
    console.error('Christmas tree renderer error:', error);
    document.body.classList.add('tree-fallback-active');
    if (message) message.textContent = 'The 3D display could not start on this browser. The Christmas tree display is using its safe visual mode.';
    if (ignite && !ignite.dataset.fallbackBound) {
      ignite.dataset.fallbackBound = '1';
      ignite.addEventListener('click', () => {
        if (ignite.dataset.fallbackLit) return;
        ignite.dataset.fallbackLit = '1';
        shell.classList.add('is-lighting');
        ignite.disabled = true;
        ignite.textContent = 'LIGHTS ARE COMING TO LIFEâ€¦';
        window.setTimeout(() => {
          shell.classList.add('is-lit');
          if (enter) { enter.classList.add('is-visible'); enter.setAttribute('aria-hidden', 'false'); }
          if (message) message.textContent = 'The Christmas tree and sign are glowing. Your wonderland is ready.';
          if (scrollHint) scrollHint.textContent = 'The lights are on! Scroll down and tap the gold button to enter.';
        }, 4800);
      });
    }
  };

  try {
    if (!canvas || !shell || !ignite || !enter) throw new Error('The tree page is missing a required HTML element.');
    const stage = canvas.parentElement;
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    scene.add(new THREE.HemisphereLight(0xe6edff, 0x182016, 1.05));
    const keyLight = new THREE.DirectionalLight(0xffe2b5, 2.0);
    keyLight.position.set(-5, 9, 8);
    scene.add(keyLight);
    const fillLight = new THREE.PointLight(0x5b9bc5, 1.2, 22);
    fillLight.position.set(5, 4, 5);
    scene.add(fillLight);
    const festiveLight = new THREE.PointLight(0xff315c, 0, 15);
    festiveLight.position.set(0, 3.5, 4);
    scene.add(festiveLight);

    const tree = new THREE.Group();
    scene.add(tree);
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.27, 0.4, 1.35, 18),
      new THREE.MeshStandardMaterial({ color: 0x70401e, roughness: 0.9 })
    );
    trunk.position.y = 0.68;
    tree.add(trunk);

    const greens = [0x124b2c, 0x176039, 0x0e4226, 0x1c6840];
    const tiers = [
      { radius: 2.48, height: 2.85, y: 1.55 },
      { radius: 2.18, height: 2.78, y: 2.18 },
      { radius: 1.88, height: 2.55, y: 2.85 },
      { radius: 1.55, height: 2.35, y: 3.52 },
      { radius: 1.22, height: 2.12, y: 4.18 },
      { radius: 0.91, height: 1.82, y: 4.82 },
      { radius: 0.61, height: 1.52, y: 5.42 }
    ];
    tiers.forEach((tier, index) => {
      const material = new THREE.MeshStandardMaterial({
        color: greens[index % greens.length],
        roughness: 0.92,
        metalness: 0.015
      });
      const cone = new THREE.Mesh(new THREE.ConeGeometry(tier.radius, tier.height, 48, 3), material);
      cone.position.y = tier.y;
      cone.rotation.y = index * 0.22;
      cone.castShadow = true;
      tree.add(cone);
    });

    // Fine branch tips make the silhouette fuller without overloading mobile GPUs.
    const twigGeometry = new THREE.ConeGeometry(0.085, 0.78, 5, 1);
    for (let i = 0; i < 120; i++) {
      const t = (i % 120) / 120;
      const y = 0.72 + t * 5.85;
      const r = 2.14 * (1 - t) + 0.08;
      const a = i * 2.399963;
      const twig = new THREE.Mesh(twigGeometry, new THREE.MeshStandardMaterial({
        color: greens[i % greens.length], roughness: 0.98
      }));
      twig.position.set(Math.cos(a) * r * 0.87, y, Math.sin(a) * r * 0.87);
      twig.rotation.z = -Math.cos(a) * 0.55;
      twig.rotation.x = Math.sin(a) * 0.55;
      twig.rotation.y = a;
      tree.add(twig);
    }

    // A warm, visible spiral garland.
    const garlandPoints = [];
    for (let i = 0; i <= 220; i++) {
      const t = i / 220;
      const y = 0.82 + t * 5.45;
      const r = 2.08 * (1 - t) + 0.11;
      const a = t * Math.PI * 2 * 6.8;
      garlandPoints.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    const garlandMaterial = new THREE.MeshStandardMaterial({
      color: 0xb98739, emissive: 0x251300, metalness: 0.72, roughness: 0.3
    });
    const garland = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(garlandPoints), 300, 0.026, 6, false),
      garlandMaterial
    );
    tree.add(garland);

    const lightColors = [0xff315d, 0xffd36d, 0x58e3a5, 0x62bfff, 0xe9a0ff, 0xfff5d8];
    const bulbs = [];
    const bulbGeo = new THREE.SphereGeometry(0.065, 10, 8);
    for (let i = 0; i < 168; i++) {
      const t = i / 167;
      const y = 0.86 + t * 5.55;
      const r = 2.02 * (1 - t) + 0.1;
      const a = t * Math.PI * 2 * 6.8;
      const material = new THREE.MeshBasicMaterial({ color: 0x38212b });
      const bulb = new THREE.Mesh(bulbGeo, material);
      bulb.position.set(Math.cos(a) * r * 1.02, y, Math.sin(a) * r * 1.02);
      bulb.userData = { threshold: t, color: lightColors[i % lightColors.length] };
      tree.add(bulb);
      bulbs.push(bulb);
    }

    const ornamentColors = [0xb70e36, 0xd7aa54, 0xe8e5de, 0x197b55, 0x6e1837];
    for (let i = 0; i < 48; i++) {
      const t = 0.08 + (i / 48) * 0.84;
      const y = 0.9 + t * 5.35;
      const r = 1.95 * (1 - t) + 0.12;
      const a = i * 2.399963;
      const color = ornamentColors[i % ornamentColors.length];
      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.105 + (i % 3) * 0.018, 16, 12),
        new THREE.MeshStandardMaterial({ color, metalness: 0.62, roughness: 0.2 })
      );
      ball.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      tree.add(ball);
    }

    // A gold 3D star on the very top.
    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.36, 0),
      new THREE.MeshStandardMaterial({ color: 0xf3c86e, emissive: 0x8b5b16, emissiveIntensity: 0.35, metalness: 0.75, roughness: 0.2 })
    );
    star.position.set(0, 6.98, 0);
    tree.add(star);

    // Four wrapped presents at the base.
    function addGift(x, z, color, size) {
      const group = new THREE.Group();
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(size, size * 0.78, size),
        new THREE.MeshStandardMaterial({ color, metalness: 0.24, roughness: 0.34 })
      );
      box.position.y = size * 0.39;
      group.add(box);
      const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xf3d28a, metalness: 0.7, roughness: 0.25 });
      const ribbon1 = new THREE.Mesh(new THREE.BoxGeometry(size * 0.15, size * 0.8, size * 1.01), ribbonMat);
      ribbon1.position.y = size * 0.4;
      group.add(ribbon1);
      const ribbon2 = new THREE.Mesh(new THREE.BoxGeometry(size * 1.01, size * 0.8, size * 0.15), ribbonMat);
      ribbon2.position.y = size * 0.4;
      group.add(ribbon2);
      group.position.set(x, 0.16, z);
      tree.add(group);
    }
    addGift(-1.55, 0.55, 0x9d1234, 0.72);
    addGift(1.55, 0.55, 0x17613d, 0.78);
    addGift(1.8, -0.65, 0xc21b43, 0.58);
    addGift(-1.8, -0.65, 0x243b65, 0.6);

    // Dimensional Merry Christmas sign with raised gold frame and illuminated lettering.
    const sign = new THREE.Group();
    scene.add(sign);
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xc49a4c, metalness: 0.86, roughness: 0.24, emissive: 0x241300, emissiveIntensity: 0.12 });
    const boardMat = new THREE.MeshStandardMaterial({ color: 0x48091c, metalness: 0.38, roughness: 0.3, emissive: 0x21000b, emissiveIntensity: 0.2 });
    const backing = new THREE.Mesh(new THREE.BoxGeometry(4.65, 1.84, 0.26), frameMat);
    sign.add(backing);
    const board = new THREE.Mesh(new THREE.BoxGeometry(4.49, 1.68, 0.12), boardMat);
    board.position.z = 0.16;
    sign.add(board);
    const signCanvas = document.createElement('canvas');
    signCanvas.width = 1200;
    signCanvas.height = 460;
    const ctx = signCanvas.getContext('2d');
    if (!ctx) throw new Error('The browser could not create the sign lettering canvas.');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffe7ad';
    ctx.shadowColor = '#f6bd55';
    ctx.shadowBlur = 24;
    ctx.font = 'bold 160px Georgia,serif';
    ctx.fillText('MERRY', 600, 175);
    ctx.font = 'bold 148px Georgia,serif';
    ctx.fillText('CHRISTMAS', 600, 335);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,221,151,.8)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(110, 70); ctx.lineTo(1090, 70);
    ctx.moveTo(110, 405); ctx.lineTo(1090, 405);
    ctx.stroke();
    const signTexture = new THREE.CanvasTexture(signCanvas);
    signTexture.colorSpace = THREE.SRGBColorSpace;
    const letteringMat = new THREE.MeshBasicMaterial({ map: signTexture, transparent: true, opacity: 0.43, side: THREE.DoubleSide });
    const lettering = new THREE.Mesh(new THREE.PlaneGeometry(4.36, 1.62), letteringMat);
    lettering.position.set(0, 0, 0.235);
    sign.add(lettering);
    const signBulbs = [];
    for (let i = 0; i < 16; i++) {
      const x = -1.93 + (i % 8) * 0.55;
      const y = i < 8 ? 0.77 : -0.77;
      const bMat = new THREE.MeshBasicMaterial({ color: 0x3a2530 });
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), bMat);
      b.position.set(x, y, 0.29);
      b.userData = { threshold: i / 15, color: lightColors[(i + 1) % lightColors.length] };
      sign.add(b);
      signBulbs.push(b);
    }
    const signGlow = new THREE.PointLight(0xffc66c, 0, 8);
    signGlow.position.set(0, 0, 1.25);
    sign.add(signGlow);

    // Gentle snowfall in the foreground.
    const snowCount = 280;
    const snowPositions = new Float32Array(snowCount * 3);
    for (let i = 0; i < snowCount; i++) {
      snowPositions[i * 3] = (Math.random() - 0.5) * 15;
      snowPositions[i * 3 + 1] = Math.random() * 10;
      snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
    const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.035, transparent: true, opacity: 0.62, depthWrite: false }));
    scene.add(snow);

    let isMobile = false;
    function resize() {
      const rect = stage.getBoundingClientRect();
      const width = Math.max(320, rect.width || window.innerWidth);
      const height = Math.max(300, rect.height || Math.round(window.innerHeight * 0.52));
      isMobile = width < 760;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.set(0, isMobile ? 4.1 : 4.0, isMobile ? 19.5 : 15.8);
      camera.lookAt(0, isMobile ? 4.1 : 3.65, 0);
      if (isMobile) {
        tree.position.set(0, -0.18, 0);
        tree.scale.setScalar(0.82);
        sign.position.set(0, 8.55, 0.15);
        sign.scale.setScalar(0.69);
      } else {
        tree.position.set(-2.35, -0.12, 0);
        tree.scale.setScalar(1.0);
        sign.position.set(3.0, 4.55, 0.12);
        sign.scale.setScalar(0.88);
      }
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    let lightStart = 0;
    let finished = false;
    const clock = new THREE.Clock();
    function render() {
      const elapsed = clock.getElapsedTime();
      if (!finished) tree.rotation.y = Math.sin(elapsed * 0.22) * 0.045;
      star.rotation.y = elapsed * 0.65;
      snow.rotation.y = elapsed * 0.008;
      const positions = snowGeo.attributes.position;
      for (let i = 0; i < snowCount; i++) {
        let y = positions.getY(i) - 0.009;
        if (y < -0.5) y = 10;
        positions.setY(i, y);
      }
      positions.needsUpdate = true;

      if (lightStart) {
        const progress = Math.min(1, (performance.now() - lightStart) / 4800);
        for (const bulb of bulbs) {
          const p = Math.max(0, Math.min(1, (progress - bulb.userData.threshold * 0.68) / 0.2));
          if (p > 0) bulb.material.color.setHex(bulb.userData.color);
          bulb.scale.setScalar(0.7 + p * (0.3 + 0.1 * Math.sin(elapsed * 6 + bulb.position.y)));
        }
        for (const bulb of signBulbs) {
          const p = Math.max(0, Math.min(1, (progress - 0.52 - bulb.userData.threshold * 0.3) / 0.28));
          if (p > 0) bulb.material.color.setHex(bulb.userData.color);
          bulb.scale.setScalar(0.78 + p * 0.3);
        }
        const signProgress = Math.max(0, Math.min(1, (progress - 0.42) / 0.58));
        letteringMat.opacity = 0.43 + signProgress * 0.57;
        boardMat.emissiveIntensity = 0.2 + signProgress * 0.8;
        frameMat.emissiveIntensity = 0.12 + signProgress * 0.68;
        signGlow.intensity = signProgress * 2.8;
        festiveLight.intensity = progress * 2.8;
        garlandMaterial.emissiveIntensity = 0.18 + progress * 0.9;
        const treeLit = progress;
        if (progress >= 1 && !finished) {
          finished = true;
          shell.classList.add('is-lit');
          if (message) message.textContent = 'The tree and Merry Christmas sign are glowing. Your wonderland is ready.';
          if (scrollHint) scrollHint.textContent = 'The lights are on! Scroll down and tap the gold button to enter your Christmas wonderland.';
          enter.classList.add('is-visible');
          enter.setAttribute('aria-hidden', 'false');
        }
      }
      renderer.render(scene, camera);
      if (!window.__CWM_TREE_READY) window.__CWM_TREE_READY = true;
    }
    renderer.setAnimationLoop(render);

    ignite.addEventListener('click', () => {
      if (lightStart) return;
      lightStart = performance.now();
      shell.classList.add('is-lighting');
      ignite.disabled = true;
      ignite.innerHTML = '<span class="button-spark">âœ¦</span> LIGHTS ARE COMING TO LIFEâ€¦';
      if (message) message.textContent = 'Watch the glow travel from the roots to the star.';
    });
  } catch (error) {
    window.__CWM_TREE_FAILED = true;
    fallbackOn(error);
  }
})();