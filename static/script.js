let notificationsAllowed = false;
let activeProblems = new Set();
let typingTimer = null;
let lastNotifiedMessage = "";

// Fast but accurate
const DONE_TYPING_DELAY = 320;

/* -------------------------------
   Notification permission
-------------------------------- */
if ("Notification" in window) {
    Notification.requestPermission().then(permission => {
        notificationsAllowed = (permission === "granted");
    });
}

/* -------------------------------
   ANALYZE & NOTIFY (ONCE)
-------------------------------- */
function analyzeAndNotify() {
    clearTimeout(typingTimer);
    typingTimer = null;

    const study = Number(document.getElementById("study").value);
    const steps = Number(document.getElementById("steps").value);
    const water = Number(document.getElementById("water").value);
    const meals = Number(document.getElementById("meals").value);

    // Recalculate problems fresh
    activeProblems.clear();

    if (study > 0 && study < 2)
        activeProblems.add("📚 Study hours are low");

    if (steps > 0 && steps < 3000)
        activeProblems.add("👣 Steps walked are low");

    if (water > 0 && water < 6)
        activeProblems.add("💧 Water intake is low");

    if (meals > 0 && meals < 3)
        activeProblems.add("🥗 Meals are not sufficient");

    if (activeProblems.size === 0) {
        lastNotifiedMessage = "";
        return;
    }

    const message = Array.from(activeProblems).join("\n");

    // 🔒 STOP continuous notifications
    if (message === lastNotifiedMessage) return;

    if (notificationsAllowed) {
        new Notification("Habit Reminder", { body: message });
        lastNotifiedMessage = message;
    }
}

/* -------------------------------
   DEBOUNCED INPUT HANDLER
-------------------------------- */
function onUserTyping() {
    clearTimeout(typingTimer);

    typingTimer = setTimeout(() => {
        analyzeAndNotify();
    }, DONE_TYPING_DELAY);
}

async function getAISuggestions() {
    const study = Number(document.getElementById("study").value);
    const steps = Number(document.getElementById("steps").value);
    const water = Number(document.getElementById("water").value);
    const meals = Number(document.getElementById("meals").value);

    const response = await fetch("/ai-suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ study, steps, water, meals })
    });

    const data = await response.json();

    document.getElementById("result").innerHTML =
        data.suggestions.replace(/\n/g, "<br>");

    document.getElementById("aiOutput").classList.remove("hidden");
}

/* -------------------------------
   Attach events
-------------------------------- */
document.addEventListener("DOMContentLoaded", () => {

    ["study", "steps", "water", "meals"].forEach(id => {
        const el = document.getElementById(id);

        // While typing → debounce
        el.addEventListener("input", onUserTyping);

        // Field finished → immediate analyze
        el.addEventListener("blur", analyzeAndNotify);
    });

    const aiBtn = document.getElementById("aiBtn");
    if (aiBtn) {
        aiBtn.addEventListener("click", getAISuggestions);
    }
});
