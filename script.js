// Tic-Tac-Toe script: supports Player vs Player and Player vs Computer (minimax)
const cells = Array.from(document.querySelectorAll('.cell'));
const messageEl = document.getElementById('message');
const restartBtn = document.getElementById('restart');
const modeSelect = document.getElementById('mode');
const chooseX = document.getElementById('chooseX');
const chooseO = document.getElementById('chooseO');

let board; // array of 9: 'X','O' or null
let currentPlayer; // 'X' or 'O'
let human = 'X';
let ai = 'O';
let gameActive = true;
let vsComputer = false;

const WIN_COMBOS = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

function init(){
  board = Array(9).fill(null);
  vsComputer = modeSelect.value === 'pvc';
  human = chooseX.classList.contains('active') ? 'X' : 'O';
  ai = human === 'X' ? 'O' : 'X';
  currentPlayer = 'X';
  gameActive = true;
  cells.forEach(c => {
    c.textContent = '';
    c.classList.remove('disabled','win');
    c.addEventListener('click', onCellClick);
  });
  messageEl.textContent = vsComputer ? `Mode: Vs Computer — You are "${human}".` : `Mode: Player vs Player — "${currentPlayer}" starts.`;
  if(vsComputer && ai === 'X'){
    // AI starts
    messageEl.textContent = 'Computer starts...';
    aiMove();
  }
}

function onCellClick(e){
  const idx = Number(e.currentTarget.dataset.index);
  if(!gameActive) return;
  if(board[idx]) return;
  if(vsComputer){
    if(currentPlayer !== human) return; // prevent clicking when AI's turn
    makeMove(idx, human);
    if(gameActive) setTimeout(aiMove, 300);
  }else{
    makeMove(idx, currentPlayer);
  }
}

function makeMove(idx, player){
  if(board[idx] || !gameActive) return;
  board[idx] = player;
  const el = cells[idx];
  el.textContent = player;
  el.classList.add('disabled');
  const winner = checkWinner(board);
  if(winner){
    endGame(winner);
  }else if(board.every(Boolean)){
    endGame(null); // draw
  }else{
    if(vsComputer){
      currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
      messageEl.textContent = currentPlayer === human ? 'Your turn.' : 'Computer thinking...';
    }else{
      currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
      messageEl.textContent = `Turn: "${currentPlayer}"`;
    }
  }
}

function endGame(result){
  gameActive = false;
  cells.forEach(c => c.classList.add('disabled'));
  if(result === 'draw' || result === null){
    messageEl.textContent = 'Draw! Nobody wins.';
  }else{
    messageEl.textContent = `Player "${result}" wins!`;
    // highlight win combo
    const combo = WIN_COMBOS.find(c => c.every(i => board[i] === result));
    if(combo){
      combo.forEach(i => cells[i].classList.add('win'));
    }
  }
}

// Returns 'X' or 'O' for winner, 'draw' or null if none (we return null when game still active)
function checkWinner(b){
  for(const combo of WIN_COMBOS){
    const [a,b1,c] = combo;
    if(b[a] && b[a] === b[b1] && b[a] === b[c]) return b[a];
  }
  return null;
}

// AI move using minimax for perfect play
function aiMove(){
  if(!gameActive) return;
  const best = minimax(board.slice(), ai);
  makeMove(best.index, ai);
}

// minimax returns {index, score}
function minimax(newBoard, player){
  const avail = newBoard.map((v,i)=> v ? null : i).filter(x=>x!==null);
  const winner = checkWinner(newBoard);
  if(winner === human) return {score: -10};
  if(winner === ai) return {score: 10};
  if(avail.length === 0) return {score: 0};

  const moves = [];
  for(const i of avail){
    const move = {};
    move.index = i;
    newBoard[i] = player;
    const result = minimax(newBoard, player === ai ? human : ai);
    move.score = result.score;
    newBoard[i] = null;
    moves.push(move);
  }

  // choose best move
  let bestMove;
  if(player === ai){
    let bestScore = -Infinity;
    for(const m of moves){
      if(m.score > bestScore){ bestScore = m.score; bestMove = m; }
    }
  }else{
    let bestScore = Infinity;
    for(const m of moves){
      if(m.score < bestScore){ bestScore = m.score; bestMove = m; }
    }
  }
  return bestMove;
}

// UI bindings
restartBtn.addEventListener('click', ()=> init());
modeSelect.addEventListener('change', ()=> init());
chooseX.addEventListener('click', ()=>{ chooseX.classList.add('active'); chooseO.classList.remove('active'); init();});
chooseO.addEventListener('click', ()=>{ chooseO.classList.add('active'); chooseX.classList.remove('active'); init();});

init();
