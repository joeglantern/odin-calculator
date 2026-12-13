const MAX_DIGITS = 12;
const DIVIDE_BY_ZERO = "Divide by 0? Nope.";

const add = (first, second) => first + second;
const subtract = (first, second) => first - second;
const multiply = (first, second) => first * second;
const divide = (first, second) => (second === 0 ? null : first / second);
const operations = { "+": add, "-": subtract, "*": multiply, "/": divide };

const operate = (operator, first, second) => operations[operator](first, second);
const emptyState = () => ({ first: null, operator: null, entry: "", display: "0" });

function evaluate(state) {
  const result = operate(state.operator, state.first, Number(state.entry));
  if (result === null) return { ...emptyState(), display: DIVIDE_BY_ZERO };
  const rounded = Number(result.toPrecision(MAX_DIGITS));
  return { first: rounded, operator: null, entry: "", display: String(rounded) };
}

function press(state, key) {
  if (key === "clear") return emptyState();

  if (/^\d$/.test(key)) {
    if (state.entry.replace(/\D/g, "").length >= MAX_DIGITS) return state;
    const base = state.operator ? state : { ...state, first: null };
    const entry = state.entry === "0" ? key : state.entry + key;
    return { ...base, entry, display: entry };
  }

  if (key === ".") {
    if (state.entry.includes(".")) return state;
    const base = state.operator ? state : { ...state, first: null };
    const entry = `${state.entry || "0"}.`;
    return { ...base, entry, display: entry };
  }

  if (key === "backspace") {
    if (!state.entry) return state;
    const entry = state.entry.slice(0, -1);
    return { ...state, entry, display: entry || "0" };
  }

  const ready = state.operator && state.entry;
  if (key === "=") return ready ? evaluate(state) : state;

  if (ready) {
    const next = evaluate(state);
    return next.first === null ? next : { ...next, operator: key };
  }
  const first = state.entry ? Number(state.entry) : state.first ?? 0;
  return { first, operator: key, entry: "", display: String(first) };
}

const run = (keys) => keys.split(" ").reduce(press, emptyState()).display;
const calculator = { add, subtract, multiply, divide, operate, emptyState, press, run };

// The browser has no module object; there the page's script uses the calculator constant.
if (typeof module !== "undefined") module.exports = calculator;
