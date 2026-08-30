/* ═══════════════════════════════════════════════
   Intervia — form.js (form.html only)
═══════════════════════════════════════════════ */

function initFormPage() {
  let topic = "Java";
  let difficulty = "Medium";
  let questionCount = 5;

  document.querySelectorAll(".topic-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".topic-btn").forEach(b => {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");
      topic = btn.dataset.topic;
    });
  });

  document.querySelectorAll(".diff-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".diff-btn").forEach(b => {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");
      difficulty = btn.dataset.difficulty;
    });
  });

  document.querySelectorAll(".count-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".count-btn").forEach(b => {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");
      questionCount = Number(btn.dataset.questionCount);
      startBtn.innerHTML = `Start ${questionCount}-Question Interview <i class="fa-solid fa-arrow-right"></i>`;
    });
  });

  const form = document.getElementById("setupForm");
  const userNameInput = document.getElementById("userName");
  const apiKeyInput = document.getElementById("apiKey");
  const startBtn = document.getElementById("startInterviewBtn");

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = userNameInput.value.trim();
    const key = apiKeyInput.value.trim();

    if (!name) { flashError(userNameInput); userNameInput.focus(); return; }
    if (!key) { flashError(apiKeyInput); apiKeyInput.focus(); return; }

    startBtn.disabled = true;
    startBtn.textContent = "Starting...";

    sessionStorage.setItem(SETUP_KEY, JSON.stringify({
      userName: name, apiKey: key, topic, difficulty, questionCount
    }));

    window.location.href = "chat.html";
  });
}

function flashError(el) {
  el.style.borderColor = "var(--danger)";
  setTimeout(() => { el.style.borderColor = ""; }, 1500);
}
