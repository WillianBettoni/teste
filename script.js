"use strict";

const board = document.querySelector("#board");
const runner = board.querySelector(".runner");
const log = board.querySelector(".log");
const action = document.querySelector("#action");
const statusText = document.querySelector("#status");
const hint = document.querySelector("#hint");
const score = document.querySelector("#score");
const steps = document.querySelectorAll(".steps i");
const letter = document.querySelector("#letter");
const goal = steps.length;
const jumpDuration = 0.86;

let cleared = 0;
let logPosition = 1;
let jumpTime = jumpDuration;
let previousTime = null;
let frame = 0;
let letterTimer = 0;

function updateScore() {
  score.textContent = cleared + " de " + goal + " saltos";
  steps.forEach((step, index) => step.classList.toggle("done", index < cleared));
}

function setScene(state, title, buttonLabel) {
  board.dataset.state = state;
  statusText.textContent = title;
  action.firstChild.textContent = buttonLabel + " ";
  board.setAttribute("aria-label", buttonLabel);
  hint.hidden = state === "won";
}

function startGame() {
  clearTimeout(letterTimer);
  cancelAnimationFrame(frame);
  cleared = 0;
  updateScore();
  jumpTime = jumpDuration;
  previousTime = null;
  logPosition = 1;
  runner.style.transform = "";
  log.style.left = "100%";
  log.hidden = false;
  setScene("playing", "Lá vamos nós!", "Pular");
  frame = requestAnimationFrame(tick);
}

function openLetter() {
  clearTimeout(letterTimer);
  if (!letter.open) {
    letter.showModal();
    letter.scrollTop = 0;
  }
}

function tick(now) {
  if (previousTime === null) previousTime = now;
  const delta = Math.min((now - previousTime) / 1000, 0.05);
  previousTime = now;

  const width = board.clientWidth;
  const speed = Math.max(240, width * 0.47);
  logPosition -= delta * speed / width;
  jumpTime = Math.min(jumpTime + delta, jumpDuration);
  const phase = jumpTime / jumpDuration;
  const height = 4 * phase * (1 - phase) * Math.min(135, board.clientHeight * 0.42);
  runner.style.transform = "translateY(" + -height + "px)";
  log.style.left = (logPosition * 100) + "%";

  // As margens transparentes do GIF e as flores nas pontas do tronco ficam fora da colisão.
  const runnerLeft = runner.offsetLeft + runner.clientWidth * 0.27;
  const runnerRight = runner.offsetLeft + runner.clientWidth * 0.74;
  const logLeft = logPosition * width + log.clientWidth * 0.09;
  const logRight = logPosition * width + log.clientWidth * 0.88;
  if (logLeft < runnerRight && logRight > runnerLeft && height < log.clientWidth * 0.23) {
    setScene("lost", "Ops, foi por pouco!", "Tentar de novo");
    return;
  }

  if (logRight <= runnerLeft) {
    cleared++;
    updateScore();
    if (cleared === goal) {
      log.hidden = true;
      runner.style.transform = "";
      setScene("won", "O Fofito trouxe sua carta!", "Abrir a carta");
      letterTimer = setTimeout(openLetter, 750);
      return;
    }
    logPosition = 1;
    log.style.left = "100%";
  }
  frame = requestAnimationFrame(tick);
}

function activate() {
  switch (board.dataset.state) {
    case "playing":
      if (jumpTime === jumpDuration) jumpTime = 0;
      break;
    case "won":
      openLetter();
      break;
    default:
      startGame();
  }
}

board.addEventListener("click", activate);
action.addEventListener("click", activate);
document.addEventListener("keydown", (event) => {
  if (letter.open || event.altKey || event.ctrlKey || event.metaKey) return;
  const jumpKey = event.code === "Space" || event.key === "ArrowUp";
  if (jumpKey || (event.key === "Enter" && event.target === board)) {
    event.preventDefault();
    if (!event.repeat) activate();
  }
});
document.addEventListener("visibilitychange", () => { previousTime = null; });
document.querySelector("#close-letter").addEventListener("click", () => letter.close());
document.querySelector("#replay").addEventListener("click", () => {
  letter.close();
  action.focus();
  startGame();
});
