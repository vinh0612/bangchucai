(() => {
  const scriptUrl = document.currentScript?.src || window.location.href;
  const audioBase = new URL('./audio/', scriptUrl);
  const audioVersion = '20261211-hoaimy-c-natural-v30';
  const playbackRate = 0.9;
  let activeAudio = null;

  function stop() {
    if (!activeAudio) return;
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }

  function play(key, onUnavailable) {
    stop();
    const safeKey = String(key).replace(/[^a-z0-9_-]/gi, '');
    const clipUrl = new URL(`${safeKey}.mp3`, audioBase);
    clipUrl.searchParams.set('v', audioVersion);
    const clip = new Audio(clipUrl.href);
    clip.playbackRate = playbackRate;
    clip.preservesPitch = true;
    let failed = false;
    activeAudio = clip;

    const fallback = () => {
      if (failed) return;
      failed = true;
      clip.pause();
      if (activeAudio === clip) activeAudio = null;
      if (typeof onUnavailable === 'function') onUnavailable();
    };

    clip.addEventListener('error', fallback, { once: true });
    clip.addEventListener('ended', () => {
      if (activeAudio === clip) activeAudio = null;
    }, { once: true });

    try {
      const result = clip.play();
      if (result && typeof result.catch === 'function') result.catch(fallback);
    } catch (error) {
      fallback();
    }
    return true;
  }

  window.GameAudio = { play, stop };
})();
