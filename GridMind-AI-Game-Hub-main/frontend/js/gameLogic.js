/**
 * gameLogic.js
 * Manages the pure game state and rules (win condition, piece placement, etc.).
 * It does NOT handle any DOM manipulation.
 */

export const state = {
    currentGame: "ttt",
    board: [],
    gameOver: false,
    inputLocked: false,
    playerScore: 0,
    aiScore: 0,
    winningCells: [],
    lastMoveIndex: null,
    soundEnabled: true
};

const tttWins = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

/**
 * Generates an empty board based on the current game format
 */
export function initBoard() {
    state.board = state.currentGame === "connect4" 
        ? new Array(42).fill("_") 
        : new Array(9).fill("_");
}

/**
 * Returns grid dimensions for the active game
 */
export function boardDimensions() {
    return state.currentGame === "connect4" ? { rows: 6, cols: 7 } : { rows: 3, cols: 3 };
}

/**
 * For Connect 4: finds the lowest available slot in the given column.
 * @param {number} col - The column index (0-6)
 * @returns {number|null} - The 1D board index, or null if column is full
 */
export function getDropIndex(col) {
    const { rows, cols } = boardDimensions();
    for (let row = rows - 1; row >= 0; row--) {
        const index = row * cols + col;
        if (state.board[index] === "_") return index;
    }
    return null;
}

/**
 * Formats the flat Connect 4 board into a 2D array format required by the Prolog backend.
 */
export function buildConnect4Rows() {
    const rows = [];
    for (let r = 0; r < 6; r++) {
        const start = r * 7;
        const row = state.board.slice(start, start + 7).map((cell) => cell.toLowerCase());
        rows.push(row);
    }
    return rows;
}

/**
 * Formats the flat Tic-Tac-Toe board for the backend.
 */
export function buildTttPayload() {
    return state.board.map((v) => v.toLowerCase());
}

/**
 * Checks if the given player ('X' or 'O') has won the current game
 * @param {string} player 
 * @returns {boolean}
 */
export function checkWinner(player) {
    if (state.currentGame === "ttt") {
        const winCombo = tttWins.find((c) => c.every((i) => state.board[i] === player));
        if (winCombo) {
            state.winningCells = winCombo;
            return true;
        }
        return false;
    }

    // Connect 4 Win check
    const { rows, cols } = boardDimensions();
    const directions = [
        { dr: 0, dc: 1 },  // horizontal
        { dr: 1, dc: 0 },  // vertical
        { dr: 1, dc: 1 },  // diagonal down-right
        { dr: 1, dc: -1 }  // diagonal down-left
    ];

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const startIndex = row * cols + col;
            if (state.board[startIndex] !== player) continue;

            for (const { dr, dc } of directions) {
                const combo = [startIndex];
                let currentRow = row;
                let currentCol = col;
                let valid = true;

                for (let step = 1; step < 4; step++) {
                    currentRow += dr;
                    currentCol += dc;
                    
                    // Out of bounds
                    if (currentRow < 0 || currentRow >= rows || currentCol < 0 || currentCol >= cols) {
                        valid = false;
                        break;
                    }
                    
                    const nextIndex = currentRow * cols + currentCol;
                    if (state.board[nextIndex] !== player) {
                        valid = false;
                        break;
                    }
                    combo.push(nextIndex);
                }

                if (valid && combo.length === 4) {
                    state.winningCells = combo;
                    return true;
                }
            }
        }
    }
    return false;
}

/**
 * Checks if the board has no empty spots left
 */
export function checkDraw() {
    return !state.board.includes("_");
}

/**
 * Resets variables for a new round
 */
export function resetRoundState() {
    initBoard();
    state.gameOver = false;
    state.inputLocked = false;
    state.winningCells = [];
    state.lastMoveIndex = null;
}

/**
 * Performs a complete reset for a brand new game
 */
export function startNewGame(gameMode) {
    if (gameMode) state.currentGame = gameMode;
    state.playerScore = 0;
    state.aiScore = 0;
    resetRoundState();
}
