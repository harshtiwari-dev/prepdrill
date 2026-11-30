

function initResultsPage() {
  const data = readSessionObject(RESULTS_KEY);
  const feedbacks = Array.isArray(data?.feedbacks)
    ? data.feedbacks.filter((feedback) => feedback && typeof feedback === "object")
    : [];

  if (!feedbacks.length) {
    window.location.href = "index.html";
    return;
  }

  const scoredAnswers = feedbacks.map((feedback, index) => ({
    ...feedback,
    index,
    score: normalizeScore(feedback.score)
  }));
  const totalScore = scoredAnswers.reduce((total, feedback) => total + feedback.score, 0);
  const averageScore = totalScore / scoredAnswers.length;
  const strongest = scoredAnswers.reduce((best, feedback) => feedback.score > best.score ? feedback : best);
  const reviewNext = scoredAnswers.reduce((lowest, feedback) => feedback.score < lowest.score ? feedback : lowest);
  const hasScoreTie = strongest.score === reviewNext.score;
  const interpretation = getScoreInterpretation(averageScore);
  const setup = readSessionObject(SETUP_KEY) || {};

  setText("resultsTitle", "Interview complete");
  setText("resultsSub", interpretation.summary);
  setText("scoreNum", averageScore.toFixed(1));
  setText("scoreInterpretation", interpretation.label);
  setText("reviewCount", `${scoredAnswers.length} ${scoredAnswers.length === 1 ? "question" : "questions"}`);
  setText("summaryTopic", setup.topic || "Not recorded");
  setText("summaryDifficulty", setup.difficulty || "Not recorded");
  setText("summaryCount", `${scoredAnswers.length} answered`);
  setText("summaryStrongest", hasScoreTie ? `All answers scored ${formatScore(strongest.score)}/10` : `Question ${strongest.index + 1} · ${strongest.score}/10`);
  setText("summaryFocus", hasScoreTie ? "No weaker answer in this session" : `Question ${reviewNext.index + 1} · ${reviewNext.score}/10`);

  const strongestElement = document.getElementById("summaryStrongest");
  const focusElement = document.getElementById("summaryFocus");
  if (strongestElement && !hasScoreTie) strongestElement.dataset.scoreTone = scoreTone(strongest.score);
  if (focusElement && !hasScoreTie) focusElement.dataset.scoreTone = scoreTone(reviewNext.score);

  const feedbackList = document.getElementById("feedbackList");
  if (feedbackList) {
    feedbackList.replaceChildren(...scoredAnswers.map((feedback) => createReviewItem(feedback)));
  }

  document.getElementById("tryAgainBtn")?.addEventListener("click", () => {
    sessionStorage.removeItem(RESULTS_KEY);
    window.location.href = "form.html";
  });

  document.getElementById("homeBtn")?.addEventListener("click", () => {
    sessionStorage.removeItem(RESULTS_KEY);
    sessionStorage.removeItem(SETUP_KEY);
    window.location.href = "index.html";
  });
}

function readSessionObject(key) {
  try {
    const value = JSON.parse(sessionStorage.getItem(key) || "null");
    return value && typeof value === "object" && !Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

function normalizeScore(value) {
  const score = Number(value);
  return Number.isFinite(score) ? Math.min(10, Math.max(0, score)) : 0;
}

function getScoreInterpretation(score) {
  if (score >= 8) {
    return {
      label: "Strong, interview-ready answers",
      summary: "You showed a strong grasp across this session. Review the notes below to sharpen examples and add detail where needed."
    };
  }
  if (score >= 6) {
    return {
      label: "Solid foundation, with room to sharpen",
      summary: "You have a useful foundation. Focus on the lower-scoring responses and use the model answers to fill specific gaps."
    };
  }
  if (score >= 4) {
    return {
      label: "Developing understanding",
      summary: "Some key ideas are in place. Revisit the feedback and model answers, then practice explaining each concept in a clear sequence."
    };
  }
  return {
    label: "A starting point for your next practice",
    summary: "Use this review to identify the concepts to revisit. Compare your answers with the model responses, then try another round after revision."
  };
}

function scoreTone(score) {
  return score >= 7 ? "good" : score >= 4 ? "partial" : "weak";
}

function createReviewItem(feedback) {
  const item = document.createElement("article");
  item.className = "review-item";
  item.setAttribute("aria-labelledby", `question-${feedback.index + 1}-title`);

  const header = document.createElement("div");
  header.className = "question-row";

  const question = document.createElement("h3");
  question.className = "question-title";
  question.id = `question-${feedback.index + 1}-title`;

  const index = document.createElement("span");
  index.className = "question-index";
  index.textContent = `Q${feedback.index + 1}`;
  question.append(index, document.createTextNode(String(feedback.question || "Question text unavailable.")));

  const score = document.createElement("span");
  score.className = `question-score is-${scoreTone(feedback.score)}`;
  score.setAttribute("aria-label", `Score: ${feedback.score} out of 10`);
  score.textContent = `${formatScore(feedback.score)} / 10`;
  header.append(question, score);

  const answer = createReviewBlock("Your answer", feedback.answer || "No answer was recorded.", "candidate-answer");
  const response = createReviewBlock("Feedback", feedback.text || "No written feedback was returned for this answer.");
  const model = createReviewBlock("Model answer", feedback.correctAnswer || "A model answer was not included for this question.", "");
  model.classList.add("model-answer-block");

  item.append(header, answer, response, model);
  return item;
}

function createReviewBlock(label, copy, extraClass = "") {
  const block = document.createElement("section");
  block.className = `review-block${extraClass ? ` ${extraClass}` : ""}`;

  const heading = document.createElement("h4");
  heading.className = "review-label";
  heading.textContent = label;

  const text = document.createElement("p");
  text.className = "review-copy";
  text.textContent = String(copy ?? "");

  block.append(heading, text);
  return block;
}

function formatScore(score) {
  return Number.isInteger(score) ? String(score) : score.toFixed(1);
}

function setText(id, value) {
  const element = document.getElementById(id);
  if (element) element.textContent = String(value ?? "");
}
