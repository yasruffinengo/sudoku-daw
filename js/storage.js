"use strict";

const RANKING_KEY = "sudoku_daw_ranking";

function loadRanking() {
    try {
        const saved = JSON.parse(localStorage.getItem(RANKING_KEY) || "[]");
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

function saveScore() {
    const ranking = loadRanking();
    ranking.push({
        player: game.playerName,
        level: LEVELS[game.level].label,
        score: LEVELS[game.level].baseScore + game.penalty + game.elapsed,
        date: new Date().toLocaleString("es-AR")
    });
    ranking.sort((a, b) => a.score - b.score);
    try {
        localStorage.setItem(RANKING_KEY, JSON.stringify(ranking));
    } catch {
        // La partida sigue funcionando si el navegador bloquea el almacenamiento.
    }
}

function renderRanking() {
    const list = document.getElementById("ranking-list");
    list.replaceChildren();
    const ranking = loadRanking();
    if (ranking.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "Todavía no hay partidas ganadas.";
        list.appendChild(empty);
        return;
    }
    ranking.forEach((entry, index) => {
        const row = document.createElement("li");
        const name = document.createElement("strong");
        name.textContent = (index + 1) + ". " + entry.player;
        const details = document.createElement("span");
        details.textContent = entry.level + " · " + entry.score + " puntos · " + entry.date;
        row.append(name, details);
        list.appendChild(row);
    });
}
