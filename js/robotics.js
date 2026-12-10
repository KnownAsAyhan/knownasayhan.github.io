(() => {
  const canvas = document.getElementById("robot-canvas");
  const context = canvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const startButton = document.getElementById("start-simulation");
  const pauseButton = document.getElementById("pause-simulation");
  const resetButton = document.getElementById("reset-simulation");
  const speedSlider = document.getElementById("speed-slider");
  const speedValue = document.getElementById("speed-value");
  const trackButtons = Array.from(document.querySelectorAll(".track-option"));

  const sensorReading = document.getElementById("sensor-reading");
  const leftMotor = document.getElementById("left-motor");
  const rightMotor = document.getElementById("right-motor");
  const movementDirection = document.getElementById("movement-direction");
  const algorithmStatus = document.getElementById("algorithm-status");
  const elapsedTime = document.getElementById("elapsed-time");
  const telemetryDot = document.getElementById("telemetry-status-dot");
  const leftMotorBar = document.getElementById("left-motor-bar");
  const rightMotorBar = document.getElementById("right-motor-bar");

  const tracks = {};

  function addLine(points, result) {
    for (let i = 1; i < points.length; i += 1) {
      const start = points[i - 1];
      const end = points[i];
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const distance = Math.hypot(dx, dy);
      const steps = Math.max(2, Math.ceil(distance / 7));
      for (let step = 1; step <= steps; step += 1) {
        const t = step / steps;
        result.push({ x: start.x + dx * t, y: start.y + dy * t });
      }
    }
  }

  function bezier(p0, p1, p2, p3, result) {
    for (let i = 1; i <= 42; i += 1) {
      const t = i / 42;
      const mt = 1 - t;
      result.push({
        x: mt ** 3 * p0.x + 3 * mt ** 2 * t * p1.x + 3 * mt * t ** 2 * p2.x + t ** 3 * p3.x,
        y: mt ** 3 * p0.y + 3 * mt ** 2 * t * p1.y + 3 * mt * t ** 2 * p2.y + t ** 3 * p3.y
      });
    }
  }

  tracks.basic = [{x:140,y:260}];
  bezier({x:140,y:260},{x:140,y:110},{x:660,y:110},{x:660,y:260},tracks.basic);
  bezier({x:660,y:260},{x:660,y:410},{x:140,y:410},{x:140,y:260},tracks.basic);

  tracks["s-curve"] = [{x:95,y:390}];
  bezier({x:95,y:390},{x:240,y:390},{x:255,y:135},{x:405,y:135},tracks["s-curve"]);
  bezier({x:405,y:135},{x:535,y:135},{x:520,y:390},{x:705,y:390},tracks["s-curve"]);

  tracks.advanced = [{x:80,y:390}];
  bezier({x:80,y:390},{x:185,y:390},{x:220,y:310},{x:310,y:310},tracks.advanced);
  bezier({x:310,y:310},{x:400,y:310},{x:420,y:180},{x:520,y:180},tracks.advanced);
  bezier({x:520,y:180},{x:620,y:180},{x:650,y:300},{x:720,y:300},tracks.advanced);
  bezier({x:720,y:300},{x:720,y:150},{x:620,y:100},{x:520,y:100},tracks.advanced);
  bezier({x:520,y:100},{x:420,y:100},{x:390,y:220},{x:280,y:220},tracks.advanced);
  bezier({x:280,y:220},{x:180,y:220},{x:150,y:100},{x:260,y:100},tracks.advanced);

  const trackConfigs = {
    basic: { points: tracks.basic, start: {x:140,y:260,heading:-Math.PI / 2} },
    "s-curve": { points: tracks["s-curve"], start: {x:95,y:390,heading:0} },
    advanced: { points: tracks.advanced, start: {x:80,y:390,heading:0.0} }
  };

  let currentTrackName = "basic";
  let robot = { ...trackConfigs.basic.start };
  let state = "ready";
  let elapsed = 0;
  let lastTime = 0;
  let frameId = null;
  let lostTurnDirection = 1;
  let lostTimer = 0;

  function getTrackPoints() {
    return trackConfigs[currentTrackName].points;
  }

  function trackPoint(index) {
    const points = getTrackPoints();
    if (currentTrackName === "basic") {
      const count = points.length - 1;
      return points[((index % count) + count) % count];
    }
    return points[Math.max(0, Math.min(points.length - 1, index))];
  }

  function nearestPointIndex(x, y) {
    const points = getTrackPoints();
    let nearest = 0;
    let minDistance = Infinity;
    points.forEach((point, index) => {
      const distance = (point.x - x) ** 2 + (point.y - y) ** 2;
      if (distance < minDistance) {
        minDistance = distance;
        nearest = index;
      }
    });
    return nearest;
  }

  function distanceToTrack(x, y) {
    const points = getTrackPoints();
    let minDistance = Infinity;
    for (let i = 1; i < points.length; i += 1) {
      const a = points[i - 1];
      const b = points[i];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const lengthSquared = dx * dx + dy * dy;
      const t = lengthSquared ? Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / lengthSquared)) : 0;
      const px = a.x + t * dx;
      const py = a.y + t * dy;
      minDistance = Math.min(minDistance, Math.hypot(x - px, y - py));
    }
    return minDistance;
  }

  function sensorPosition() {
    const distance = 25;
    return { x: robot.x + Math.cos(robot.heading) * distance, y: robot.y + Math.sin(robot.heading) * distance };
  }

  function sensorSide(position) {
    const points = getTrackPoints();
    const nearest = nearestPointIndex(position.x, position.y);
    const previous = points[Math.max(0, nearest - 3)];
    const next = points[Math.min(points.length - 1, nearest + 3)];
    const tangentX = next.x - previous.x;
    const tangentY = next.y - previous.y;
    const length = Math.hypot(tangentX, tangentY) || 1;
    const normalX = -tangentY / length;
    const normalY = tangentX / length;
    return ((position.x - previous.x) * normalX + (position.y - previous.y) * normalY);
  }

  function updateAlgorithmHighlight(step) {
    document.querySelectorAll(".flow-node").forEach((node) => node.classList.remove("active"));
    const active = document.querySelector(`.flow-node[data-step="${step}"]`);
    if (active) active.classList.add("active");
  }

  function setTelemetry(sensor, leftSpeed, rightSpeed, direction, status) {
    leftSpeed = Math.max(0, Math.min(100, leftSpeed));
    rightSpeed = Math.max(0, Math.min(100, rightSpeed));

    const black = sensor === "Black";
    sensorReading.innerHTML = `<span class="sensor-dot ${black ? "black" : ""}"></span>${sensor}`;

    leftMotor.textContent = `${leftSpeed}%`;
    rightMotor.textContent = `${rightSpeed}%`;
    movementDirection.textContent = direction;
    algorithmStatus.textContent = status;
    algorithmStatus.className = "";

    if (status === "Track Completed") {
      algorithmStatus.classList.add("status-active");
      telemetryDot.classList.remove("active");
      updateAlgorithmHighlight("check");
    } else if (status === "Following Line") {
      algorithmStatus.classList.add("status-active");
      telemetryDot.classList.add("active");
      updateAlgorithmHighlight("black");
    } else if (status === "Searching Line") {
      algorithmStatus.classList.add("status-search");
      telemetryDot.classList.add("active");
      updateAlgorithmHighlight("white");
    } else if (status === "Paused") {
      algorithmStatus.classList.add("status-muted");
      telemetryDot.classList.remove("active");
      updateAlgorithmHighlight("check");
    } else {
      algorithmStatus.classList.add("status-muted");
      telemetryDot.classList.remove("active");
      updateAlgorithmHighlight("start");
    }

    leftMotorBar.style.width = `${Math.abs(leftSpeed)}%`;
    rightMotorBar.style.width = `${Math.abs(rightSpeed)}%`;
  }

  function resetRobot(resetElapsed = true) {
    const start = trackConfigs[currentTrackName].start;
    robot = { x: start.x, y: start.y, heading: start.heading };
    state = "ready";
    elapsed = 0;
    lostTimer = 0;
    lostTurnDirection = 1;
    lastTime = 0;
    startButton.disabled = false;
    pauseButton.disabled = true;
    pauseButton.textContent = "Pause";
    elapsedTime.textContent = "0.0 s";
    setTelemetry("White", 0, 0, "Stopped", "Ready");
    draw();
  }

  function drawTrack() {
    const points = getTrackPoints();
    context.save();
    context.lineCap = "round";
    context.lineJoin = "round";

    context.beginPath();
    context.moveTo(points[0].x, points[0].y);
    points.slice(1).forEach((point) => context.lineTo(point.x, point.y));
    context.strokeStyle = "rgba(15,23,42,.12)";
    context.lineWidth = 22;
    context.stroke();

    context.beginPath();
    context.moveTo(points[0].x, points[0].y);
    points.slice(1).forEach((point) => context.lineTo(point.x, point.y));
    context.strokeStyle = "#151927";
    context.lineWidth = 10;
    context.stroke();

    context.beginPath();
    context.moveTo(points[0].x, points[0].y);
    points.slice(1).forEach((point) => context.lineTo(point.x, point.y));
    context.strokeStyle = "rgba(103,232,165,.08)";
    context.lineWidth = 2;
    context.setLineDash([8, 12]);
    context.stroke();
    context.restore();
  }

  function drawSurface() {
    context.fillStyle = "#e8eee9";
    context.fillRect(0, 0, canvas.width, canvas.height);

    context.strokeStyle = "rgba(31,166,122,.10)";
    context.lineWidth = 1;
    for (let x = 20; x < canvas.width; x += 40) {
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x, canvas.height);
      context.stroke();
    }
    for (let y = 20; y < canvas.height; y += 40) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(canvas.width, y);
      context.stroke();
    }

    context.fillStyle = "rgba(31,166,122,.16)";
    context.beginPath();
    context.arc(robot.x, robot.y, 38, 0, Math.PI * 2);
    context.fill();
  }

  function drawRobot() {
    context.save();
    context.translate(robot.x, robot.y);
    context.rotate(robot.heading);

    context.fillStyle = "#263145";
    context.strokeStyle = "#96a6a1";
    context.lineWidth = 2;

    context.fillRect(-24, -18, 48, 36);
    context.strokeRect(-24, -18, 48, 36);

    context.fillStyle = "#111827";
    context.fillRect(-15, -25, 18, 7);
    context.fillRect(-15, 18, 18, 7);
    context.fillRect(7, -25, 18, 7);
    context.fillRect(7, 18, 18, 7);

    context.fillStyle = "#67e8a5";
    context.fillRect(18, -7, 12, 14);
    context.strokeStyle = "#d8fff0";
    context.strokeRect(18, -7, 12, 14);

    context.fillStyle = "#e5ece8";
    context.beginPath();
    context.arc(-7, 0, 7, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#67e8a5";
    context.beginPath();
    context.arc(-7, 0, 3, 0, Math.PI * 2);
    context.fill();

    context.restore();

    const sensor = sensorPosition();
    context.beginPath();
    context.arc(sensor.x, sensor.y, 4, 0, Math.PI * 2);
    context.fillStyle = distanceToTrack(sensor.x, sensor.y) < 12 ? "#67e8a5" : "#71839b";
    context.fill();
  }

  function draw() {
    drawSurface();
    drawTrack();
    drawRobot();
  }

  function step(timestamp) {
    if (state !== "running") {
      draw();
      return;
    }

    if (!lastTime) lastTime = timestamp;
    const dt = Math.min(0.035, (timestamp - lastTime) / 1000);
    lastTime = timestamp;

    const speedMultiplier = Number(speedSlider.value);
    elapsed += dt * speedMultiplier;
    elapsedTime.textContent = `${elapsed.toFixed(1)} s`;

    const sensor = sensorPosition();
    const distance = distanceToTrack(sensor.x, sensor.y);
    const sensorColor = distance < 12 ? "Black" : "White";

    // Open tracks finish when the front sensor reaches the endpoint.
    const finishPoints = getTrackPoints();
    const finish = finishPoints[finishPoints.length - 1];
    if (currentTrackName !== "basic" &&
        Math.hypot(sensor.x - finish.x, sensor.y - finish.y) <= 12) {
      state = "completed";
      frameId = null;
      lastTime = 0;
      startButton.disabled = false;
      startButton.textContent = "Start Simulation";
      pauseButton.disabled = true;
      pauseButton.textContent = "Pause";
      setTelemetry(sensorColor, 0, 0, "Stopped", "Track Completed");
      draw();
      return;
    }

    let leftSpeed = 76;
    let rightSpeed = 76;
    let direction = "Forward";

    if (sensorColor === "Black") {
      lostTimer = 0;
      const nearIndex = nearestPointIndex(sensor.x, sensor.y);
      const points = getTrackPoints();
      const next = trackPoint(nearIndex + 5);
      const previous = trackPoint(nearIndex - 5);
      const targetAngle = Math.atan2(next.y - previous.y, next.x - previous.x);
      let angleDiff = targetAngle - robot.heading;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

      const correction = Math.max(-28, Math.min(28, angleDiff * 70));
      leftSpeed = Math.round(76 + correction);
      rightSpeed = Math.round(76 - correction);
      if (Math.abs(correction) < 8) direction = "Forward";
      else direction = correction > 0 ? "Turn Right" : "Turn Left";

      robot.heading += angleDiff * dt * speedMultiplier * 2.4;
      const forwardSpeed = 58 * speedMultiplier;
      robot.x += Math.cos(robot.heading) * forwardSpeed * dt;
      robot.y += Math.sin(robot.heading) * forwardSpeed * dt;

      setTelemetry("Black", leftSpeed, rightSpeed, direction, "Following Line");
      updateAlgorithmHighlight("black");
    } else {
      lostTimer += dt;
      const nearestIndex = nearestPointIndex(robot.x, robot.y);
      const points = getTrackPoints();
      const target = trackPoint(nearestIndex + 8);
      const targetAngle = Math.atan2(target.y - robot.y, target.x - robot.x);
      let recoveryDiff = targetAngle - robot.heading;
      while (recoveryDiff > Math.PI) recoveryDiff -= Math.PI * 2;
      while (recoveryDiff < -Math.PI) recoveryDiff += Math.PI * 2;

      lostTurnDirection = recoveryDiff >= 0 ? 1 : -1;
      leftSpeed = recoveryDiff >= 0 ? 68 : 36;
      rightSpeed = recoveryDiff >= 0 ? 36 : 68;
      direction = recoveryDiff >= 0 ? "Search Right" : "Search Left";

      robot.heading += recoveryDiff * dt * speedMultiplier * 2.2;
      const recoverySpeed = 34 * speedMultiplier;
      robot.x += Math.cos(robot.heading) * recoverySpeed * dt;
      robot.y += Math.sin(robot.heading) * recoverySpeed * dt;

      setTelemetry("White", leftSpeed, rightSpeed, direction, "Searching Line");
      updateAlgorithmHighlight("white");
    }

    const boundary = 42;
    const hitLeft = robot.x < boundary;
    const hitRight = robot.x > canvas.width - boundary;
    const hitTop = robot.y < boundary;
    const hitBottom = robot.y > canvas.height - boundary;

    if (hitLeft || hitRight || hitTop || hitBottom) {
      robot.x = Math.max(boundary, Math.min(canvas.width - boundary, robot.x));
      robot.y = Math.max(boundary, Math.min(canvas.height - boundary, robot.y));

      const nearestIndex = nearestPointIndex(robot.x, robot.y);
      const points = getTrackPoints();
      const target = trackPoint(nearestIndex + 6);
      robot.heading = Math.atan2(target.y - robot.y, target.x - robot.x);
    }

    draw();
    frameId = requestAnimationFrame(step);
  }

  startButton.addEventListener("click", () => {
    if (state === "completed") resetRobot();
    if (state === "paused") {
      state = "running";
    } else if (state === "ready") {
      state = "running";
    }
    lastTime = 0;
    startButton.disabled = true;
    pauseButton.disabled = false;
    pauseButton.textContent = "Pause";
    if (!frameId) frameId = requestAnimationFrame(step);
  });

  pauseButton.addEventListener("click", () => {
    if (state === "running") {
      state = "paused";
      pauseButton.textContent = "Resume";
      if (frameId) cancelAnimationFrame(frameId);
      frameId = null;
      setTelemetry(distanceToTrack(sensorPosition().x, sensorPosition().y) < 12 ? "Black" : "White", 0, 0, "Stopped", "Paused");
    } else if (state === "paused") {
      state = "running";
      pauseButton.textContent = "Pause";
      lastTime = 0;
      frameId = requestAnimationFrame(step);
    }
  });

  resetButton.addEventListener("click", () => {
    if (frameId) {
      cancelAnimationFrame(frameId);
      frameId = null;
    }
    resetRobot();
  });

  speedSlider.addEventListener("input", () => {
    speedValue.textContent = `${Number(speedSlider.value).toFixed(1)}\u00D7`;
  });

  trackButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (frameId) {
        cancelAnimationFrame(frameId);
        frameId = null;
      }
      currentTrackName = button.dataset.track;
      trackButtons.forEach((option) => {
        const active = option === button;
        option.classList.toggle("active", active);
        option.setAttribute("aria-pressed", String(active));
      });
      resetRobot();
    });
  });

  function createChallengeQuestion() {
    return {
      category: "Color Sensors",
      prompt: "What does a color sensor typically help the robot detect?",
      options: ["The number of wheels", "Differences in surface color", "Battery temperature"],
      correct: 1,
      explanation: "A color sensor detects surface information, allowing the robot to distinguish a black line from a lighter surface."
    };
  }

  const challengeQuestions = [
    createChallengeQuestion(),
    {
      category: "Line-Following Algorithms",
      prompt: "What should the robot do while a front sensor reports black?",
      options: ["Reverse continuously", "Move forward along the line", "Stop all motors"],
      correct: 1,
      explanation: "Reporting black indicates that the sensor is on the line, so the algorithm can continue forward."
    },
    {
      category: "Differential Motor Speeds",
      prompt: "How can a two-wheeled robot turn toward one side?",
      options: ["Set both motors to identical speeds", "Change the left and right motor speeds relative to each other", "Remove sensor readings"],
      correct: 1,
      explanation: "Differential motor speeds make one side move faster than the other, producing rotation."
    },
    {
      category: "Robot Direction",
      prompt: "Which movement direction is most useful after the sensor leaves the line?",
      options: ["Keep moving in a straight direction", "Adjust heading and search for the line", "Ignore the sensor"],
      correct: 1,
      explanation: "The robot should adjust its heading and recover toward the missing line."
    },
    {
      category: "Recovering a Lost Line",
      prompt: "What is a simple line-search behavior?",
      options: ["Rotate while reading the sensor again", "Turn off motor control", "Continue without checking the sensor"],
      correct: 0,
      explanation: "The robot can rotate or steer while repeatedly reading the sensor until black is detected again."
    }
  ];

  const robotQuestionNumber = document.getElementById("robot-question-number");
  const robotChallengeScore = document.getElementById("robot-challenge-score");
  const robotChallengeCategory = document.getElementById("robot-challenge-category");
  const robotChallengePrompt = document.getElementById("robot-challenge-prompt");
  const robotChallengeOptions = document.getElementById("robot-challenge-options");
  const robotChallengeFeedback = document.getElementById("robot-challenge-feedback");
  const robotChallengeQuestion = document.getElementById("robot-challenge-question");
  const robotChallengeResult = document.getElementById("robot-challenge-result");
  const robotResultTitle = document.getElementById("robot-result-title");
  const robotResultMessage = document.getElementById("robot-result-message");
  const robotAchievement = document.getElementById("robot-achievement");
  const replayRobotChallenge = document.getElementById("replay-robot-challenge");

  let challengeIndex = 0;
  let challengeScore = 0;
  let challengeAnswered = false;

  function renderChallengeQuestion() {
    challengeAnswered = false;
    const question = challengeQuestions[challengeIndex];
    robotQuestionNumber.textContent = `${challengeIndex + 1} / 5`;
    robotChallengeScore.textContent = String(challengeScore);
    robotChallengeCategory.textContent = question.category;
    robotChallengePrompt.textContent = question.prompt;
    robotChallengeFeedback.textContent = "";
    robotChallengeFeedback.className = "challenge-feedback";
    robotChallengeOptions.innerHTML = "";

    question.options.forEach((option, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "challenge-option";
      button.textContent = option;
      button.addEventListener("click", () => answerChallenge(button, index));
      robotChallengeOptions.appendChild(button);
    });
  }

  function answerChallenge(selectedButton, selectedIndex) {
    if (challengeAnswered) return;
    challengeAnswered = true;

    const question = challengeQuestions[challengeIndex];
    const correct = selectedIndex === question.correct;

    Array.from(robotChallengeOptions.querySelectorAll("button")).forEach((button, index) => {
      button.disabled = true;
      if (index === question.correct) button.classList.add("correct");
    });

    if (!correct) selectedButton.classList.add("incorrect");

    if (correct) {
      challengeScore += 1;
      robotChallengeScore.textContent = String(challengeScore);
      robotChallengeFeedback.className = "challenge-feedback correct";
      robotChallengeFeedback.textContent = `Correct. ${question.explanation}`;
    } else {
      robotChallengeFeedback.className = "challenge-feedback incorrect";
      robotChallengeFeedback.textContent = `Not quite. ${question.explanation}`;
    }

    window.setTimeout(() => {
      challengeIndex += 1;
      if (challengeIndex < challengeQuestions.length) {
        renderChallengeQuestion();
      } else {
        robotChallengeQuestion.hidden = true;
        robotChallengeResult.hidden = false;
        robotResultTitle.textContent = `${challengeScore} / 5 correct`;
        robotResultMessage.textContent = challengeScore === 5
          ? "Excellent work. Your answers demonstrate a complete understanding of this line-following algorithm."
          : "Replay the challenge to review sensor readings, motor control and line recovery.";
        robotAchievement.hidden = challengeScore !== 5;
      }
    }, correct ? 900 : 1300);
  }

  replayRobotChallenge.addEventListener("click", () => {
    challengeIndex = 0;
    challengeScore = 0;
    robotAchievement.hidden = true;
    robotChallengeResult.hidden = true;
    robotChallengeQuestion.hidden = false;
    renderChallengeQuestion();
  });

  resetRobot();
  renderChallengeQuestion();
})();
