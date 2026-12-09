"use strict";

const nameInput = document.getElementById("login-name");
document.getElementById("btn-login").addEventListener("click", () => {
    const name = nameInput.value.trim();
    if (name.length < 3) {
        nameInput.setCustomValidity("Ingresá al menos 3 caracteres.");
        nameInput.reportValidity();
        return;
    }
    game.playerName = name;
    document.getElementById("menu-greeting").textContent = `Bienvenido, ${name}`;
    showScreen("main-menu-screen");
});
nameInput.addEventListener("input", () => nameInput.setCustomValidity(""));
nameInput.addEventListener("keydown", event => {
    if (event.key === "Enter") document.getElementById("btn-login").click();
});

for (const level of Object.keys(LEVELS)) {
    document.getElementById("btn-play-" + level)
        .addEventListener("click", () => startGame(level));
}

for (const button of document.querySelectorAll(".key-num")) {
    button.addEventListener("click", () => {
        if (game.selected && game.active) {
            setEntry(...game.selected, Number(button.dataset.num));
        }
    });
}
document.getElementById("key-eraser").addEventListener("click", () => {
    if (game.selected && game.active) setEntry(...game.selected, 0);
});
document.getElementById("btn-notes").addEventListener("click", toggleNotes);
document.getElementById("btn-undo").addEventListener("click", undoAction);
document.getElementById("btn-pause").addEventListener("click", pauseGame);
document.getElementById("btn-resume").addEventListener("click", resumeGame);
document.getElementById("btn-restart").addEventListener("click", () => openConfirmation("restart"));
document.getElementById("btn-abandon").addEventListener("click", () => openConfirmation("abandon"));
document.getElementById("btn-abandon-paused").addEventListener("click", () => openConfirmation("abandon"));
document.getElementById("btn-confirm-cancel").addEventListener("click", closeConfirmation);
document.getElementById("btn-confirm-ok").addEventListener("click", () => {
    if (confirmationAction === "restart") restartGame();
    else exitGame();
});
document.getElementById("result-close").addEventListener("click", exitGame);

document.addEventListener("keydown", event => {
    if (document.getElementById("game-screen").hidden || !game.active || game.paused) return;
    if (event.ctrlKey && event.key.toLowerCase() === "z") {
        event.preventDefault();
        undoAction();
    } else if (event.key.toLowerCase() === "n" &&
               !event.target.matches("button")) {
        event.preventDefault();
        toggleNotes();
    } else if (game.selected && !event.target.matches(".sudoku-cell")) {
        if (/^[1-9]$/.test(event.key)) {
            event.preventDefault();
            setEntry(...game.selected, Number(event.key));
        } else if (event.key === "Backspace" || event.key === "Delete") {
            event.preventDefault();
            setEntry(...game.selected, 0);
        }
    }
});
