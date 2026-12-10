(() => {
  const typeInputs = Array.from(document.querySelectorAll('input[name="school-type"]'));
  const environmentInputs = Array.from(document.querySelectorAll('input[name="environment"]'));
  const featureInputs = Array.from(document.querySelectorAll('input[name="feature"]'));
  const styleInputs = Array.from(document.querySelectorAll('input[name="style"]'));
  const customDetails = document.getElementById("custom-details");
  const promptOutput = document.getElementById("generated-prompt");
  const copyButton = document.getElementById("copy-prompt");
  const resetButton = document.getElementById("reset-prompt");
  const copyFeedback = document.getElementById("copy-feedback");
  const environmentPreview = document.getElementById("preview-environment");
  const schoolPreview = document.getElementById("preview-school");
  const featurePreview = document.getElementById("preview-features");

  function selectedValue(inputs) {
    return inputs.find((input) => input.checked)?.value || "";
  }

  function escapePromptText(value) {
    return value.replace(/\s+/g, " ").trim();
  }

  function articleFor(value) {
    return /^[aeiou]/i.test(value.trim()) ? "an" : "a";
  }

  function generatePrompt() {
    const schoolType = selectedValue(typeInputs);
    const environment = selectedValue(environmentInputs);
    const features = featureInputs.filter((input) => input.checked).map((input) => input.value);
    const style = selectedValue(styleInputs);
    const details = escapePromptText(customDetails.value);

    const featureText = features.length
      ? `Special features: ${features.join(", ")}.`
      : "Architecture is welcoming and child-friendly, with no additional special features.";

    const prompt = `Create ${articleFor(style)} ${style.toLowerCase()} illustration of ${articleFor(schoolType)} ${schoolType.toLowerCase()}, set in ${environment.toLowerCase()}.\n\nInclude spacious learning areas, bright windows, modern and safe classrooms, balanced lighting, and an optimistic atmosphere. ${featureText}${details ? `\n\nAdditional details: ${details}.` : ""}`;

    promptOutput.value = prompt;
  }

  function renderEnvironment(environment) {
    const environments = {
      "Green gardens": `
        <g class="garden-scene">
          <rect class="garden-ground" x="0" y="300" width="620" height="60"/>
          <path class="garden-path" d="M255 360C275 330 300 315 310 300C320 315 345 330 365 360Z"/>
          <g class="garden-tree"><rect x="58" y="238" width="14" height="62" rx="5"/><circle cx="65" cy="222" r="36"/><circle cx="44" cy="237" r="20"/><circle cx="88" cy="238" r="22"/></g>
          <g class="garden-tree"><rect x="525" y="244" width="12" height="56" rx="5"/><circle cx="531" cy="228" r="30"/><circle cx="510" cy="242" r="18"/><circle cx="550" cy="242" r="20"/></g>
          <g class="garden-flowers"><circle cx="105" cy="312" r="5"/><circle cx="128" cy="318" r="4"/><circle cx="475" cy="314" r="5"/><circle cx="495" cy="322" r="4"/><circle cx="212" cy="310" r="4"/></g>
        </g>`,
      "Mountains": `
        <g class="mountain-scene">
          <circle class="mountain-sun" cx="510" cy="82" r="32"/>
          <path class="mountain-back" d="M0 298L95 178L155 246L250 120L350 252L455 155L620 292V360H0Z"/>
          <path class="mountain-mid" d="M0 310L125 208L205 290L315 168L430 278L535 190L620 282V360H0Z"/>
          <path class="mountain-snow" d="M250 120L205 208L250 190L278 224L315 168L350 252L315 168ZM455 155L420 220L454 205L477 230L535 190L500 220Z"/>
          <path class="mountain-ground" d="M0 306C160 285 430 310 620 292V360H0Z"/>
        </g>`,
      "Ocean": `
        <g class="ocean-scene">
          <rect class="ocean-water" x="0" y="0" width="620" height="360"/>
          <path class="ocean-light" d="M110 0L230 300H170Z M390 0L330 300H470Z"/>
          <path class="ocean-floor" d="M0 292C150 270 430 314 620 286V360H0Z"/>
          <g class="ocean-bubbles"><circle cx="92" cy="246" r="7"/><circle cx="105" cy="220" r="4"/><circle cx="520" cy="238" r="8"/><circle cx="535" cy="205" r="5"/><circle cx="548" cy="178" r="3"/></g>
          <g class="ocean-fish"><path d="M78 160q22-18 44 0q-22 18-44 0Z"/><circle cx="112" cy="160" r="2"/><path d="M482 125q18-14 36 0q-18 14-36 0Z"/></g>
          <g class="ocean-plants"><path d="M48 310q-18-40 4-74M52 310q26-34 16-68M568 306q-20-38 2-70M574 306q18-28 10-62"/></g>
        </g>`,
      "Clouds": `
        <g class="cloud-scene">
          <circle class="cloud-sun" cx="500" cy="78" r="38"/>
          <g class="floating-cloud cloud-one"><ellipse cx="95" cy="92" rx="62" ry="24"/><circle cx="65" cy="82" r="28"/><circle cx="112" cy="74" r="34"/><ellipse cx="520" cy="135" rx="78" ry="28"/><circle cx="490" cy="122" r="30"/><circle cx="538" cy="112" r="38"/></g>
          <g class="floating-cloud cloud-two"><ellipse cx="410" cy="58" rx="54" ry="18"/><circle cx="390" cy="49" r="20"/><circle cx="430" cy="44" r="24"/></g>
          <path class="cloud-platform" d="M0 300C140 278 470 328 620 292V360H0Z"/>
        </g>`
    };

    environmentPreview.innerHTML = environments[environment] || environments["Green gardens"];
  }

  function renderSchool(schoolType, style) {
    schoolPreview.setAttribute("data-style", style);
    let shape = "";

    if (schoolType === "Castle school") {
      shape = `
        <g class="castle-school">
          <path class="castle-main" d="M190 130H430V292H190Z"/><path class="castle-tower" d="M155 292V105H220V292Z"/><path class="castle-tower" d="M400 292V105H465V292Z"/>
          <path class="castle-roof" d="M145 105L187 62L230 105ZM390 105L432 62L475 105Z"/><path class="castle-flagpole" d="M187 62V24"/><path class="castle-flag" d="M187 25L220 36L187 48Z"/><path class="castle-flagpole" d="M432 62V24"/><path class="castle-flag" d="M432 25L465 36L432 48Z"/>
          <path class="castle-arch" d="M272 292V218C272 180 348 180 348 218V292Z"/><rect class="preview-window" x="215" y="150" width="32" height="42" rx="16"/><rect class="preview-window" x="373" y="150" width="32" height="42" rx="16"/><rect class="preview-window" x="215" y="205" width="32" height="42" rx="16"/><rect class="preview-window" x="373" y="205" width="32" height="42" rx="16"/>
        </g>`;
    } else if (schoolType === "Space station school") {
      shape = `
        <g class="space-school">
          <ellipse class="space-ring" cx="310" cy="190" rx="220" ry="86"/>
          <g class="space-module"><rect x="250" y="118" width="120" height="172" rx="60"/><rect x="270" y="145" width="80" height="118" rx="38"/><circle class="preview-window" cx="310" cy="205" r="34"/></g>
          <g class="space-module side-left"><rect x="112" y="158" width="150" height="82" rx="38"/><circle class="preview-window" cx="155" cy="199" r="18"/><circle class="preview-window" cx="210" cy="199" r="18"/></g>
          <g class="space-module side-right"><rect x="358" y="158" width="150" height="82" rx="38"/><circle class="preview-window" cx="410" cy="199" r="18"/><circle class="preview-window" cx="465" cy="199" r="18"/></g>
          <g class="solar-panel left-panel"><rect x="35" y="112" width="88" height="38" rx="4"/><path d="M57 112V150M79 112V150M101 112V150M35 131H123"/></g>
          <g class="solar-panel right-panel"><rect x="497" y="112" width="88" height="38" rx="4"/><path d="M519 112V150M541 112V150M563 112V150M497 131H585"/></g>
          <line class="antenna" x1="310" y1="118" x2="310" y2="54"/><circle class="antenna-dot" cx="310" cy="50" r="6"/>
        </g>`;
    } else if (schoolType === "Underwater school") {
      shape = `
        <g class="underwater-school">
          <path class="underwater-dome" d="M155 286C155 155 465 155 465 286Z"/><rect class="underwater-base" x="155" y="286" width="310" height="28" rx="14"/>
          <path class="underwater-tube" d="M155 286C110 286 96 255 96 222C96 188 124 170 155 170"/><rect class="underwater-tube" x="82" y="205" width="92" height="44" rx="22"/>
          <g class="underwater-classroom"><rect class="preview-window" x="205" y="205" width="65" height="62" rx="32"/><rect class="preview-window" x="350" y="205" width="65" height="62" rx="32"/><rect class="underwater-door" x="285" y="230" width="50" height="74" rx="25"/></g>
          <g class="underwater-lights"><circle cx="310" cy="175" r="7"/><circle cx="310" cy="175" r="18"/></g>
        </g>`;
    } else {
      shape = `
        <g class="futuristic-school">
          <path class="future-main" d="M155 150L310 80L465 150V292H155Z"/><path class="future-wing" d="M95 188L155 150V292H95ZM465 150L525 188V292H465Z"/>
          <path class="future-tower" d="M270 105V58H350V105M282 58V28H338V58Z"/><path class="future-tower-light" d="M310 28V6"/><circle cx="310" cy="6" r="5"/>
          <rect class="preview-window" x="190" y="180" width="48" height="38" rx="5"/><rect class="preview-window" x="382" y="180" width="48" height="38" rx="5"/><rect class="preview-window" x="260" y="178" width="100" height="38" rx="7"/>
          <path class="future-entrance" d="M270 292V222C270 194 350 194 350 222V292Z"/><path class="future-canopy" d="M250 222H370"/><circle class="future-sensor" cx="310" cy="205" r="7"/>
          <g class="future-tech"><path d="M118 188V170M502 188V170M118 170H145M475 170H502"/><circle cx="118" cy="188" r="5"/><circle cx="502" cy="188" r="5"/></g>
        </g>`;
    }

    const styleGlow = style === "Science fiction" ? "filter:drop-shadow(0 0 14px rgba(167,139,250,.72))" : style === "Fantasy" ? "filter:drop-shadow(0 0 12px rgba(214,196,255,.62))" : style === "Cartoon" ? "stroke-linecap:round;stroke-linejoin:round" : "";
    schoolPreview.innerHTML = `<g class="school-group" data-style="${style}" style="${styleGlow}">${shape}</g>`;
  }

  function renderFeatures() {
    const selected = featureInputs.filter((input) => input.checked).map((input) => input.value);
    let features = "";

    if (selected.includes("Flying classrooms")) {
      features += `
        <g class="flying-classroom flying-one">
          <rect x="58" y="70" width="92" height="46" rx="12"/><rect x="70" y="82" width="28" height="20" rx="3"/><rect x="108" y="82" width="28" height="20" rx="3"/><path d="M58 93H38M150 93H170"/><circle cx="38" cy="93" r="4"/><circle cx="170" cy="93" r="4"/>
        </g>
        <g class="flying-classroom flying-two">
          <rect x="472" y="92" width="82" height="40" rx="10"/><rect x="482" y="102" width="24" height="18" rx="3"/><rect x="516" y="102" width="24" height="18" rx="3"/><path d="M472 112H452M554 112H574"/>
        </g>`;
    }

    if (selected.includes("Waterfalls")) {
      features += `
        <g class="waterfall-feature">
          <path class="waterfall-rock" d="M454 300C474 272 510 278 536 300L548 360H442Z"/>
          <clipPath id="waterfallClip"><path d="M474 300C490 286 512 288 526 300L534 360H466Z"/></clipPath>
          <g clip-path="url(#waterfallClip)"><rect class="waterfall-flow" x="466" y="292" width="68" height="68"/><path d="M478 292V360M492 292V360M506 292V360M520 292V360"/></g>
          <ellipse class="waterfall-splash" cx="500" cy="358" rx="34" ry="7"/>
        </g>`;
    }

    if (selected.includes("Robot teachers")) {
      features += `
        <g class="robot-feature robot-left"><rect x="72" y="252" width="34" height="52" rx="12"/><circle cx="89" cy="238" r="18"/><circle cx="82" cy="238" r="3"/><circle cx="96" cy="238" r="3"/><path d="M89 220V208M89 304V326M72 274H58M106 274H120"/><circle cx="58" cy="274" r="6"/><circle cx="120" cy="274" r="6"/></g>
        <g class="robot-feature robot-right"><rect x="514" y="252" width="34" height="52" rx="12"/><circle cx="531" cy="238" r="18"/><circle cx="524" cy="238" r="3"/><circle cx="538" cy="238" r="3"/><path d="M531 220V208M531 304V326M514 274H500M548 274H562"/><circle cx="500" cy="274" r="6"/><circle cx="562" cy="274" r="6"/></g>`;
    }

    if (selected.includes("Glass domes")) {
      features += `
        <g class="glass-dome-feature"><path d="M205 170C205 112 415 112 415 170Z"/><path d="M310 112V170M205 170H415"/><circle cx="310" cy="112" r="6"/><circle cx="260" cy="128" r="4"/><circle cx="360" cy="128" r="4"/></g>`;
    }

    featurePreview.innerHTML = features;
  }

  function updateStudio() {
    const schoolType = selectedValue(typeInputs);
    const environment = selectedValue(environmentInputs);
    const style = selectedValue(styleInputs);
    renderEnvironment(environment);
    renderSchool(schoolType, style);
    renderFeatures();
    generatePrompt();
  }

  [...typeInputs, ...environmentInputs, ...featureInputs, ...styleInputs].forEach((input) => {
    input.addEventListener("change", updateStudio);
  });
  customDetails.addEventListener("input", generatePrompt);

  let copyFeedbackTimer;

  function showCopyFeedback(message) {
    copyFeedback.textContent = message;
    copyFeedback.classList.add("show");
    window.clearTimeout(copyFeedbackTimer);
    copyFeedbackTimer = window.setTimeout(() => {
      copyFeedback.classList.remove("show");
      copyFeedback.textContent = "";
    }, 2200);
  }

  resetButton.addEventListener("click", () => {
    typeInputs.forEach((input) => { input.checked = input.value === "Futuristic school"; });
    environmentInputs.forEach((input) => { input.checked = input.value === "Green gardens"; });
    styleInputs.forEach((input) => { input.checked = input.value === "Realistic"; });
    featureInputs.forEach((input) => { input.checked = false; });
    customDetails.value = "";
    showCopyFeedback("Prompt reset to the default school.");
    updateStudio();
  });

  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(promptOutput.value);
      showCopyFeedback("✓ Prompt copied to clipboard");
    } catch {
      promptOutput.select();
      showCopyFeedback("Select and copy the prompt text manually.");
    }
  });

  const levels = [
    {
      name: "Level 1 — Basic",
      title: "Choose the clearest starting prompt.",
      options: [
        { text: "A school.", correct: false, reason: "It gives no scene, style or feature to guide the image." },
        { text: "Create a castle school surrounded by mountains.", correct: true, reason: "It provides a clear school type and environment in a direct, usable prompt." },
        { text: "Make something creative.", correct: false, reason: "It invites creativity but does not identify the subject or desired setting." }
      ]
    },
    {
      name: "Level 2 — Intermediate",
      title: "Choose the prompt that adds the right amount of visual structure.",
      options: [
        { text: "Draw a nice school with windows.", correct: false, reason: "Nice and windows are vague because the prompt lacks a setting and visual style." },
        { text: "Create a large futuristic school in green gardens with glass classrooms and a bright entrance.", correct: false, reason: "The details are useful, but the prompt does not specify a visual style or atmosphere." },
        { text: "Illustrate a realistic futuristic school in green gardens, with glass classrooms, bright natural lighting and an inviting entrance.", correct: true, reason: "It combines subject, environment, architecture, lighting and visual style into a coherent result." }
      ]
    },
    {
      name: "Level 3 — Advanced",
      title: "Choose the prompt that is specific without becoming unclear.",
      options: [
        { text: "Imagine an underwater school with every amazing feature possible.", correct: false, reason: "Every amazing feature is vague and could produce a crowded, unfocused scene." },
        { text: "Illustrate a science-fiction underwater school at sunrise, with transparent glass domes, floating classroom platforms and calm violet lighting.", correct: true, reason: "It adds a coherent setting, time, architecture, atmosphere and controlled visual details." },
        { text: "Generate an underwater school, underwater school, underwater school with lots of underwater details.", correct: false, reason: "Repeating words adds no useful structure, focus or art direction." }
      ]
    }
  ];

  let levelIndex = 0;
  let score = 0;
  let answered = false;

  const levelLabel = document.getElementById("challenge-level");
  const scoreLabel = document.getElementById("challenge-score");
  const levelName = document.getElementById("challenge-level-name");
  const challengePrompt = document.getElementById("challenge-prompt");
  const challengeOptions = document.getElementById("challenge-options");
  const challengeFeedback = document.getElementById("challenge-feedback");
  const challengeQuestion = document.getElementById("challenge-question");
  const challengeResult = document.getElementById("challenge-result");
  const resultTitle = document.getElementById("challenge-result-title");
  const resultMessage = document.getElementById("challenge-result-message");
  const achievement = document.getElementById("prompt-achievement");
  const replayButton = document.getElementById("replay-challenge");
  const challengeNext = document.getElementById("challenge-next");

  function renderChallenge() {
    answered = false;
    const level = levels[levelIndex];
    levelLabel.textContent = `${levelIndex + 1} / 3`;
    scoreLabel.textContent = String(score);
    levelName.textContent = level.name;
    challengePrompt.textContent = level.title;
    challengeFeedback.textContent = "";
    challengeFeedback.className = "challenge-feedback";
    challengeNext.hidden = true;

    challengeOptions.innerHTML = "";
    level.options.forEach((option) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "challenge-option";
      button.textContent = option.text;
      button.addEventListener("click", () => selectChallengeOption(button, option));
      challengeOptions.appendChild(button);
    });
  }

  function selectChallengeOption(selectedButton, selectedOption) {
    if (answered) return;
    answered = true;

    const buttons = Array.from(challengeOptions.querySelectorAll("button"));
    buttons.forEach((button) => {
      button.disabled = true;
      const option = levels[levelIndex].options.find((item) => item.text === button.textContent);
      if (option?.correct) button.classList.add("correct");
    });

    if (!selectedOption.correct) selectedButton.classList.add("incorrect");

    if (selectedOption.correct) {
      score += 1;
      scoreLabel.textContent = String(score);
      challengeFeedback.className = "challenge-feedback correct";
      challengeFeedback.textContent = `Correct. ${selectedOption.reason}`;
    } else {
      challengeFeedback.className = "challenge-feedback incorrect";
      challengeFeedback.textContent = `Not this one. ${selectedOption.reason}`;
    }

    if (levelIndex < levels.length - 1) {
      challengeNext.hidden = false;
      challengeNext.textContent = "Next Level";
    } else {
      challengeNext.hidden = true;
      window.setTimeout(() => {
        challengeQuestion.hidden = true;
        challengeResult.hidden = false;
        resultTitle.textContent = `${score} / 3 correct`;
        resultMessage.textContent = score === 3
          ? "Excellent prompt engineering. You selected the strongest prompt at every level."
          : "Replay the challenge to practice adding detail, structure and creative specificity.";
        achievement.hidden = score !== 3;
      }, 700);
    }
  }

  challengeNext.addEventListener("click", () => {
    levelIndex += 1;
    challengeNext.hidden = true;
    renderChallenge();
  });

  replayButton.addEventListener("click", () => {
    levelIndex = 0;
    score = 0;
    achievement.hidden = true;
    challengeResult.hidden = true;
    challengeQuestion.hidden = false;
    renderChallenge();
  });

  updateStudio();
  renderChallenge();
})();
