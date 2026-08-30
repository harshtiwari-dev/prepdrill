/* ═══════════════════════════════════════════════
   Intervia — results.js (results.html only)
═══════════════════════════════════════════════ */

function initResultsPage() {
  const data = JSON.parse(sessionStorage.getItem(RESULTS_KEY) || "null");

  if (!data || !data.feedbacks || !data.feedbacks.length) {
    window.location.href = "index.html";
    return;
  }

  const feedbacks = data.feedbacks;
  const totalScore = feedbacks.reduce((sum, f) => sum + f.score, 0);
  const maxScore = feedbacks.length * 10;
  const percentage = Math.round((totalScore / maxScore) * 100);

  const scoreNum = document.getElementById("scoreNum");
  const scoreRing = document.getElementById("scoreRing");
  const scoreOut = document.querySelector(".score-out");
  const resultsTitle = document.getElementById("resultsTitle");
  const resultsSub = document.getElementById("resultsSub");
  const feedbackList = document.getElementById("feedbackList");

  if (scoreNum) scoreNum.textContent = percentage + "%";
  if (scoreOut) scoreOut.textContent = `${totalScore} / ${maxScore}`;

  const offset = 314 - (percentage / 100) * 314;

  let title, suggestion, strokeColor;
  if (percentage >= 80) {
    title = "Excellent performance!";
    suggestion = "Outstanding! You have a strong grip on the concepts. Keep revising edge cases and you'll ace any interview.";
    strokeColor = "var(--success)";
  } else if (percentage >= 60) {
    title = "Good effort!";
    suggestion = "You understand the basics well. Focus on the questions you partially answered and study the model answers below to fill the gaps.";
    strokeColor = "var(--accent)";
  } else if (percentage >= 40) {
    title = "Keep practicing";
    suggestion = "You have some foundation but need more depth. Read the model answers carefully, revise core concepts, and attempt this topic again tomorrow.";
    strokeColor = "var(--warning)";
  } else {
    title = "Needs more preparation";
    suggestion = "Don't be discouraged — everyone starts somewhere. Study the model answers below thoroughly, go back to basics, and try again after revision.";
    strokeColor = "var(--danger)";
  }

  if (resultsTitle) resultsTitle.textContent = title;
  if (resultsSub) resultsSub.textContent = suggestion;
  if (scoreRing) {
    scoreRing.style.stroke = strokeColor;
    setTimeout(() => { scoreRing.style.strokeDashoffset = offset; }, 100);
  }

  if (feedbackList) {
    feedbackList.innerHTML = "";
    feedbacks.forEach((fb, i) => {
      const card = document.createElement("div");
      const cls = fb.score >= 7 ? "good" : fb.score >= 4 ? "avg" : "poor";
      card.className = `fb-card ${cls}`;
      card.innerHTML = `
        <div class="fb-card-header">
          <span class="fb-qnum">Question ${i + 1}</span>
          <span class="fb-score-badge">${fb.score} / 10</span>
        </div>
        <div class="fb-question">${fb.question}</div>
        <div class="fb-your-answer">Your answer: ${fb.answer}</div>
        <div class="fb-feedback-text">${fb.text}</div>
        ${fb.correctAnswer ? `
          <div class="fb-model-answer-block">
            <strong class="fb-model-answer-label">Model answer</strong>
            <div class="fb-model-answer-text">${fb.correctAnswer}</div>
          </div>` : ""}
      `;
      feedbackList.appendChild(card);
    });
  }

  const tryAgainBtn = document.getElementById("tryAgainBtn");
  if (tryAgainBtn) {
    tryAgainBtn.addEventListener("click", () => {
      sessionStorage.removeItem(RESULTS_KEY);
      window.location.href = "form.html";
    });
  }

  const homeBtn = document.getElementById("homeBtn");
  if (homeBtn) {
    homeBtn.addEventListener("click", () => {
      sessionStorage.removeItem(RESULTS_KEY);
      sessionStorage.removeItem(SETUP_KEY);
      window.location.href = "index.html";
    });
  }
}