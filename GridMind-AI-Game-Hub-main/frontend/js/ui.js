/**
 * ui.js
 * Handles all direct DOM manipulation, animations, and sound effects.
 * It imports the current state to render it, but does not modify state logic.
 */
import { state } from "./gameLogic.js";

// DOM Elements
const elements = {
    boardDiv: document.getElementById("board"),
    turnIndicator: document.getElementById("turnIndicator"),
    thinkingLoader: document.getElementById("thinkingLoader"),
    popup: document.getElementById("popup"),
    resultText: document.getElementById("resultText"),
    playerScoreText: document.getElementById("playerScore"),
    aiScoreText: document.getElementById("aiScore"),
    themeToggle: document.getElementById("themeToggle"),
    restartBtn: document.getElementById("restartBtn"),
    newGameBtn: document.getElementById("newGameBtn"),
    playAgainBtn: document.getElementById("playAgainBtn"),
    menuScreen: document.getElementById("menuScreen"),
    gameScreen: document.getElementById("gameScreen"),
    openTttBtn: document.getElementById("openTttBtn"),
    openC4Btn: document.getElementById("openC4Btn"),
    backToMenuBtn: document.getElementById("backToMenuBtn"),
    gameTitle: document.getElementById("gameTitle"),
    playerLabel: document.getElementById("playerLabel"),
    aiLabel: document.getElementById("aiLabel")
};

/**
 * Updates the turn indicator text and thinking loader visibility
 */
export function setTurnStatus(text, isThinking = false) {
    elements.turnIndicator.innerText = text;
    elements.thinkingLoader.classList.toggle("hidden", !isThinking);
}

/**
 * Plays a simple beep/bloop sound using Web Audio API
 */
export function playSound(type) {
    if (!state.soundEnabled) return;
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type === "win" ? "triangle" : "sine";
        osc.frequency.value = type === "move" ? 420 : type === "lose" ? 180 : 620;
        gain.gain.value = 0.05;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.08);
    } catch (_) {
        state.soundEnabled = false;
    }
}

/**
 * Completely re-renders the game board grid in the DOM.
 * Applies specific styling and animations based on the current state.
 * @param {Function} onCellClick - Callback triggered when a cell is clicked
 */
export function drawBoard(onCellClick) {
    elements.boardDiv.className = "";
    elements.boardDiv.classList.add(state.currentGame === "connect4" ? "board-connect4" : "board-ttt");

    const expectedCells = state.board.length;

    // Only recreate DOM if cell count doesn't match
    if (elements.boardDiv.children.length !== expectedCells) {
        elements.boardDiv.innerHTML = "";
        for (let i = 0; i < expectedCells; i++) {
            const btn = document.createElement("button");
            btn.className = "cell";
            btn.onclick = () => onCellClick(i);
            elements.boardDiv.appendChild(btn);
        }
    }

    const cells = elements.boardDiv.children;

    for (let i = 0; i < expectedCells; i++) {
        const btn = cells[i];
        
        // Reset all dynamic classes explicitly to remove old highlights/animations
        btn.className = "cell";
        btn.innerText = "";

        if (state.currentGame === "connect4") {
            if (state.board[i] === "X") btn.classList.add("player1");
            if (state.board[i] === "O") btn.classList.add("player2");
        } else {
            btn.innerText = state.board[i] !== "_" ? state.board[i] : "";
            if (state.board[i] === "X") btn.classList.add("x");
            if (state.board[i] === "O") btn.classList.add("o");
        }

        if (state.board[i] !== "_") btn.classList.add("played");
        if (state.winningCells.includes(i)) btn.classList.add("winning");
        
        // Apply "last-move" ONLY to the exactly tracked lastMoveIndex
        if (i === state.lastMoveIndex) {
            btn.classList.add("last-move");
            if (state.currentGame === "connect4") {
                btn.classList.add("falling");
            }
        }
    }
}

/**
 * Shows the result popup overlay
 */
export function showResult(text) {
    elements.resultText.innerText = text;
    elements.popup.style.display = "flex";
    setTurnStatus("Round complete");
    if (text.includes("You Win")) playSound("win");
    if (text.includes("AI Wins")) playSound("lose");
}

/**
 * Hides the result popup
 */
export function hidePopup() {
    elements.popup.style.display = "none";
}

/**
 * Updates the score counters on the screen
 */
export function updateScores() {
    elements.playerScoreText.innerText = String(state.playerScore);
    elements.aiScoreText.innerText = String(state.aiScore);
}

/**
 * Switches the view to the Game screen
 */
export function showGameScreen() {
    elements.gameTitle.innerText = state.currentGame === "connect4" ? "Connect Four" : "Tic-Tac-Toe";
    
    if (state.currentGame === "connect4") {
        elements.playerLabel.innerHTML = '<span class="color-dot red-dot"></span> Player (Red)';
        elements.aiLabel.innerHTML = '<span class="color-dot yellow-dot"></span> AI (Yellow)';
    } else {
        elements.playerLabel.innerHTML = '<span class="color-dot x-dot"></span> Player (X)';
        elements.aiLabel.innerHTML = '<span class="color-dot o-dot"></span> AI (O)';
    }

    elements.menuScreen.classList.remove("active");
    elements.gameScreen.classList.add("active");
}

/**
 * Switches the view back to the Menu screen
 */
export function showMenuScreen() {
    elements.boardDiv.innerHTML = "";
    elements.gameScreen.classList.remove("active");
    elements.menuScreen.classList.add("active");
}

/**
 * Expose elements for setting up listeners in main.js
 */
export { elements };
