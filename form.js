function initFormPage() {
  const form = document.getElementById("setupForm");
  const userNameInput = document.getElementById("userName");
  const apiKeyInput = document.getElementById("apiKey");
  const startBtn = document.getElementById("startInterviewBtn");
  const startButtonText = document.getElementById("startButtonText");
  const topicButtons = [...document.querySelectorAll(".topic-btn")];
  const difficultyButtons = [...document.querySelectorAll(".diff-btn")];
  const countButtons = [...document.querySelectorAll(".count-btn")];

  const summaryTopic = document.getElementById("summaryTopic");
  const summaryDifficulty = document.getElementById("summaryDifficulty");
  const summaryLength = document.getElementById("summaryLength");

  let topic = "Java";
  let difficulty = "Medium";
  let questionCount = 5;

  function updateSummary() {
    summaryTopic.textContent = topic;
    summaryDifficulty.textContent = difficulty;
    summaryLength.textContent = `${questionCount} questions`;
    startButtonText.textContent = `Start ${questionCount}-question interview`;
  }

  function setSelected(buttons, selectedButton) {
    buttons.forEach(button => {
      const selected = button === selectedButton;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  function clearFieldError(input, errorId) {
    const error = document.getElementById(errorId);
    input.removeAttribute("aria-invalid");
    error.textContent = "";
    error.hidden = true;
  }

  function showFieldError(input, errorId, message) {
    const error = document.getElementById(errorId);
    input.setAttribute("aria-invalid", "true");
    error.textContent = message;
    error.hidden = false;
  }

  topicButtons.forEach(button => {
    button.addEventListener("click", () => {
      setSelected(topicButtons, button);
      topic = button.dataset.topic;
      updateSummary();
    });
  });

  difficultyButtons.forEach(button => {
    button.addEventListener("click", () => {
      setSelected(difficultyButtons, button);
      difficulty = button.dataset.difficulty;
      updateSummary();
    });
  });

  countButtons.forEach(button => {
    button.addEventListener("click", () => {
      setSelected(countButtons, button);
      questionCount = Number(button.dataset.questionCount);
      updateSummary();
    });
  });

  userNameInput.addEventListener("input", () => {
    if (userNameInput.value.trim()) clearFieldError(userNameInput, "userNameError");
  });

  apiKeyInput.addEventListener("input", () => {
    if (apiKeyInput.value.trim()) clearFieldError(apiKeyInput, "apiKeyError");
  });

  form.addEventListener("submit", event => {
    event.preventDefault();

    const userName = userNameInput.value.trim();
    const apiKey = apiKeyInput.value.trim();

    clearFieldError(userNameInput, "userNameError");
    clearFieldError(apiKeyInput, "apiKeyError");

    if (!userName) {
      showFieldError(userNameInput, "userNameError", "Enter your name to continue.");
      userNameInput.focus();
      return;
    }

    if (!apiKey) {
      showFieldError(apiKeyInput, "apiKeyError", "Enter your Google Gemini API key to start the interview.");
      apiKeyInput.focus();
      return;
    }

    startBtn.disabled = true;
    startButtonText.textContent = "Starting interview…";

    try {
      sessionStorage.setItem(SETUP_KEY, JSON.stringify({
        userName,
        apiKey,
        topic,
        difficulty,
        questionCount
      }));
    } catch {
      showFieldError(apiKeyInput, "apiKeyError", "This browser could not save the key for the session. Check browser storage settings and try again.");
      apiKeyInput.focus();
      startBtn.disabled = false;
      updateSummary();
      return;
    }

    window.location.href = "chat.html";
  });

  updateSummary();
}
