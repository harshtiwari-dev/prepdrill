
const API_MODEL = "gemini-2.5-flash";
const DEFAULT_QUESTION_COUNT = 5;
const MIN_CALL_INTERVAL_MS = 1500;

let GEMINI_API_KEY = "";
let state = {
  userName: "", topic: "", difficulty: "", questionCount: DEFAULT_QUESTION_COUNT,
  questionNum: 0, history: [], questions: [],
  userAnswers: [], feedbacks: [], sessionDone: false
};
let chatBody, userInput, sendBtn, charCount, inputError, progressSegments;
let isCallCooldown = false;

function initChatPage() {
  const setup = JSON.parse(sessionStorage.getItem(SETUP_KEY) || "null");

  if (!setup || !setup.apiKey) {
    window.location.href = "form.html";
    return;
  }

  GEMINI_API_KEY = setup.apiKey;
  state.userName = setup.userName;
  state.topic = setup.topic;
  state.difficulty = setup.difficulty;
  state.questionCount = [5, 6].includes(Number(setup.questionCount))
    ? Number(setup.questionCount)
    : DEFAULT_QUESTION_COUNT;

  chatBody = document.getElementById("chatBody");
  userInput = document.getElementById("userInput");
  sendBtn = document.getElementById("sendBtn");
  charCount = document.getElementById("charCount");
  inputError = document.getElementById("inputError");
  progressSegments = document.getElementById("progressSegments");

  const chatTopic = document.getElementById("chatTopic");
  if (chatTopic) chatTopic.textContent = `${state.topic} • ${state.difficulty}`;

  document.getElementById("answerForm").addEventListener("submit", (event) => {
    event.preventDefault();
    handleSend();
  });

  userInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  });
  userInput.addEventListener("input", () => {
    updateCharacterCount();
    if (userInput.value.trim()) {
      userInput.removeAttribute("aria-invalid");
      inputError.hidden = true;
      inputError.textContent = "";
    }
    userInput.style.height = "auto";
    userInput.style.height = Math.min(userInput.scrollHeight, 132) + "px";
  });

  const chatBackBtn = document.getElementById("chatBackBtn");
  if (chatBackBtn) {
    chatBackBtn.addEventListener("click", (e) => {
      e.preventDefault();
      if (confirm("Leave the interview? Your progress will be lost.")) {
        window.location.href = "index.html";
      }
    });
  }

  updateProgress();
  setInputDisabled(true);

  appendMessage("ai", `Hi ${state.userName}. I'm your PrepDrill interviewer. We'll cover ${state.topic} at ${state.difficulty} level over ${state.questionCount} questions. I'll give you feedback after each answer. Here comes question 1.`);

  askNextQuestion();
}

async function askNextQuestion(questionNum = state.questionNum + 1) {
  state.questionNum = questionNum;
  updateProgress();
  showTyping();

  const userMsg = `Ask me question ${state.questionNum} of ${state.questionCount} about ${state.topic} at ${state.difficulty} level. Only ask the question. No answer, no hints.`;

  if (state.history.length === 0 || state.history[state.history.length - 1].content !== userMsg) {
    state.history.push({ role: "user", content: userMsg });
  }

  try {
    const response = await callGemini(buildSystemPrompt(), state.history);
    removeTyping();
    const question = response.trim();
    state.questions.push(question);
    state.history.push({ role: "assistant", content: question });
    appendMessage("ai", question, { questionNum: state.questionNum });
    startCallCooldown();
  } catch (err) {
    removeTyping();
    appendErrorWithRetry(err.message, () => askNextQuestion(questionNum));
    setInputDisabled(false);
  }
}

async function handleSend() {
  if (isCallCooldown) return;

  const answer = userInput.value.trim();

  if (!answer || state.sessionDone) {
    if (!answer && !state.sessionDone) {
      userInput.setAttribute("aria-invalid", "true");
      inputError.textContent = "Write an answer before sending.";
      inputError.hidden = false;
      userInput.focus();
    }
    return;
  }

  userInput.removeAttribute("aria-invalid");
  inputError.hidden = true;
  inputError.textContent = "";
  appendMessage("user", answer, { questionNum: state.questionNum });
  state.userAnswers.push(answer);
  userInput.value = "";
  updateCharacterCount();
  userInput.style.height = "auto";
  setInputDisabled(true);
  state.history.push({ role: "user", content: answer });

  await submitAnswer();
}

async function submitAnswer() {
  showTyping();
  const isLast = state.questionNum >= state.questionCount;

  const prompt = isLast
    ? `Evaluate the user's answer. Respond in EXACTLY this format, no extra text:
SCORE: [1-10]
FEEDBACK: [2-3 sentences: what was good, what was wrong, one tip]
CORRECT_ANSWER: [Model answer in 3-5 sentences for a placement student]`
    : `Evaluate the user's answer and ask the next question. Respond in EXACTLY this format, no extra text:
SCORE: [1-10]
FEEDBACK: [2-3 sentences: what was good, what was wrong, one tip]
CORRECT_ANSWER: [Model answer in 3-5 sentences for a placement student]
NEXT_QUESTION: [Question ${state.questionNum + 1} of ${state.questionCount} only, no answer or hints]`;

  const responseFormatReminder = isLast
    ? ""
    : "\nNEXT_QUESTION is mandatory for this non-final answer. Do not end your response after feedback.";

  const trimmedHistory = state.history.slice(-4);
  trimmedHistory.push({ role: "user", content: prompt + responseFormatReminder });

  try {
    const raw = await callGemini(buildSystemPrompt(), trimmedHistory);
    removeTyping();

    const parsed = parseFeedback(raw);

    state.feedbacks.push({
      score: parsed.score,
      text: parsed.text,
      correctAnswer: parsed.correctAnswer,
      question: state.questions[state.questionNum - 1],
      answer: state.userAnswers[state.userAnswers.length - 1]
    });

    state.history.push({ role: "assistant", content: raw });
    appendFeedbackBubble(parsed.score, parsed.text, parsed.correctAnswer, state.questionNum);

    if (isLast) {
      state.sessionDone = true;
      sessionStorage.setItem(RESULTS_KEY, JSON.stringify({
        feedbacks: state.feedbacks,
        questionCount: state.questionCount
      }));
      setTimeout(() => { window.location.href = "results.html"; }, 1800);
    } else if (parsed.nextQuestion) {
      state.questionNum++;
      updateProgress();
      state.questions.push(parsed.nextQuestion);
      state.history.push({ role: "assistant", content: parsed.nextQuestion });
      setTimeout(() => {
        appendMessage("ai", parsed.nextQuestion, { questionNum: state.questionNum });
        startCallCooldown();
      }, 800);
    } else {
      setInputDisabled(false);
    }
  } catch (err) {
    removeTyping();
    appendErrorWithRetry(err.message, () => submitAnswer());
    setInputDisabled(false);
  }
}

async function callGemini(systemPrompt, messages, attempt = 1) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${API_MODEL}:generateContent?key=${GEMINI_API_KEY}`;
  const contents = messages.map(m => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }]
  }));

  let res;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { maxOutputTokens: 1000 }
      })
    });
  } catch (networkErr) {
    if (attempt < 2) {
      await new Promise(r => setTimeout(r, 1000));
      return callGemini(systemPrompt, messages, attempt + 1);
    }
    throw new Error("Network error — check your connection and try again.");
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const status = res.status;

    if ((status === 429 || status === 503) && attempt < 2) {
      await new Promise(r => setTimeout(r, 1500));
      return callGemini(systemPrompt, messages, attempt + 1);
    }

    if (status === 429) {
      throw new Error("Gemini free-tier rate limit reached. Please wait a moment before retrying.");
    }

    const msg = err?.error?.message || `API error ${status}`;
    throw new Error(
      status === 400 ? "Invalid API key or request. Check your Gemini key and try again."
      : msg
    );
  }

  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("The AI didn't return a usable response (it may have been blocked). Try rephrasing your answer.");
  return text;
}

function buildSystemPrompt() {
  return `You are a strict but fair interviewer conducting a mock interview for an Indian engineering student preparing for campus placements at companies like TCS, Infosys, Wipro, and similar service-based companies.

Topic: ${state.topic}
Difficulty: ${state.difficulty}
Candidate name: ${state.userName}
Total questions: ${state.questionCount}

Rules:
- Ask one clear, direct interview question at a time
- Questions must be appropriate for the difficulty level and selected topic
- For Easy: definitions, basic concepts, simple examples
- For Medium: how things work, comparison questions, scenarios
- For Hard: deep internals, edge cases, design questions
- Do not repeat questions already asked in this session
- Keep each question concise (1-3 sentences max)
- For HR Round, ask realistic behavioral, situational, and self-introduction questions rather than technical questions
- For Aptitude, ask one clear quantitative, logical-reasoning, or verbal-reasoning question at a time and evaluate the reasoning as well as the answer
- When evaluating answers, be honest and specific`;
}

function parseFeedback(raw) {
  const source = String(raw ?? "");
  const scoreMatch = source.match(/\*{0,2}SCORE\*{0,2}\s*:\s*(\d+)/i);
  const feedMatch = source.match(/\*{0,2}FEEDBACK\*{0,2}\s*:\s*([\s\S]+?)(?=\*{0,2}(?:CORRECT[_\s-]*ANSWER|NEXT[_\s-]*QUESTION)\*{0,2}\s*:|$)/i);
  const correctMatch = source.match(/\*{0,2}CORRECT[_\s-]*ANSWER\*{0,2}\s*:\s*([\s\S]+?)(?=\*{0,2}NEXT[_\s-]*QUESTION\*{0,2}\s*:|$)/i);
  const nextQMatch = source.match(/\*{0,2}NEXT[_\s-]*QUESTION\*{0,2}\s*:\s*([\s\S]+)/i);
  const parsedOk = Boolean(scoreMatch && feedMatch);

  return {
    score: Math.min(10, Math.max(1, scoreMatch ? parseInt(scoreMatch[1]) : 5)),
    text: feedMatch ? feedMatch[1].trim() : "Couldn't parse detailed feedback for this answer. The response was:\n\n" + source.trim(),
    correctAnswer: correctMatch ? correctMatch[1].trim() : "",
    nextQuestion: nextQMatch ? nextQMatch[1].trim() : "",
    parsedOk
  };
}

function appendMessage(role, text, { questionNum = null } = {}) {
  const placeholder = chatBody.querySelector(".chat-empty-state");
  if (placeholder) placeholder.remove();

  const row = document.createElement("article");
  row.className = `message-row ${role === "user" ? "user" : "interviewer"}`;

  const meta = document.createElement("div");
  meta.className = "message-meta";
  const speaker = document.createElement("span");
  speaker.className = "message-speaker";
  speaker.textContent = role === "user" ? "You" : "Interviewer";
  meta.appendChild(speaker);
  if (questionNum !== null) {
    const context = document.createElement("span");
    context.className = "message-context";
    context.textContent = `Question ${questionNum}`;
    meta.appendChild(context);
  }

  const content = document.createElement("div");
  content.className = "message-content";
  content.textContent = String(text ?? "");
  row.append(meta, content);
  chatBody.appendChild(row);
  scrollBottom();
}

function appendErrorWithRetry(message, retryFn) {
  const placeholder = chatBody.querySelector(".chat-empty-state");
  if (placeholder) placeholder.remove();

  const row = document.createElement("article");
  row.className = "error-entry";
  row.setAttribute("role", "group");
  row.setAttribute("aria-label", "Interview request error");

  const title = document.createElement("h2");
  title.className = "error-title";
  title.setAttribute("role", "alert");
  title.textContent = "The interview couldn't continue.";

  const copy = document.createElement("p");
  copy.className = "error-copy";
  copy.textContent = String(message ?? "Please try again.");

  const retryBtn = document.createElement("button");
  retryBtn.type = "button";
  retryBtn.className = "retry-btn";
  retryBtn.textContent = "Retry";
  retryBtn.addEventListener("click", () => { row.remove(); retryFn(); }, { once: true });

  row.append(title, copy, retryBtn);
  chatBody.appendChild(row);
  scrollBottom();
}

function appendFeedbackBubble(score, text, correctAnswer, questionNum) {
  const placeholder = chatBody.querySelector(".chat-empty-state");
  if (placeholder) placeholder.remove();

  const row = document.createElement("article");
  const label = score >= 7 ? "Good answer" : score >= 4 ? "Partial answer" : "Needs work";
  row.className = `feedback-entry ${score >= 7 ? "is-good" : score >= 4 ? "is-partial" : "is-weak"}`;
  row.setAttribute("aria-label", `Feedback for question ${questionNum}`);

  const header = document.createElement("div");
  header.className = "feedback-header";
  const title = document.createElement("h2");
  title.className = "feedback-title";
  title.textContent = `Question ${questionNum} feedback`;
  const scoreLabel = document.createElement("span");
  scoreLabel.className = "feedback-score";
  scoreLabel.textContent = `${score} / 10`;
  header.append(title, scoreLabel);

  const verdict = document.createElement("p");
  verdict.className = "feedback-verdict";
  verdict.textContent = label;

  const feedbackCopy = document.createElement("p");
  feedbackCopy.className = "feedback-copy";
  feedbackCopy.textContent = String(text ?? "No written feedback was returned for this answer.");

  const modelAnswer = document.createElement("section");
  modelAnswer.className = "model-answer";
  const modelHeading = document.createElement("h3");
  modelHeading.textContent = "Model answer";
  const modelCopy = document.createElement("p");
  modelCopy.textContent = String(correctAnswer || "A model answer was not included in this response.");
  modelAnswer.append(modelHeading, modelCopy);

  row.append(header, verdict, feedbackCopy, modelAnswer);
  chatBody.appendChild(row);
  scrollBottom();
}

function showTyping() {
  const placeholder = chatBody.querySelector(".chat-empty-state");
  if (placeholder) placeholder.remove();

  const row = document.createElement("article");
  row.className = "message-row interviewer typing-message";
  row.id = "typingRow";

  const meta = document.createElement("div");
  meta.className = "message-meta";
  const speaker = document.createElement("span");
  speaker.className = "message-speaker";
  speaker.textContent = "Interviewer";
  meta.appendChild(speaker);

  const content = document.createElement("div");
  content.className = "message-content";
  const indicator = document.createElement("div");
  indicator.className = "typing-indicator";
  indicator.setAttribute("role", "status");
  const statusText = document.createElement("span");
  statusText.className = "visually-hidden";
  statusText.textContent = "Interviewer is preparing a response";
  indicator.appendChild(statusText);
  for (let i = 0; i < 3; i++) {
    const dot = document.createElement("span");
    dot.setAttribute("aria-hidden", "true");
    indicator.appendChild(dot);
  }
  content.appendChild(indicator);
  row.append(meta, content);
  chatBody.appendChild(row);
  scrollBottom();
}

function removeTyping() {
  const el = document.getElementById("typingRow");
  if (el) el.remove();
}

function setInputDisabled(val) {
  if (userInput) userInput.disabled = val;
  if (sendBtn) sendBtn.disabled = val;
}

function startCallCooldown() {
  isCallCooldown = true;
  setInputDisabled(true);

  window.setTimeout(() => {
    isCallCooldown = false;
    if (!state.sessionDone) {
      setInputDisabled(false);
      userInput.focus();
    }
  }, MIN_CALL_INTERVAL_MS);
}

function scrollBottom() {
  chatBody.scrollTop = chatBody.scrollHeight;
}

function updateProgress() {
  const q = Math.min(state.questionNum, state.questionCount);
  const progressText = document.getElementById("progressText");
  if (progressText) {
    progressText.textContent = q > 0
      ? `Question ${q} of ${state.questionCount}`
      : `Preparing ${state.questionCount}-question interview`;
  }

  if (progressSegments) {
    progressSegments.replaceChildren();
    progressSegments.style.gridTemplateColumns = `repeat(${state.questionCount}, minmax(0, 1fr))`;
    for (let index = 1; index <= state.questionCount; index++) {
      const segment = document.createElement("span");
      segment.className = "progress-segment";
      if (index < q) segment.classList.add("is-complete");
      if (index === q) segment.classList.add("is-current");
      progressSegments.appendChild(segment);
    }
  }
}

function updateCharacterCount() {
  if (!userInput || !charCount) return;
  const length = userInput.value.length;
  charCount.textContent = `${length} / 1000`;
  charCount.classList.toggle("is-warning", length >= 800 && length < 950);
  charCount.classList.toggle("is-danger", length >= 950);
}
