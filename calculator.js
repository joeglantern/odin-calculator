const MAX_DIGITS = 12;
const DIGIT_LIMIT = `${MAX_DIGITS} digits is the limit`;
const DIVIDE_BY_ZERO = "Divide by 0? Nope.";
const TOO_BIG = "Too big to show";
const SUPERSCRIPTS = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };

const add = (first, second) => first + second;
const subtract = (first, second) => first - second;
const multiply = (first, second) => first * second;
const divide = (first, second) => (second === 0 ? null : first / second);
const operations = { "+": add, "-": subtract, "*": multiply, "/": divide };

const operate = (operator, first, second) => operations[operator](first, second);
const emptyState = () => ({ first: null, operator: null, entry: "", display: "0", notice: "" });

// 1e+23 is programmer's notation, so very large and very small numbers read as 1 × 10²³.
function format(number) {
  const size = Math.abs(number);
  const isPlain = size === 0 || (size >= 1e-4 && size < 10 ** MAX_DIGITS);
  if (isPlain) return String(number).replace("-", "−");
  const [digits, power] = number.toExponential().split("e");
  const raised = [...power.replace("+", "")].map((character) => SUPERSCRIPTS[character]).join("");
  return `${digits.replace("-", "−")}\u00a0×\u00a010${raised}`;
}

function evaluate(state) {
  const result = operate(state.operator, state.first, Number(state.entry));
  if (result === null) return { ...emptyState(), display: DIVIDE_BY_ZERO };
  if (!Number.isFinite(result)) return { ...emptyState(), display: TOO_BIG };
  const rounded = Number(result.toPrecision(MAX_DIGITS));
  return { ...emptyState(), first: rounded, display: format(rounded) };
}

function type(state, character) {
  const start = state.operator ? state : { ...state, first: null };
  const entry = character === "." ? `${state.entry || "0"}.` : state.entry === "0" ? character : state.entry + character;
  return { ...start, entry, display: entry };
}

function press(previous, key) {
  const state = { ...previous, notice: "" };

  if (key === "clear") return emptyState();

  if (/^\d$/.test(key)) {
    const isFull = state.entry.replace(".", "").length >= MAX_DIGITS;
    return isFull ? { ...state, notice: DIGIT_LIMIT } : type(state, key);
  }

  if (key === ".") return state.entry.includes(".") ? state : type(state, key);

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
  return { ...state, first, operator: key, entry: "", display: format(first) };
}

const run = (keys) => keys.split(" ").reduce(press, emptyState());
const calculator = { add, subtract, multiply, divide, operate, emptyState, press, format, run };

// The browser has no module object; there the page's script uses the calculator constant.
if (typeof module !== "undefined") module.exports = calculator;
