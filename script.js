
function arraysEqual(a, b) {
    for (let i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) return false;
    }
    return true;
}


class Game2048 {
    constructor() {
        this.TILE_VALUES = {
            EMPTY: 0,
            TWO: 2,
            FOUR: 4
        };
        
        this.TILE_PROBABILITIES = {
            TWO: 0.8,
            FOUR: 0.2
        };

        this.boardSize = 4;
        this.undoCounts = 10;
        this.resetGame();
        this.bindEvents();
    }

    resetGame() {
        this.board = [];
        this.score = 0;
        this.gameOver = false;
        this.movesHistory = [];
        this.initializeGame();
    }

    initializeGame() {
        this.createBoard();
        this.addRandomTile();
        this.addRandomTile();
        this.updateView();
    }

    // ------------------------------ BOARD ---------------------------------

    createBoard() {
        const gameBoard = document.getElementById('game-board');
        
        while (gameBoard.firstChild) {
            gameBoard.removeChild(gameBoard.firstChild);
        }
        
        for (let row = 0; row < this.boardSize; row++) {
            this.board[row] = [];
            for (let col = 0; col < this.boardSize; col++) {
                this.board[row][col] = 0;
                
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                gameBoard.appendChild(cell);
            }
        }
    }

    getEmptyCells() { 
        const emptyCells = [];

        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                if (this.board[row][col] === this.TILE_VALUES.EMPTY) {
                    emptyCells.push({ row, col });
                }
            }
        }

        return emptyCells;
    }

    addRandomTile() {
        const emptyCells = this.getEmptyCells();
        
        if (emptyCells.length > 0) {
            const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            
            const randomValue = Math.random() < this.TILE_PROBABILITIES.TWO 
                ? this.TILE_VALUES.TWO 
                : this.TILE_VALUES.FOUR;
                
            this.board[randomCell.row][randomCell.col] = randomValue;
        }
    }

    updateView() {
        const gameBoard = document.getElementById('game-board');
        const scoreElement = document.querySelector('.score');
        
        scoreElement.textContent = this.score;
        
        const tiles = gameBoard.querySelectorAll('.tile');
        tiles.forEach(tile => {
            tile.parentNode.removeChild(tile);
        });
        
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                const value = this.board[row][col];
                if (value !== this.TILE_VALUES.EMPTY) {
                    const tile = document.createElement('div');
                    tile.className = `tile tile-${value}`;
                    tile.textContent = value;
                    tile.style.left = `calc(${col} * (100% / 4) + 10px)`;
                    tile.style.top = `calc(${row} * (100% / 4) + 10px)`;
                    gameBoard.appendChild(tile);
                }
            }
        }
    }

    // ---------------------------------------------------------------

    bindEvents() {
        document.addEventListener('keydown', (e) => {
            if (this.gameOver) return;
            
            switch(e.key) {
                case 'ArrowUp': this.move('up'); break;
                case 'ArrowRight': this.move('right'); break;
                case 'ArrowDown': this.move('down'); break;
                case 'ArrowLeft': this.move('left'); break;
            }
        });

        document.querySelectorAll('[data-direction]').forEach(button => {
            button.addEventListener('click', () => {
                if (this.gameOver) return;
                this.move(button.dataset.direction);
            });
        });

        document.getElementById('new-game-btn').addEventListener('click', () => {
            this.resetGame();
        });

        document.getElementById('undo-btn').addEventListener('click', () => {
            this.undo();
        });
    }

    // ------------------------------ CONTROLS ---------------------------------

    move(direction) {
        this.saveState();
        
        const moved = this.processMove(direction);
        
        if (moved) {
            this.addRandomTile();
            this.updateView();
            
            if (this.checkGameOver()) {
                this.gameOver = true;
            }
        }
    }

    processMove(direction) {
        let moved = false;
        
        for (let i = 0; i < this.boardSize; i++) {
            let rowOrColumn = [];
            
            if (direction === 'left' || direction === 'right') {
                rowOrColumn = [...this.board[i]];
            } else {
                for (let j = 0; j < this.boardSize; j++) {
                    rowOrColumn.push(this.board[j][i]);
                }
            }
            
            if (direction === 'right' || direction === 'down') {
                rowOrColumn.reverse();
            }
            
            const original = [...rowOrColumn];
            this.processRow(rowOrColumn);
            
            if (!arraysEqual(original, rowOrColumn)) {
                moved = true;
                
                if (direction === 'right' || direction === 'down') {
                    rowOrColumn.reverse();
                }
                
                if (direction === 'left' || direction === 'right') {
                    this.board[i] = rowOrColumn;
                } else {
                    for (let j = 0; j < this.boardSize; j++) {
                        this.board[j][i] = rowOrColumn[j];
                    }
                }
            }
        }
        return moved;
    }

    processRow(row) {
        // Сдвигаем все ненулевые элементы влево
        const nonZero = row.filter(cell => cell !== this.TILE_VALUES.EMPTY);
        const zeros = Array(this.boardSize - nonZero.length).fill(this.TILE_VALUES.EMPTY);
        const newRow = [...nonZero, ...zeros];
        
        // Объединяем соседние одинаковые элементы
        for (let i = 0; i < this.boardSize - 1; i++) {
            if (newRow[i] !== this.TILE_VALUES.EMPTY && newRow[i] === newRow[i + 1]) {
                newRow[i] *= 2;
                newRow[i + 1] = this.TILE_VALUES.EMPTY;
                this.score += newRow[i];
            }
        }
        
        // Снова сдвигаем после объединения
        const finalNonZero = newRow.filter(cell => cell !== this.TILE_VALUES.EMPTY);
        const finalZeros = Array(this.boardSize - finalNonZero.length).fill(this.TILE_VALUES.EMPTY);
        
        // Копируем результат обратно в row
        for (let i = 0; i < this.boardSize; i++) {
            row[i] = i < finalNonZero.length ? finalNonZero[i] : this.TILE_VALUES.EMPTY;
        }
    }



    checkGameOver() {
        const emptyCells = this.getEmptyCells();
        if (emptyCells.length != 0) {
            return false;
        }

        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {

                if (col < this.boardSize - 1 && this.board[row][col] === this.board[row][col + 1]) {
                    return false;
                }

                if (row < this.boardSize - 1 && this.board[row][col] === this.board[row + 1][col]) {
                    return false;
                }
            }
        }
        return true;
    }

    saveState() {
        this.movesHistory.push({
            board: JSON.parse(JSON.stringify(this.board)),
            score: this.score
        });
        
        if (this.movesHistory.length > this.undoCounts) {
            this.movesHistory.shift();
        }
    }

    undo() {
        if (this.movesHistory.length > 0) {
            const state = this.movesHistory.pop();
            this.board = state.board;
            this.score = state.score;
            this.gameOver = false;
            this.updateView();
        }
    }
}


document.addEventListener('DOMContentLoaded', () => {
    new Game2048();
});
