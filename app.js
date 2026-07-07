// State Management, Quiz Logic, Rendering and Event Handlers for '0' Points Quiz

// Global State
const state = {
  teams: [],
  currentSelectorIndex: 0, // Who is choosing the question
  currentAttemptIndex: 0,  // Who is attempting to answer (can change during pass)
  activeQuestion: null,    // Question currently being displayed
  completedQuestions: [],  // Array of question IDs already answered/locked
  gameHistory: [],         // History logs of events
  questions: [...DEFAULT_QUESTIONS], // Clone of questions
  timerDuration: 30,       // Question timer in seconds
  timerRemaining: 0,
  timerInterval: null,
  gameStarted: false,
  originalSelectorIndex: 0, // Keeps track of who picked the question
  passedTeams: [],          // Teams that have already passed/failed this question
  autoValidate: false,      // Checks typed answers automatically
  useMCQ: true,             // Enables MCQ formats
  selectedMCQOptions: [],   // Tracks selected wrong answers during active question
  doubleDown: false         // Tracks if active question has Double Down activated
};

// Web Audio API Sound Generator
const sound = {
  ctx: null,
  enabled: true,

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  },

  play(type) {
    if (!this.enabled) return;
    try {
      this.init();
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      
      const now = this.ctx.currentTime;
      
      switch (type) {
        case 'click': {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          
          osc.frequency.setValueAtTime(600, now);
          osc.frequency.exponentialRampToValueAtTime(100, now + 0.1);
          
          gain.gain.setValueAtTime(0.1, now);
          gain.gain.linearRampToValueAtTime(0.01, now + 0.1);
          
          osc.start(now);
          osc.stop(now + 0.1);
          break;
        }
        case 'correct': {
          const osc1 = this.ctx.createOscillator();
          const osc2 = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          
          osc1.connect(gain);
          osc2.connect(gain);
          gain.connect(this.ctx.destination);
          
          osc1.type = 'triangle';
          osc2.type = 'sine';
          
          osc1.frequency.setValueAtTime(329.63, now); // E4
          osc1.frequency.setValueAtTime(392.00, now + 0.1); // G4
          osc1.frequency.setValueAtTime(523.25, now + 0.2); // C5
          
          osc2.frequency.setValueAtTime(659.25, now); // E5
          osc2.frequency.setValueAtTime(783.99, now + 0.1); // G5
          osc2.frequency.setValueAtTime(1046.50, now + 0.2); // C6
          
          gain.gain.setValueAtTime(0.15, now);
          gain.gain.setValueAtTime(0.15, now + 0.25);
          gain.gain.linearRampToValueAtTime(0.01, now + 0.5);
          
          osc1.start(now);
          osc2.start(now);
          osc1.stop(now + 0.5);
          osc2.stop(now + 0.5);
          break;
        }
        case 'incorrect': {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(180, now);
          osc.frequency.linearRampToValueAtTime(100, now + 0.4);
          
          gain.gain.setValueAtTime(0.2, now);
          gain.gain.linearRampToValueAtTime(0.01, now + 0.4);
          
          osc.start(now);
          osc.stop(now + 0.4);
          break;
        }
        case 'tick': {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          
          osc.frequency.setValueAtTime(1000, now);
          gain.gain.setValueAtTime(0.05, now);
          gain.gain.linearRampToValueAtTime(0.01, now + 0.05);
          
          osc.start(now);
          osc.stop(now + 0.05);
          break;
        }
        case 'timeup': {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          
          osc.type = 'sine';
          osc.frequency.setValueAtTime(220, now);
          osc.frequency.setValueAtTime(110, now + 0.2);
          
          gain.gain.setValueAtTime(0.2, now);
          gain.gain.linearRampToValueAtTime(0.01, now + 0.6);
          
          osc.start(now);
          osc.stop(now + 0.6);
          break;
        }
        case 'win': {
          const frequencies = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50];
          frequencies.forEach((f, index) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.type = 'sine';
            osc.frequency.setValueAtTime(f, now + index * 0.08);
            gain.gain.setValueAtTime(0.1, now + index * 0.08);
            gain.gain.linearRampToValueAtTime(0.01, now + index * 0.08 + 0.3);
            osc.start(now + index * 0.08);
            osc.stop(now + index * 0.08 + 0.3);
          });
          break;
        }
      }
    } catch (e) {
      console.warn("Audio Context error: ", e);
    }
  }
};

// --- STATE PERSISTENCE ---

function saveState() {
  localStorage.setItem('zero_points_quiz_state', JSON.stringify({
    teams: state.teams,
    currentSelectorIndex: state.currentSelectorIndex,
    currentAttemptIndex: state.currentAttemptIndex,
    completedQuestions: state.completedQuestions,
    gameHistory: state.gameHistory,
    questions: state.questions,
    gameStarted: state.gameStarted,
    originalSelectorIndex: state.originalSelectorIndex,
    passedTeams: state.passedTeams,
    autoValidate: state.autoValidate,
    useMCQ: state.useMCQ,
    selectedMCQOptions: state.selectedMCQOptions,
    doubleDown: state.doubleDown
  }));
}

function loadState() {
  const data = localStorage.getItem('zero_points_quiz_state');
  if (data) {
    try {
      const parsed = JSON.parse(data);
      state.teams = parsed.teams || [];
      state.currentSelectorIndex = parsed.currentSelectorIndex || 0;
      state.currentAttemptIndex = parsed.currentAttemptIndex || 0;
      state.completedQuestions = parsed.completedQuestions || [];
      state.gameHistory = parsed.gameHistory || [];
      // Upgrade questions if the cached questions are missing MCQ options
      state.questions = (parsed.questions && parsed.questions.every(q => q.options))
        ? parsed.questions
        : [...DEFAULT_QUESTIONS];
      state.gameStarted = parsed.gameStarted || false;
      state.originalSelectorIndex = parsed.originalSelectorIndex || 0;
      state.passedTeams = parsed.passedTeams || [];
      state.autoValidate = parsed.autoValidate || false;
      state.useMCQ = parsed.useMCQ !== undefined ? parsed.useMCQ : true;
      state.selectedMCQOptions = parsed.selectedMCQOptions || [];
      state.doubleDown = parsed.doubleDown || false;
    } catch (e) {
      console.error("Error loading state from localStorage: ", e);
    }
  }
}

function logEvent(message) {
  const timestamp = new Date().toLocaleTimeString();
  const logMessage = `[${timestamp}] ${message}`;
  state.gameHistory.unshift(logMessage);
  saveState();
  renderHistory();
}

// --- TEAM MANAGEMENT ---

function addTeam(name, membersText) {
  if (!name.trim()) return { success: false, error: "Team name cannot be empty." };
  
  const members = membersText
    ? membersText.split(',').map(m => m.trim()).filter(m => m.length > 0)
    : [];

  if (members.length > 0 && (members.length < 3 || members.length > 4)) {
    return { success: false, error: "Teams must have between 3 and 4 members (or leave blank for individual)." };
  }

  const id = 'team_' + Math.random().toString(36).substr(2, 9);
  const newTeam = {
    id,
    name: name.trim(),
    members,
    score: 1000
  };

  state.teams.push(newTeam);
  logEvent(`Team "${newTeam.name}" registered with members: ${members.join(', ') || 'None'}`);
  saveState();
  return { success: true };
}

function removeTeam(id) {
  const teamIndex = state.teams.findIndex(t => t.id === id);
  if (teamIndex === -1) return { success: false, error: "Team not found." };
  
  const name = state.teams[teamIndex].name;
  state.teams.splice(teamIndex, 1);
  logEvent(`Team "${name}" removed.`);
  
  if (state.currentSelectorIndex >= state.teams.length) {
    state.currentSelectorIndex = 0;
  }
  
  saveState();
  return { success: true };
}

function autoGroupParticipants(namesText) {
  if (!namesText.trim()) return { success: false, error: "No names provided." };
  const names = namesText.split('\n').map(n => n.trim()).filter(n => n.length > 0);
  if (names.length < 3) return { success: false, error: "Need at least 3 participants to form a team." };

  for (let i = names.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [names[i], names[j]] = [names[j], names[i]];
  }

  let tempTeams = [];
  let remaining = names.length;
  let cursor = 0;

  while (remaining > 0) {
    let size = 3;
    if (remaining === 4 || remaining === 7 || remaining === 8) {
      size = 4;
    } else if (remaining < 3) {
      if (tempTeams.length > 0) {
        tempTeams[tempTeams.length - 1].push(...names.slice(cursor));
      } else {
        tempTeams.push(names.slice(cursor));
      }
      break;
    }
    
    tempTeams.push(names.slice(cursor, cursor + size));
    cursor += size;
    remaining -= size;
  }

  tempTeams.forEach((members, index) => {
    const id = 'team_' + Math.random().toString(36).substr(2, 9);
    state.teams.push({
      id,
      name: `Group Team ${index + 1}`,
      members,
      score: 1000
    });
  });

  logEvent(`Auto-grouped ${names.length} participants into ${tempTeams.length} teams.`);
  saveState();
  return { success: true };
}

// --- GAME STATE CONTROLS ---

function startGame() {
  if (state.teams.length < 2) {
    return { success: false, error: "Need at least 2 teams to start the quiz." };
  }
  state.gameStarted = true;
  state.currentSelectorIndex = 0;
  state.completedQuestions = [];
  state.activeQuestion = null;
  state.gameHistory = [];
  
  state.teams.forEach(t => t.score = 1000);
  
  logEvent("Quiz event has started! All teams set to 1000 points.");
  saveState();
  return { success: true };
}

function selectQuestion(category, points) {
  if (!state.gameStarted) return { success: false, error: "Game has not started yet." };
  if (state.activeQuestion) return { success: false, error: "A question is already active." };
  
  const q = state.questions.find(item => item.category === category && item.points === points);
  if (!q) return { success: false, error: "Question not found." };
  
  if (state.completedQuestions.includes(q.id)) {
    return { success: false, error: "Question already used." };
  }

  state.activeQuestion = {
    ...q,
    selectedByTeamIndex: state.currentSelectorIndex,
  };
  
  state.currentAttemptIndex = state.currentSelectorIndex;
  state.originalSelectorIndex = state.currentSelectorIndex;
  state.passedTeams = [state.teams[state.currentSelectorIndex].id];
  state.selectedMCQOptions = [];
  state.doubleDown = false;
  
  logEvent(`Team "${state.teams[state.currentSelectorIndex].name}" selected category ${category} for ${points} points.`);
  
  startTimer();
  saveState();
  return { success: true };
}

function resolveAnswer(isCorrect) {
  if (!state.activeQuestion) return;
  
  const q = state.activeQuestion;
  const attemptingTeam = state.teams[state.currentAttemptIndex];
  const value = q.points * (state.doubleDown ? 2 : 1);

  stopTimer();

  if (isCorrect) {
    attemptingTeam.score = Math.max(0, attemptingTeam.score - value);
    logEvent(`Team "${attemptingTeam.name}" answered CORRECTLY. Score decreased by ${value} (New Score: ${attemptingTeam.score}).`);
    sound.play('correct');
    
    state.completedQuestions.push(q.id);
    state.activeQuestion = null;
    
    state.currentSelectorIndex = (state.originalSelectorIndex + 1) % state.teams.length;
    saveState();
    checkGameWin();
  } else {
    attemptingTeam.score += value;
    logEvent(`Team "${attemptingTeam.name}" answered INCORRECTLY. Score increased by ${value} (New Score: ${attemptingTeam.score}).`);
    sound.play('incorrect');
    
    if (!state.passedTeams.includes(attemptingTeam.id)) {
      state.passedTeams.push(attemptingTeam.id);
    }
    saveState();
  }
}

function passQuestion() {
  if (!state.activeQuestion) return { success: false, error: "No active question." };
  
  let nextAttemptIndex = state.currentAttemptIndex;
  let loops = 0;
  let found = false;

  while (loops < state.teams.length) {
    nextAttemptIndex = (nextAttemptIndex + 1) % state.teams.length;
    const nextTeam = state.teams[nextAttemptIndex];
    
    if (!state.passedTeams.includes(nextTeam.id)) {
      found = true;
      break;
    }
    loops++;
  }

  if (found) {
    state.currentAttemptIndex = nextAttemptIndex;
    state.passedTeams.push(state.teams[nextAttemptIndex].id);
    logEvent(`Question passed to Team "${state.teams[nextAttemptIndex].name}".`);
    sound.play('click');
    startTimer();
    saveState();
    return { success: true };
  } else {
    logEvent(`Question expired. No teams were able to answer.`);
    state.completedQuestions.push(state.activeQuestion.id);
    state.activeQuestion = null;
    
    state.currentSelectorIndex = (state.originalSelectorIndex + 1) % state.teams.length;
    saveState();
    return { success: true, finished: true };
  }
}

function discardQuestion() {
  if (!state.activeQuestion) return;
  logEvent(`Question discarded.`);
  state.completedQuestions.push(state.activeQuestion.id);
  state.activeQuestion = null;
  state.currentSelectorIndex = (state.originalSelectorIndex + 1) % state.teams.length;
  stopTimer();
  saveState();
}

// --- TIMER OPERATIONS ---

function startTimer() {
  stopTimer();
  state.timerRemaining = state.timerDuration;
  updateTimerUI();
  
  state.timerInterval = setInterval(() => {
    state.timerRemaining--;
    updateTimerUI();
    
    if (state.timerRemaining > 0 && state.timerRemaining <= 5) {
      sound.play('tick');
    }
    
    if (state.timerRemaining <= 0) {
      stopTimer();
      sound.play('timeup');
      logEvent(`Time expired for Team "${state.teams[state.currentAttemptIndex].name}".`);
      
      const timerInd = document.getElementById('timer-indicator');
      if (timerInd) {
        timerInd.classList.add('expired');
      }
    }
  }, 1000);
}

function stopTimer() {
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
}

// --- ADMIN CONTROLS ---

function adjustTeamScore(teamId, delta) {
  const team = state.teams.find(t => t.id === teamId);
  if (!team) return { success: false, error: "Team not found." };
  
  const oldScore = team.score;
  team.score = Math.max(0, team.score + delta);
  logEvent(`Admin adjusted "${team.name}" score by ${delta >= 0 ? '+' : ''}${delta} (from ${oldScore} to ${team.score}).`);
  saveState();
  return { success: true };
}

function resetGameEntirely() {
  state.gameStarted = false;
  state.teams = [];
  state.currentSelectorIndex = 0;
  state.currentAttemptIndex = 0;
  state.activeQuestion = null;
  state.completedQuestions = [];
  state.gameHistory = [];
  state.questions = [...DEFAULT_QUESTIONS];
  state.passedTeams = [];
  stopTimer();
  logEvent("Quiz event reset. Roster cleared.");
  saveState();
}

function checkGameWin() {
  const winners = state.teams.filter(t => t.score === 0);
  if (winners.length > 0) {
    sound.play('win');
    const winnerNames = winners.map(w => w.name).join(', ');
    logEvent(`🏆 CONGRATULATIONS! Team(s) ${winnerNames} reached EXACTLY 0 points and won the quiz!`);
    showWinnerAnnouncement(winners);
  }
}

// --- DOM RENDERERS ---

function updateScreens() {
  const regScreen = document.getElementById('register-screen');
  const quizScreen = document.getElementById('quiz-screen');
  
  if (!regScreen || !quizScreen) return;

  if (state.gameStarted) {
    regScreen.classList.remove('active');
    quizScreen.classList.add('active');
    renderQuizBoard();
    renderLeaderboard();
    renderAdminTeams();
    updateTurnBanner();
  } else {
    regScreen.classList.add('active');
    quizScreen.classList.remove('active');
    renderRegisterScreen();
  }
}

function renderRegisterScreen() {
  const container = document.getElementById('registered-teams-list');
  if (!container) return;

  if (state.teams.length === 0) {
    container.innerHTML = `<div class="text-center text-secondary" style="padding: 40px 0;">No teams registered yet.</div>`;
    return;
  }

  container.innerHTML = state.teams.map((team, idx) => `
    <div class="registered-team-card">
      <div class="reg-team-info">
        <h4>${idx + 1}. ${escapeHtml(team.name)}</h4>
        <p>${team.members.length > 0 ? escapeHtml(team.members.join(', ')) : 'Individual Participant'}</p>
      </div>
      <button class="btn btn-danger btn-circle" onclick="handleDeleteTeam('${team.id}')">✕</button>
    </div>
  `).join('');
}

function renderQuizBoard() {
  const grid = document.getElementById('quiz-board-grid');
  if (!grid) return;
  grid.innerHTML = '';
  
  const categories = ["Tech", "Sports", "Rajagiri", "Entertainment"];
  const points = [20, 40, 60, 80];

  categories.forEach(cat => {
    const header = document.createElement('div');
    header.className = 'category-header-cell';
    header.innerHTML = `<span class="category-name">${cat}</span>`;
    grid.appendChild(header);
  });

  points.forEach(pt => {
    categories.forEach(cat => {
      const q = state.questions.find(item => item.category === cat && item.points === pt);
      if (!q) return;
      const cell = document.createElement('div');
      const isCompleted = state.completedQuestions.includes(q.id);
      
      cell.className = `question-cell ${isCompleted ? 'completed' : ''}`;
      cell.innerHTML = `<span class="points-val">${pt}</span>`;
      
      if (!isCompleted) {
        cell.addEventListener('click', () => handleSelectQuestion(cat, pt));
      }
      grid.appendChild(cell);
    });
  });
}

function renderLeaderboard() {
  const list = document.getElementById('leaderboard-list');
  if (!list) return;

  if (state.teams.length === 0) {
    list.innerHTML = `<div class="text-center text-secondary">No teams.</div>`;
    return;
  }

  const sorted = [...state.teams].sort((a, b) => a.score - b.score);
  
  list.innerHTML = sorted.map((team, idx) => {
    const isSelector = state.gameStarted && (state.teams[state.currentSelectorIndex]?.id === team.id);
    const rank = idx + 1;
    let scoreClass = '';
    if (team.score <= 300) scoreClass = 'score-green';
    
    return `
      <div class="leaderboard-item rank-${rank > 3 ? 'other' : rank} ${isSelector ? 'active-selector-team' : ''}">
        <div class="rank-badge">${rank}</div>
        <div class="team-details">
          <span class="team-name-lbl">${escapeHtml(team.name)}</span>
          <span class="team-members-lbl" title="${escapeHtml(team.members.join(', '))}">
            ${team.members.length > 0 ? escapeHtml(team.members.join(', ')) : 'Individual'}
          </span>
        </div>
        <div class="team-score-lbl ${scoreClass}">${team.score}</div>
      </div>
    `;
  }).join('');
}

function updateTurnBanner() {
  const bannerTeam = document.getElementById('active-turn-team-name');
  const bannerLbl = document.getElementById('active-turn-selector-lbl');
  
  if (!bannerTeam || !bannerLbl) return;

  if (state.teams.length > 0 && state.teams[state.currentSelectorIndex]) {
    bannerTeam.innerText = state.teams[state.currentSelectorIndex].name;
    bannerLbl.innerText = "Choosing Question...";
    bannerLbl.style.borderColor = "var(--accent-cyan)";
    bannerLbl.style.color = "var(--accent-cyan)";
  }
}

function renderAdminTeams() {
  const container = document.getElementById('admin-teams-list');
  if (!container) return;

  if (state.teams.length === 0) {
    container.innerHTML = `<p class="text-secondary text-center">No registered teams.</p>`;
    return;
  }

  container.innerHTML = state.teams.map(team => `
    <div class="admin-team-row">
      <span class="outfit-font" style="font-weight:600; max-width: 140px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
        ${escapeHtml(team.name)} (${team.score} pts)
      </span>
      <div class="admin-team-actions">
        <input type="number" id="override-input-${team.id}" placeholder="Pts" style="width: 60px;">
        <button class="btn btn-secondary" style="padding: 4px 8px; font-size: 0.8rem;" onclick="handleAdminAdjust('${team.id}', -1)">-</button>
        <button class="btn btn-primary" style="padding: 4px 8px; font-size: 0.8rem;" onclick="handleAdminAdjust('${team.id}', 1)">+</button>
        <button class="btn btn-danger btn-circle" style="width: 28px; height: 28px; font-size: 0.75rem;" onclick="handleAdminRemoveTeam('${team.id}')">✕</button>
      </div>
    </div>
  `).join('');
}

function renderHistory() {
  const container = document.getElementById('admin-history-log');
  if (!container) return;

  if (state.gameHistory.length === 0) {
    container.innerHTML = `<div class="text-secondary">No history log yet.</div>`;
    return;
  }
  container.innerHTML = state.gameHistory.map(log => `
    <div class="history-item">${escapeHtml(log)}</div>
  `).join('');
}

function updateTimerUI() {
  const timerLabel = document.getElementById('timer-indicator');
  const timerCircle = document.getElementById('timer-ring-circle');
  if (!timerLabel) return;
  timerLabel.innerText = state.timerRemaining;
  
  if (timerCircle) {
    const radius = 26;
    const circumference = 2 * Math.PI * radius; // 163.36
    const dashoffset = circumference - (state.timerRemaining / state.timerDuration) * circumference;
    timerCircle.style.strokeDashoffset = dashoffset;
    
    // Smooth transitions
    if (state.timerRemaining > 15) {
      timerCircle.style.stroke = "var(--accent-cyan)";
      timerLabel.style.color = "var(--accent-cyan)";
    } else if (state.timerRemaining > 5) {
      timerCircle.style.stroke = "var(--accent-gold)";
      timerLabel.style.color = "var(--accent-gold)";
    } else {
      timerCircle.style.stroke = "var(--accent-red)";
      timerLabel.style.color = "var(--accent-red)";
    }
  }
  
  if (state.timerRemaining <= 5) {
    timerLabel.classList.add('expired');
  } else {
    timerLabel.classList.remove('expired');
  }
}

// --- ACTIVE MODAL UTILITIES ---

function showActiveQuestionModal() {
  if (!state.activeQuestion) return;
  const q = state.activeQuestion;
  
  const modalCat = document.getElementById('modal-category');
  const modalPts = document.getElementById('modal-points');
  const modalQText = document.getElementById('modal-question-text');
  if (modalCat) modalCat.innerText = q.category;
  
  if (modalPts) {
    modalPts.innerText = state.doubleDown 
      ? `${q.points * 2} Points (Doubled! 🔥)` 
      : `${q.points} Points`;
  }
  
  if (modalQText) modalQText.innerText = q.question;
  
  const hintText = document.getElementById('modal-hint-text');
  if (hintText) {
    hintText.innerText = `Hint: ${q.hint}`;
    hintText.classList.remove('active');
  }
  
  const ansText = document.getElementById('modal-answer-text');
  if (ansText) {
    ansText.innerText = q.answer;
    ansText.classList.remove('active');
  }
  
  const revealBtn = document.getElementById('btn-reveal-answer');
  if (revealBtn) revealBtn.style.display = 'block';
  
  const attemptingTeam = state.teams[state.currentAttemptIndex];
  const modalTeam = document.getElementById('modal-attempting-team');
  if (modalTeam && attemptingTeam) modalTeam.innerText = attemptingTeam.name;
  
  const passBtn = document.getElementById('btn-pass');
  if (passBtn) {
    const otherTeamsLeft = state.teams.some(t => !state.passedTeams.includes(t.id));
    passBtn.style.display = otherTeamsLeft ? 'block' : 'none';
  }

  // Double Down configuration
  const ddBtn = document.getElementById('btn-double-down');
  const ddBadge = document.getElementById('badge-double-down');
  const isOriginalSelector = (state.currentAttemptIndex === state.originalSelectorIndex);
  
  if (ddBtn && ddBadge) {
    if (state.doubleDown) {
      ddBtn.style.display = 'none';
      ddBadge.style.display = 'inline-block';
    } else if (isOriginalSelector) {
      ddBtn.style.display = 'inline-block';
      ddBadge.style.display = 'none';
    } else {
      ddBtn.style.display = 'none';
      ddBadge.style.display = 'none';
    }
  }

  // Auto-Validate and MCQ configurations
  const mcqContainer = document.getElementById('mcq-options-container');
  const typedGroup = document.getElementById('typed-answer-group');
  const correctBtn = document.getElementById('btn-correct');
  const incorrectBtn = document.getElementById('btn-incorrect');
  const answerInput = document.getElementById('modal-answer-input');

  if (state.useMCQ && q.options) {
    if (mcqContainer) {
      mcqContainer.style.display = 'grid';
      mcqContainer.innerHTML = q.options.map((opt, index) => {
        const letters = ['A', 'B', 'C', 'D'];
        const isSelected = state.selectedMCQOptions.includes(opt);
        return `
          <button class="mcq-option-btn" ${isSelected ? 'disabled' : ''} onclick="handleSelectMCQOption('${escapeHtml(opt)}')">
            <span class="mcq-option-letter">${letters[index]}</span>
            <span>${escapeHtml(opt)}</span>
          </button>
        `;
      }).join('');
    }
    if (typedGroup) typedGroup.style.display = 'none';
    if (correctBtn) correctBtn.style.display = 'none';
    if (incorrectBtn) incorrectBtn.style.display = 'none';
  } else {
    if (mcqContainer) mcqContainer.style.display = 'none';
    
    if (state.autoValidate) {
      if (typedGroup) typedGroup.style.display = 'flex';
      if (correctBtn) correctBtn.style.display = 'none';
      if (incorrectBtn) incorrectBtn.style.display = 'none';
      if (answerInput) {
        answerInput.value = '';
        setTimeout(() => answerInput.focus(), 100);
      }
    } else {
      if (typedGroup) typedGroup.style.display = 'none';
      if (correctBtn) correctBtn.style.display = 'block';
      if (incorrectBtn) incorrectBtn.style.display = 'block';
    }
  }

  const closeBtn = document.getElementById('btn-close-question');
  const discardBtn = document.getElementById('btn-discard');
  if (closeBtn) closeBtn.style.display = 'none';
  if (discardBtn) discardBtn.style.display = 'block';

  const qModal = document.getElementById('question-modal');
  if (qModal) qModal.classList.add('active');
}

function closeActiveQuestionModal() {
  const qModal = document.getElementById('question-modal');
  if (qModal) qModal.classList.remove('active');
}

function showWinnerAnnouncement(winners) {
  const names = winners.map(w => w.name).join(', ');
  const winnerNamesEl = document.getElementById('winner-names');
  if (winnerNamesEl) winnerNamesEl.innerText = names;
  const winModal = document.getElementById('winner-modal');
  if (winModal) winModal.classList.add('active');
}

// --- STATE-BOUND ACTION HANDLERS ---

function handleAddTeam() {
  const nameInput = document.getElementById('reg-team-name');
  const membersInput = document.getElementById('reg-team-members');
  if (!nameInput || !membersInput) return;
  
  const res = addTeam(nameInput.value, membersInput.value);
  if (res.success) {
    nameInput.value = '';
    membersInput.value = '';
    sound.play('click');
    renderRegisterScreen();
  } else {
    alert(res.error);
  }
}

function handleDeleteTeam(teamId) {
  if (confirm("Are you sure you want to delete this team?")) {
    removeTeam(teamId);
    sound.play('click');
    renderRegisterScreen();
  }
}

function handleAutoGroup() {
  const textarea = document.getElementById('bulk-participants');
  if (!textarea) return;
  const res = autoGroupParticipants(textarea.value);
  if (res.success) {
    textarea.value = '';
    sound.play('click');
    renderRegisterScreen();
  } else {
    alert(res.error);
  }
}

function handleStartQuiz() {
  const res = startGame();
  if (res.success) {
    sound.play('win');
    updateScreens();
  } else {
    alert(res.error);
  }
}

function handleSelectQuestion(category, points) {
  sound.play('click');
  const res = selectQuestion(category, points);
  if (res.success) {
    showActiveQuestionModal();
    renderQuizBoard();
    renderLeaderboard();
  } else {
    alert(res.error);
  }
}

function handleRevealAnswer() {
  if (state.activeQuestion) {
    // Check if some teams have not attempted it yet
    const otherTeamsLeft = state.teams.some(t => !state.passedTeams.includes(t.id));
    if (otherTeamsLeft) {
      const confirmReveal = confirm("⚠️ WARNING: Revealing the answer will end the question and prevent further attempts. Reveal anyway?");
      if (!confirmReveal) return;
    }
    
    // Log lock event and save
    logEvent(`Answer revealed by coordinator. Question locked.`);
    state.completedQuestions.push(state.activeQuestion.id);
    state.activeQuestion = null;
    state.currentSelectorIndex = (state.originalSelectorIndex + 1) % state.teams.length;
    stopTimer();
    saveState();
  }

  sound.play('click');
  const ansText = document.getElementById('modal-answer-text');
  const hintText = document.getElementById('modal-hint-text');
  const revealBtn = document.getElementById('btn-reveal-answer');
  if (ansText) ansText.classList.add('active');
  if (hintText) hintText.classList.add('active');
  if (revealBtn) revealBtn.style.display = 'none';

  // Hide inputs and option grids
  const mcqContainer = document.getElementById('mcq-options-container');
  const typedGroup = document.getElementById('typed-answer-group');
  if (mcqContainer) mcqContainer.style.display = 'none';
  if (typedGroup) typedGroup.style.display = 'none';

  // Swap action buttons to show Close button
  const closeBtn = document.getElementById('btn-close-question');
  const correctBtn = document.getElementById('btn-correct');
  const incorrectBtn = document.getElementById('btn-incorrect');
  const passBtn = document.getElementById('btn-pass');
  const discardBtn = document.getElementById('btn-discard');
  const ddBtn = document.getElementById('btn-double-down');
  
  if (closeBtn) closeBtn.style.display = 'block';
  if (correctBtn) correctBtn.style.display = 'none';
  if (incorrectBtn) incorrectBtn.style.display = 'none';
  if (passBtn) passBtn.style.display = 'none';
  if (discardBtn) discardBtn.style.display = 'none';
  if (ddBtn) ddBtn.style.display = 'none';
}

function handleResolveCorrect() {
  resolveAnswer(true);
  closeActiveQuestionModal();
  renderQuizBoard();
  renderLeaderboard();
  renderAdminTeams();
  updateTurnBanner();
}

function handleResolveIncorrect() {
  resolveAnswer(false);
  
  renderLeaderboard();
  renderAdminTeams();
  
  const otherTeamsLeft = state.teams.some(t => !state.passedTeams.includes(t.id));
  if (otherTeamsLeft) {
    handlePassQuestion();
  } else {
    logEvent(`All teams failed or passed. Question is closed.`);
    state.completedQuestions.push(state.activeQuestion.id);
    state.activeQuestion = null;
    
    state.currentSelectorIndex = (state.originalSelectorIndex + 1) % state.teams.length;
    saveState();
    
    // Auto-reveal the answer
    const ansText = document.getElementById('modal-answer-text');
    const hintText = document.getElementById('modal-hint-text');
    const revealBtn = document.getElementById('btn-reveal-answer');
    if (ansText) ansText.classList.add('active');
    if (hintText) hintText.classList.add('active');
    if (revealBtn) revealBtn.style.display = 'none';
    
    // Hide input options
    const mcqContainer = document.getElementById('mcq-options-container');
    const typedGroup = document.getElementById('typed-answer-group');
    if (mcqContainer) mcqContainer.style.display = 'none';
    if (typedGroup) typedGroup.style.display = 'none';
    
    // Swap action buttons to show Close button
    const closeBtn = document.getElementById('btn-close-question');
    const correctBtn = document.getElementById('btn-correct');
    const incorrectBtn = document.getElementById('btn-incorrect');
    const passBtn = document.getElementById('btn-pass');
    const discardBtn = document.getElementById('btn-discard');
    
    if (closeBtn) closeBtn.style.display = 'block';
    if (correctBtn) correctBtn.style.display = 'none';
    if (incorrectBtn) incorrectBtn.style.display = 'none';
    if (passBtn) passBtn.style.display = 'none';
    if (discardBtn) discardBtn.style.display = 'none';
    
    sound.play('timeup');
    
    renderQuizBoard();
    renderLeaderboard();
    updateTurnBanner();
  }
}

function handlePassQuestion() {
  const res = passQuestion();
  if (res.success) {
    if (res.finished) {
      closeActiveQuestionModal();
      renderQuizBoard();
      updateTurnBanner();
    } else {
      showActiveQuestionModal();
    }
    renderLeaderboard();
  } else {
    alert(res.error);
  }
}

function handleDiscardQuestion() {
  if (confirm("Discard this question? No team will be penalized or rewarded, and the turn will advance.")) {
    discardQuestion();
    closeActiveQuestionModal();
    renderQuizBoard();
    renderLeaderboard();
    updateTurnBanner();
    sound.play('click');
  }
}

function handleSelectMCQOption(chosenOption) {
  if (!state.activeQuestion) return;
  const q = state.activeQuestion;
  
  if (chosenOption === q.answer) {
    alert("✨ CORRECT ANSWER! ✨");
    handleResolveCorrect();
  } else {
    alert("❌ INCORRECT! Points added. Passing turn...");
    state.selectedMCQOptions.push(chosenOption);
    renderMCQOptionsState();
    handleResolveIncorrect();
  }
}

function renderMCQOptionsState() {
  const container = document.getElementById('mcq-options-container');
  if (!container || !state.activeQuestion) return;
  const buttons = container.querySelectorAll('.mcq-option-btn');
  buttons.forEach(btn => {
    const textSpan = btn.querySelector('span:nth-child(2)');
    if (textSpan && state.selectedMCQOptions.includes(textSpan.innerText)) {
      btn.disabled = true;
    }
  });
}

function checkAnswerMatches(typed, correct) {
  const clean = (s) => s.toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"']/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const t = clean(typed);
  const c = clean(correct);
  if (t === c) return true;
  if (t.length >= 3 && (c.includes(t) || t.includes(c))) return true;
  return false;
}

function handleTypedAnswerSubmit() {
  if (!state.activeQuestion) return;
  const input = document.getElementById('modal-answer-input');
  if (!input) return;
  const val = input.value.trim();
  if (!val) {
    alert("Please type an answer first.");
    return;
  }
  
  const correct = state.activeQuestion.answer;
  if (checkAnswerMatches(val, correct)) {
    alert("✨ CORRECT ANSWER! ✨");
    handleResolveCorrect();
  } else {
    alert("❌ INCORRECT! Points added. Passing turn...");
    handleResolveIncorrect();
  }
}

function handleDoubleDownAction() {
  if (!state.activeQuestion) return;
  state.doubleDown = true;
  
  // Play retro chime and raise stakes
  sound.play('win');
  logEvent(`🔥 Team "${state.teams[state.originalSelectorIndex].name}" DOUBLED DOWN on ${state.activeQuestion.category} for ${state.activeQuestion.points} points! Stakes raised to ${state.activeQuestion.points * 2} points!`);
  
  // UI Updates inside modal
  const ddBtn = document.getElementById('btn-double-down');
  const ddBadge = document.getElementById('badge-double-down');
  const modalPts = document.getElementById('modal-points');
  
  if (ddBtn) ddBtn.style.display = 'none';
  if (ddBadge) ddBadge.style.display = 'inline-block';
  if (modalPts) modalPts.innerText = `${state.activeQuestion.points * 2} Points (Doubled! 🔥)`;
  
  saveState();
}

function handleDownloadTemplate() {
  const template = [
    {
      id: "custom_tech_20",
      category: "Tech",
      points: 20,
      question: "What is the primary brain of a computer?",
      options: ["CPU", "GPU", "RAM", "HDD"],
      answer: "CPU",
      hint: "It stands for Central Processing Unit."
    },
    {
      id: "custom_sports_20",
      category: "Sports",
      points: 20,
      question: "How many players are on the field in baseball?",
      options: ["9", "11", "7", "5"],
      answer: "9",
      hint: "It is the same number of innings in a standard game."
    }
  ];
  
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(template, null, 2));
  const dlAnchorElem = document.createElement('a');
  dlAnchorElem.setAttribute("href", dataStr);
  dlAnchorElem.setAttribute("download", "quiz_template.json");
  dlAnchorElem.click();
}

function handleCustomQuestionsUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const customQs = JSON.parse(e.target.result);
      if (!Array.isArray(customQs)) throw new Error("JSON must be a questions array.");
      
      const requiredKeys = ['id', 'category', 'points', 'question', 'options', 'answer', 'hint'];
      const categories = ["Tech", "Sports", "Rajagiri", "Entertainment"];
      const pointsTiers = [20, 40, 60, 80];
      
      customQs.forEach((q, idx) => {
        requiredKeys.forEach(k => {
          if (q[k] === undefined) throw new Error(`Question at index ${idx} is missing field: ${k}`);
        });
        if (!categories.includes(q.category)) throw new Error(`Question at index ${idx} has invalid category: ${q.category}. Must be one of Tech, Sports, Rajagiri, Entertainment.`);
        if (!pointsTiers.includes(q.points)) throw new Error(`Question at index ${idx} has invalid points tier: ${q.points}. Must be one of 20, 40, 60, 80.`);
        if (!Array.isArray(q.options) || q.options.length !== 4) throw new Error(`Question at index ${idx} must have exactly 4 multiple choice options.`);
      });
      
      state.questions = customQs;
      state.completedQuestions = [];
      state.activeQuestion = null;
      saveState();
      
      alert(`🎉 Custom Question Set Uploaded Successfully! ${customQs.length} questions loaded. Game board reset.`);
      logEvent(`Admin uploaded custom question set containing ${customQs.length} items.`);
      
      renderQuizBoard();
      
    } catch (err) {
      alert("❌ UPLOAD FAILED!\nError details: " + err.message);
    }
  };
  reader.readAsText(file);
}

function handleExportCSVReport() {
  if (state.teams.length === 0) {
    alert("No registered teams to export.");
    return;
  }
  
  const sorted = [...state.teams].sort((a, b) => a.score - b.score);
  
  let csv = "0' Points Quiz Event Report\n";
  csv += "Generated on: " + new Date().toLocaleString() + "\n\n";
  
  csv += "FINAL STANDINGS\n";
  csv += "Rank,Team Name,Members,Score\n";
  sorted.forEach((t, idx) => {
    const membersStr = t.members.join(' | ');
    csv += `${idx + 1},"${t.name.replace(/"/g, '""')}","${membersStr.replace(/"/g, '""')}",${t.score}\n`;
  });
  
  csv += "\nEVENT ACTIVITY LOG TIMELINE\n";
  csv += "Timeline Logs\n";
  state.gameHistory.forEach(log => {
    csv += `"${log.replace(/"/g, '""')}"\n`;
  });
  
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const dlAnchor = document.createElement('a');
  dlAnchor.setAttribute("href", url);
  dlAnchor.setAttribute("download", "quiz_game_report.csv");
  dlAnchor.style.visibility = 'hidden';
  document.body.appendChild(dlAnchor);
  dlAnchor.click();
  document.body.removeChild(dlAnchor);
}

function handleAdminAdjust(teamId, direction) {
  const input = document.getElementById(`override-input-${teamId}`);
  if (!input) return;
  const val = parseInt(input.value);
  if (isNaN(val) || val <= 0) {
    alert("Please enter a valid positive number of points to offset.");
    return;
  }
  
  const delta = val * direction;
  adjustTeamScore(teamId, delta);
  input.value = '';
  sound.play('click');
  
  renderLeaderboard();
  renderAdminTeams();
  checkGameWin();
}

function handleAdminRemoveTeam(teamId) {
  if (confirm("Remove this team mid-game? All their scores will be lost!")) {
    removeTeam(teamId);
    sound.play('click');
    renderLeaderboard();
    renderAdminTeams();
    updateTurnBanner();
  }
}

function handleResetGame() {
  if (confirm("⚠️ WARNING: This will completely reset the game state, clear ALL teams, and return to the registration screen. Proceed?")) {
    resetGameEntirely();
    sound.play('incorrect');
    
    const adminDrawer = document.getElementById('admin-drawer');
    if (adminDrawer) adminDrawer.classList.remove('open');
    closeActiveQuestionModal();
    const winModal = document.getElementById('winner-modal');
    if (winModal) winModal.classList.remove('active');
    
    updateScreens();
  }
}

function handleWinnerRestart() {
  resetGameEntirely();
  const winModal = document.getElementById('winner-modal');
  if (winModal) winModal.classList.remove('active');
  updateScreens();
}

// --- HELPER WRAPPERS ---

function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// --- INITIALIZATION & BINDING ---

document.addEventListener('DOMContentLoaded', () => {
  loadState();

  const mcqSwitch = document.getElementById('mcq-switch');
  const autoSwitch = document.getElementById('autovalidate-switch');

  if (mcqSwitch) {
    mcqSwitch.checked = state.useMCQ;
    mcqSwitch.addEventListener('change', (e) => {
      state.useMCQ = e.target.checked;
      if (state.useMCQ) {
        state.autoValidate = false;
        if (autoSwitch) autoSwitch.checked = false;
      }
      saveState();
      logEvent(`MCQ Mode toggled to: ${state.useMCQ}`);
    });
  }

  if (autoSwitch) {
    autoSwitch.checked = state.autoValidate;
    autoSwitch.addEventListener('change', (e) => {
      state.autoValidate = e.target.checked;
      if (state.autoValidate) {
        state.useMCQ = false;
        if (mcqSwitch) mcqSwitch.checked = false;
      }
      saveState();
      logEvent(`Auto-Verify mode toggled to: ${state.autoValidate}`);
    });
  }

  // Answer submit button binding
  const submitAnswerBtn = document.getElementById('btn-submit-answer');
  if (submitAnswerBtn) {
    submitAnswerBtn.addEventListener('click', handleTypedAnswerSubmit);
  }

  // Bind Enter key on typed input
  const answerInput = document.getElementById('modal-answer-input');
  if (answerInput) {
    answerInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleTypedAnswerSubmit();
      }
    });
  }
  
  const addTeamBtn = document.getElementById('btn-add-team');
  const autoGroupBtn = document.getElementById('btn-auto-group');
  const startQuizBtn = document.getElementById('btn-start-quiz');
  if (addTeamBtn) addTeamBtn.addEventListener('click', handleAddTeam);
  if (autoGroupBtn) autoGroupBtn.addEventListener('click', handleAutoGroup);
  if (startQuizBtn) startQuizBtn.addEventListener('click', handleStartQuiz);
  
  const revealAnsBtn = document.getElementById('btn-reveal-answer');
  const correctBtn = document.getElementById('btn-correct');
  const incorrectBtn = document.getElementById('btn-incorrect');
  const passBtn = document.getElementById('btn-pass');
  const discardBtn = document.getElementById('btn-discard');
  if (revealAnsBtn) revealAnsBtn.addEventListener('click', handleRevealAnswer);
  if (correctBtn) correctBtn.addEventListener('click', handleResolveCorrect);
  if (incorrectBtn) incorrectBtn.addEventListener('click', handleResolveIncorrect);
  if (passBtn) passBtn.addEventListener('click', handlePassQuestion);
  if (discardBtn) discardBtn.addEventListener('click', handleDiscardQuestion);
  
  const closeQuestionBtn = document.getElementById('btn-close-question');
  if (closeQuestionBtn) {
    closeQuestionBtn.addEventListener('click', () => {
      sound.play('click');
      closeActiveQuestionModal();
      renderQuizBoard();
      renderLeaderboard();
      updateTurnBanner();
    });
  }
  
  const winnerRestartBtn = document.getElementById('btn-winner-restart');
  if (winnerRestartBtn) winnerRestartBtn.addEventListener('click', handleWinnerRestart);
  
  const toggleAdminBtn = document.getElementById('btn-toggle-admin');
  const closeAdminBtn = document.getElementById('btn-close-admin');
  if (toggleAdminBtn) {
    toggleAdminBtn.addEventListener('click', () => {
      sound.play('click');
      const adminDrawer = document.getElementById('admin-drawer');
      if (adminDrawer) adminDrawer.classList.add('open');
    });
  }
  
  if (closeAdminBtn) {
    closeAdminBtn.addEventListener('click', () => {
      sound.play('click');
      const adminDrawer = document.getElementById('admin-drawer');
      if (adminDrawer) adminDrawer.classList.add('open');
      if (adminDrawer) adminDrawer.classList.remove('open');
    });
  }
  
  const resetGameBtn = document.getElementById('btn-reset-game');
  if (resetGameBtn) resetGameBtn.addEventListener('click', handleResetGame);
  
  const audioSwitch = document.getElementById('audio-switch');
  if (audioSwitch) {
    audioSwitch.checked = sound.enabled;
    audioSwitch.addEventListener('change', (e) => {
      sound.enabled = e.target.checked;
    });
  }
    const toggleProjBtn = document.getElementById('btn-toggle-projector');
    if (toggleProjBtn) {
      toggleProjBtn.addEventListener('click', () => {
        sound.play('click');
        document.body.classList.toggle('projector-mode');
        
        const isProjector = document.body.classList.contains('projector-mode');
        toggleProjBtn.innerText = isProjector ? "💻 Laptop View" : "🖥️ Projector View";
      });
    }

    // Bind Premium features triggers
    const ddBtn = document.getElementById('btn-double-down');
    if (ddBtn) ddBtn.addEventListener('click', handleDoubleDownAction);

    const templateBtn = document.getElementById('btn-download-template');
    if (templateBtn) templateBtn.addEventListener('click', handleDownloadTemplate);

    const fileInput = document.getElementById('admin-questions-file');
    if (fileInput) fileInput.addEventListener('change', handleCustomQuestionsUpload);

    const exportBtn = document.getElementById('btn-export-report');
    if (exportBtn) exportBtn.addEventListener('click', handleExportCSVReport);
  
  document.addEventListener('keydown', (e) => {
    if (state.activeQuestion) {
      const qModal = document.getElementById('question-modal');
      if (qModal && qModal.classList.contains('active')) {
        const activeElement = document.activeElement;
        if (activeElement && (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA')) {
          return;
        }
        
        const key = e.key.toLowerCase();
        if (e.code === 'Space' || key === ' ') {
          e.preventDefault();
          const modalAnsText = document.getElementById('modal-answer-text');
          if (modalAnsText && !modalAnsText.classList.contains('active')) {
            handleRevealAnswer();
          }
        } else if (key === 'c') {
          handleResolveCorrect();
        } else if (key === 'i') {
          handleResolveIncorrect();
        } else if (key === 'p') {
          const passButton = document.getElementById('btn-pass');
          if (passButton && passButton.style.display !== 'none') {
            handlePassQuestion();
          }
        } else if (key === 'escape') {
          handleDiscardQuestion();
        }
      }
    }
  });

  updateScreens();
});
