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
        this.leaderboard = this.getLeaderboard();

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
        localStorage.setItem('2048-game-state', JSON.stringify(gameState));
    }

    loadGame() {
        const saved = localStorage.getItem('2048-game-state');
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
        this.initializeGame();
        this.saveGame();
    }

    // ------------------------------ Render ---------------------------------

    createBoard() {
        const gameBoard = document.getElementById('game-board');
        
        while (gameBoard.firstChild) {
            gameBoard.removeChild(gameBoard.firstChild);
        }
        
        for (let row = 0; row < this.boardSize; row++) {
            if (!this.board[row]) {
                this.board[row] = [];
            }
            for (let col = 0; col < this.boardSize; col++) {
                if (this.board[row][col] === undefined) {
                    this.board[row][col] = 0;
                }
                
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                gameBoard.appendChild(cell);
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
        const nameInput = document.getElementById('player-name');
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
            this.updateView();
            this.saveGame();
        }
    }

    // ------------------------------ Leaderboard ---------------------------------

    getLeaderboard() {
        const leaderboard = localStorage.getItem('2048-leaderboard');
        return leaderboard ? JSON.parse(leaderboard) : [];
    }

    saveLeaderboard(leaderboard) {
        localStorage.setItem('2048-leaderboard', JSON.stringify(leaderboard));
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
        document.getElementById('leaderboard-modal').style.display = 'flex';
    }

    hideLeaderboard() {
        document.getElementById('leaderboard-modal').style.display = 'none';
    }

    renderLeaderboard() {
        const tbody = document.getElementById('leaderboard-body');
        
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

        document.getElementById('leaderboard-btn').addEventListener('click', () => {
            this.showLeaderboard();
        });

        document.getElementById('close-leaderboard-btn').addEventListener('click', () => {
            this.hideLeaderboard();
        });

        document.getElementById('save-score-btn').addEventListener('click', () => {
            this.saveScore();
        });

        document.getElementById('restart-btn').addEventListener('click', () => {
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
        const nonZero = row.filter(cell => cell !== this.TILE_VALUES.EMPTY);
        const zeros = Array(this.boardSize - nonZero.length).fill(this.TILE_VALUES.EMPTY);
        const newRow = [...nonZero, ...zeros];
        
        for (let i = 0; i < this.boardSize - 1; i++) {
            if (newRow[i] !== this.TILE_VALUES.EMPTY && newRow[i] === newRow[i + 1]) {
                newRow[i] *= 2;
                newRow[i + 1] = this.TILE_VALUES.EMPTY;
                this.score += newRow[i];
            }
        }
        
        const finalNonZero = newRow.filter(cell => cell !== this.TILE_VALUES.EMPTY);
        const finalZeros = Array(this.boardSize - finalNonZero.length).fill(this.TILE_VALUES.EMPTY);
        
        for (let i = 0; i < this.boardSize; i++) {
            row[i] = i < finalNonZero.length ? finalNonZero[i] : this.TILE_VALUES.EMPTY;
        }
    }

    // -------------------------------- Game Over -------------------------------

    showGameOver() {
        document.getElementById('final-score').textContent = this.score;
        document.getElementById('game-over-modal').style.display = 'flex';
        document.querySelector('.save-score-container').style.display = 'block';
    }

    hideGameOver() {
        document.getElementById('game-over-modal').style.display = 'none';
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
