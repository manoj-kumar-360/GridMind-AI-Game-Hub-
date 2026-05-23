const express = require("express");
const { runProlog } = require("../services/prologRunner");
const { isValidTicTacToeBoard, isValidConnect4Rows } = require("../utils/validation");

const router = express.Router();

/* -------------------- TIC-TAC-TOE -------------------- */

router.post("/best-move", (req, res) => {
    try {
        const board = req.body.board;

        if (!isValidTicTacToeBoard(board)) {
            return res.status(400).json({
                error: "Invalid Tic-Tac-Toe board format"
            });
        }

        const prologInput = `[${board.map((x) => `'${x}'`).join(",")}]`;

        runProlog("tictactoe.pl", prologInput, res);

    } catch (err) {
        console.error("TicTacToe Error:", err);
        res.status(500).json({ error: "Server error" });
    }
});

/* -------------------- CONNECT 4 -------------------- */

router.post("/connect4-move", (req, res) => {
    try {
        const rowBoard = req.body.board;

        if (!isValidConnect4Rows(rowBoard)) {
            return res.status(400).json({
                error: "Invalid Connect4 board format (6x7 required)"
            });
        }

        // 🔥 Normalize to lowercase for Prolog
        const normalizedBoard = rowBoard.map(row =>
            row.map(cell => cell.toLowerCase())
        );

        // Convert to Prolog format
        const prologInput = JSON.stringify(normalizedBoard).replace(/"/g, "'");

        runProlog("connect4.pl", prologInput, res);

    } catch (err) {
        console.error("Connect4 Error:", err);
        res.status(500).json({ error: "Server error" });
    }
});

module.exports = router;
