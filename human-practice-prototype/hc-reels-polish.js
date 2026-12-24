(() => {
  const style = document.createElement('style');
  style.textContent = `
    .hc-reels-polished {
      scroll-snap-type: y mandatory;
      scroll-behavior: smooth;
      -webkit-overflow-scrolling: touch;
    }
    .hc-reels-polished > * {
      scroll-snap-align: start;
      scroll-snap-stop: always;
    }
    video.hc-reel-video {
      will-change: transform;
      transform: translateZ(0);
    }
  `;
  document.head.appendChild(style);

  function enhanceReels() {
    // The main Reels feed (#vpReelsFeed) is fully managed by hc-app.js (watched tracking, autoplay,
    // preload, replay). Leave it alone so this polish pass never pauses/preloads its slides.
    const videos = Array.from(document.querySelectorAll('video')).filter((v) => !v.closest('#vpReelsFeed'));
    if (!videos.length) return;

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const vid = entry.target;
        const idx = videos.indexOf(vid);
        if (entry.isIntersecting && entry.intersectionRatio >= 0.7) {
          vid.preload = 'auto';
          const next = videos[idx + 1];
          if (next) next.preload = 'auto';
          const prev = videos[idx - 1];
          if (prev) prev.preload = 'metadata';
        } else if (!entry.isIntersecting) {
          if (!vid.paused) vid.pause();
        }
      });
    }, { threshold: [0.1, 0.7] });

    videos.forEach((v) => {
      v.classList.add('hc-reel-video');
      v.setAttribute('playsinline', '');
      v.setAttribute('webkit-playsinline', '');
      if (v.parentElement && v.parentElement.parentElement) {
        const container = v.parentElement.parentElement;
        if (container.scrollHeight > container.clientHeight + 100) {
          container.classList.add('hc-reels-polished');
        }
      }
      io.observe(v);
    });
  }

  window.addEventListener('DOMContentLoaded', () => {
    enhanceReels();
    setTimeout(enhanceReels, 1500);
  });
})();
