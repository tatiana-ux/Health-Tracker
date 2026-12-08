const STORAGE_KEY = "personalHealthTracker";
let selectedDate = getTodayKey();
let waterChart;
let stepsChart;

const defaultStore = {
    settings: {
        waterGoal: 8,
        stepGoal: 10000
    },
    entries: {}
};

document.addEventListener("DOMContentLoaded", initialize);

function initialize() {
    const dateInput = document.querySelector("#trackingDate");
    dateInput.value = selectedDate;
    dateInput.max = getTodayKey();

    bindEvents();
    loadSelectedDate();
    renderWeeklyCharts();
}

function bindEvents() {
    document.querySelector("#trackingDate")
        .addEventListener("change", event => {
            if (!event.target.value) return;

            selectedDate = event.target.value;
            loadSelectedDate();
            renderWeeklyCharts();
        });

    document.querySelector("#addWater")
        .addEventListener("click", () => updateWater(1));

    document.querySelector("#removeWater")
        .addEventListener("click", () => updateWater(-1));

    document.querySelector("#resetWater")
        .addEventListener("click", resetWater);

    document.querySelector("#calculateBMI")
        .addEventListener("click", calculateBMI);

    document.querySelector("#saveSteps")
        .addEventListener("click", saveSteps);

    document.querySelector("#saveMood")
        .addEventListener("click", saveMood);

    document.querySelector("#saveSleep")
        .addEventListener("click", saveSleep);

    document.querySelector("#saveGoal")
        .addEventListener("click", saveGoal);

    document.querySelector("#waterGoal")
        .addEventListener("change", saveSettings);

    document.querySelector("#stepGoal")
        .addEventListener("change", saveSettings);
}

function getStore() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        if (!saved || typeof saved !== "object") return structuredClone(defaultStore);

        return {
            settings: {
                ...defaultStore.settings,
                ...(saved.settings || {})
            },
            entries: saved.entries || {}
        };
    } catch {
        return structuredClone(defaultStore);
    }
}

function setStore(store) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function getEntry(date = selectedDate) {
    const store = getStore();
    return store.entries[date] || {
        water: 0,
        steps: 0,
        mood: "",
        sleep: null,
        goal: "",
        bmi: null,
        height: "",
        weight: ""
    };
}

function updateEntry(updates) {
    const store = getStore();
    store.entries[selectedDate] = {
        ...getEntry(),
        ...updates
    };

    setStore(store);
    updateSummary();
}

function getTodayKey() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function dateFromKey(key) {
    return new Date(`${key}T12:00:00`);
}

function formatDate(key) {
    return dateFromKey(key).toLocaleDateString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric"
    });
}

function loadSelectedDate() {
    clearResultMessages();

    const store = getStore();
    const entry = getEntry();

    document.querySelector("#waterGoal").value =
        store.settings.waterGoal || defaultStore.settings.waterGoal;

    document.querySelector("#stepGoal").value =
        store.settings.stepGoal || defaultStore.settings.stepGoal;

    document.querySelector("#waterCount").textContent =
        `${entry.water || 0} ${entry.water === 1 ? "glass" : "glasses"}`;

    document.querySelector("#steps").value = entry.steps || "";
    document.querySelector("#mood").value = entry.mood || "";
    document.querySelector("#sleepHours").value =
        entry.sleep === null ? "" : entry.sleep;

    document.querySelector("#goal").value = entry.goal || "";
    document.querySelector("#height").value = entry.height || "";
    document.querySelector("#weight").value = entry.weight || "";

    if (entry.bmi) {
        showBMICategory(entry.bmi);
    }

    updateSummary();
}

function updateWater(change) {
    const entry = getEntry();
    const water = Math.max(0, (entry.water || 0) + change);

    updateEntry({ water });

    document.querySelector("#waterCount").textContent =
        `${water} ${water === 1 ? "glass" : "glasses"}`;

    renderWeeklyCharts();
}

function resetWater() {
    if (!window.confirm(`Clear water records for ${formatDate(selectedDate)}?`)) {
        return;
    }

    updateEntry({ water: 0 });
    document.querySelector("#waterCount").textContent = "0 glasses";
    renderWeeklyCharts();
}

function saveSettings() {
    const waterGoalInput = document.querySelector("#waterGoal");
    const stepGoalInput = document.querySelector("#stepGoal");

    const waterGoal = clampNumber(waterGoalInput.value, 1, 100, 8);
    const stepGoal = clampNumber(stepGoalInput.value, 100, 200000, 10000);

    waterGoalInput.value = waterGoal;
    stepGoalInput.value = stepGoal;

    const store = getStore();
    store.settings = { waterGoal, stepGoal };
    setStore(store);

    updateSummary();
    renderWeeklyCharts();
}

function calculateBMI() {
    const heightInput = document.querySelector("#height");
    const weightInput = document.querySelector("#weight");
    const height = Number(heightInput.value);
    const weight = Number(weightInput.value);
    const result = document.querySelector("#bmiResult");

    if (height < 30 || height > 300 || weight < 1 || weight > 500) {
        result.textContent = "Enter a valid height and weight.";
        return;
    }

    const bmi = weight / ((height / 100) ** 2);

    updateEntry({
        bmi: Number(bmi.toFixed(1)),
        height,
        weight
    });

    showBMICategory(bmi);
}

function showBMICategory(bmi) {
    let category;
    let description;

    if (bmi < 18.5) {
        category = "Underweight";
        description = "Below the standard healthy range.";
    } else if (bmi < 25) {
        category = "Healthy range";
        description = "Within the standard healthy range.";
    } else if (bmi < 30) {
        category = "Overweight";
        description = "Above the standard healthy range.";
    } else {
        category = "Obesity range";
        description = "Well above the standard healthy range.";
    }

    document.querySelector("#bmiResult").textContent =
        `BMI ${Number(bmi).toFixed(1)} — ${category}. ${description}`;
}

function saveSteps() {
    const input = document.querySelector("#steps");
    const steps = clampNumber(input.value, 0, 200000, null);
    const result = document.querySelector("#stepsResult");

    if (steps === null) {
        result.textContent = "Enter steps between 0 and 200,000.";
        return;
    }

    input.value = steps;
    updateEntry({ steps });

    result.textContent =
        `Saved ${steps.toLocaleString()} steps.`;
}

function saveMood() {
    const mood = document.querySelector("#mood").value;
    const result = document.querySelector("#moodResult");

    if (!mood) {
        result.textContent = "Select a mood first.";
        return;
    }

    updateEntry({ mood });
    result.textContent = `Mood saved: ${mood}.`;
    updateSummary();
}

function saveSleep() {
    const input = document.querySelector("#sleepHours");
    const sleep = clampNumber(input.value, 0, 24, null);
    const result = document.querySelector("#sleepResult");

    if (sleep === null) {
        result.textContent = "Enter sleep between 0 and 24 hours.";
        return;
    }

    input.value = sleep;
    updateEntry({ sleep });

    let message = "Sleep recorded.";
    if (sleep < 6) message = "Below the recommended range.";
    else if (sleep <= 9) message = "Within the usual adult range.";
    else message = "Above the usual adult range.";

    result.textContent = `${sleep} hours — ${message}`;
}

function saveGoal() {
    const input = document.querySelector("#goal");
    const goal = input.value.trim();
    const result = document.querySelector("#goalResult");

    if (!goal) {
        result.textContent = "Enter your goal before saving.";
        return;
    }

    updateEntry({ goal });
    result.textContent = `Goal saved: ${goal}`;
}

function updateSummary() {
    const store = getStore();
    const entry = getEntry();

    const water = entry.water || 0;
    const steps = entry.steps || 0;
    const sleep = entry.sleep;

    const waterGoal = store.settings.waterGoal;
    const stepGoal = store.settings.stepGoal;

    document.querySelector("#waterSummary").textContent =
        `${water} / ${waterGoal}`;

    document.querySelector("#stepsSummary").textContent =
        `${steps.toLocaleString()} / ${stepGoal.toLocaleString()}`;

    document.querySelector("#waterProgress").style.width =
        `${Math.min(100, (water / waterGoal) * 100)}%`;

    document.querySelector("#stepsProgress").style.width =
        `${Math.min(100, (steps / stepGoal) * 100)}%`;

    document.querySelector("#sleepSummary").textContent =
        sleep === null ? "—" : `${sleep} h`;

    document.querySelector("#sleepQuality").textContent =
        sleep === null
            ? "Not recorded"
            : sleep < 6
                ? "Below usual range"
                : sleep <= 9
                    ? "Healthy range"
                    : "Above usual range";

    document.querySelector("#moodSummary").textContent =
        entry.mood ? entry.mood : "—";

    document.querySelector("#moodDateStatus").textContent =
        entry.mood ? "Recorded" : "Not recorded";
}

function clampNumber(value, minimum, maximum, fallback) {
    if (value === "" || value === null) return fallback;

    const number = Number(value);

    if (!Number.isFinite(number)) return fallback;
    if (number < minimum || number > maximum) return fallback;

    return number;
}

function clearResultMessages() {
    document.querySelectorAll(".result").forEach(element => {
        element.textContent = "";
    });
}

function getRecentDates() {
    const baseDate = dateFromKey(selectedDate);
    const dates = [];

    for (let index = 6; index >= 0; index--) {
        const date = new Date(baseDate);
        date.setDate(baseDate.getDate() - index);

        const key =
            `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}` +
            `-${String(date.getDate()).padStart(2, "0")}`;

        dates.push(key);
    }

    return dates;
}

function renderWeeklyCharts() {
    if (typeof Chart === "undefined") return;

    const store = getStore();
    const dates = getRecentDates();

    const labels = dates.map(key =>
        dateFromKey(key).toLocaleDateString(undefined, {
            weekday: "short"
        })
    );

    const waterValues = dates.map(key =>
        store.entries[key]?.water || 0
    );

    const stepValues = dates.map(key =>
        store.entries[key]?.steps || 0
    );

    if (waterChart) waterChart.destroy();
    if (stepsChart) stepsChart.destroy();

    const commonOptions = {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
            legend: {
                display: false
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: {
                    precision: 0
                },
                grid: {
                    color: "#edf1f7"
                }
            },
            x: {
                grid: {
                    display: false
                }
            }
        }
    };

    waterChart = new Chart(document.querySelector("#waterChart"), {
        type: "bar",
        data: {
            labels,
            datasets: [{
                label: "Glasses",
                data: waterValues,
                backgroundColor: "#60a5fa",
                borderRadius: 8
            }]
        },
        options: commonOptions
    });

    stepsChart = new Chart(document.querySelector("#stepsChart"), {
        type: "line",
        data: {
            labels,
            datasets: [{
                label: "Steps",
                data: stepValues,
                borderColor: "#2563eb",
                backgroundColor: "rgba(37, 99, 235, 0.12)",
                borderWidth: 3,
                pointRadius: 4,
                pointHoverRadius: 6,
                fill: true,
                tension: 0.35
            }]
        },
        options: commonOptions
    });
}
