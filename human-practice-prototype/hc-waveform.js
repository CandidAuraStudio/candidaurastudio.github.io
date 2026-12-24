(() => {
  let ws = null;
  let boundAudio = null;

  function ensureContainer(audioEl) {
    let box = document.getElementById('hc-waveform-bar');
    if (box) return box;
    box = document.createElement('div');
    box.id = 'hc-waveform-bar';
    box.style.cssText = 'width:100%;max-width:680px;margin:8px auto 0;padding:6px 10px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);cursor:pointer;';
    const host = audioEl.parentElement || document.body;
    host.insertBefore(box, audioEl.nextSibling);
    return box;
  }

  function attachWaveform(audioEl) {
    if (!audioEl || !window.WaveSurfer || boundAudio === audioEl) return;
    boundAudio = audioEl;
    const container = ensureContainer(audioEl);

    ws = window.WaveSurfer.create({
      container,
      media: audioEl,
      waveColor: 'rgba(237, 237, 237, 0.22)',
      progressColor: '#C8A97E',
      cursorColor: '#EDEDED',
      cursorWidth: 1,
      barWidth: 2,
      barGap: 2,
      barRadius: 2,
      height: 36,
      normalize: true,
      interact: true
    });
  }

  function init() {
    const audio = document.querySelector('audio');
    if (audio) attachWaveform(audio);
  }

  window.addEventListener('DOMContentLoaded', () => {
    init();
    setTimeout(init, 1500);
  });
})();
