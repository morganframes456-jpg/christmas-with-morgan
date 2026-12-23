/* CHRISTMAS WITH MORGAN V10 — shared tree soundtrack + personal page controls.
   Tree/welcome: Carol of the Bells, with no visible ON/OFF control.
   The tree track starts only after TAP ME. The welcome page attempts playback
   on arrival and retries on the visitor's first interaction if autoplay is blocked.
   Personal pages start their assigned track automatically and retain an ON/OFF control.
*/
(() => {
  'use strict';

  const page = document.body.dataset.person ||
    (document.body.classList.contains('tree-intro') ? 'tree' : 'home');

  const trackMap = {
    tree:   { file: 'carol-of-the-bells.mp3', title: 'Carol of the Bells' },
    home:   { file: 'carol-of-the-bells.mp3', title: 'Carol of the Bells' },
    bonita: { file: 'all-i-want-for-christmas-is-you.mp3', title: 'All I Want for Christmas Is You' },
    gloria: { file: 'holly-jolly-christmas.mp3', title: 'Holly Jolly Christmas' },
    denise: { file: 'underneath-the-tree.mp3', title: 'Underneath the Tree' },
    manku:  { file: 'feliz-navidad.mp3', title: 'Feliz Navidad' }
  };

  const track = trackMap[page] || trackMap.home;
  const audioUrl = new URL(`assets/audio/${track.file}`, document.baseURI).href;
  const audio = new Audio(audioUrl);
  audio.loop = true;
  audio.preload = (page === 'tree' || page === 'home') ? 'auto' : 'none';
  audio.volume = 0.72;
  audio.setAttribute('aria-label', `${track.title}, looping soundtrack`);

  const isPersonal = ['bonita', 'gloria', 'denise', 'manku'].includes(page);
  const hasSilentUi = page === 'tree' || page === 'home';
  let button = document.querySelector('[data-music-toggle]');
  const status = document.querySelector('[data-music-state]');

  // The shared Carol of the Bells experience must not show an ON/OFF button.
  if (hasSilentUi) {
    if (button) button.remove();
    button = null;
  } else if (!button) {
    button = document.createElement('button');
    button.type = 'button';
    button.className = 'cwm-audio-control';
    button.setAttribute('data-cwm-audio-control', '');
    button.setAttribute('aria-label', 'Turn Christmas music off');
    document.body.appendChild(button);
  }

  let missing = false;
  let playing = false;
  let userPaused = false;
  let fallbackListenersAdded = false;

  function render(state) {
    // Tree and main welcome intentionally have no music toggle/status control.
    if (!button) {
      if (page === 'tree' && state === 'missing') {
        const message = document.querySelector('#intro-message');
        if (message) message.textContent = 'The Christmas tree is ready, but its soundtrack is not installed yet.';
      }
      return;
    }

    if (isPersonal) {
      button.textContent = playing ? 'Ⅱ' : '▶';
      button.setAttribute('aria-label', playing ? 'Turn music off' : (missing ? 'Music file not installed' : 'Turn music on'));
      if (status) {
        status.textContent = state === 'missing'
          ? `Add an authorised audio file: ${track.file}`
          : playing ? `Now playing · ${track.title} · Looping`
          : state === 'blocked' ? 'Tap the music button to start playback'
          : userPaused ? 'Music is off · Tap to turn it on' : `${track.title} · Ready to play`;
      }
    }

    button.classList.toggle('is-playing', playing);
    button.classList.toggle('is-missing', missing);
  }

  function setMissing() {
    missing = true;
    playing = false;
    render('missing');
  }

  audio.addEventListener('error', setMissing);
  audio.addEventListener('playing', () => {
    playing = true;
    missing = false;
    render('playing');
  });
  audio.addEventListener('pause', () => {
    playing = false;
    render('paused');
  });

  async function start() {
    if (missing) {
      render('missing');
      return false;
    }

    try {
      // Call play immediately inside the activating click handler when possible.
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') await playPromise;
      playing = true;
      userPaused = false;
      render('playing');
      return true;
    } catch (error) {
      playing = false;
      render('blocked');
      return false;
    }
  }

  function stop() {
    userPaused = true;
    audio.pause();
    playing = false;
    render('paused');
  }

  if (button) {
    button.addEventListener('click', async () => {
      if (playing) stop();
      else await start();
    });
  }

  if (page === 'tree') {
    // Start Carol of the Bells only when the visitor presses TAP ME.
    // No music ON/OFF control is created on the tree screen.
    const ignite = document.getElementById('ignite-button');
    if (ignite) {
      ignite.addEventListener('click', () => {
        if (!playing && !userPaused) start();
      }, { once: true });
    }
  } else if (page === 'home') {
    // Continue the shared Carol of the Bells soundtrack on the main welcome page.
    // No toggle is shown here. If autoplay is blocked, the first visitor interaction
    // retries playback without displaying an ON/OFF button.
    start().then((ok) => {
      if (ok || fallbackListenersAdded) return;
      fallbackListenersAdded = true;
      const retry = () => {
        window.removeEventListener('pointerdown', retry, true);
        window.removeEventListener('keydown', retry, true);
        start();
      };
      window.addEventListener('pointerdown', retry, true);
      window.addEventListener('keydown', retry, true);
    });
  } else {
    // Personal soundtracks begin automatically. Their own music button can turn them off/on.
    render('ready');
    start();
  }

  // Game overlays do not pause the page soundtrack.
  window.CWMMusic = {
    start,
    stop,
    audio,
    get playing() { return playing; },
    track: track.title,
    controlsVisible: Boolean(button)
  };
})();
