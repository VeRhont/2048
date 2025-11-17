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

        this.DIRECTIONS = {
            UP: 'up',
            RIGHT: 'right',
            DOWN: 'down', 
            LEFT: 'left'
        };

        this.STORAGE_KEYS = {
            GAME_STATE: '2048-game-state',
            LEADERBOARD: '2048-leaderboard'
        };

        this.DOM_IDS = {
            GAME_BOARD: 'game-board',
            FINAL_SCORE: 'final-score',
            PLAYER_NAME: 'player-name',
            LEADERBOARD_BODY: 'leaderboard-body'
        };

        this.boardSize = 4;
        this.undoCounts = 10;
        this.leaderboard = this.getLeaderboard();
        this.newTiles = [];
        this.mergedTiles = [];

        this.loadGame();
        this.bindEvents();
    }

    // ------------------------------ Save/Load Game ---------------------------------

    initializeGame() {
        this.createBoard();
        this.addRandomTile();
        this.addRandomTile();
        this.updateView();
    }

    saveGame() {
        const gameState = {
            board: this.board,
            score: this.score,
            gameOver: this.gameOver,
            movesHistory: this.movesHistory
        };
        localStorage.setItem(this.STORAGE_KEYS.GAME_STATE, JSON.stringify(gameState));
    }

    loadGame() {
        const saved = localStorage.getItem(this.STORAGE_KEYS.GAME_STATE);
        if (saved) {
            try {
                const state = JSON.parse(saved);
                this.board = state.board;
                this.score = state.score;
                this.gameOver = state.gameOver;
                this.movesHistory = state.movesHistory || [];
                
                if (this.board && this.board.length > 0) {
                    this.createBoard();
                    this.updateView();
                    return;
                }
            } catch (e) {
                console.error('Ошибка загрузки сохранения:', e);
            }
        }
        
        this.resetGame();
    }

    resetGame() {
        this.board = [];
        this.score = 0;
        this.gameOver = false;
        this.movesHistory = [];
        this.newTiles = [];
        this.mergedTiles = [];
        this.initializeGame();
        this.saveGame();
    }

    // ------------------------------ Render ---------------------------------

    createBoard() {
        const gameBoard = document.getElementById(this.DOM_IDS.GAME_BOARD);
        
        while (gameBoard.firstChild) {
            gameBoard.removeChild(gameBoard.firstChild);
        }
        
        for (let row = 0; row < this.boardSize; row++) {
            if (!this.board[row]) {
                this.board[row] = [];
            }
            for (let col = 0; col < this.boardSize; col++) {
                if (this.board[row][col] === undefined) {
                    this.board[row][col] = this.TILE_VALUES.EMPTY;
                }
            }
        }
    }

    addRandomTile() {
        const emptyCells = this.getEmptyCells();
        
        if (emptyCells.length > 0) {
            const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            
            const randomValue = Math.random() < this.TILE_PROBABILITIES.TWO 
                ? this.TILE_VALUES.TWO 
                : this.TILE_VALUES.FOUR;
                
            this.board[randomCell.row][randomCell.col] = randomValue;
            this.newTiles.push({ row: randomCell.row, col: randomCell.col });
        }
    }

    updateView() {
        const gameBoard = document.getElementById(this.DOM_IDS.GAME_BOARD);
        const scoreElement = document.querySelector('.score');
        
        scoreElement.textContent = this.score;
        
        while (gameBoard.firstChild) {
            gameBoard.removeChild(gameBoard.firstChild);
        }
        
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                const value = this.board[row][col];
                const tile = document.createElement('div');
                
                if (value !== this.TILE_VALUES.EMPTY) {
                    tile.className = `tile tile-${value}`;
                    tile.textContent = value;
                    
                    const isNew = this.newTiles.some(t => t.row === row && t.col === col);
                    if (isNew) {
                        tile.classList.add('tile-new');
                        setTimeout(() => {
                            tile.classList.remove('tile-new');
                        }, 300);
                    }
                    
                    const isMerged = this.mergedTiles.some(t => t.row === row && t.col === col);
                    if (isMerged) {
                        tile.classList.add('tile-merged');
                        setTimeout(() => {
                            tile.classList.remove('tile-merged');
                        }, 300);
                    }
                } else {
                    tile.className = 'tile';
                    tile.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                }
                
                gameBoard.appendChild(tile);
            }
        }
    }

    // ------------------------------- Logic --------------------------------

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

    saveScore() {
        const nameInput = document.getElementById(this.DOM_IDS.PLAYER_NAME);
        const name = nameInput.value;
        
        if (name.trim()) {
            this.addToLeaderboard(name, this.score);
            
            document.querySelector('.save-score-container').style.display = 'none';
            
            const message = document.createElement('p');
            message.textContent = 'Ваш рекорд сохранен!';
            message.style.textAlign = 'center';
            document.querySelector('.modal-content').insertBefore(message, document.getElementById('restart-btn'));
        
            this.renderLeaderboard();
        } else {
            alert('Пожалуйста, введите ваше имя');
        }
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
            this.newTiles = [];
            this.mergedTiles = [];
            this.updateView();
            this.saveGame();
        }
    }

    // ------------------------------ Leaderboard ---------------------------------

    getLeaderboard() {
        const leaderboard = localStorage.getItem(this.STORAGE_KEYS.LEADERBOARD);
        return leaderboard ? JSON.parse(leaderboard) : [];
    }

    saveLeaderboard(leaderboard) {
        localStorage.setItem(this.STORAGE_KEYS.LEADERBOARD, JSON.stringify(leaderboard));
    }

    addToLeaderboard(name, score) {
        const leaderboard = this.getLeaderboard();
        const newEntry = {
            name: name.trim() || 'Аноним',
            score: score,
            date: new Date().toLocaleDateString('ru-RU')
        };
        
        leaderboard.push(newEntry);
        
        leaderboard.sort((a, b) => b.score - a.score);
        const top10 = leaderboard.slice(0, 10);
        
        this.saveLeaderboard(top10);
        this.leaderboard = top10;
    }

    showLeaderboard() {
        this.renderLeaderboard();
        document.querySelector('.leaderboard').style.display = 'flex';
    }

    hideLeaderboard() {
        document.querySelector('.leaderboard').style.display = 'none';
    }

    renderLeaderboard() {
        const tbody = document.getElementById(this.DOM_IDS.LEADERBOARD_BODY);
        
        while (tbody.firstChild) {
            tbody.removeChild(tbody.firstChild);
        }
        
        this.leaderboard.forEach((entry, index) => {
            const row = document.createElement('tr');
            
            const placeCell = document.createElement('td');
            placeCell.textContent = index + 1;
            
            const nameCell = document.createElement('td');
            nameCell.textContent = entry.name;
            
            const scoreCell = document.createElement('td');
            scoreCell.textContent = entry.score;
            
            const dateCell = document.createElement('td');
            dateCell.textContent = entry.date;
            
            row.appendChild(placeCell);
            row.appendChild(nameCell);
            row.appendChild(scoreCell);
            row.appendChild(dateCell);
            
            tbody.appendChild(row);
        });
        
        if (this.leaderboard.length === 0) {
            const row = document.createElement('tr');
            const cell = document.createElement('td');
            cell.colSpan = 4;
            cell.textContent = 'Пока нет рекордов';
            cell.style.textAlign = 'center';
            row.appendChild(cell);
            tbody.appendChild(row);
        }
    }

    // ------------------------------ Controls ---------------------------------

    bindEvents() {
        document.addEventListener('keydown', (e) => {
            if (this.gameOver) return;
            
            switch(e.key) {
                case 'ArrowUp': this.move(this.DIRECTIONS.UP); break;
                case 'ArrowRight': this.move(this.DIRECTIONS.RIGHT); break;
                case 'ArrowDown': this.move(this.DIRECTIONS.DOWN); break;
                case 'ArrowLeft': this.move(this.DIRECTIONS.LEFT); break;
            }
        });

        document.querySelectorAll('[data-direction]').forEach(button => {
            button.addEventListener('click', () => {
                if (this.gameOver) return;
                this.move(button.dataset.direction);
            });
        });

        document.querySelector('.new-game').addEventListener('click', () => {
            this.resetGame();
        });

        document.querySelector('.undo').addEventListener('click', () => {
            this.undo();
        });

        document.querySelector('.show-leaderboard').addEventListener('click', () => {
            this.showLeaderboard();
        });

        document.querySelector('.close-leaderboard').addEventListener('click', () => {
            this.hideLeaderboard();
        });

        document.querySelector('.save-score').addEventListener('click', () => {
            this.saveScore();
        });

        document.querySelector('.restart').addEventListener('click', () => {
            this.hideGameOver();
            this.resetGame();
        });

        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
    }

    move(direction) {
        this.saveState();
        this.newTiles = [];
        this.mergedTiles = [];
        
        const moved = this.processMove(direction);
        
        if (moved) {
            this.addRandomTile();
            this.updateView();
            this.saveGame();
            
            if (this.checkGameOver()) {
                this.gameOver = true;
                this.showGameOver();
                this.saveGame();
            }
        }
    }

    processMove(direction) {
        let moved = false;
        
        for (let i = 0; i < this.boardSize; i++) {
            let rowOrColumn = [];
            
            if (direction === this.DIRECTIONS.LEFT || direction === this.DIRECTIONS.RIGHT) {
                rowOrColumn = [...this.board[i]];
            } else {
                for (let j = 0; j < this.boardSize; j++) {
                    rowOrColumn.push(this.board[j][i]);
                }
            }
            
            if (direction === this.DIRECTIONS.RIGHT || direction === this.DIRECTIONS.DOWN) {
                rowOrColumn.reverse();
            }
            
            const original = [...rowOrColumn];
            const mergedInRow = this.processRow(rowOrColumn, i, direction);
            
            if (!arraysEqual(original, rowOrColumn)) {
                moved = true;
                
                if (direction === this.DIRECTIONS.RIGHT || direction === this.DIRECTIONS.DOWN) {
                    rowOrColumn.reverse();
                }
                
                if (direction === this.DIRECTIONS.LEFT || direction === this.DIRECTIONS.RIGHT) {
                    this.board[i] = rowOrColumn;
                } else {
                    for (let j = 0; j < this.boardSize; j++) {
                        this.board[j][i] = rowOrColumn[j];
                    }
                }
                
                this.mergedTiles.push(...mergedInRow);
            }
        }
        return moved;
    }

    processRow(row, rowIndex, direction) {
        const mergedInRow = [];
        const nonZero = row.filter(cell => cell !== this.TILE_VALUES.EMPTY);
        const zeros = Array(this.boardSize - nonZero.length).fill(this.TILE_VALUES.EMPTY);
        const newRow = [...nonZero, ...zeros];
        
        for (let i = 0; i < this.boardSize - 1; i++) {
            if (newRow[i] !== this.TILE_VALUES.EMPTY && newRow[i] === newRow[i + 1]) {
                newRow[i] *= 2;
                newRow[i + 1] = this.TILE_VALUES.EMPTY;
                this.score += newRow[i];
                
                let mergedRow, mergedCol;
                
                if (direction === this.DIRECTIONS.LEFT || direction === this.DIRECTIONS.RIGHT) {
                    mergedRow = rowIndex;
                    if (direction === this.DIRECTIONS.LEFT) {
                        mergedCol = i;
                    } else {
                        mergedCol = this.boardSize - 1 - i;
                    }
                } else {
                    mergedCol = rowIndex;
                    if (direction === this.DIRECTIONS.UP) {
                        mergedRow = i;
                    } else {
                        mergedRow = this.boardSize - 1 - i;
                    }
                }
                
                mergedInRow.push({ row: mergedRow, col: mergedCol });
            }
        }
        
        const finalNonZero = newRow.filter(cell => cell !== this.TILE_VALUES.EMPTY);
        const finalZeros = Array(this.boardSize - finalNonZero.length).fill(this.TILE_VALUES.EMPTY);
        
        for (let i = 0; i < this.boardSize; i++) {
            row[i] = i < finalNonZero.length ? finalNonZero[i] : this.TILE_VALUES.EMPTY;
        }
        
        return mergedInRow;
    }

    // -------------------------------- Game Over -------------------------------

    showGameOver() {
        document.getElementById(this.DOM_IDS.FINAL_SCORE).textContent = this.score;
        document.querySelector('.game-over').style.display = 'flex';
        document.querySelector('.save-score-container').style.display = 'block';
    }

    hideGameOver() {
        document.querySelector('.game-over').style.display = 'none';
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
}


document.addEventListener('DOMContentLoaded', () => {
    new Game2048();
});
