const startBtn = document.getElementById('start-btn');
const nextBtn = document.getElementById('next-btn');
const restartBtn = document.getElementById('restart-btn');
const toggleThemeBtn = document.getElementById('toggle-theme');

const quizBox = document.getElementById('quiz-box');
const startScreen = document.getElementById('start-screen');
const resultScreen = document.getElementById('result-screen');

const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const questionNumber = document.getElementById('question-number');
const timerText = document.getElementById('timer');
const finalScoreText = document.getElementById('final-score');
const reviewAnswers = document.getElementById('review-answers');
const progress = document.getElementById('progress');

const correctSound = document.getElementById('correct-sound');
const wrongSound = document.getElementById('wrong-sound');

let questions = [];
let currentIndex = 0;
let score = 0;
let timer;
let timeLeft = 15;
let selectedOption = null;
let reviewData = [];

async function loadQuestions() {
  const res = await fetch('questions.json');
  const data = await res.json();
  questions = shuffleArray(data).map(q => ({
    ...q,
    options: shuffleArray(q.options)
  }));
}

function startQuiz() {
  currentIndex = 0;
  score = 0;
  reviewData = [];
  startScreen.classList.add('hidden');
  resultScreen.classList.add('hidden');
  quizBox.classList.remove('hidden');
  loadQuestion();
}

function loadQuestion() {
  clearInterval(timer);
  timeLeft = 15;
  const current = questions[currentIndex];
  questionText.textContent = current.question;
  questionNumber.textContent = `Question ${currentIndex + 1} of ${questions.length}`;
  optionsContainer.innerHTML = '';

  current.options.forEach(option => {
    const btn = document.createElement('button');
    btn.classList.add('option');
    btn.textContent = option;
    btn.onclick = () => handleAnswer(option, btn);
    optionsContainer.appendChild(btn);
  });

  nextBtn.disabled = true;
  updateProgressBar();
  startTimer();
}

function handleAnswer(option, btn) {
  const correct = questions[currentIndex].answer;
  stopTimer();
  selectedOption = option;

  const optionButtons = document.querySelectorAll('.option');
  optionButtons.forEach(button => {
    button.disabled = true;
    if (button.textContent === correct) {
      button.classList.add('correct');
    }
    if (button.textContent === option && option !== correct) {
      button.classList.add('wrong');
    }
  });

  if (option === correct) {
    correctSound.play();
    score++;
  } else {
    wrongSound.play();
  }

  reviewData.push({
    question: questions[currentIndex].question,
    selected: option,
    correct: correct
  });

  nextBtn.disabled = false;
}

function nextQuestion() {
  currentIndex++;
  if (currentIndex >= questions.length) {
    endQuiz();
  } else {
    loadQuestion();
  }
}

function endQuiz() {
  quizBox.classList.add('hidden');
  resultScreen.classList.remove('hidden');

  finalScoreText.textContent = `You scored ${score} / ${questions.length}`;
  localStorage.setItem('lastScore', score);
  showReview();
}

function showReview() {
  reviewAnswers.innerHTML = '';
  reviewData.forEach((item, index) => {
    const div = document.createElement('div');
    div.classList.add('review-item');
    div.innerHTML = `
      <strong>Q${index + 1}: ${escapeHTML(item.question)}</strong><br>
      ✅ Correct: <span style="color:green">${escapeHTML(item.correct)}</span><br>
      🧠 Your Answer: <span style="color:${item.selected === item.correct ? 'green' : 'red'}">${escapeHTML(item.selected)}</span>
    `;
    reviewAnswers.appendChild(div);
  });
}

// Helper to prevent HTML injection or rendering tags
function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}


function startTimer() {
  timerText.textContent = `⏳ ${timeLeft}s`;
  timer = setInterval(() => {
    timeLeft--;
    timerText.textContent = `⏳ ${timeLeft}s`;
    if (timeLeft <= 0) {
      clearInterval(timer);
      autoMarkWrong();
    }
  }, 1000);
}

function stopTimer() {
  clearInterval(timer);
}

function autoMarkWrong() {
  const correct = questions[currentIndex].answer;
  const optionButtons = document.querySelectorAll('.option');
  optionButtons.forEach(button => {
    button.disabled = true;
    if (button.textContent === correct) {
      button.classList.add('correct');
    } else {
      button.classList.add('wrong');
    }
  });
  wrongSound.play();
  reviewData.push({
    question: questions[currentIndex].question,
    selected: "⏱️ Time Out",
    correct: correct
  });
  nextBtn.disabled = false;
}

function updateProgressBar() {
  const percent = ((currentIndex) / questions.length) * 100;
  progress.style.width = `${percent}%`;
}

function toggleTheme() {
  document.body.classList.toggle('dark');
  localStorage.setItem('theme', document.body.classList.contains('dark') ? 'dark' : 'light');
}

function applySavedTheme() {
  const theme = localStorage.getItem('theme');
  if (theme === 'dark') {
    document.body.classList.add('dark');
  }
}

function shuffleArray(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

function handleKeyboardShortcuts(e) {
  const key = e.key;
  if (['1', '2', '3', '4'].includes(key)) {
    const options = document.querySelectorAll('.option');
    const index = parseInt(key) - 1;
    if (options[index] && !options[index].disabled) {
      options[index].click();
    }
  }
}

// Event Listeners
startBtn.addEventListener('click', startQuiz);
nextBtn.addEventListener('click', nextQuestion);
restartBtn.addEventListener('click', startQuiz);
toggleThemeBtn.addEventListener('click', toggleTheme);
document.addEventListener('keydown', handleKeyboardShortcuts);

// On Load
loadQuestions();
applySavedTheme();
