let lastQuestion = "";
let intervalId = null;
let stopped = false; // flag to stop everything

// Get question text
function getQuestionText() {
    if (stopped) return null;
    const el = document.querySelector(".question-text");
    return el ? el.innerText.trim() || null : null;
}

// Solve +, -, −, ×, ÷, squares (²), √, and percentages (a% of b)
function solveExpression(question) {
    if (stopped) return null;

    // Percentage: a% of b
    const percentMatch = question.match(/(\d+)\s*%\s*of\s*(\d+)/i);
    if (percentMatch) {
        const a = parseInt(percentMatch[1], 10);
        const b = parseInt(percentMatch[2], 10);
        return Math.round((a / 100) * b);
    }

    // Square root √a
    const sqrtMatch = question.match(/√\s*(\d+)/);
    if (sqrtMatch) return Math.sqrt(parseInt(sqrtMatch[1], 10));

    // Square a²
    const squareMatch = question.match(/(\d+)\s*²/);
    if (squareMatch) return parseInt(squareMatch[1], 10) ** 2;

    // Simple binary operators
    const match = question.match(/(\d+)\s*([+\-−×÷])\s*(\d+)/);
    if (!match) return null;

    const a = parseInt(match[1], 10);
    const b = parseInt(match[3], 10);
    const op = match[2];

    switch (op) {
        case "+": return a + b;
        case "-":
        case "−": return a - b;
        case "×": return a * b;
        case "÷": return a / b; // guaranteed integer
        default: return null;
    }
}

// Copy to clipboard
async function copyToClipboard(text) {
    if (stopped) return;
    try { await navigator.clipboard.writeText(String(text)); } 
    catch (err) { console.error("Clipboard failed", err); }
}

// Paste answer into input
function pasteAnswer(answer) {
    if (stopped) return;
    const input = document.querySelector(".answer-input");
    if (input) {
        input.value = answer;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("change", { bubbles: true }));
    }
}

// Click ▶ Play Again if visible
function clickPlayAgain() {
    if (stopped) return;
    const btn = Array.from(document.querySelectorAll("button"))
        .find(b => b.innerText.trim() === "▶ Play Again");

    if (btn) {
        const style = window.getComputedStyle(btn);
        const rect = btn.getBoundingClientRect();
        const isVisible = rect.width > 0 && rect.height > 0 &&
                          style.display !== "none" && style.visibility !== "hidden" && !btn.disabled;

        if (isVisible) {
            try { btn.click(); console.log("Clicked ▶ Play Again"); } 
            catch (e) { console.warn("Failed to click ▶ Play Again", e); }
        }
    }
}

// Show answer in small window
function createWindow(answer) {
    let box = document.getElementById("mbt-window");
    if (!box) {
        box = document.createElement("div");
        box.id = "mbt-window";
        document.body.appendChild(box);
    }
    box.innerHTML = `
        <div class="mbt-header"><span>Answer</span></div>
        <div class="mbt-answer">${answer}</div>
    `;
}

// Create STOP button
function createStopButton() {
    if (document.getElementById("mbt-stop-btn")) return; // already exists

    const btn = document.createElement("button");
    btn.id = "mbt-stop-btn";
    btn.innerText = "STOP";
    btn.style.position = "fixed";
    btn.style.top = "10px";
    btn.style.left = "10px";
    btn.style.zIndex = 9999;
    btn.style.backgroundColor = "red";
    btn.style.color = "white";
    btn.style.border = "none";
    btn.style.padding = "5px 10px";
    btn.style.cursor = "pointer";
    btn.style.fontWeight = "bold";

    btn.onclick = () => {
        stopped = true;
        if (intervalId) clearInterval(intervalId);
        console.log("Extension STOPPED. Doing NOTHING now.");
    };

    document.body.appendChild(btn);
}

// Main loop
async function checkQuestion() {
    if (stopped) return;

    const q = getQuestionText();
    if (!q) return;

    if (q === lastQuestion) return;
    lastQuestion = q;

    const answer = solveExpression(q);
    if (answer !== null) {
        createWindow(answer);
        await copyToClipboard(answer);
        pasteAnswer(answer);
        setTimeout(clickPlayAgain, 50);
    }
}

// Initialize
function initExtension() {
    createStopButton();
    intervalId = setInterval(checkQuestion, 0);
}

// Run
initExtension();