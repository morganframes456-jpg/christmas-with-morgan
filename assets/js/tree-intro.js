import * as THREE from './three.module.js';

(() => {
  const canvas = document.querySelector('#tree-canvas');
  const shell = document.querySelector('#intro-shell');
  const ignite = document.querySelector('#ignite-button');
  const enter = document.querySelector('#enter-button');
  const message = document.querySelector('#intro-message');
  const scrollHint = document.querySelector('#intro-scroll-hint');
  if (!canvas || !shell || !ignite || !enter) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch (error) {
    message.textContent = 'This device could not start the 3D display. Try opening the website in an updated Chrome browser.';
    ignite.disabled = true;
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 4.15, 12.6);
  camera.lookAt(0, 3.45, 0);

  scene.add(new THREE.HemisphereLight(0x8d9aac, 0x070709, 0.23));
  const keyLight = new THREE.DirectionalLight(0xd9e0e9, 0.22);
  keyLight.position.set(-4, 8, 7);
  scene.add(keyLight);
  const warmRim = new THREE.PointLight(0xffbd79, 0, 10, 2);
  warmRim.position.set(0, 4, 3);
  scene.add(warmRim);

  const tree = new THREE.Group();
  scene.add(tree);
  const foliageMaterials = [
    new THREE.MeshStandardMaterial({ color: 0x07140d, roughness: 0.96, metalness: 0.02, emissive: 0x010602, emissiveIntensity: 0.04 }),
    new THREE.MeshStandardMaterial({ color: 0x0a1d12, roughness: 0.94, metalness: 0.02, emissive: 0x010702, emissiveIntensity: 0.04 }),
    new THREE.MeshStandardMaterial({ color: 0x0d2417, roughness: 0.92, metalness: 0.02, emissive: 0x010702, emissiveIntensity: 0.04 })
  ];
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 1.25, 18), new THREE.MeshStandardMaterial({ color: 0x241309, roughness: 1 }));
  trunk.position.y = 0.62;
  tree.add(trunk);

  const tiers = [
    { r: 2.48, h: 2.95, y: 1.66, material: 0 },
    { r: 2.18, h: 2.8, y: 2.25, material: 1 },
    { r: 1.86, h: 2.62, y: 2.94, material: 2 },
    { r: 1.53, h: 2.42, y: 3.62, material: 1 },
    { r: 1.22, h: 2.2, y: 4.27, material: 2 },
    { r: 0.91, h: 1.95, y: 4.88, material: 1 },
    { r: 0.60, h: 1.55, y: 5.43, material: 2 }
  ];
  const treeMeshes = [];
  tiers.forEach((tier, index) => {
    const mesh = new THREE.Mesh(new THREE.ConeGeometry(tier.r, tier.h, 64, 5), foliageMaterials[tier.material]);
    mesh.position.y = tier.y;
    mesh.rotation.y = index * 0.27;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    tree.add(mesh);
    treeMeshes.push(mesh);
  });

  // Small branch tips break up the cone silhouette so the tree feels fuller.
  const twigGeometry = new THREE.ConeGeometry(0.11, 0.94, 6, 1);
  for (let i = 0; i < 235; i++) {
    const y = 0.65 + Math.random() * 5.3;
    const progress = THREE.MathUtils.clamp((y - 0.5) / 5.5, 0, 1);
    const radius = 2.22 * (1 - progress) + 0.12;
    const angle = i * 2.399963;
    const x = Math.cos(angle) * radius * (0.72 + Math.random() * 0.26);
    const z = Math.sin(angle) * radius * (0.72 + Math.random() * 0.26);
    const twig = new THREE.Mesh(twigGeometry, foliageMaterials[i % 3]);
    twig.position.set(x, y, z);
    twig.rotation.z = Math.cos(angle) * -0.64;
    twig.rotation.x = Math.sin(angle) * 0.64;
    twig.rotation.y = angle;
    tree.add(twig);
  }

  // The spiral garland is dim until the visitor switches on the tree.
  const garlandPoints = [];
  for (let i = 0; i <= 260; i++) {
    const t = i / 260;
    const y = 0.72 + t * 5.75;
    const r = 2.08 * (1 - t) + 0.11;
    const a = t * Math.PI * 2 * 7.2;
    garlandPoints.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  const garland = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(garlandPoints), 520, 0.027, 7, false),
    new THREE.MeshStandardMaterial({ color: 0x8c651c, emissive: 0x000000, roughness: 0.35, metalness: 0.75 })
  );
  tree.add(garland);

  const bulbColors = [0xff244f, 0xffd166, 0x54e6a2, 0x56baff, 0xe58aff, 0xfff2cf];
  const bulbs = [];
  const bulbGeometry = new THREE.SphereGeometry(0.052, 12, 10);
  for (let i = 0; i < 210; i++) {
    const t = i / 209;
    const y = 0.78 + t * 5.58;
    const r = 2.02 * (1 - t) + 0.1;
    const a = t * Math.PI * 2 * 7.2;
    const color = bulbColors[i % bulbColors.length];
    const material = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0, roughness: 0.2, metalness: 0.08 });
    const bulb = new THREE.Mesh(bulbGeometry, material);
    bulb.position.set(Math.cos(a) * r * 1.015, y, Math.sin(a) * r * 1.015);
    bulb.userData.lightY = y;
    tree.add(bulb);
    bulbs.push(bulb);
  }

  const ornamentColors = [0xb7072d, 0xc69a41, 0xd9e2e8, 0x7c142e, 0x1d8b68];
  for (let i = 0; i < 58; i++) {
    const t = 0.08 + (i / 58) * 0.84;
    const y = 0.8 + t * 5.45;
    const r = 2.0 * (1 - t) + 0.12;
    const a = i * 2.399963;
    const color = ornamentColors[i % ornamentColors.length];
    const ornament = new THREE.Mesh(
      new THREE.SphereGeometry(0.09 + (i % 5) * 0.018, 22, 18),
      new THREE.MeshStandardMaterial({ color, metalness: 0.7, roughness: 0.16, emissive: color, emissiveIntensity: 0.015 })
    );
    ornament.position.set(Math.cos(a) * r * 0.98, y, Math.sin(a) * r * 0.98);
    ornament.castShadow = true;
    tree.add(ornament);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.07, 8), new THREE.MeshStandardMaterial({ color: 0xd6b56d, metalness: 0.85, roughness: 0.22 }));
    cap.position.copy(ornament.position).add(new THREE.Vector3(0, 0.112, 0));
    tree.add(cap);
  }

  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const r = i % 2 === 0 ? 0.42 : 0.18;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) starShape.moveTo(x, y); else starShape.lineTo(x, y);
  }
  starShape.closePath();
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape, { depth: 0.12, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.035, bevelThickness: 0.035 }), new THREE.MeshStandardMaterial({ color: 0x73551d, emissive: 0x000000, metalness: 0.85, roughness: 0.16 }));
  star.position.set(0, 6.25, 0);
  star.scale.setScalar(1.1);
  tree.add(star);
  const starLight = new THREE.PointLight(0xffd875, 0, 5, 2);
  starLight.position.set(0, 6.4, 0.4);
  tree.add(starLight);

  // A tiered festive plinth and wrapped gifts ground the tree in the scene.
  const platformMaterial = new THREE.MeshStandardMaterial({ color: 0x241017, metalness: 0.56, roughness: 0.35, emissive: 0x080207 });
  [1.6, 1.35, 1.08].forEach((r, i) => {
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.04, 0.13, 64), platformMaterial);
    disk.position.y = 0.02 + i * 0.13;
    tree.add(disk);
  });
  function gift(x, z, color, size) {
    const group = new THREE.Group();
    const boxMaterial = new THREE.MeshStandardMaterial({ color, metalness: 0.25, roughness: 0.35 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(size, size * 0.78, size), boxMaterial);
    box.position.y = size * 0.39;
    group.add(box);
    const ribbonMaterial = new THREE.MeshStandardMaterial({ color: 0xf2ce86, metalness: 0.65, roughness: 0.28 });
    const ribbonA = new THREE.Mesh(new THREE.BoxGeometry(size * 0.16, size * 0.8, size * 1.015), ribbonMaterial);
    ribbonA.position.y = size * 0.4;
    group.add(ribbonA);
    const ribbonB = new THREE.Mesh(new THREE.BoxGeometry(size * 1.015, size * 0.8, size * 0.16), ribbonMaterial);
    ribbonB.position.y = size * 0.4;
    group.add(ribbonB);
    [-1,1].forEach(side => {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(size * .16, size * .035, 8, 18, Math.PI * 1.65), ribbonMaterial);
      loop.position.set(side * size * .13, size * .84, 0); loop.rotation.z = side * .42; group.add(loop);
    });
    group.position.set(x, 0.17, z);
    tree.add(group);
  }
  gift(-1.75, 0.5, 0x8d0929, 0.75); gift(1.65, 0.72, 0x164a35, 0.82); gift(1.95, -0.65, 0xa50b35, 0.62); gift(-1.65, -0.9, 0x2a3758, 0.58);

  // A freestanding 3D Merry Christmas plaque. Its lettering, gold trim and bulbs
  // illuminate in sync with the tree during the bottom-to-top reveal.
  const signGroup = new THREE.Group();
  scene.add(signGroup);

  const signFrameMaterial = new THREE.MeshStandardMaterial({
    color: 0x9a6a2c, metalness: 0.92, roughness: 0.22,
    emissive: 0x281400, emissiveIntensity: 0.035
  });
  const signBoardMaterial = new THREE.MeshStandardMaterial({
    color: 0x350817, metalness: 0.48, roughness: 0.3,
    emissive: 0x21000a, emissiveIntensity: 0.12
  });

  const signBacking = new THREE.Mesh(new THREE.BoxGeometry(4.55, 1.78, 0.24), signFrameMaterial);
  signGroup.add(signBacking);
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(4.39, 1.62, 0.1), signBoardMaterial);
  signBoard.position.z = 0.16;
  signGroup.add(signBoard);

  // Raised metallic rails create a clearly dimensional, framed poster edge.
  const railPieces = [
    { w: 4.43, h: 0.055, x: 0, y: 0.78 },
    { w: 4.43, h: 0.055, x: 0, y: -0.78 },
    { w: 0.055, h: 1.52, x: -2.19, y: 0 },
    { w: 0.055, h: 1.52, x: 2.19, y: 0 }
  ];
  railPieces.forEach(piece => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(piece.w, piece.h, 0.075), signFrameMaterial);
    rail.position.set(piece.x, piece.y, 0.245);
    signGroup.add(rail);
  });

  // Canvas texture keeps the lettering crisp on both laptop and phone screens.
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 1400;
  signCanvas.height = 500;
  const signContext = signCanvas.getContext('2d');
  signContext.clearRect(0, 0, signCanvas.width, signCanvas.height);
  signContext.textAlign = 'center';
  signContext.textBaseline = 'middle';
  signContext.shadowColor = 'rgba(255,190,85,.95)';
  signContext.shadowBlur = 26;
  const lettering = signContext.createLinearGradient(0, 90, 0, 410);
  lettering.addColorStop(0, '#fff8dc');
  lettering.addColorStop(.45, '#f8d78e');
  lettering.addColorStop(1, '#c88731');
  signContext.fillStyle = lettering;
  signContext.font = '700 150px Georgia, serif';
  signContext.fillText('MERRY', 700, 190);
  signContext.font = '700 142px Georgia, serif';
  signContext.fillText('CHRISTMAS', 700, 350);
  signContext.shadowBlur = 0;
  signContext.strokeStyle = 'rgba(255,226,165,.75)';
  signContext.lineWidth = 5;
  signContext.beginPath();
  signContext.moveTo(230, 82); signContext.lineTo(1170, 82);
  signContext.moveTo(230, 438); signContext.lineTo(1170, 438);
  signContext.stroke();
  signContext.font = '64px Georgia, serif';
  signContext.fillStyle = '#ffe6a7';
  signContext.fillText('✦', 180, 250);
  signContext.fillText('✦', 1220, 250);

  const signTexture = new THREE.CanvasTexture(signCanvas);
  signTexture.colorSpace = THREE.SRGBColorSpace;
  signTexture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  const signFaceMaterial = new THREE.MeshStandardMaterial({
    map: signTexture, emissiveMap: signTexture, emissive: 0xffbb60,
    emissiveIntensity: 0.015, color: 0x79562f,
    transparent: true, roughness: 0.32, metalness: 0.12,
    depthWrite: false
  });
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(4.27, 1.53), signFaceMaterial);
  signFace.position.set(0, 0, 0.225);
  signGroup.add(signFace);

  // Decorative 3D finials and a pair of hanging chains finish the sign.
  const finialGeometry = new THREE.SphereGeometry(0.105, 18, 14);
  [-2.22, 2.22].forEach(x => {
    const finial = new THREE.Mesh(finialGeometry, signFrameMaterial);
    finial.position.set(x, 0, 0.27);
    signGroup.add(finial);
    const chain = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.48, 10), signFrameMaterial
    );
    chain.position.set(x * 0.78, 1.08, 0);
    signGroup.add(chain);
    const hanger = new THREE.Mesh(
      new THREE.TorusGeometry(0.075, 0.022, 8, 20), signFrameMaterial
    );
    hanger.position.set(x * 0.78, 1.34, 0);
    signGroup.add(hanger);
  });

  const signBulbColors = [0xff315d, 0xffd16f, 0x7de5bd, 0x82c9ff, 0xfff0c8];
  const signBulbs = [];
  const signBulbGeometry = new THREE.SphereGeometry(0.065, 14, 12);
  for (let i = 0; i < 18; i++) {
    const alongTop = i < 9;
    const index = alongTop ? i : i - 9;
    const x = -1.9 + index * 0.475;
    const y = alongTop ? 0.68 : -0.68;
    const color = signBulbColors[i % signBulbColors.length];
    const material = new THREE.MeshStandardMaterial({
      color, emissive: color, emissiveIntensity: 0.025,
      roughness: 0.2, metalness: 0.08
    });
    const bulb = new THREE.Mesh(signBulbGeometry, material);
    bulb.position.set(x, y, 0.31);
    bulb.userData.signIndex = i;
    signGroup.add(bulb);
    signBulbs.push(bulb);
  }
  const signLight = new THREE.PointLight(0xffc36d, 0, 8, 2);
  signLight.position.set(0, 0.05, 1.15);
  signGroup.add(signLight);

  const particlesCount = 520;
  const particlePositions = new Float32Array(particlesCount * 3);
  const particleGeometry = new THREE.BufferGeometry();
  for (let i = 0; i < particlesCount; i++) {
    particlePositions[i * 3] = (Math.random() - 0.5) * 17;
    particlePositions[i * 3 + 1] = Math.random() * 11;
    particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 9;
  }
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  const snow = new THREE.Points(particleGeometry, new THREE.PointsMaterial({ color: 0xf6f4f1, size: 0.035, transparent: true, opacity: 0.52, depthWrite: false }));
  scene.add(snow);

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const width = Math.max(320, rect.width);
    const height = Math.max(300, rect.height);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;

    if (width < 760) {
      // On phones the sign sits above the tree so neither is squeezed off-screen.
      tree.scale.setScalar(0.76);
      tree.position.set(0, -0.08, 0);
      signGroup.scale.setScalar(0.65);
      signGroup.position.set(0, 7.35, 0.22);
      signGroup.rotation.set(0, 0, 0);
      camera.position.set(0, 4.0, 16.1);
      camera.lookAt(0, 3.88, 0);
    } else {
      // On larger displays the dimensional poster sits beside the tree.
      tree.scale.setScalar(1);
      tree.position.set(-1.13, 0, 0);
      signGroup.scale.setScalar(0.88);
      signGroup.position.set(3.65, 4.12, 0.22);
      signGroup.rotation.set(0, -0.035, -0.035);
      camera.position.set(0.2, 4.15, 12.9);
      camera.lookAt(0.2, 3.48, 0);
    }
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  let lightingAt = null;
  let completed = false;
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();
    if (!completed) tree.rotation.y = Math.sin(elapsed * 0.19) * 0.075;
    star.rotation.y = elapsed * 0.6;
    star.rotation.z = Math.sin(elapsed * 0.7) * 0.08;
    snow.rotation.y = elapsed * 0.008;
    const pos = particleGeometry.attributes.position;
    for (let i = 0; i < particlesCount; i++) {
      let y = pos.getY(i) - 0.008;
      if (y < -0.5) y = 10.5;
      pos.setY(i, y);
    }
    pos.needsUpdate = true;

    if (lightingAt !== null) {
      const progress = Math.max(0, (performance.now() - lightingAt) / 4700);
      bulbs.forEach(bulb => {
        const threshold = bulb.userData.lightY / 6.35;
        const local = THREE.MathUtils.clamp((progress - threshold * 0.68) / 0.19, 0, 1);
        bulb.material.emissiveIntensity = local * (0.6 + 0.45 * Math.sin(elapsed * 5 + bulb.position.y * 9));
        bulb.scale.setScalar(0.65 + local * (0.35 + 0.12 * Math.sin(elapsed * 5 + bulb.position.x * 8)));
      });
      const whole = THREE.MathUtils.clamp(progress, 0, 1);
      // The sign begins glowing as the light reaches the upper half of the tree.
      const signProgress = THREE.MathUtils.clamp((progress - 0.43) / 0.57, 0, 1);
      signBoardMaterial.emissiveIntensity = 0.12 + signProgress * 0.72;
      signFrameMaterial.emissiveIntensity = 0.035 + signProgress * 0.62;
      signFaceMaterial.emissiveIntensity = 0.015 + signProgress * (1.7 + 0.18 * Math.sin(elapsed * 3.2));
      signBulbs.forEach((bulb, index) => {
        const bulbProgress = THREE.MathUtils.clamp((signProgress - index * 0.035) / 0.5, 0, 1);
        bulb.material.emissiveIntensity = 0.025 + bulbProgress * (0.8 + 0.24 * Math.sin(elapsed * 6 + index));
        bulb.scale.setScalar(0.82 + bulbProgress * (0.18 + 0.08 * Math.sin(elapsed * 6 + index)));
      });
      signLight.intensity = signProgress * (3.2 + 0.35 * Math.sin(elapsed * 3.5));
      foliageMaterials.forEach((mat, i) => { mat.emissive.setHex([0x06210f, 0x0a2a16, 0x0a351b][i]); mat.emissiveIntensity = whole * 0.34; });
      garland.material.emissive.setHex(0xe8a82d);
      garland.material.emissiveIntensity = whole * 0.32;
      star.material.emissive.setHex(0xffc94d);
      star.material.emissiveIntensity = whole * (0.8 + Math.sin(elapsed * 4) * 0.25);
      starLight.intensity = whole * 2.5;
      warmRim.intensity = whole * 6.4;
      keyLight.intensity = 0.22 + whole * 0.34;
      if (progress >= 1 && !completed) {
        completed = true;
        shell.classList.add('is-lit');
        message.textContent = 'The tree and Merry Christmas sign are glowing. Your wonderland is ready.';
        if (scrollHint) scrollHint.textContent = 'The lights are on! Scroll down and tap the gold button to enter your Christmas wonderland.';
        enter.classList.add('is-visible');
        enter.setAttribute('aria-hidden', 'false');
        enter.focus({ preventScroll: true });
      }
    }
    renderer.render(scene, camera);
  }
  animate();

  let introAudio = null;
  function playIgnitionChime() {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    try {
      introAudio ||= new AudioCtor();
      if (introAudio.state === 'suspended') introAudio.resume();
      const now = introAudio.currentTime;
      [523, 659, 784, 1046].forEach((frequency, index) => {
        const osc = introAudio.createOscillator();
        const gain = introAudio.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(frequency, now + index * .18);
        gain.gain.setValueAtTime(.0001, now + index * .18);
        gain.gain.exponentialRampToValueAtTime(.085, now + index * .18 + .025);
        gain.gain.exponentialRampToValueAtTime(.0001, now + index * .18 + .48);
        osc.connect(gain); gain.connect(introAudio.destination);
        osc.start(now + index * .18); osc.stop(now + index * .18 + .5);
      });
    } catch (error) { /* The visual reveal works even when audio is unavailable. */ }
  }

  ignite.addEventListener('click', () => {
    if (lightingAt !== null) return;
    playIgnitionChime();
    lightingAt = performance.now();
    shell.classList.add('is-lighting');
    ignite.disabled = true;
    ignite.innerHTML = '<span class="button-spark">✦</span> LIGHTS ARE COMING TO LIFE…';
    message.textContent = 'Watch the glow travel from the roots to the star.';
  });
})();
