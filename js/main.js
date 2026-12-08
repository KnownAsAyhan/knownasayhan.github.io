// Portfolio interactions will be added in later development steps.

const canvas = document.getElementById("particle-canvas");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Current year
const yearElement = document.getElementById("current-year");
if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

// Mobile navigation
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");

if (navToggle && navLinks) {
  const closeNavigation = () => {
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open navigation menu");
    navLinks.classList.remove("open");
    document.body.classList.remove("nav-open");
  };

  navToggle.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
    navLinks.classList.toggle("open", !isOpen);
    document.body.classList.toggle("nav-open", !isOpen);
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeNavigation);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) closeNavigation();
  });
}

// Typing animation
const typingElement = document.querySelector(".typing-text");

if (typingElement && !reducedMotion) {
  const phrases = [
    "an ADA University student",
    "a curious learner",
    "a future builder"
  ];

  let phraseIndex = 0;
  let characterIndex = phrases[0].length;
  let deleting = true;

  const updateTypingText = () => {
    const currentPhrase = phrases[phraseIndex];

    if (deleting) {
      characterIndex -= 1;
      typingElement.textContent = currentPhrase.slice(0, characterIndex);

      if (characterIndex === 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        window.setTimeout(updateTypingText, 280);
        return;
      }

      window.setTimeout(updateTypingText, 42);
      return;
    }

    const nextPhrase = phrases[phraseIndex];
    characterIndex += 1;
    typingElement.textContent = nextPhrase.slice(0, characterIndex);

    if (characterIndex === nextPhrase.length) {
      deleting = true;
      window.setTimeout(updateTypingText, 1500);
      return;
    }

    window.setTimeout(updateTypingText, 72);
  };

  window.setTimeout(updateTypingText, 1800);
}

// Profile mouse parallax
const profileStage = document.querySelector(".profile-stage");

if (profileStage && !reducedMotion) {
  window.addEventListener("mousemove", (event) => {
    const x = (event.clientX / window.innerWidth - 0.5) * 18;
    const y = (event.clientY / window.innerHeight - 0.5) * 18;
    profileStage.style.transform = `translate3d(${x}px, ${y}px, 0) rotateX(${-y * 0.12}deg) rotateY(${x * 0.12}deg)`;
  });

  document.addEventListener("mouseleave", () => {
    profileStage.style.transform = "translate3d(0, 0, 0)";
  });
}

// Interactive particle network
if (canvas && !reducedMotion) {
  const context = canvas.getContext("2d");
  const mouse = { x: null, y: null, radius: 150 };
  let particles = [];
  let animationFrame;

  const resizeCanvas = () => {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * pixelRatio;
    canvas.height = window.innerHeight * pixelRatio;
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const particleCount = Math.min(90, Math.floor((window.innerWidth * window.innerHeight) / 18000));
    particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      radius: Math.random() * 1.4 + 0.4
    }));
  };

  const drawParticles = () => {
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);

    particles.forEach((particle, index) => {
      particle.x += particle.vx;
      particle.y += particle.vy;

      if (particle.x < 0 || particle.x > window.innerWidth) particle.vx *= -1;
      if (particle.y < 0 || particle.y > window.innerHeight) particle.vy *= -1;

      if (mouse.x !== null && mouse.y !== null) {
        const dx = particle.x - mouse.x;
        const dy = particle.y - mouse.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < mouse.radius) {
          const force = (mouse.radius - distance) / mouse.radius;
          particle.x += (dx / (distance || 1)) * force * 0.7;
          particle.y += (dy / (distance || 1)) * force * 0.7;
        }
      }

      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fillStyle = "rgba(157, 207, 255, 0.58)";
      context.fill();

      for (let nextIndex = index + 1; nextIndex < particles.length; nextIndex += 1) {
        const next = particles[nextIndex];
        const dx = particle.x - next.x;
        const dy = particle.y - next.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 105) {
          context.beginPath();
          context.moveTo(particle.x, particle.y);
          context.lineTo(next.x, next.y);
          context.strokeStyle = `rgba(57, 215, 255, ${0.13 * (1 - distance / 105)})`;
          context.lineWidth = 0.7;
          context.stroke();
        }
      }

      if (mouse.x !== null && mouse.y !== null) {
        const mouseDx = particle.x - mouse.x;
        const mouseDy = particle.y - mouse.y;
        const mouseDistance = Math.sqrt(mouseDx * mouseDx + mouseDy * mouseDy);

        if (mouseDistance < mouse.radius) {
          context.beginPath();
          context.moveTo(particle.x, particle.y);
          context.lineTo(mouse.x, mouse.y);
          context.strokeStyle = `rgba(57, 215, 255, ${0.48 * (1 - mouseDistance / mouse.radius)})`;
          context.lineWidth = 0.9;
          context.stroke();
        }
      }
    });

    animationFrame = window.requestAnimationFrame(drawParticles);
  };

  window.addEventListener("mousemove", (event) => {
    mouse.x = event.clientX;
    mouse.y = event.clientY;
  });

  document.addEventListener("mouseleave", () => {
    mouse.x = null;
    mouse.y = null;
  });

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();
  drawParticles();

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      window.cancelAnimationFrame(animationFrame);
    } else {
      drawParticles();
    }
  });
}
