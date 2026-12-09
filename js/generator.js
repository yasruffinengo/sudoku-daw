"use strict";

// Partimos de un problema con solución única. Agregar pistas conserva esa propiedad.
const BASE_PUZZLE = [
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
const BASE_SOLUTION = [
    [5, 3, 4, 6, 7, 8, 9, 1, 2],
    [6, 7, 2, 1, 9, 5, 3, 4, 8],
    [1, 9, 8, 3, 4, 2, 5, 6, 7],
    [8, 5, 9, 7, 6, 1, 4, 2, 3],
    [4, 2, 6, 8, 5, 3, 7, 9, 1],
    [7, 1, 3, 9, 2, 4, 8, 5, 6],
    [9, 6, 1, 5, 3, 7, 2, 8, 4],
    [2, 8, 7, 4, 1, 9, 6, 3, 5],
    [3, 4, 5, 2, 8, 6, 1, 7, 9]
];
const LEVELS = {
    easy: { label: "Fácil", clues: 49, baseScore: 5000 },
    medium: { label: "Medio", clues: 39, baseScore: 2500 },
    hard: { label: "Difícil", clues: 30, baseScore: 0 }
};

function shuffled(values) {
    const copy = [...values];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function createPuzzle(level) {
    const settings = LEVELS[level];
    const digits = shuffled([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const transpose = Math.random() < 0.5;
    const transform = matrix => matrix.map((_, row) =>
        matrix[row].map((_, col) => {
            const value = transpose ? matrix[col][row] : matrix[row][col];
            return value === 0 ? 0 : digits[value - 1];
        })
    );
    const solution = transform(BASE_SOLUTION);
    const clues = transform(BASE_PUZZLE);
    const empty = [];
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            if (clues[row][col] === 0) empty.push([row, col]);
        }
    }
    for (const [row, col] of shuffled(empty).slice(0, settings.clues - 30)) {
        clues[row][col] = solution[row][col];
    }
    return { solution, clues, settings };
}
