// DevQuiz - a 10 question quiz
// Every question is an object in this array. "answer" is the index (0 to 3) of the right option.

const questions = [
  {
    question: "Which HTML tag gives you the biggest heading?",
    options: ["<head>", "<h6>", "<h1>", "<header>"],
    answer: 2,
    explain: "<h1> is the top level heading. <h6> is the smallest one."
  },
  {
    question: "Which CSS property changes the colour of text?",
    options: ["font-color", "color", "text-color", "fg-color"],
    answer: 1,
    explain: "Just color. For example: p { color: navy; }"
  },
  {
    question: "What is CSS Flexbox mainly used for?",
    options: [
      "Connecting to a database",
      "Laying out items in a row or a column",
      "Saving files on the server",
      "Writing Java code"
    ],
    answer: 1,
    explain: "Flexbox lines up items in one direction and controls the space between them."
  },
  {
    question: "Which keyword creates a variable that cannot be reassigned in JavaScript?",
    options: ["var", "let", "const", "define"],
    answer: 2,
    explain: "const stops you from giving the variable a new value later."
  },
  {
    question: "What does === do in JavaScript?",
    options: [
      "Assigns a value",
      "Compares only the type",
      "Checks if a variable exists",
      "Compares the value and the type"
    ],
    answer: 3,
    explain: "=== is strict equality, so 5 === \"5\" is false."
  },
  {
    question: "Which array method adds an item to the end of an array?",
    options: ["push()", "pop()", "shift()", "slice()"],
    answer: 0,
    explain: "push() adds to the end. pop() removes the last item."
  },
  {
    question: "Which method turns a JavaScript object into JSON text?",
    options: ["JSON.parse()", "Object.keys()", "JSON.stringify()", "Array.from()"],
    answer: 2,
    explain: "stringify makes text. parse does the opposite and turns text back into an object."
  },
  {
    question: "What does SQL stand for?",
    options: [
      "Simple Question Language",
      "Structured Query Language",
      "Stored Query Logic",
      "System Query List"
    ],
    answer: 1,
    explain: "SQL is the language used to ask questions of a relational database."
  },
  {
    question: "Which keyword creates a new object in Java?",
    options: ["create", "make", "object", "new"],
    answer: 3,
    explain: "For example: Student s = new Student();"
  },
  {
    question: "Which HTTP status code means the page was not found?",
    options: ["404", "200", "301", "500"],
    answer: 0,
    explain: "200 means OK, 301 is a redirect and 500 is a server error."
  }
];

const BEST_KEY = "devquiz-best";

let current = 0;      // which question we are on
let score = 0;
let checked = false;  // has the current answer been checked yet?
let results = [];     // what the user picked for each question

// page elements
const startScreen = document.getElementById("start-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");

const startBtn = document.getElementById("start-btn");
const restartBtn = document.getElementById("restart-btn");
const bestEl = document.getElementById("best");

const form = document.getElementById("quiz-form");
const counter = document.getElementById("counter");
const liveScore = document.getElementById("live-score");
const barFill = document.getElementById("bar-fill");
const questionEl = document.getElementById("question");
const optionsEl = document.getElementById("options");
const feedback = document.getElementById("feedback");
const actionBtn = document.getElementById("action-btn");

const resultTitle = document.getElementById("result-title");
const resultScore = document.getElementById("result-score");
const resultMessage = document.getElementById("result-message");
const resultBest = document.getElementById("result-best");
const review = document.getElementById("review");

/* ---------- best score ---------- */

function getBest() {
  try {
    const saved = localStorage.getItem(BEST_KEY);
    if (saved === null) return null;
    const n = Number(saved);
    if (Number.isInteger(n) && n >= 0 && n <= questions.length) return n;
  } catch (err) {
    // storage not available, ignore
  }
  return null;
}

function saveBest(n) {
  try {
    localStorage.setItem(BEST_KEY, n);
  } catch (err) {
    // ignore
  }
}

function showBest(el) {
  const best = getBest();
  el.textContent = best === null ? "" : "Best score: " + best + " / " + questions.length;
}

/* ---------- screens ---------- */

function showScreen(name) {
  startScreen.hidden = name !== "start";
  quizScreen.hidden = name !== "quiz";
  resultScreen.hidden = name !== "result";
}

function startQuiz() {
  current = 0;
  score = 0;
  results = [];
  showScreen("quiz");
  showQuestion();
}

/* ---------- one question ---------- */

function showQuestion() {
  const q = questions[current];
  checked = false;

  counter.textContent = "Question " + (current + 1) + " of " + questions.length;
  liveScore.textContent = "Score: " + score;
  barFill.style.width = (current / questions.length) * 100 + "%";

  questionEl.textContent = q.question;
  feedback.textContent = "";
  feedback.className = "feedback";
  actionBtn.textContent = "Check answer";

  // build the four options
  optionsEl.replaceChildren();
  q.options.forEach(function (text, i) {
    const label = document.createElement("label");
    label.className = "option";

    const input = document.createElement("input");
    input.type = "radio";
    input.name = "answer";
    input.value = i;

    const span = document.createElement("span");
    span.textContent = text;

    label.append(input, span);
    optionsEl.append(label);
  });

  optionsEl.querySelector("input").focus();
}

function checkAnswer() {
  const picked = form.querySelector('input[name="answer"]:checked');

  if (!picked) {
    feedback.className = "feedback bad";
    feedback.textContent = "Pick an answer first.";
    return;
  }

  const q = questions[current];
  const pickedIndex = Number(picked.value);
  const isRight = pickedIndex === q.answer;

  // lock the options and colour them
  optionsEl.querySelectorAll(".option").forEach(function (label, i) {
    label.classList.add("locked");
    label.querySelector("input").disabled = true;

    if (i === q.answer) {
      label.classList.add("correct");
    } else if (i === pickedIndex) {
      label.classList.add("wrong");
    }
  });

  if (isRight) score++;
  results.push({ picked: pickedIndex });

  // feedback text
  const title = document.createElement("strong");
  title.textContent = isRight ? "Correct!" : "Not quite. The right answer is: " + q.options[q.answer];
  feedback.className = "feedback " + (isRight ? "good" : "bad");
  feedback.replaceChildren(title, document.createTextNode(q.explain));

  liveScore.textContent = "Score: " + score;
  barFill.style.width = ((current + 1) / questions.length) * 100 + "%";

  checked = true;
  actionBtn.textContent = current === questions.length - 1 ? "See results" : "Next question";
  actionBtn.focus();
}

function nextQuestion() {
  current++;
  if (current < questions.length) {
    showQuestion();
  } else {
    showResult();
  }
}

form.addEventListener("submit", function (e) {
  e.preventDefault();
  if (checked) {
    nextQuestion();
  } else {
    checkAnswer();
  }
});

/* ---------- summary screen ---------- */

function showResult() {
  const total = questions.length;
  const percent = Math.round((score / total) * 100);

  let message;
  if (percent === 100) {
    message = "Perfect score!";
  } else if (percent >= 70) {
    message = "Great job, you know your basics well.";
  } else if (percent >= 40) {
    message = "Not bad. A bit more practice and you will get there.";
  } else {
    message = "Keep learning and try again when you are ready.";
  }

  resultScore.textContent = score + " / " + total;
  resultMessage.textContent = percent + "% correct. " + message;

  // keep the best score
  const oldBest = getBest();
  if (oldBest === null || score > oldBest) {
    saveBest(score);
  }
  showBest(resultBest);

  // list every question with the answer the user gave
  review.replaceChildren();
  questions.forEach(function (q, i) {
    const picked = results[i].picked;
    const li = document.createElement("li");

    const qText = document.createElement("p");
    qText.className = "q";
    qText.textContent = q.question;

    const answer = document.createElement("p");
    answer.className = "answer";

    const tag = document.createElement("span");
    if (picked === q.answer) {
      tag.className = "tag-good";
      tag.textContent = "Correct";
      answer.append(tag, " - " + q.options[q.answer]);
    } else {
      tag.className = "tag-bad";
      tag.textContent = "Wrong";
      answer.append(tag, " - You chose: " + q.options[picked] + ". Right answer: " + q.options[q.answer]);
    }

    li.append(qText, answer);
    review.append(li);
  });

  showScreen("result");
  resultTitle.focus();
}

startBtn.addEventListener("click", startQuiz);
restartBtn.addEventListener("click", startQuiz);

/* ---------- start ---------- */

showBest(bestEl);
showScreen("start");
