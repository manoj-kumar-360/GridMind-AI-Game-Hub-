# GridMind: AI Game Hub

GridMind is a web-based AI game hub featuring classic board games: **Tic-Tac-Toe** and **Connect Four**. What makes GridMind unique is its powerful backend logic—the AI opponents are entirely driven by **Prolog** scripts, integrated seamlessly via a Node.js backend.

## 🎮 Features
* **Two Classic Games**: Play Tic-Tac-Toe (3x3) or Connect Four (6x7).
* **Prolog-Powered AI**: The game logic and AI moves are calculated using SWI-Prolog, demonstrating how logical programming can be used for AI game opponents.
* **Modern Interface**: A sleek, responsive frontend built with vanilla HTML, CSS, and JavaScript.

## 🛠️ Technology Stack
* **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6 Modules)
* **Backend**: Node.js, Express.js
* **AI Logic Engine**: SWI-Prolog (`swipl`)

## 📁 Project Structure
```text
.
├── backend/                  # Node.js backend & Prolog scripts
│   ├── connect4.pl           # Prolog logic for Connect Four
│   ├── tictactoe.pl          # Prolog logic for Tic-Tac-Toe
│   ├── server.js             # Express application entry point
│   ├── routes/               # API endpoint definitions
│   ├── services/             # Prolog runner using child_process
│   └── utils/                # Input validation
└── frontend/                 # Client-side web interface
    ├── index.html            # Main application layout
    ├── style.css             # UI styling and dark theme
    └── js/                   # Frontend logic (api, UI, game state)
```

## 🚀 Setup & Installation

### Prerequisites
1. **Node.js**: Ensure Node.js is installed on your machine.
2. **SWI-Prolog**: You **must** install [SWI-Prolog](https://www.swi-prolog.org/) and ensure the `swipl` command is available in your system's PATH.

### Backend Setup
1. Open a terminal and navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install the necessary Node.js dependencies:
   ```bash
   npm install
   ```
3. Start the backend server:
   ```bash
   node server.js
   ```
   *The server should run on `http://localhost:3000`.*

### Frontend Setup
1. The frontend consists of static files. You can serve them using any HTTP server. For example, from the `frontend` directory:
   ```bash
   cd frontend
   npx serve .
   ```
2. Alternatively, use VS Code's "Live Server" extension on `frontend/index.html`.
3. Open the provided local URL in your web browser to start playing!

## 🔌 API Endpoints
* `POST /best-move` - Expects a JSON payload with the Tic-Tac-Toe board state. Returns the optimal move index.
* `POST /connect4-move` - Expects a JSON payload with the Connect Four board state. Returns the optimal column drop index.

## 🧠 How it Works
When a player makes a move on the frontend, the updated board state is sent to the Node.js backend. The backend spawns a child process invoking SWI-Prolog (`swipl`) and feeds the board state into the corresponding Prolog script (`tictactoe.pl` or `connect4.pl`). The Prolog engine determines the optimal counter-move and outputs it back to Node.js, which then relays the result to the frontend.
