const TAPE_LINES = 3;
const SIGNS = { "+": "+", "-": "−", "*": "×", "/": "÷" };
const KEYBOARD = { Enter: "=", Escape: "clear", Delete: "clear", Backspace: "backspace", ",": ".", x: "*", X: "*" };

const display = document.querySelector("#display");
const pending = document.querySelector("#pending");
const tape = document.querySelector("#tape");
const keys = document.querySelector("#keys");
const pointKey = keys.querySelector('[data-key="."]');

const withMinus = (number) => String(number).replaceAll("-", "−");

let state = calculator.emptyState();

function printSum(before, after) {
  const line = document.createElement("li");
  line.textContent = [before.first, SIGNS[before.operator], Number(before.entry), "=", after.first].map(withMinus).join(" ");
  tape.append(line);
  while (tape.children.length > TAPE_LINES) tape.firstElementChild.remove();
}

function show() {
  display.textContent = withMinus(state.display);
  display.classList.toggle("long", state.display.length > 12);
  pending.textContent = state.operator ? `${withMinus(state.first)} ${SIGNS[state.operator]}` : "";
  pointKey.disabled = state.entry.includes(".");
}

function pressKey(key) {
  const before = state;
  state = calculator.press(state, key);
  const evaluated = before.operator && before.entry && (key === "=" || key in SIGNS);
  if (evaluated && state.first !== null) printSum(before, state);
  show();
}

keys.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (button) pressKey(button.dataset.key);
});

document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const key = KEYBOARD[event.key] ?? event.key;
  const button = keys.querySelector(`[data-key="${CSS.escape(key)}"]`);
  if (!button) return;
  // Without this, Enter would also click whichever button has focus.
  event.preventDefault();
  if (event.repeat && key !== "backspace") return;
  if (!button.disabled) pressKey(key);
  button.classList.add("down");
  setTimeout(() => button.classList.remove("down"), 100);
});

show();
