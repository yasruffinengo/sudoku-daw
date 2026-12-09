"use strict";

function showScreen(screenId) {
    for (const screen of document.querySelectorAll("main > section")) {
        screen.hidden = screen.id !== screenId;
    }
}

function updateStatus() {
    document.getElementById("game-player-name").textContent = game.playerName;
    document.getElementById("game-difficulty-label").textContent = LEVELS[game.level].label;
    document.getElementById("timer-display").textContent =
        String(Math.floor(game.elapsed / 60)).padStart(2, "0") + ":" +
        String(game.elapsed % 60).padStart(2, "0");
    document.getElementById("lives-display").textContent = String(game.lives);
    document.getElementById("score-display").textContent =
        String(LEVELS[game.level].baseScore + game.penalty + game.elapsed);
}

function showResult(won) {
    document.getElementById("result-title").textContent = won ? "¡Ganaste!" : "Fin de la partida";
    document.getElementById("result-message").textContent = won
        ? "Puntaje final: " + (LEVELS[game.level].baseScore + game.penalty + game.elapsed)
        : "Te quedaste sin vidas. Podés intentar otra partida.";
    document.getElementById("result-dialog").hidden = false;
}

function renderBoard() {
    const board = document.getElementById("sudoku-board");
    board.replaceChildren();
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            const cell = document.createElement("input");
            cell.type = "text";
            cell.inputMode = "numeric";
            cell.maxLength = 1;
            cell.className = "sudoku-cell";
            cell.dataset.row = row;
            cell.dataset.col = col;
            cell.setAttribute("aria-label", `Fila ${row + 1}, columna ${col + 1}`);
            if (col === 2 || col === 5) cell.classList.add("block-right");
            if (row === 2 || row === 5) cell.classList.add("block-bottom");
            if (game.clues[row][col] !== 0) {
                cell.readOnly = true;
                cell.classList.add("clue");
            } else if (game.entries[row][col] !== 0 &&
                       game.entries[row][col] !== game.solution[row][col]) {
                cell.classList.add("error");
            }
            cell.value = game.entries[row][col] || "";
            cell.addEventListener("focus", () => {
                game.selected = cell.readOnly ? null : [row, col];
            });
            cell.addEventListener("input", () => {
                const digit = Number(cell.value.replace(/[^1-9]/g, "").slice(0, 1));
                setEntry(row, col, digit);
            });
            cell.addEventListener("keydown", event => {
                const moves = {
                    ArrowUp: [-1, 0], ArrowDown: [1, 0],
                    ArrowLeft: [0, -1], ArrowRight: [0, 1]
                };
                if (moves[event.key]) {
                    event.preventDefault();
                    const [dr, dc] = moves[event.key];
                    const next = board.querySelector(
                        `[data-row="${Math.max(0, Math.min(8, row + dr))}"][data-col="${Math.max(0, Math.min(8, col + dc))}"]`
                    );
                    next.focus();
                }
            });
            board.appendChild(cell);
        }
    }
    if (game.selected && game.active) {
        const [row, col] = game.selected;
        board.querySelector(`[data-row="${row}"][data-col="${col}"]`).focus();
    }
}
