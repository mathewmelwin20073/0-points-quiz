// State Verification Script for '0' Points Quiz
// This script mock-executes state changes in app.js and verifies calculations

const fs = require('fs');
const path = require('path');

// Mock browser global environment
global.window = {
  AudioContext: class {},
  webkitAudioContext: class {}
};

global.localStorage = {
  storage: {},
  getItem(key) { return this.storage[key] || null; },
  setItem(key, val) { this.storage[key] = String(val); }
};

const mockElement = {
  classList: {
    add: () => {},
    remove: () => {},
    toggle: () => {},
    contains: () => false
  },
  style: {},
  addEventListener: () => {},
  appendChild: () => {},
  querySelectorAll: () => [],
  innerText: '',
  innerHTML: '',
  value: '',
  checked: false
};

global.document = {
  getElementById: (id) => mockElement,
  createElement: (tag) => mockElement,
  addEventListener: () => {},
  activeElement: null
};

global.alert = (msg) => {
  // console.log(`[MOCK ALERT] ${msg}`);
};

const questionsCode = fs.readFileSync(path.join(__dirname, 'questions.js'), 'utf8');
const appCode = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');

// Combine questions, app logic, and assertions into a single eval block
const testCode = `
// Assertions helper
function assert(condition, message) {
  if (!condition) {
    console.error('❌ FAIL: ' + message);
    process.exit(1);
  } else {
    console.log('✅ PASS: ' + message);
  }
}

console.log("========================================");
console.log("🧪 RUNNING STATE VERIFICATION TESTS...");
console.log("========================================");

// --- TEST CASE 1: TEAM REGISTRATION ---
console.log("\\n--- TEST CASE 1: Team Registration & Auto-Group ---");

let res = addTeam("Binary Beasts", "Alice, Bob, Charlie");
assert(res.success === true, "Should successfully add team 'Binary Beasts'");
assert(state.teams.length === 1, "Should have 1 team in state");
assert(state.teams[0].name === "Binary Beasts", "Registered team name matches");
assert(state.teams[0].members.length === 3, "Registered team member count matches");
assert(state.teams[0].score === 1000, "Starting score must be 1000");

res = addTeam("Too Few", "Alice, Bob");
assert(res.success === false && res.error.includes("between 3 and 4"), "Should reject teams with fewer than 3 members");

res = addTeam("Too Many", "Alice, Bob, Charlie, Dave, Eve");
assert(res.success === false && res.error.includes("between 3 and 4"), "Should reject teams with more than 4 members");

res = autoGroupParticipants("PersonA\\nPersonB\\nPersonC\\nPersonD\\nPersonE\\nPersonF\\nPersonG");
assert(res.success === true, "Auto grouping should succeed with 7 participants");
assert(state.teams.length === 3, "Should now have 3 teams in total");

// --- TEST CASE 2: GAME START & SCORE UPDATES ---
console.log("\\n--- TEST CASE 2: Game Start & Score Calculations ---");

res = startGame();
assert(res.success === true, "Should start game");
assert(state.gameStarted === true, "Game state should be active");
assert(state.teams.every(t => t.score === 1000), "All scores reset to 1000 on startup");
assert(state.currentSelectorIndex === 0, "Selector turn should start at Team 0");

res = selectQuestion("Tech", 20);
assert(res.success === true, "Select Tech 20 should succeed");
assert(state.activeQuestion !== null, "Active question should be set");
assert(state.activeQuestion.points === 20, "Question points value is 20");
assert(state.currentAttemptIndex === 0, "Attempting team should initially be selector team");

const initialScore = state.teams[0].score;
resolveAnswer(true);
assert(state.teams[0].score === initialScore - 20, "Correct answer: score should decrease by 20 (1000 -> 980)");
assert(state.activeQuestion === null, "Active question should clear after correct resolution");
assert(state.completedQuestions.length === 1, "Question should be in completed questions list");
assert(state.currentSelectorIndex === 1, "Next selector turn should be Team 1");

// --- TEST CASE 3: INCORRECT ANSWERS & PASSING ---
console.log("\\n--- TEST CASE 3: Incorrect Answers and Passing Mechanics ---");

res = selectQuestion("Sports", 40);
assert(res.success === true, "Select Sports 40 should succeed");
assert(state.currentAttemptIndex === 1, "Attempt index starts at team 1");

const scoreT1 = state.teams[1].score;
resolveAnswer(false);
assert(state.teams[1].score === scoreT1 + 40, "Incorrect answer: score should increase by 40 (1000 -> 1040)");
assert(state.activeQuestion !== null, "Question stays active for pass phase");
assert(state.passedTeams.includes(state.teams[1].id), "Team 1 added to passed list");

res = passQuestion();
assert(res.success === true, "Passing should succeed");
assert(state.currentAttemptIndex === 2, "Current attempting team should shift to Team 2");

const scoreT2 = state.teams[2].score;
resolveAnswer(false);
assert(state.teams[2].score === scoreT2 + 40, "Incorrect answer on pass: Team 2 score should increase by 40");

res = passQuestion();
assert(res.success === true, "Passing should find Team 0");
assert(state.currentAttemptIndex === 0, "Current attempting team should shift to Team 0");

const scoreT0 = state.teams[0].score;
resolveAnswer(true);
assert(state.teams[0].score === scoreT0 - 40, "Correct answer on pass: Team 0 score should decrease by 40 (980 -> 940)");
assert(state.activeQuestion === null, "Question completes");
assert(state.currentSelectorIndex === 2, "Turn selector advances to original selector + 1");

// --- TEST CASE 4: ADMIN ADJUSTMENTS ---
console.log("\\n--- TEST CASE 4: Admin Controls ---");

const preScore = state.teams[0].score;
adjustTeamScore(state.teams[0].id, -100);
assert(state.teams[0].score === preScore - 100, "Admin manual decrease of 100 points should apply");

adjustTeamScore(state.teams[0].id, 250);
assert(state.teams[0].score === preScore - 100 + 250, "Admin manual increase of 250 points should apply");

// --- TEST CASE 5: AUTO-VALIDATION MECHANICS ---
console.log("\\n--- TEST CASE 5: Auto-Validation & Typing Matching ---");

// Test loose string comparison
assert(checkAnswerMatches("Hypertext Transfer Protocol", "Hypertext Transfer Protocol") === true, "Exact match matches");
assert(checkAnswerMatches("hypertext transfer protocol", "Hypertext Transfer Protocol") === true, "Case-insensitive match matches");
assert(checkAnswerMatches("hypertext transfer protocol!!!", "Hypertext Transfer Protocol") === true, "Punctuation-insensitive match matches");
assert(checkAnswerMatches("Turing", "Alan Turing") === true, "Substring match matches");
assert(checkAnswerMatches("Alan Turing", "Turing") === true, "Reverse substring match matches");
assert(checkAnswerMatches("Wrong Answer", "Alan Turing") === false, "Incorrect guess rejected");

// Test State Auto-validation scoring
state.autoValidate = true;
res = selectQuestion("Sports", 80); // Sports 80 -> "Michael Phelps"
assert(res.success === true, "Select Sports 80 should succeed");

// Simulate typing incorrect answer in modal element
const mockInput = document.getElementById('modal-answer-input');
mockInput.value = "Usain Bolt";

const scoreBeforeSubmit = state.teams[state.currentAttemptIndex].score;
handleTypedAnswerSubmit(); // Should trigger resolveAnswer(false) and pass
assert(state.teams[2].score === scoreBeforeSubmit + 80, "Incorrect typed answer: score increases (+80)");
assert(state.activeQuestion !== null, "Question remains active, passed");

// Simulate typing correct answer on pass (Attempting index is now Team 0 because it rotates)
mockInput.value = "Phelps"; // Loose matching should match "Michael Phelps"
const scoreBeforeSubmitPass = state.teams[state.currentAttemptIndex].score;
handleTypedAnswerSubmit(); // Should trigger resolveAnswer(true)
assert(state.teams[0].score === scoreBeforeSubmitPass - 80, "Correct typed answer on pass: score decreases (-80)");
assert(state.activeQuestion === null, "Question resolves successfully");

// --- TEST CASE 6: MCQ MECHANICS ---
console.log("\\n--- TEST CASE 6: MCQ Layout & Selection ---");

// Set MCQ mode
state.useMCQ = true;
state.autoValidate = false;
res = selectQuestion("Tech", 40); // Tech 40 -> "Alan Turing"
assert(res.success === true, "Select Tech 40 should succeed");
assert(state.activeQuestion !== null, "Active question set");
assert(state.selectedMCQOptions.length === 0, "No options selected yet");

// Choose incorrect option
let currentTeam = state.teams[state.currentAttemptIndex];
let oldScore = currentTeam.score;
handleSelectMCQOption("Charles Babbage"); // Incorrect
assert(currentTeam.score === oldScore + 40, "Incorrect MCQ selection: score increases (+40)");
assert(state.selectedMCQOptions.includes("Charles Babbage"), "Incorrect option tracked in selectedMCQOptions");
assert(state.activeQuestion !== null, "Active question remains open for passing");

// Choose correct option on pass
let nextTeam = state.teams[state.currentAttemptIndex];
let nextOldScore = nextTeam.score;
handleSelectMCQOption("Alan Turing"); // Correct!
assert(nextTeam.score === nextOldScore - 40, "Correct MCQ selection on pass: score decreases (-40)");
assert(state.activeQuestion === null, "Active question resolves");

console.log("\\n========================================");
console.log("🎉 ALL STATE TESTS PASSED SUCCESSFULLY!");
console.log("========================================");
`;


eval(questionsCode + "\n" + appCode + "\n" + testCode);
process.exit(0);
