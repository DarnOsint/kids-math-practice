// State
const state = {
    operation: '+',
    difficulty: 'easy',
    num1: 0,
    num2: 0,
    correctAnswer: 0,
    correct: 0,
    total: 0,
    streak: 0,
    bestStreak: 0,
    timerOn: false,
    timerSeconds: 60,
    timerInterval: null,
    answered: false
};

// Difficulty ranges
const ranges = {
    easy: { min: 1, max: 10 },
    medium: { min: 1, max: 50 },
    hard: { min: 1, max: 100 }
};

// Celebration emojis
const celebrationEmojis = ['🎉', '🌟', '⭐', '🎊', '🏆', '💪', '🔥', '✨', '🥳', '👏', '💯', '🎯'];

// DOM Elements
const num1El = document.getElementById('num1');
const num2El = document.getElementById('num2');
const operatorEl = document.getElementById('operator');
const answerInput = document.getElementById('answerInput');
const checkBtn = document.getElementById('checkBtn');
const nextBtn = document.getElementById('nextBtn');
const feedbackEl = document.getElementById('feedback');
const problemArea = document.getElementById('problemArea');
const scoreDisplay = document.getElementById('scoreDisplay');
const streakDisplay = document.getElementById('streakDisplay');
const bestStreakDisplay = document.getElementById('bestStreakDisplay');
const emojiRain = document.getElementById('emojiRain');
const timerToggle = document.getElementById('timerToggle');
const timerDisplay = document.getElementById('timerDisplay');

// Operation buttons
document.getElementById('operationBtns').addEventListener('click', (e) => {
    const btn = e.target.closest('.setting-btn');
    if (!btn) return;
    document.querySelectorAll('#operationBtns .setting-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.operation = btn.dataset.op;
    resetGame();
});

// Difficulty buttons
document.getElementById('difficultyBtns').addEventListener('click', (e) => {
    const btn = e.target.closest('.setting-btn');
    if (!btn) return;
    document.querySelectorAll('#difficultyBtns .setting-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.difficulty = btn.dataset.diff;
    resetGame();
});

// Timer toggle
timerToggle.addEventListener('click', () => {
    state.timerOn = !state.timerOn;
    timerToggle.textContent = state.timerOn ? '⏱️ On' : '⏱️ Off';
    timerToggle.classList.toggle('active', state.timerOn);
    if (!state.timerOn) {
        stopTimer();
        timerDisplay.textContent = '--:--';
        timerDisplay.classList.remove('running', 'warning');
    } else {
        resetGame();
    }
});

// Check answer
checkBtn.addEventListener('click', checkAnswer);
answerInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        if (state.answered) {
            generateProblem();
        } else {
            checkAnswer();
        }
    }
});

// Next problem
nextBtn.addEventListener('click', generateProblem);

function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateProblem() {
    const range = ranges[state.difficulty];
    state.answered = false;

    // Clear feedback
    feedbackEl.textContent = '';
    feedbackEl.className = 'feedback';
    problemArea.classList.remove('correct', 'wrong');
    answerInput.value = '';
    answerInput.disabled = false;
    checkBtn.disabled = false;

    let a, b, answer;

    switch (state.operation) {
        case '+':
            a = randInt(range.min, range.max);
            b = randInt(range.min, range.max);
            answer = a + b;
            break;
        case '-':
            // Ensure non-negative result for kids
            a = randInt(range.min, range.max);
            b = randInt(range.min, a);
            answer = a - b;
            break;
        case '×':
            if (state.difficulty === 'easy') {
                a = randInt(1, 10);
                b = randInt(1, 10);
            } else if (state.difficulty === 'medium') {
                a = randInt(1, 12);
                b = randInt(1, 12);
            } else {
                a = randInt(2, 15);
                b = randInt(2, 15);
            }
            answer = a * b;
            break;
        case '÷':
            // Generate clean division (no remainders)
            if (state.difficulty === 'easy') {
                b = randInt(1, 10);
                answer = randInt(1, 10);
            } else if (state.difficulty === 'medium') {
                b = randInt(1, 12);
                answer = randInt(1, 12);
            } else {
                b = randInt(2, 15);
                answer = randInt(2, 15);
            }
            a = b * answer;
            break;
    }

    state.num1 = a;
    state.num2 = b;
    state.correctAnswer = answer;

    num1El.textContent = a;
    num2El.textContent = b;
    operatorEl.textContent = state.operation;

    answerInput.focus();

    // Start timer if timer mode
    if (state.timerOn) {
        startTimer();
    }
}

function checkAnswer() {
    if (state.answered) return;

    const userAnswer = parseInt(answerInput.value);
    if (isNaN(userAnswer)) {
        answerInput.focus();
        return;
    }

    state.answered = true;
    state.total++;
    answerInput.disabled = true;
    checkBtn.disabled = true;

    if (state.timerOn) {
        stopTimer();
    }

    if (userAnswer === state.correctAnswer) {
        // Correct
        state.correct++;
        state.streak++;
        if (state.streak > state.bestStreak) {
            state.bestStreak = state.streak;
        }

        const emoji = celebrationEmojis[randInt(0, celebrationEmojis.length - 1)];
        feedbackEl.textContent = `${emoji} Correct! Amazing! ${emoji}`;
        feedbackEl.className = 'feedback correct';
        problemArea.classList.add('correct');

        triggerEmojiRain();
    } else {
        // Wrong
        state.streak = 0;

        feedbackEl.textContent = `❌ Not quite! The answer is ${state.correctAnswer}`;
        feedbackEl.className = 'feedback wrong';
        problemArea.classList.add('wrong');
    }

    updateScoreboard();
}

function updateScoreboard() {
    scoreDisplay.textContent = `${state.correct} / ${state.total}`;
    streakDisplay.textContent = `🔥 ${state.streak}`;
    bestStreakDisplay.textContent = `⭐ ${state.bestStreak}`;
}

function resetGame() {
    state.correct = 0;
    state.total = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.answered = false;
    updateScoreboard();
    stopTimer();
    generateProblem();
}

// Timer functions
function startTimer() {
    stopTimer();
    state.timerSeconds = 30;
    timerDisplay.textContent = formatTime(state.timerSeconds);
    timerDisplay.classList.add('running');
    timerDisplay.classList.remove('warning');

    state.timerInterval = setInterval(() => {
        state.timerSeconds--;
        timerDisplay.textContent = formatTime(state.timerSeconds);

        if (state.timerSeconds <= 10) {
            timerDisplay.classList.add('warning');
        }

        if (state.timerSeconds <= 0) {
            stopTimer();
            // Time's up — treat as wrong
            if (!state.answered) {
                state.answered = true;
                state.total++;
                state.streak = 0;
                answerInput.disabled = true;
                checkBtn.disabled = true;
                feedbackEl.textContent = `⏰ Time's up! The answer was ${state.correctAnswer}`;
                feedbackEl.className = 'feedback wrong';
                problemArea.classList.add('wrong');
                updateScoreboard();
            }
        }
    }, 1000);
}

function stopTimer() {
    if (state.timerInterval) {
        clearInterval(state.timerInterval);
        state.timerInterval = null;
    }
    timerDisplay.classList.remove('running', 'warning');
}

function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// Emoji rain effect
function triggerEmojiRain() {
    const count = 12;
    for (let i = 0; i < count; i++) {
        const drop = document.createElement('span');
        drop.classList.add('emoji-drop');
        drop.textContent = celebrationEmojis[randInt(0, celebrationEmojis.length - 1)];
        drop.style.left = `${randInt(5, 95)}%`;
        drop.style.animationDuration = `${1.5 + Math.random() * 2}s`;
        drop.style.animationDelay = `${Math.random() * 0.5}s`;
        emojiRain.appendChild(drop);

        // Remove after animation
        setTimeout(() => {
            drop.remove();
        }, 4000);
    }
}

// Start the first problem
generateProblem();
