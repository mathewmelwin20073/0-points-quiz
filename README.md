# 0' Points Quiz – Event Management Application

Welcome to the **0' Points Quiz Application**, a premium, interactive frontend web application developed to digitally host and manage the "0' Points Quiz" event. 

The application streamlines scoring mechanics, turn rotations, team registrations, question passing, and live rankings, providing a smooth experience for coordinators and high readability for spectators via a dedicated **Projector View**.

![0' Points Quiz Dashboard Preview](Screen Recording 2026-07-07 172404)

---

## 🎮 Game Rules & Mechanics

The "0' Points Quiz" is a reverse-jeopardy style event where the goal is to drive your score down rather than increase it.

1. **Starting Point**: Every team starts the game with **1000 points**.
2. **Goal**: The objective is to reach **exactly 0 points** (or get as close to 0 as possible by the end of all rounds).
3. **Turn Choice**: On their turn, a team selects a category and difficulty level from the grid.
4. **Scoring**:
   * **Correct Answer**: Decreases the team's score by the selected point value (e.g., $1000 - 40 = 960$).
   * **Incorrect Answer**: Increases the team's score by the selected point value (e.g., $1000 + 40 = 1040$).
5. **Passing**:
   * If a team answers incorrectly, they receive the penalty (+points) and the question can be **passed** to the next team in rotation.
   * If the passed team answers correctly, their score is decreased. If they answer incorrectly, their score is increased and it continues to pass.
   * If no team answers, the question expires with no further score updates.
6. **Victory**: A team wins immediately if they hit **exactly 0 points**. Otherwise, the team with the lowest score at the end of the game wins.

---

## ⚡ Key Features

* **Interactive Quiz Grid**: A Jeopardy-like $4 \times 4$ board featuring **Tech**, **Sports**, **Rajagiri**, and **Entertainment** categories with difficulty tiers: **20, 40, 60, and 80 points**.
* **Live Dynamic Leaderboard**: Continuously re-ranks teams in real-time, highlighting the top-3 podium finishes and the current team selecting a question.
* **Smart Turn & Pass Rotation**: Automates who picks next and who is currently allowed to answer during passing stages.
* **Audio Synthesis Engine**: Built-in sound effects (correct chimes, buzzers, countdown ticks, and victory arpeggios) synthesized natively through the **Web Audio API**—no internet connection or heavy sound assets required!
* **Projector View Toggle**: Transforms the layout into a high-contrast, magnified view optimized for external displays and beamers.
* **Administrative Control Panel**:
  * Adjust scores manually at any time (supports adding and subtracting points).
  * Add or remove teams mid-game.
  * Real-time monospace activity logs recording every event.
  * Full game reset safety controls.
* **Keyboard Coordinator Shortcuts**: Quick-keys for moderators to manage the game rapidly:
  * `Spacebar`: Reveal Answer
  * `C`: Mark Correct
  * `I`: Mark Incorrect
  * `P`: Pass Question
  * `Esc`: Discard/Cancel Question

---

## 📁 Repository Structure

```
zero-points-quiz/
├── index.html       # Application markup and screen structures
├── style.css        # Premium styles (HSL color theme, dark mode, animations)
├── app.js           # Core state management, sounds, and event handlers
├── questions.js     # Default quiz database
└── README.md        # Setup instructions and rules
```

---

## 🚀 Setup & Launch Instructions

Since the application is developed as a client-side web application, **no installation or local servers are required**.

1. **Clone or Download** the folder to your local machine.
2. **Open index.html** in any modern web browser (Google Chrome, Microsoft Edge, Firefox, or Safari).
3. **Register Teams**: Enter team names and member lists, or paste a list of participant names to automatically split them into teams of 3-4 members.
4. **Start Playing**: Toggle fullscreen (press `F11`) and switch to **Projector View** for the best presentation experience!

---

## ⌨️ Developer Guide & Code Customization

* **Adding Custom Questions**: To modify the question set, open [questions.js](file:///C:/Users/MELWIN/.gemini/antigravity/scratch/zero-points-quiz/questions.js) and update the `DEFAULT_QUESTIONS` array following the same JSON structure.
* **Styling Adjustments**: Custom tokens for gradients, colors, and font-families can be easily tweaked in [style.css](file:///C:/Users/MELWIN/.gemini/antigravity/scratch/zero-points-quiz/style.css) under the `:root` pseudo-class.
