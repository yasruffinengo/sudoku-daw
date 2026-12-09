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
document.getElementById("result-close").addEventListener("click", () => {
    document.getElementById("result-dialog").hidden = true;
    document.body.removeAttribute("data-level");
    showScreen("main-menu-screen");
});
