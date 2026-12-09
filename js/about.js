(() => {
  const map = document.getElementById("space-map");
  const ship = document.getElementById("spaceship");
  const planets = Array.from(document.querySelectorAll(".planet"));
  const panel = document.getElementById("info-panel");
  const panelTitle = document.getElementById("panel-title");
  const panelKicker = document.getElementById("panel-kicker");
  const panelContent = document.getElementById("panel-content");
  const discoveredCount = document.getElementById("discovered-count");
  const progressFill = document.getElementById("progress-fill");
  const progressTrack = document.querySelector(".progress-track");
  const restartButton = document.getElementById("restart-button");
  const achievement = document.getElementById("achievement");
  const permanentAchievement = document.getElementById("permanent-achievement");
  const mobileButtons = document.querySelectorAll(".mobile-controls button");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const storageKey = "ayhan-universe-progress";

  let position = { x: 50, y: 50 };
  let destination = null;
  let flyingFrame = null;
  let activeKeys = new Set();
  let discovered = new Set();

  const planetData = {
    education: {
      title: "Education",
      kicker: "Planet 01 — Education",
      content: `<ul>
        <li>Computer Engineering student at ADA University.</li>
        <li>Expected graduation: 2027.</li>
        <li>Hazi Aslanov Secondary School No. 22, Sumgait, Azerbaijan.</li>
        <li>Completed C# Backend Development Program at Matrix Academy in 2024.</li>
        <li>Completed Java Backend Development Program at Ingress Academy in 2025.</li>
      </ul>`
    },
    skills: {
      title: "Technical Skills",
      kicker: "Planet 02 — Technical Skills",
      content: `<div class="panel-tech">
        <span>Java</span><span>C#</span><span>C</span><span>C++</span><span>HTML</span>
        <span>Spring Boot</span><span>.NET</span><span>REST APIs</span><span>CRUD</span><span>MVC</span>
        <span>PostgreSQL</span><span>MySQL</span><span>Microsoft SQL Server</span>
        <span>Git</span><span>Docker</span><span>Postman</span><span>Liquibase</span><span>JPA</span><span>Hibernate</span>
      </div>
      <p><strong>Concepts:</strong> OOP, JWT authentication, layered architecture and microservices.</p>`
    },
    experience: {
      title: "Professional Experience",
      kicker: "Planet 03 — Professional Experience",
      content: `<ul>
        <li><strong>Backend Developer Intern (C#)</strong><br>Ministry of Justice of Azerbaijan — June 2024 to May 2025.<br>Worked with C#, .NET and Microsoft SQL Server.</li>
        <li><strong>Java Developer Intern</strong><br>Crocusoft — June 2025 to June 2026.<br>Worked with Java, Spring Boot, REST APIs, databases and JWT authentication.</li>
        <li><strong>Java Backend Developer</strong><br>Kadastr, Yerquruluşu, Layihə və Tədqiqat Mərkəzi — 1 June 2026 to 31 August 2026.<br>Developed backend solutions for three real-world projects: Employee Portal, Task Manager and a third project associated with the Liquibase repository.</li>
      </ul>
      <div class="panel-repositories">
        <a href="https://github.com/KnownAsAyhan/Portal" target="_blank" rel="noopener noreferrer">Employee Portal repository ↗</a>
        <a href="https://github.com/KnownAsAyhan/Task_Manager" target="_blank" rel="noopener noreferrer">Task Manager repository ↗</a>
        <a href="https://github.com/KnownAsAyhan/Liquibase" target="_blank" rel="noopener noreferrer">Liquibase repository ↗</a>
      </div>`
    },
    interests: {
      title: "Personal Interests",
      kicker: "Planet 04 — Personal Interests",
      content: `<div class="panel-interest">
        <span>Football</span><span>Movies</span><span>Coding</span>
        <span>Artificial Intelligence</span><span>Gaming</span><span>Reading</span>
      </div>`
    },
    goals: {
      title: "Future Goals",
      kicker: "Planet 05 — Future Goals",
      content: `<p>My current career goal is to become a Senior Backend Developer and continue developing my expertise in backend technologies and software engineering.</p>`
    }
  };

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey)) || [];
      discovered = new Set(saved.filter((planet) => planetData[planet]));
    } catch {
      discovered = new Set();
    }
  }

  function saveProgress() {
    localStorage.setItem(storageKey, JSON.stringify(Array.from(discovered)));
  }

  function updateProgress() {
    const count = discovered.size;
    discoveredCount.textContent = String(count);
    progressFill.style.width = `${count * 20}%`;
    progressTrack.setAttribute("aria-valuenow", String(count));

    planets.forEach((planet) => {
      planet.classList.toggle("discovered", discovered.has(planet.dataset.planet));
      planet.setAttribute("aria-pressed", String(discovered.has(planet.dataset.planet)));
    });

    if (count === planets.length) {
      achievement.classList.add("show");
      permanentAchievement.classList.add("show");
      window.setTimeout(() => achievement.classList.remove("show"), 6000);
    } else {
      permanentAchievement.classList.remove("show");
    }
  }

  function openPanel(planetName) {
    const data = planetData[planetName];
    if (!data) return;

    panelKicker.textContent = data.kicker;
    panelTitle.textContent = data.title;
    panelContent.innerHTML = data.content;
    panel.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
  }

  function closePanel() {
    panelKicker.textContent = "Planet information";
    panelTitle.textContent = "Select a planet to begin exploration.";
    panelContent.innerHTML = "<p>Choose a planet in the space map or use WASD to navigate toward it.</p>";
  }

  function setShipPosition() {
    ship.style.left = `${position.x}%`;
    ship.style.top = `${position.y}%`;
  }

  function discoverPlanet(planetName) {
    if (discovered.has(planetName)) {
      openPanel(planetName);
      return;
    }

    discovered.add(planetName);
    saveProgress();
    updateProgress();
    openPanel(planetName);
  }

  function getPlanetPosition(planet) {
    const mapRect = map.getBoundingClientRect();
    const planetRect = planet.getBoundingClientRect();
    return {
      x: ((planetRect.left + planetRect.width / 2 - mapRect.left) / mapRect.width) * 100,
      y: ((planetRect.top + planetRect.height / 2 - mapRect.top) / mapRect.height) * 100,
      name: planet.dataset.planet
    };
  }

  function flyToPlanet(planet) {
    destination = getPlanetPosition(planet);
    const targetName = destination.name;

    if (reducedMotion) {
      position.x = destination.x;
      position.y = destination.y;
      setShipPosition();
      discoverPlanet(targetName);
      destination = null;
      return;
    }

    if (flyingFrame) cancelAnimationFrame(flyingFrame);

    const fly = () => {
      if (!destination) return;
      const dx = destination.x - position.x;
      const dy = destination.y - position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dy, dx) * 180 / Math.PI + 90;
      ship.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;

      if (distance < 1.5) {
        position.x = destination.x;
        position.y = destination.y;
        setShipPosition();
        ship.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
        discoverPlanet(targetName);
        destination = null;
        return;
      }

      position.x += dx * 0.045;
      position.y += dy * 0.045;
      setShipPosition();
      flyingFrame = requestAnimationFrame(fly);
    };

    flyingFrame = requestAnimationFrame(fly);
  }

  planets.forEach((planet) => {
    planet.addEventListener("click", () => flyToPlanet(planet));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closePanel();

    const controlledKeys = ["w", "W", "a", "A", "s", "S", "d", "D"];
    if (!controlledKeys.includes(event.key)) return;

    if (map.matches(":hover") || map.contains(document.activeElement) || document.activeElement === map) {
      event.preventDefault();
      activeKeys.add(event.key);
    }
  });

  map.addEventListener("pointerdown", () => map.focus({ preventScroll: true }));

  document.addEventListener("keyup", (event) => activeKeys.delete(event.key));

  function manualMovement() {
    if (!reducedMotion && activeKeys.size === 0) {
      requestAnimationFrame(manualMovement);
      return;
    }

    let dx = 0;
    let dy = 0;

    activeKeys.forEach((key) => {
      if (key === "w" || key === "W") dy -= 0.12;
      if (key === "s" || key === "S") dy += 0.12;
      if (key === "a" || key === "A") dx -= 0.12;
      if (key === "d" || key === "D") dx += 0.12;
    });

    if (dx || dy) {
      destination = null;
      position.x = Math.max(4, Math.min(96, position.x + dx));
      position.y = Math.max(5, Math.min(95, position.y + dy));
      setShipPosition();

      const angle = Math.atan2(dy, dx) * 180 / Math.PI + 90;
      ship.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;

      planets.forEach((planet) => {
        const planetPosition = getPlanetPosition(planet);
        const distance = Math.hypot(planetPosition.x - position.x, planetPosition.y - position.y);
        if (distance < 7) discoverPlanet(planet.dataset.planet);
      });
    }

    requestAnimationFrame(manualMovement);
  }

  mobileButtons.forEach((button) => {
    let pressTimer = null;

    const startMoving = (event) => {
      event.preventDefault();
      const direction = button.dataset.direction;
      activeKeys.add(direction);

      pressTimer = window.setInterval(() => {
        if (direction === "up") activeKeys.add("w");
        if (direction === "down") activeKeys.add("s");
        if (direction === "left") activeKeys.add("a");
        if (direction === "right") activeKeys.add("d");
      }, 16);
    };

    const stopMoving = () => {
      if (pressTimer) window.clearInterval(pressTimer);
      activeKeys.delete(button.dataset.direction);
      if (button.dataset.direction === "up") activeKeys.delete("w");
      if (button.dataset.direction === "down") activeKeys.delete("s");
      if (button.dataset.direction === "left") activeKeys.delete("a");
      if (button.dataset.direction === "right") activeKeys.delete("d");
    };

    button.addEventListener("pointerdown", startMoving);
    button.addEventListener("pointerup", stopMoving);
    button.addEventListener("pointercancel", stopMoving);
    button.addEventListener("pointerleave", stopMoving);
  });

  restartButton.addEventListener("click", () => {
    discovered.clear();
    localStorage.removeItem(storageKey);
    position = { x: 50, y: 50 };
    destination = null;
    setShipPosition();
    ship.style.transform = "translate(-50%, -50%) rotate(0deg)";
    closePanel();
    achievement.classList.remove("show");
    permanentAchievement.classList.remove("show");
    updateProgress();
  });

  window.addEventListener("resize", () => {
    setShipPosition();
  });

  loadProgress();
  updateProgress();
  setShipPosition();
  manualMovement();

  // Subtle starfield for the About page.
  const starCanvas = document.getElementById("starfield-canvas");
  if (starCanvas && !reducedMotion) {
    const context = starCanvas.getContext("2d");
    let stars = [];

    const resizeStarfield = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      starCanvas.width = window.innerWidth * ratio;
      starCanvas.height = window.innerHeight * ratio;
      starCanvas.style.width = `${window.innerWidth}px`;
      starCanvas.style.height = `${window.innerHeight}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      stars = Array.from({ length: Math.min(80, Math.floor(window.innerWidth / 18)) }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        radius: Math.random() * 1.2 + 0.2,
        alpha: Math.random() * 0.5 + 0.15
      }));
    };

    const drawStarfield = () => {
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      stars.forEach((star) => {
        context.beginPath();
        context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(157, 207, 255, ${star.alpha})`;
        context.fill();
      });
    };

    window.addEventListener("resize", () => {
      resizeStarfield();
      drawStarfield();
    });
    resizeStarfield();
    drawStarfield();
  }
})();
