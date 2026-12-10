"use strict";

const nameInput = document.getElementById("login-name");
document.getElementById("btn-login").addEventListener("click", () => {
    const name = nameInput.value.trim();
    if (!/^[A-Za-z0-9]{3,}$/.test(name)) {
        nameInput.setCustomValidity("Ingresá al menos 3 letras o números, sin espacios.");
        nameInput.reportValidity();
        return;
    }
    game.playerName = name;
    document.getElementById("btn-cancel-name").hidden = true;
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

const CONTACT_EMAIL = ""; // Se puede configurar sin exponer el correo del proyecto de referencia.
function openInfo(id) {
    document.getElementById(id).hidden = false;
}
for (const button of document.querySelectorAll(".btn-close-info")) {
    button.addEventListener("click", () => button.closest(".dialog-backdrop").hidden = true);
}
document.getElementById("btn-rules").addEventListener("click", () => openInfo("rules-dialog"));
document.getElementById("btn-ranking").addEventListener("click", () => {
    renderRanking();
    openInfo("ranking-dialog");
});
document.getElementById("btn-contact").addEventListener("click", () => {
    document.getElementById("contact-name").value = game.playerName;
    document.getElementById("contact-email").value ||= CONTACT_EMAIL;
    openInfo("contact-dialog");
});
document.getElementById("btn-edit-name").addEventListener("click", () => {
    nameInput.value = "";
    nameInput.setCustomValidity("");
    document.getElementById("btn-cancel-name").hidden = false;
    showScreen("login-screen");
    nameInput.focus();
});
document.getElementById("btn-cancel-name").addEventListener("click", () => {
    nameInput.value = "";
    nameInput.setCustomValidity("");
    document.getElementById("btn-cancel-name").hidden = true;
    showScreen("main-menu-screen");
});
document.getElementById("contact-form").addEventListener("submit", event => {
    event.preventDefault();
    const name = document.getElementById("contact-name").value.trim();
    const email = document.getElementById("contact-email").value.trim();
    const message = document.getElementById("contact-message").value.trim();
    if (!name || !/^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(email) || message.length < 6) return;
    const subject = encodeURIComponent("Contacto Sudoku DAW de " + name);
    const body = encodeURIComponent(message);
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    document.getElementById("contact-dialog").hidden = true;
});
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
