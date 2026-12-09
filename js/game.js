"use strict";

function stopTimer() {
    clearInterval(game.timer);
    game.timer = null;
}

function startGame(level) {
    stopTimer();
    const puzzle = createPuzzle(level);
    game.level = level;
    game.solution = puzzle.solution;
    game.clues = puzzle.clues;
    game.entries = puzzle.clues.map(row => [...row]);
    game.lives = 5;
    game.elapsed = 0;
    game.penalty = 0;
    game.selected = null;
    game.active = true;
    document.body.dataset.level = level;
    document.getElementById("result-dialog").hidden = true;
    updateStatus();
    renderBoard();
    showScreen("game-screen");
    game.timer = setInterval(() => {
        if (!game.active) return;
        game.elapsed++;
        updateStatus();
    }, 1000);
}

function setEntry(row, col, digit) {
    if (!game.active || game.clues[row][col] !== 0) return;
    if (digit === game.entries[row][col]) return;
    game.entries[row][col] = digit;
    if (digit !== 0 && digit !== game.solution[row][col]) {
        game.lives--;
        game.penalty += 300;
    }
    if (game.lives === 0) {
        finishGame(false);
    } else if (game.entries.every((line, r) =>
        line.every((value, c) => value === game.solution[r][c]))) {
        finishGame(true);
    }
    updateStatus();
    renderBoard();
}

function finishGame(won) {
    game.active = false;
    stopTimer();
    showResult(won);
}
