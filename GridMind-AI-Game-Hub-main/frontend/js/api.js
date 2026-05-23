/**
 * api.js
 * Handles all HTTP communication with the backend for the AI game moves.
 */

/**
 * Fetches the AI's move from the backend.
 * 
 * @param {string} game - The current game mode ("connect4" or "ttt")
 * @param {Array} payloadBoard - The processed board array suitable for the backend
 * @returns {Promise<Object>} - Resolves to the AI move data, e.g., { move: 4 }
 */
export async function fetchAIMove(game, payloadBoard) {
    const endpoint = game === "connect4" 
        ? "http://localhost:3000/connect4-move" 
        : "http://localhost:3000/best-move";

    try {
        const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ board: payloadBoard })
        });

        if (!res.ok) {
            throw new Error(`Server returned status: ${res.status}`);
        }

        return await res.json();
    } catch (error) {
        console.error("API Fetch Error:", error);
        return { move: null };
    }
}
