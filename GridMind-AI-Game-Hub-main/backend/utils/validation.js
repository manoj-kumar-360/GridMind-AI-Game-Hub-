/**
 * Validation module for game boards
 * Ensures that the incoming board data from the frontend is structurally valid
 * before passing it to Prolog.
 */

/**
 * Validates a Tic-Tac-Toe board (1D array of 9 elements: 'x', 'o', or '_')
 * @param {Array} board - The game board array
 * @returns {boolean} - True if valid, false otherwise
 */
function isValidTicTacToeBoard(board) {
    return Array.isArray(board)
        && board.length === 9
        && board.every((cell) => ["x", "o", "_"].includes(cell.toLowerCase()));
}

/**
 * Validates a Connect 4 board (2D array of 6 rows x 7 cols: 'x', 'o', or '_')
 * @param {Array} board - The game board array
 * @returns {boolean} - True if valid, false otherwise
 */
function isValidConnect4Rows(board) {
    return Array.isArray(board)
        && board.length === 6
        && board.every((row) =>
            Array.isArray(row)
            && row.length === 7
            && row.every((cell) => ["x", "o", "_"].includes(cell.toLowerCase()))
        );
}

module.exports = {
    isValidTicTacToeBoard,
    isValidConnect4Rows
};
