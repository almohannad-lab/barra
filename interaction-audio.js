(() => {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  let audio;
  let last = -Infinity;

  async function play() {
    try {
      audio ||= new Audio();
      if (audio.state !== 'running') await audio.resume();
      const start = audio.currentTime;
      if (start - last < 0.045) return;
      last = start;
      for (const [pitch, delay] of [[440, 0], [659.25, 0.045]]) {
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        const onset = start + delay;
        oscillator.frequency.value = pitch;
        gain.gain.setValueAtTime(0, onset);
        gain.gain.linearRampToValueAtTime(0.028, onset + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, onset + 0.13);
        oscillator.connect(gain);
        gain.connect(audio.destination);
        oscillator.start(onset);
        oscillator.stop(onset + 0.132);
        oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
      }
    } catch {
      // Navigation remains available when audio is blocked.
    }
  }

  document.addEventListener('click', event => {
    const control = event.target.closest('a[href],button,summary,input[type="radio"],input[type="checkbox"]');
    if (!control || control.matches(':disabled, [aria-disabled="true"], .welcome-entry, .welcome-audio-toggle')) return;
    if (control.matches('a') && !event.defaultPrevented && event.button === 0 &&
        !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey &&
        !control.hasAttribute('download') && (!control.target || control.target === '_self')) {
      const destination = new URL(control.href, location.href);
      const current = new URL(location.href);
      if (destination.origin === current.origin && destination.pathname !== current.pathname) {
        event.preventDefault();
        play();
        setTimeout(() => { location.href = destination.href; }, 175);
        return;
      }
    }
    play();
  }, true);
})();