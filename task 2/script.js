/* Tic-Tac-Toe AI — Minimax + Alpha-Beta
   Modes: unbeatable | medium | easy
   Author: You (for internship)
*/

const boardEl = document.getElementById("board");
const statusEl = document.getElementById("status");
const resetBtn = document.getElementById("resetBtn");
const markSelect = document.getElementById("markSelect");
const levelSelect = document.getElementById("levelSelect");

let board, human, ai, current, gameOver;

const LINES = [
  [0,1,2],[3,4,5],[6,7,8], // rows
  [0,3,6],[1,4,7],[2,5,8], // cols
  [0,4,8],[2,4,6]          // diagonals
];

init();

// ---------- Setup ----------
function init(){
  board = Array(9).fill("");
  human = markSelect.value;               // 'X' or 'O'
  ai = human === "X" ? "O" : "X";
  current = "X";                          // X always starts
  gameOver = false;
  for (const c of boardEl.querySelectorAll(".cell")) {
    c.textContent = "";
    c.className = "cell";
    c.disabled = false;
  }
  updateStatus();
  // If human chose 'O', AI makes the first move
  if (human === "O") {
    setTimeout(aiMove, 350);
  }
}

function updateStatus(text){
  if (text) { statusEl.innerHTML = text; return; }
  statusEl.innerHTML = gameOver
    ? statusEl.innerHTML
    : (current === human ? "Your turn." : "AI is thinking…");
}

// ---------- UI events ----------
boardEl.addEventListener("click", (e)=>{
  const cell = e.target.closest(".cell");
  if (!cell || gameOver) return;
  const i = Number(cell.dataset.i);
  if (board[i]) return;

  if (current !== human) return; // wait for AI
  play(i, human);
  if (!gameOver) setTimeout(aiMove, 250);
});

resetBtn.addEventListener("click", init);
markSelect.addEventListener("change", init);
levelSelect.addEventListener("change", ()=>{ if (!gameOver) updateStatus(); });

// ---------- Game mechanics ----------
function play(i, mark){
  board[i] = mark;
  const cell = boardEl.querySelector(`.cell[data-i="${i}"]`);
  cell.textContent = mark;
  cell.classList.add("filled", mark.toLowerCase());

  const win = winner(board);
  if (win) {
    endGame(win);
  } else if (isFull(board)) {
    endGame(null);
  } else {
    current = mark === "X" ? "O" : "X";
    updateStatus();
  }
}

function endGame(winMark){
  gameOver = true;
  if (winMark) {
    // highlight winning line
    for (const line of LINES){
      const [a,b,c] = line;
      if (board[a] && board[a] === board[b] && board[a] === board[c]){
        for (const k of line){
          boardEl.querySelector(`.cell[data-i="${k}"]`).classList.add("win");
        }
        break;
      }
    }
  }
  for (const c of boardEl.querySelectorAll(".cell")) c.disabled = true;

  if (!winMark) {
    updateStatus("It's a draw 👔");
  } else if (winMark === human) {
    updateStatus("You win! 🎉");
  } else {
    updateStatus("AI wins 🤖");
  }
}

function isFull(state){ return state.every(v => v); }

function emptyIndices(state){
  const arr = [];
  for (let i=0;i<state.length;i++) if (!state[i]) arr.push(i);
  return arr;
}

function winner(state){
  for (const [a,b,c] of LINES){
    if (state[a] && state[a] === state[b] && state[a] === state[c]) return state[a];
  }
  return null;
}

// ---------- AI ----------
function aiMove(){
  if (gameOver) return;

  const level = levelSelect.value;
  let move;

  if (level === "easy") {
    // random empty cell
    const empties = emptyIndices(board);
    move = empties[Math.floor(Math.random()*empties.length)];
  } else if (level === "medium") {
    // 70% minimax best, 30% random (to feel human)
    const empties = emptyIndices(board);
    if (Math.random() < 0.3) {
      move = empties[Math.floor(Math.random()*empties.length)];
    } else {
      move = bestMove(board, ai);
    }
  } else {
    // unbeatable
    move = bestMove(board, ai);
  }

  play(move, ai);
}

function bestMove(state, player){
  let bestScore = -Infinity, move = null;
  const alphaInit = -Infinity, betaInit = Infinity;
  for (const i of emptyIndices(state)){
    state[i] = player;
    const score = minimax(state, 0, false, player, alphaInit, betaInit);
    state[i] = "";
    if (score > bestScore){
      bestScore = score;
      move = i;
    }
  }
  return move;
}

/* Minimax with Alpha-Beta Pruning
   Scores from AI perspective:
   AI win: 10 - depth  |  Human win: depth - 10  |  Draw: 0
*/
function minimax(state, depth, isMaximizing, aiPlayer, alpha, beta){
  const opp = aiPlayer === "X" ? "O" : "X";
  const winMark = winner(state);
  if (winMark === aiPlayer)   return 10 - depth;
  if (winMark === opp)        return depth - 10;
  if (isFull(state))          return 0;

  if (isMaximizing){
    let best = -Infinity;
    for (const i of emptyIndices(state)){
      state[i] = aiPlayer;
      const score = minimax(state, depth+1, false, aiPlayer, alpha, beta);
      state[i] = "";
      best = Math.max(best, score);
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break; // prune
    }
    return best;
  } else {
    let best = Infinity;
    for (const i of emptyIndices(state)){
      state[i] = opp;
      const score = minimax(state, depth+1, true, aiPlayer, alpha, beta);
      state[i] = "";
      best = Math.min(best, score);
      beta = Math.min(beta, best);
      if (beta <= alpha) break; // prune
    }
    return best;
  }
}
