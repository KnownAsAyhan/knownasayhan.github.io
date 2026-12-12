(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cards = Array.from(document.querySelectorAll(".mission-card"));

  if (!reducedMotion) {
    cards.forEach((card) => {
      card.addEventListener("mousemove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `translateY(0) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) scale3d(1.008, 1.008, 1.008)`;
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "translateY(0)";
      });
    });
  }

  const canvas = document.getElementById("mission-particles");

  if (canvas && !reducedMotion) {
    const context = canvas.getContext("2d");
    const mouse = { x: null, y: null, radius: 130 };
    let particles = [];
    let frameId;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * ratio;
      canvas.height = window.innerHeight * ratio;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      const count = Math.min(52, Math.floor((window.innerWidth * window.innerHeight) / 26000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.18,
        radius: Math.random() * 1.2 + 0.35
      }));
    };

    const draw = () => {
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);

      particles.forEach((particle, index) => {
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (particle.x < 0 || particle.x > window.innerWidth) particle.vx *= -1;
        if (particle.y < 0 || particle.y > window.innerHeight) particle.vy *= -1;

        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fillStyle = "rgba(157, 207, 255, 0.48)";
        context.fill();

        for (let nextIndex = index + 1; nextIndex < particles.length; nextIndex += 1) {
          const next = particles[nextIndex];
          const dx = particle.x - next.x;
          const dy = particle.y - next.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 92) {
            context.beginPath();
            context.moveTo(particle.x, particle.y);
            context.lineTo(next.x, next.y);
            context.strokeStyle = `rgba(57, 215, 255, ${0.09 * (1 - distance / 92)})`;
            context.lineWidth = 0.6;
            context.stroke();
          }
        }

        if (mouse.x !== null && mouse.y !== null) {
          const dx = particle.x - mouse.x;
          const dy = particle.y - mouse.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < mouse.radius) {
            context.beginPath();
            context.moveTo(particle.x, particle.y);
            context.lineTo(mouse.x, mouse.y);
            context.strokeStyle = `rgba(57, 215, 255, ${0.22 * (1 - distance / mouse.radius)})`;
            context.lineWidth = 0.7;
            context.stroke();
          }
        }
      });

      frameId = window.requestAnimationFrame(draw);
    };

    window.addEventListener("mousemove", (event) => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
    });

    document.addEventListener("mouseleave", () => {
      mouse.x = null;
      mouse.y = null;
    });

    window.addEventListener("resize", resize);

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        window.cancelAnimationFrame(frameId);
      } else {
        draw();
      }
    });

    resize();
    draw();
  }
})();


// Project photo galleries: arrows, swipe, and full-size preview.
(() => {
  const dialog = document.querySelector('.gallery-lightbox');
  const preview = dialog.querySelector('img');
  const caption = dialog.querySelector('.gallery-lightbox-caption');
  dialog.querySelector('.gallery-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  document.querySelectorAll('.project-gallery').forEach(gallery => {
    const viewport = gallery.querySelector('.gallery-window');
    const slides = Array.from(gallery.querySelectorAll('.gallery-slide'));
    const previous = gallery.querySelector('.gallery-prev');
    const next = gallery.querySelector('.gallery-next');
    const count = gallery.querySelector('.gallery-count');
    const index = () => Math.max(0, Math.min(slides.length - 1, Math.round(viewport.scrollLeft / (viewport.clientWidth || 1))));
    const update = () => {
      const current = index();
      count.textContent = `${current + 1} / ${slides.length}`;
      previous.disabled = current === 0;
      next.disabled = current === slides.length - 1;
    };
    const move = direction => {
      const target = Math.max(0, Math.min(slides.length - 1, index() + direction));
      viewport.scrollTo({ left: target * viewport.clientWidth, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    };
    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    viewport.addEventListener('scroll', update, { passive: true });
    viewport.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); move(event.key === 'ArrowLeft' ? -1 : 1); }
    });
    slides.forEach(slide => slide.querySelector('button').addEventListener('click', () => {
      const image = slide.querySelector('img');
      preview.src = image.src;
      preview.alt = image.alt;
      caption.textContent = slide.querySelector('figcaption').textContent;
      dialog.showModal();
    }));
    update();
  });
})();
