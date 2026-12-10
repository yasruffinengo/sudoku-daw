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
    document.getElementById("lives-hearts").textContent = "♥".repeat(game.lives);
    document.getElementById("lives-display").textContent = `${game.lives} ${game.lives === 1 ? "vida" : "vidas"}`;
    document.getElementById("score-display").textContent =
        String(LEVELS[game.level].baseScore + game.penalty + game.elapsed);
    document.getElementById("btn-notes").setAttribute("aria-pressed", String(game.notesMode));
    document.getElementById("btn-undo").disabled = game.history.length === 0 || game.paused;
    for (const button of document.querySelectorAll(".key-num")) {
        const digit = Number(button.dataset.num);
        const count = game.entries.flat().filter((value, index) =>
            value === digit && value === game.solution[Math.floor(index / 9)][index % 9]).length;
        button.classList.toggle("completed", count === 9);
    }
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
            const slot = document.createElement("div");
            slot.className = "cell-slot";
            if (col === 2 || col === 5) slot.classList.add("block-right");
            if (row === 2 || row === 5) slot.classList.add("block-bottom");

            const cell = document.createElement("input");
            cell.type = "text";
            cell.inputMode = "numeric";
            cell.maxLength = 1;
            cell.className = "sudoku-cell";
            cell.dataset.row = row;
            cell.dataset.col = col;
            cell.setAttribute("aria-label", `Fila ${row + 1}, columna ${col + 1}`);
            if (game.clues[row][col] !== 0) {
                cell.readOnly = true;
                cell.classList.add("clue");
            } else if (game.entries[row][col] !== 0 &&
                       game.entries[row][col] !== game.solution[row][col]) {
                cell.classList.add("error");
            }
            cell.disabled = game.paused || !game.active;
            cell.value = game.entries[row][col] || "";
            cell.addEventListener("focus", () => {
                game.selected = cell.readOnly ? null : [row, col];
            });
            cell.addEventListener("input", () => {
                const digit = Number(cell.value.replace(/[^1-9]/g, "").slice(0, 1));
                setEntry(row, col, digit);
                if (cell.isConnected) cell.value = game.entries[row][col] || "";
            });
            cell.addEventListener("keydown", event => {
                const moves = {
                    ArrowUp: [-1, 0], ArrowDown: [1, 0],
                    ArrowLeft: [0, -1], ArrowRight: [0, 1]
                };
                if (moves[event.key]) {
                    event.preventDefault();
                    const [dr, dc] = moves[event.key];
                    board.querySelector(
                        `[data-row="${Math.max(0, Math.min(8, row + dr))}"][data-col="${Math.max(0, Math.min(8, col + dc))}"]`
                    ).focus();
                }
            });
            slot.appendChild(cell);

            if (game.entries[row][col] === 0 && game.notes[row][col].length > 0) {
                const noteGrid = document.createElement("div");
                noteGrid.className = "notes-grid";
                noteGrid.setAttribute("aria-hidden", "true");
                for (let n = 1; n <= 9; n++) {
                    const note = document.createElement("span");
                    note.textContent = game.notes[row][col].includes(n) ? String(n) : "";
                    noteGrid.appendChild(note);
                }
                slot.appendChild(noteGrid);
                cell.setAttribute("aria-label",
                    `Fila ${row + 1}, columna ${col + 1}. Notas: ${game.notes[row][col].join(", ")}`);
            }
            board.appendChild(slot);
        }
    }
    if (game.selected && game.active && !game.paused) {
        const [row, col] = game.selected;
        board.querySelector(`[data-row="${row}"][data-col="${col}"]`).focus();
    }
}

let confirmationAction = null;
let confirmationFromPause = false;

function openConfirmation(action) {
    if (!game.active) return;
    confirmationAction = action;
    confirmationFromPause = !document.getElementById("pause-dialog").hidden;
    document.getElementById("pause-dialog").hidden = true;
    game.paused = true;
    document.body.classList.add("paused");
    document.getElementById("confirm-title").textContent =
        action === "restart" ? "¿Reiniciar tablero?" : "¿Abandonar partida?";
    document.getElementById("confirm-message").textContent = action === "restart"
        ? "Se borrarán tus jugadas. El tiempo, las vidas y las penalizaciones se conservan."
        : "Perderás el progreso de esta partida y volverás al menú.";
    document.getElementById("confirm-dialog").hidden = false;
    renderBoard();
}

function closeConfirmation() {
    document.getElementById("confirm-dialog").hidden = true;
    if (confirmationFromPause) {
        document.getElementById("pause-dialog").hidden = false;
    } else {
        game.paused = false;
        document.body.classList.remove("paused");
    }
    confirmationAction = null;
    updateStatus();
    renderBoard();
}
