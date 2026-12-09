"use strict";

function emptyNotes() {
    return Array.from({ length: 9 }, () =>
        Array.from({ length: 9 }, () => []));
}

function copyNotes(notes) {
    return notes.map(row => row.map(cell => [...cell]));
}

function saveHistory() {
    game.history.push({
        entries: game.entries.map(row => [...row]),
        notes: copyNotes(game.notes)
    });
    if (game.history.length > 100) game.history.shift();
}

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
    game.notes = emptyNotes();
    game.history = [];
    game.lives = 5;
    game.elapsed = 0;
    game.penalty = 0;
    game.selected = null;
    game.notesMode = false;
    game.active = true;
    game.paused = false;
    document.body.dataset.level = level;
    document.body.classList.remove("paused");
    document.getElementById("result-dialog").hidden = true;
    updateStatus();
    renderBoard();
    showScreen("game-screen");
    game.timer = setInterval(() => {
        if (!game.active || game.paused) return;
        game.elapsed++;
        updateStatus();
    }, 1000);
}

function clearRelatedNotes(row, col, digit) {
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            const sameBlock = Math.floor(r / 3) === Math.floor(row / 3) &&
                Math.floor(c / 3) === Math.floor(col / 3);
            if (r === row || c === col || sameBlock) {
                game.notes[r][c] = game.notes[r][c].filter(n => n !== digit);
            }
        }
    }
}

function setEntry(row, col, digit) {
    if (!game.active || game.paused || game.clues[row][col] !== 0) return;

    if (game.notesMode && digit !== 0) {
        if (game.entries[row][col] !== 0) return;
        saveHistory();
        const notes = game.notes[row][col];
        game.notes[row][col] = notes.includes(digit)
            ? notes.filter(n => n !== digit) : [...notes, digit].sort();
    } else {
        if (digit === game.entries[row][col] && (digit !== 0 || game.notes[row][col].length === 0)) return;
        saveHistory();
        game.entries[row][col] = digit;
        game.notes[row][col] = [];
        if (digit !== 0 && digit !== game.solution[row][col]) {
            game.lives--;
            game.penalty += 300;
        } else if (digit !== 0) {
            clearRelatedNotes(row, col, digit);
        }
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

function undoAction() {
    if (!game.active || game.paused || game.history.length === 0) return;
    const previous = game.history.pop();
    game.entries = previous.entries;
    game.notes = previous.notes;
    updateStatus();
    renderBoard();
}

function toggleNotes() {
    if (!game.active || game.paused) return;
    game.notesMode = !game.notesMode;
    updateStatus();
}

function pauseGame() {
    if (!game.active || game.paused) return;
    game.paused = true;
    document.body.classList.add("paused");
    document.getElementById("pause-dialog").hidden = false;
    renderBoard();
}

function resumeGame() {
    if (!game.active) return;
    game.paused = false;
    document.body.classList.remove("paused");
    document.getElementById("pause-dialog").hidden = true;
    renderBoard();
}

function restartGame() {
    if (!game.active) return;
    saveHistory();
    game.entries = game.clues.map(row => [...row]);
    game.notes = emptyNotes();
    game.selected = null;
    closeConfirmation();
    updateStatus();
    renderBoard();
}

function exitGame() {
    stopTimer();
    game.active = false;
    game.paused = false;
    game.selected = null;
    document.body.classList.remove("paused");
    document.body.removeAttribute("data-level");
    document.getElementById("pause-dialog").hidden = true;
    document.getElementById("result-dialog").hidden = true;
    document.getElementById("confirm-dialog").hidden = true;
    showScreen("main-menu-screen");
}

function finishGame(won) {
    game.active = false;
    stopTimer();
    if (won) saveScore();
    showResult(won);
}
