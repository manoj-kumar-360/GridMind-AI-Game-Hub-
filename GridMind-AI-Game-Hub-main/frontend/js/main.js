/**
 * main.js
 * The main entry point for the frontend.
 * Coordinates between game logic, UI interactions, and API communication.
 */
import {
    state,
    getDropIndex,
    buildConnect4Rows,
    buildTttPayload,
    checkWinner,
    checkDraw,
    resetRoundState,
    startNewGame,
    boardDimensions
} from "./gameLogic.js";

import {
    elements,
    setTurnStatus,
    playSound,
    drawBoard,
    showResult,
    hidePopup,
    updateScores,
    showGameScreen,
    showMenuScreen
} from "./ui.js";

import { fetchAIMove } from "./api.js";

/**
 * Utility to wait for a specific duration
 */
function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Handles the logic when a cell is clicked by the player
 * @param {number} index - The index of the clicked cell
 */
async function handleCellClick(index) {
    if (state.gameOver || state.inputLocked) return;

    const { cols } = boardDimensions();
    let moveIndex = index;

    // Connect 4 specific drop logic
    if (state.currentGame === "connect4") {
        const col = index % cols;
        const dropIndex = getDropIndex(col);
        if (dropIndex === null) return;
        moveIndex = dropIndex;
    }

    // Ensure cell is empty
    if (state.board[moveIndex] !== "_") return;

    // --- PLAYER TURN ---
    state.board[moveIndex] = "X";
    state.lastMoveIndex = moveIndex;
    playSound("move");
    // Check Player Win
    if (checkWinner("X")) {
        state.playerScore++;
        state.gameOver = true;
        updateScores();
        drawBoard(handleCellClick);
        setTimeout(() => showResult("🎉 You Win!"), 800);
        return;
    }
    if (checkDraw()) {
        state.gameOver = true;
        drawBoard(handleCellClick);
        setTimeout(() => showResult("Draw!"), 800);
        return;
    }

    drawBoard(handleCellClick);

    // --- AI TURN ---
    setTurnStatus("AI is thinking...", true);
    state.inputLocked = true;

    // Artificial delay to make AI feel human
    await wait(500 + Math.floor(Math.random() * 500));

    const payloadBoard = state.currentGame === "connect4" 
        ? buildConnect4Rows() 
        : buildTttPayload();

    const data = await fetchAIMove(state.currentGame, payloadBoard);

    if (Number.isInteger(data.move)) {
        if (state.currentGame === "connect4") {
            const aiIndex = getDropIndex(data.move);
            if (aiIndex !== null) {
                state.board[aiIndex] = "O";
                state.lastMoveIndex = aiIndex;
            }
        } else if (data.move >= 0 && data.move < 9 && state.board[data.move] === "_") {
            state.board[data.move] = "O";
            state.lastMoveIndex = data.move;
        }
        playSound("move");
    }

    // Check AI Win
    if (checkWinner("O")) {
        state.aiScore++;
        state.gameOver = true;
        updateScores();
        drawBoard(handleCellClick);
        setTimeout(() => showResult("🤖 AI Wins!"), 800);
        return;
    }
    if (checkDraw()) {
        state.gameOver = true;
        drawBoard(handleCellClick);
        setTimeout(() => showResult("Draw!"), 800);
        return;
    }

    drawBoard(handleCellClick);

    state.inputLocked = false;
    setTurnStatus("Your turn", false);
}

/**
 * Resets the current round
 */
function handleResetRound() {
    hidePopup();
    resetRoundState();
    setTurnStatus("Your turn", false);
    drawBoard(handleCellClick);
}

/**
 * Starts a totally new game, resetting scores
 */
function handleNewGame() {
    startNewGame();
    updateScores();
    handleResetRound();
}

/**
 * Navigates from menu to game
 */
function startGame(gameMode) {
    startNewGame(gameMode);
    updateScores();
    showGameScreen();
    handleResetRound();
}

/**
 * Navigates from game back to menu
 */
function backToMenu() {
    hidePopup();
    resetRoundState();
    showMenuScreen();
}

// -------------------- EVENT LISTENERS --------------------

elements.themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("light");
    elements.themeToggle.innerText = document.body.classList.contains("light") ? "☀️" : "🌙";
});

elements.restartBtn.addEventListener("click", handleResetRound);
elements.newGameBtn.addEventListener("click", handleNewGame);
elements.playAgainBtn.addEventListener("click", handleResetRound);

elements.openTttBtn.addEventListener("click", () => startGame("ttt"));
elements.openC4Btn.addEventListener("click", () => startGame("connect4"));
elements.backToMenuBtn.addEventListener("click", backToMenu);

// -------------------- INITIALIZATION --------------------

updateScores();
resetRoundState();
drawBoard(handleCellClick);
setTurnStatus("Choose a game", false);
