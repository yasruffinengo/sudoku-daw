"use strict";

// Un tablero de ejemplo. El 0 representa una casilla vacía.
const puzzle = [
    [5, 3, 0, 0, 7, 0, 0, 0, 0],
    [6, 0, 0, 1, 9, 5, 0, 0, 0],
    [0, 9, 8, 0, 0, 0, 0, 6, 0],
    [8, 0, 0, 0, 6, 0, 0, 0, 3],
    [4, 0, 0, 8, 0, 3, 0, 0, 1],
    [7, 0, 0, 0, 2, 0, 0, 0, 6],
    [0, 6, 0, 0, 0, 0, 2, 8, 0],
    [0, 0, 0, 4, 1, 9, 0, 0, 5],
    [0, 0, 0, 0, 8, 0, 0, 7, 9]
];

const nameInput = document.getElementById("login-name");
const board = document.getElementById("sudoku-board");
let selectedCell = null;

function showScreen(screenId) {
    for (const screen of document.querySelectorAll("main > section")) {
        screen.hidden = screen.id !== screenId;
    }
}

function renderBoard() {
    board.replaceChildren();
    selectedCell = null;

    puzzle.forEach((row, rowIndex) => {
        row.forEach((clue, columnIndex) => {
            const cell = document.createElement("input");
            cell.type = "text";
            cell.inputMode = "numeric";
            cell.maxLength = 1;
            cell.className = "sudoku-cell";
            cell.setAttribute("aria-label", `Fila ${rowIndex + 1}, columna ${columnIndex + 1}`);

            if ((columnIndex + 1) % 3 === 0 && columnIndex !== 8) {
                cell.classList.add("block-right");
            }
            if ((rowIndex + 1) % 3 === 0 && rowIndex !== 8) {
                cell.classList.add("block-bottom");
            }

            if (clue !== 0) {
                cell.value = String(clue);
                cell.readOnly = true;
                cell.classList.add("clue");
                cell.addEventListener("focus", () => { selectedCell = null; });
            } else {
                cell.addEventListener("focus", () => {
                    selectedCell = cell;
                });
                cell.addEventListener("input", () => {
                    cell.value = cell.value.replace(/[^1-9]/g, "").slice(0, 1);
                });
            }

            board.appendChild(cell);
        });
    });
}

document.getElementById("btn-login").addEventListener("click", () => {
    const playerName = nameInput.value.trim();
    if (playerName.length < 3) {
        nameInput.setCustomValidity("Ingresá al menos 3 caracteres.");
        nameInput.reportValidity();
        return;
    }

    document.getElementById("menu-greeting").textContent = `Bienvenido, ${playerName}`;
    document.getElementById("game-player-name").textContent = playerName;
    showScreen("main-menu-screen");
});

nameInput.addEventListener("input", () => nameInput.setCustomValidity(""));
nameInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        document.getElementById("btn-login").click();
    }
});

for (const button of document.querySelectorAll('[id^="btn-play-"]')) {
    button.addEventListener("click", () => {
        document.getElementById("game-difficulty-label").textContent = button.textContent;
        renderBoard();
        showScreen("game-screen");
    });
}

for (const button of document.querySelectorAll(".key-num")) {
    button.addEventListener("click", () => {
        if (selectedCell) {
            selectedCell.value = button.dataset.num;
            selectedCell.focus();
        }
    });
}

document.getElementById("key-eraser").addEventListener("click", () => {
    if (selectedCell) {
        selectedCell.value = "";
        selectedCell.focus();
    }
});
