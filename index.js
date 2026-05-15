// ─────────────────────────────────────────
//   STATE
// ─────────────────────────────────────────
let currentMode = "b2d"; // 'b2d' or 'd2b'

const EXAMPLES = {
  b2d: ["00000000", "00001111", "10101010", "11001010", "11111111"],
  d2b: ["0", "15", "42", "170", "255"],
};

// ─────────────────────────────────────────
//   MODE SWITCHING
// ─────────────────────────────────────────
function setMode(mode) {
  currentMode = mode;

  document.getElementById("btn-b2d").classList.toggle("active", mode === "b2d");
  document.getElementById("btn-d2b").classList.toggle("active", mode === "d2b");

  const inp = document.getElementById("main-input");
  inp.value = "";
  inp.placeholder = mode === "b2d" ? "e.g. 11001010" : "e.g. 202";
  inp.maxLength = mode === "b2d" ? 8 : 3;

  document.getElementById("input-label").textContent =
    mode === "b2d" ? "BINARY INPUT (8-bit)" : "DECIMAL INPUT (0–255)";
  document.getElementById("output-label").textContent =
    mode === "b2d" ? "DECIMAL OUTPUT" : "BINARY OUTPUT (8-bit)";
  document.getElementById("hint-text").textContent =
    mode === "b2d"
      ? "Enter an 8-digit binary number (only 0s and 1s)"
      : "Enter a decimal number between 0 and 255";

  resetOutput();
  buildExamples();
  renderBits("00000000");
}

// ─────────────────────────────────────────
//   CONVERSION LOGIC
// ─────────────────────────────────────────

// Binary → Decimal
function binaryToDecimal(bin) {
  let decimal = 0;
  for (let i = 0; i < bin.length; i++) {
    decimal = decimal * 2 + parseInt(bin[i]);
  }
  return decimal;
}

// Decimal → Binary (8-bit)
function decimalToBinary(dec) {
  if (dec === 0) return "00000000";
  let bin = "";
  let num = dec;
  while (num > 0) {
    bin = (num % 2) + bin;
    num = Math.floor(num / 2);
  }
  // Pad to 8 bits
  while (bin.length < 8) bin = "0" + bin;
  return bin;
}

// ─────────────────────────────────────────
//   INPUT HANDLER
// ─────────────────────────────────────────
function handleInput() {
  const inp = document.getElementById("main-input");
  const raw = inp.value;

  if (currentMode === "b2d") {
    handleBinaryInput(raw);
  } else {
    handleDecimalInput(raw);
  }
}

function handleBinaryInput(raw) {
  const inp = document.getElementById("main-input");
  const hint = document.getElementById("hint-text");

  // Allow only 0 and 1
  if (raw && !/^[01]*$/.test(raw)) {
    inp.classList.add("error");
    hint.textContent = "⚠ Only 0 and 1 are allowed in binary!";
    hint.classList.add("error-msg");
    resetOutput();
    renderBits("00000000");
    return;
  }

  inp.classList.remove("error");
  hint.classList.remove("error-msg");

  if (raw.length === 0) {
    hint.textContent = "Enter an 8-digit binary number (only 0s and 1s)";
    resetOutput();
    renderBits("00000000");
    return;
  }

  if (raw.length < 8) {
    hint.textContent = `${raw.length}/8 digits entered — need ${8 - raw.length} more`;
    resetOutput();
    // Show partial bits
    const padded = raw.padEnd(8, "0");
    renderBits(padded, raw.length);
    return;
  }

  // Full 8-bit input
  hint.textContent = "✓ Valid 8-bit binary number";
  hint.style.color = "var(--green)";
  const result = binaryToDecimal(raw);
  showOutput(result.toString());
  renderBits(raw);

  setTimeout(() => {
    hint.style.color = "";
    hint.classList.remove("error-msg");
  }, 1500);
}

function handleDecimalInput(raw) {
  const inp = document.getElementById("main-input");
  const hint = document.getElementById("hint-text");

  // Allow only digits
  if (raw && !/^\d*$/.test(raw)) {
    inp.classList.add("error");
    hint.textContent = "⚠ Only digits 0–9 allowed!";
    hint.classList.add("error-msg");
    resetOutput();
    renderBits("00000000");
    return;
  }

  inp.classList.remove("error");
  hint.classList.remove("error-msg");

  if (raw.length === 0) {
    hint.textContent = "Enter a decimal number between 0 and 255";
    resetOutput();
    renderBits("00000000");
    return;
  }

  const num = parseInt(raw, 10);

  if (num > 255) {
    inp.classList.add("error");
    hint.textContent = "⚠ Maximum value is 255 (8-bit limit)";
    hint.classList.add("error-msg");
    resetOutput();
    renderBits("00000000");
    return;
  }

  hint.textContent = `✓ Valid decimal → converting to binary`;
  hint.style.color = "var(--green)";

  const binResult = decimalToBinary(num);
  showOutput(binResult);
  renderBits(binResult);

  setTimeout(() => {
    hint.style.color = "";
  }, 1500);
}

// ─────────────────────────────────────────
//   OUTPUT
// ─────────────────────────────────────────
function showOutput(value) {
  const box = document.getElementById("output-box");
  const val = document.getElementById("output-value");
  const btn = document.getElementById("copy-btn");

  box.classList.add("has-result");
  val.classList.remove("empty");
  val.textContent = value;
  btn.classList.remove("hidden");
  btn.dataset.value = value;
}

function resetOutput() {
  const box = document.getElementById("output-box");
  const val = document.getElementById("output-value");
  const btn = document.getElementById("copy-btn");

  box.classList.remove("has-result");
  val.classList.add("empty");
  val.textContent = "Waiting for input...";
  btn.classList.add("hidden");
}

function copyResult() {
  const value = document.getElementById("copy-btn").dataset.value;
  navigator.clipboard.writeText(value).then(() => {
    const btn = document.getElementById("copy-btn");
    btn.textContent = "COPIED!";
    setTimeout(() => (btn.textContent = "COPY"), 1500);
  });
}

function clearInput() {
  document.getElementById("main-input").value = "";
  handleInput();
  document.getElementById("main-input").focus();
}

// ─────────────────────────────────────────
//   BIT VISUALIZATION
// ─────────────────────────────────────────
function buildBitsGrid() {
  const grid = document.getElementById("bits-grid");
  grid.innerHTML = "";
  const powers = [128, 64, 32, 16, 8, 4, 2, 1];
  powers.forEach((p, i) => {
    const cell = document.createElement("div");
    cell.className = "bit-cell";
    cell.innerHTML = `
      <div class="bit-power">2<sup>${7 - i}</sup></div>
      <div class="bit-box" id="bit-${i}">0</div>
      <div class="bit-value" id="bitval-${i}">${p}</div>
    `;
    grid.appendChild(cell);
  });
}

function renderBits(binary, activeCount = 8) {
  const padded = binary.padEnd(8, "0").substring(0, 8);
  const powers = [128, 64, 32, 16, 8, 4, 2, 1];
  for (let i = 0; i < 8; i++) {
    const box = document.getElementById(`bit-${i}`);
    const val = document.getElementById(`bitval-${i}`);
    if (!box) continue;
    const isOne = padded[i] === "1";
    const isActive = i < activeCount;
    box.textContent = isActive ? padded[i] : "·";
    box.classList.toggle("on", isOne && isActive);
    val.classList.toggle("on", isOne && isActive);
  }
}

// ─────────────────────────────────────────
//   EXAMPLES
// ─────────────────────────────────────────
function buildExamples() {
  const section = document.getElementById("examples-section");
  section.innerHTML = '<div class="ex-label">// try these:</div>';
  EXAMPLES[currentMode].forEach((ex) => {
    const chip = document.createElement("button");
    chip.className = "ex-chip";
    chip.textContent = ex;
    chip.onclick = () => {
      document.getElementById("main-input").value = ex;
      handleInput();
    };
    section.appendChild(chip);
  });
}

// ─────────────────────────────────────────
//   INIT
// ─────────────────────────────────────────
buildBitsGrid();
renderBits("00000000");
buildExamples();
