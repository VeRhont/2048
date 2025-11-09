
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

    addRandomTile() {
        const emptyCells = [];
        
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                if (this.board[row][col] === this.TILE_VALUES.EMPTY) {
                    emptyCells.push({ row, col });
                }
            }
        }
        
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

        document.getElementById('new-game-btn').addEventListener('click', () => {
            this.resetGame();
        });

        document.getElementById('undo-btn').addEventListener('click', () => {
            console.log('Отмена хода');
        });

        document.getElementById('leaderboard-btn').addEventListener('click', () => {
            console.log('Таблица лидеров');
        });
    }

    move(direction) {
        console.log(direction);

        this.saveState();
        this.addRandomTile();
        this.updateView();

    }

    checkGameOver() {
        
    }

    saveState() {
        
    }

    loadState() {

    }


}


document.addEventListener('DOMContentLoaded', () => {
    new Game2048();
});
