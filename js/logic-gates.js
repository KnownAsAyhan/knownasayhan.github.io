(() => {
  const gateOptions = Array.from(document.querySelectorAll(".gate-option"));
  const inputA = document.getElementById("input-a");
  const inputB = document.getElementById("input-b");
  const inputBRow = document.getElementById("input-b-row");
  const resetLab = document.getElementById("reset-lab");
  const truthBody = document.getElementById("truth-body");
  const truthHead = document.getElementById("truth-head");
  const gateName = document.getElementById("gate-name");
  const expression = document.getElementById("boolean-expression");
  const explanation = document.getElementById("gate-explanation");
  const selectedLabel = document.getElementById("selected-gate-label");
  const symbolText = document.getElementById("gate-symbol-text");
  const svgTitle = document.getElementById("gate-svg-title");
  const pathA = document.getElementById("path-a-input");
  const pathB = document.getElementById("path-b-input");
  const outputLine = document.getElementById("gate-output-line");
  const outputLed = document.getElementById("output-led");
  const ledHalo = document.getElementById("led-halo");
  const outputValue = document.getElementById("output-value");
  const labelA = document.getElementById("label-a");
  const labelB = document.getElementById("label-b");
  const gateSymbol = document.getElementById("gate-symbol");
  const inputACircuit = document.getElementById("input-a-circuit");
  const inputBCircuit = document.getElementById("input-b-circuit");
  const inputANode = document.getElementById("input-a-node");
  const inputBNode = document.getElementById("input-b-node");

  let selectedGate = "NOT";
  let a = 0;
  let b = 0;

  const gateInfo = {
    AND: { name: "AND Gate", expression: "A · B", explanation: "The AND output is 1 only when both inputs are 1.", symbol: "AND" },
    OR: { name: "OR Gate", expression: "A + B", explanation: "The OR output is 1 when at least one input is 1.", symbol: "OR" },
    NOT: { name: "NOT Gate", expression: "¬A", explanation: "The NOT output is the inverse of input A: 0 becomes 1 and 1 becomes 0.", symbol: "NOT" },
    XOR: { name: "XOR Gate", expression: "A ⊕ B", explanation: "The XOR output is active when exactly one input is 1. If both inputs match, the output is 0.", symbol: "XOR" }
  };

  function calculate(gate, inputAValue, inputBValue = 0) {
    if (gate === "AND") return inputAValue && inputBValue ? 1 : 0;
    if (gate === "OR") return inputAValue || inputBValue ? 1 : 0;
    if (gate === "NOT") return inputAValue ? 0 : 1;
    return inputAValue !== inputBValue ? 1 : 0;
  }

  function setSwitch(button, value) {
    button.setAttribute("aria-checked", String(value === 1));
    button.querySelector("b").textContent = String(value);
    button.setAttribute("aria-label", `${button.id === "input-a" ? "Input A" : "Input B"}, currently ${value}`);
  }

  function updateSignal(path, active) {
    path.classList.toggle("active", active);
    path.classList.toggle("inactive", !active);
  }

  function renderTruthTable() {
    selectedLabel.textContent = selectedGate;

    if (selectedGate === "NOT") {
      truthHead.innerHTML = "<th>A</th><th>Output</th>";
      truthBody.innerHTML = [0, 1].map((aValue) => {
        const output = calculate("NOT", aValue);
        const current = aValue === a;
        return `<tr class="${current ? "current" : ""}"><td>${aValue}</td><td class="${output ? "output-one" : ""}">${output}</td></tr>`;
      }).join("");
      return;
    }

    truthHead.innerHTML = "<th>A</th><th>B</th><th>Output</th>";
    truthBody.innerHTML = [
      [0, 0], [0, 1], [1, 0], [1, 1]
    ].map(([aValue, bValue]) => {
      const output = calculate(selectedGate, aValue, bValue);
      const current = aValue === a && bValue === b;
      return `<tr class="${current ? "current" : ""}"><td>${aValue}</td><td>${bValue}</td><td class="${output ? "output-one" : ""}">${output}</td></tr>`;
    }).join("");
  }

  function updateGate() {
    const info = gateInfo[selectedGate];
    gateName.textContent = info.name;
    expression.textContent = info.expression;
    explanation.textContent = info.explanation;
    svgTitle.textContent = `${selectedGate} logic gate circuit`;

    renderGateSymbol();

    const notGate = selectedGate === "NOT";
    inputBRow.hidden = notGate;
    inputBCircuit.hidden = notGate;
    inputBRow.style.display = notGate ? "none" : "";
    inputBCircuit.style.display = notGate ? "none" : "";
    inputB.disabled = notGate;

    if (notGate) {
      b = 0;
      pathA.setAttribute("d", "M45 150H150");
      inputANode.setAttribute("cy", "150");
      labelA.setAttribute("y", "156");
    } else if (selectedGate === "OR" || selectedGate === "XOR") {
      pathA.setAttribute("d", "M45 92H174");
      pathB.setAttribute("d", "M45 208H178");
      inputANode.setAttribute("cy", "92");
      inputBNode.setAttribute("cy", "208");
      labelA.setAttribute("y", "98");
      labelB.setAttribute("y", "214");
    } else {
      pathA.setAttribute("d", "M45 92H145");
      pathB.setAttribute("d", "M45 208H145");
      inputANode.setAttribute("cy", "92");
      inputBNode.setAttribute("cy", "208");
      labelA.setAttribute("y", "98");
      labelB.setAttribute("y", "214");
    }

    const output = calculate(selectedGate, a, b);
    setSwitch(inputA, a);
    setSwitch(inputB, b);
    labelA.textContent = String(a);
    labelB.textContent = String(b);
    outputValue.textContent = String(output);

    updateSignal(pathA, a === 1);
    updateSignal(pathB, notGate ? false : b === 1);
    inputANode.classList.toggle("active", a === 1);
    inputBNode.classList.toggle("active", notGate ? false : b === 1);

    const outputLine = document.getElementById("gate-output-line");
    updateSignal(outputLine, output === 1);
    outputLed.classList.toggle("active", output === 1);
    ledHalo.classList.toggle("active", output === 1);

    gateOptions.forEach((option) => {
      const active = option.dataset.gate === selectedGate;
      option.classList.toggle("active", active);
      option.setAttribute("aria-checked", String(active));
    });

    renderTruthTable();
  }

  function renderGateSymbol() {
    if (selectedGate === "NOT") {
      gateSymbol.innerHTML = `
        <path class="gate-outline" d="M150 100L150 200L248 150Z"/>
        <circle class="gate-outline inversion-circle" cx="260" cy="150" r="11"/>
        <path class="gate-output-path signal inactive" id="gate-output-line" d="M271 150H422"/>
        <text class="gate-symbol-text" x="188" y="157">NOT</text>`;
      return;
    }

    if (selectedGate === "AND") {
      gateSymbol.innerHTML = `
        <path class="gate-outline" d="M145 55H205C254 55 278 94 278 150C278 206 254 245 205 245H145Z"/>
        <path class="gate-output-path signal inactive" id="gate-output-line" d="M278 150H422"/>
        <text class="gate-symbol-text" x="187" y="157">AND</text>`;
      return;
    }

    if (selectedGate === "OR") {
      gateSymbol.innerHTML = `
        <path class="gate-outline" d="M145 55C178 72 194 106 194 150C194 194 178 228 145 245C181 224 292 205 292 150C292 95 181 76 145 55Z"/>
        <path class="gate-output-path signal inactive" id="gate-output-line" d="M292 150H422"/>
        <text class="gate-symbol-text" x="202" y="157">OR</text>`;
      return;
    }

    gateSymbol.innerHTML = `
      <path class="gate-outline" d="M126 55C158 72 174 106 174 150C174 194 158 228 126 245"/>
      <path class="gate-outline" d="M145 55C178 72 194 106 194 150C194 194 178 228 145 245C181 224 292 205 292 150C292 95 181 76 145 55Z"/>
      <path class="gate-output-path signal inactive" id="gate-output-line" d="M292 150H422"/>
      <text class="gate-symbol-text" x="192" y="157">XOR</text>`;
  }

  gateOptions.forEach((option) => {
    option.addEventListener("click", () => {
      selectedGate = option.dataset.gate;
      if (selectedGate === "NOT") b = 0;
      updateGate();
    });
  });

  inputA.addEventListener("click", () => {
    a = a ? 0 : 1;
    updateGate();
  });

  inputB.addEventListener("click", () => {
    if (selectedGate === "NOT") return;
    b = b ? 0 : 1;
    updateGate();
  });

  resetLab.addEventListener("click", () => {
    a = 0;
    b = 0;
    updateGate();
  });

  const challengeGate = document.getElementById("challenge-gate");
  const challengeInputs = document.getElementById("challenge-inputs");
  const challengeFeedback = document.getElementById("challenge-feedback");
  const questionNumber = document.getElementById("question-number");
  const challengeScore = document.getElementById("challenge-score");
  const challengeQuestion = document.getElementById("challenge-question");
  const challengeResult = document.getElementById("challenge-result");
  const resultTitle = document.getElementById("result-title");
  const resultMessage = document.getElementById("result-message");
  const masterAchievement = document.getElementById("master-achievement");
  const replayButton = document.getElementById("replay-challenge");
  const answerButtons = Array.from(document.querySelectorAll(".answer-buttons button"));

  const challengeTypes = ["AND", "OR", "NOT", "XOR"];
  let questionIndex = 0;
  let score = 0;
  let currentQuestion = null;
  let answered = false;

  function makeQuestion() {
    const gate = challengeTypes[Math.floor(Math.random() * challengeTypes.length)];
    const aValue = Math.round(Math.random());
    const bValue = gate === "NOT" ? 0 : Math.round(Math.random());
    return { gate, aValue, bValue, output: calculate(gate, aValue, bValue) };
  }

  function renderQuestion() {
    answered = false;
    currentQuestion = makeQuestion();
    questionNumber.textContent = `${questionIndex + 1} / 5`;
    challengeScore.textContent = String(score);
    challengeGate.textContent = currentQuestion.gate;
    challengeInputs.innerHTML = currentQuestion.gate === "NOT"
      ? `<span>A = ${currentQuestion.aValue}</span>`
      : `<span>A = ${currentQuestion.aValue}</span><span>B = ${currentQuestion.bValue}</span>`;
    challengeFeedback.textContent = "";
    challengeFeedback.className = "challenge-feedback";
    answerButtons.forEach((button) => {
      button.disabled = false;
      button.className = "";
    });
  }

  function gateExplanation(question) {
    if (question.gate === "AND") return "AND is 1 only when both inputs are 1.";
    if (question.gate === "OR") return "OR is 1 when at least one input is 1.";
    if (question.gate === "NOT") return "NOT reverses input A, changing 0 to 1 or 1 to 0.";
    return "XOR is 1 when the two inputs are different.";
  }

  answerButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (answered) return;
      answered = true;
      const selectedAnswer = Number(button.dataset.answer);
      const correct = selectedAnswer === currentQuestion.output;

      if (correct) score += 1;

      answerButtons.forEach((answerButton) => {
        answerButton.disabled = true;
        if (Number(answerButton.dataset.answer) === currentQuestion.output) answerButton.classList.add("correct");
      });

      if (!correct) button.classList.add("incorrect");
      challengeFeedback.className = `challenge-feedback ${correct ? "correct" : "incorrect"}`;
      challengeFeedback.textContent = `${correct ? "Correct." : `Incorrect — the correct answer is ${currentQuestion.output}.`} ${gateExplanation(currentQuestion)}`;
      challengeScore.textContent = String(score);

      window.setTimeout(() => {
        questionIndex += 1;
        if (questionIndex < 5) {
          renderQuestion();
        } else {
          challengeQuestion.hidden = true;
          challengeResult.hidden = false;
          resultTitle.textContent = `${score} / 5 correct`;
          resultMessage.textContent = score === 5
            ? "Excellent work. You predicted every logic gate output correctly."
            : "Good effort. Replay the challenge to strengthen your Boolean logic skills.";
          masterAchievement.hidden = score !== 5;
        }
      }, correct ? 900 : 1300);
    });
  });

  replayButton.addEventListener("click", () => {
    questionIndex = 0;
    score = 0;
    masterAchievement.hidden = true;
    challengeResult.hidden = true;
    challengeQuestion.hidden = false;
    renderQuestion();
  });

  updateGate();
  renderQuestion();
})();
