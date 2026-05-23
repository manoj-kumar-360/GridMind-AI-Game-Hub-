const express = require("express");
const cors = require("cors");
const gameRoutes = require("./routes/gameRoutes");

const app = express();

app.use(cors());
app.use(express.json());

/* -------------------- ROOT -------------------- */
app.get("/", (req, res) => {
    res.send("🚀 AI Game Backend Running (Tic-Tac-Toe + Connect4)");
});

/* -------------------- ROUTES -------------------- */
// Mount the game routes directly on the root to maintain existing endpoints 
// (/best-move, /connect4-move) without breaking frontend functionality
app.use("/", gameRoutes);

/* -------------------- START SERVER -------------------- */
const PORT = 3000;

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});