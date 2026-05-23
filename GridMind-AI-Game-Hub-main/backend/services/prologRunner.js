const { spawn } = require("child_process");
const path = require("path");

/**
 * Service to execute Prolog scripts using SWI-Prolog
 * 
 * @param {string} scriptName - The name of the Prolog script (e.g., 'connect4.pl')
 * @param {string} boardData - Stringified format of the board data for Prolog stdin
 * @param {object} res - Express response object to send the result
 */
function runProlog(scriptName, boardData, res) {
    // Note: prolog scripts are kept in the root backend directory
    const rootBackendDir = path.join(__dirname, "..");
    const scriptPath = path.join(rootBackendDir, scriptName);

    const prolog = spawn("swipl", ["-q", "-s", scriptPath, "-g", "main"], {
        cwd: rootBackendDir
    });

    let output = "";
    let error = "";
    let hasResponded = false;

    // ⏱ Timeout (avoid hanging)
    const timeoutId = setTimeout(() => {
        if (hasResponded) return;
        hasResponded = true;
        prolog.kill();
        res.status(200).json({ move: null });
    }, 4500);

    prolog.stdout.on("data", (data) => {
        output += data.toString();
    });

    prolog.stderr.on("data", (data) => {
        error += data.toString();
    });

    prolog.on("error", (err) => {
        if (hasResponded) return;
        hasResponded = true;
        clearTimeout(timeoutId);
        console.error("Failed to start SWI-Prolog:", err.message);
        res.status(500).json({ error: "Failed to launch SWI-Prolog" });
    });

    prolog.stdin.write(boardData + ".\n");
    prolog.stdin.end();

    prolog.on("close", () => {
        if (hasResponded) return;
        hasResponded = true;
        clearTimeout(timeoutId);

        const parsedMove = Number.parseInt(output.trim(), 10);
        const trimmedErr = error.trim();

        const hasFatal = trimmedErr
            .split(/\r?\n/)
            .some((line) => line.toUpperCase().includes("ERROR"));

        if (hasFatal) {
            console.error("Prolog Error:", error);
            return res.status(500).json({ error: "Prolog execution failed" });
        }

        if (!Number.isInteger(parsedMove)) {
            if (trimmedErr) console.warn("Prolog stderr:", trimmedErr);
            return res.status(200).json({ move: null });
        }

        if (trimmedErr) console.warn("Prolog stderr:", trimmedErr);

        return res.json({ move: parsedMove });
    });
}

module.exports = {
    runProlog
};
