// WATER TRACKER
let water = localStorage.getItem("water") || 0;

document.getElementById("waterCount").innerText =
    water + " Glasses";

// BMI CALCULATOR
function calculateBMI() {

    let height =
        document.getElementById("height").value / 100;

    let weight =
        document.getElementById("weight").value;

    if (!height || !weight) {
        document.getElementById("bmiResult").innerText =
            "Please enter height and weight.";
        return;
    }

    let bmi = weight / (height * height);

    document.getElementById("bmiResult").innerText =
        "Your BMI: " + bmi.toFixed(1);
}

// WATER TRACKER
function addWater() {

    water++;

    localStorage.setItem("water", water);

    document.getElementById("waterCount").innerText =
        water + " Glasses";
}

function resetWater() {

    water = 0;

    localStorage.setItem("water", water);

    document.getElementById("waterCount").innerText =
        "0 Glasses";
}

// STEPS
function saveSteps() {

    let steps =
        document.getElementById("steps").value;

    localStorage.setItem("steps", steps);

    document.getElementById("stepsResult").innerText =
        "Today's Steps: " + steps;
}

// MOOD
function saveMood() {

    let mood =
        document.getElementById("mood").value;

    localStorage.setItem("mood", mood);

    document.getElementById("moodResult").innerText =
        "Today's Mood: " + mood;
}

// SLEEP
function saveSleep() {

    let sleep =
        document.getElementById("sleepHours").value;

    localStorage.setItem("sleep", sleep);

    document.getElementById("sleepResult").innerText =
        "You slept " + sleep + " hours.";
}

// DAILY GOAL
function saveGoal() {

    let goal =
        document.getElementById("goal").value;

    localStorage.setItem("goal", goal);

    document.getElementById("goalResult").innerText =
        "Goal: " + goal;
}

// CHART.JS
const ctx = document.getElementById('waterChart');

if (ctx) {

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: [
                'Mon',
                'Tue',
                'Wed',
                'Thu',
                'Fri',
                'Sat',
                'Sun'
            ],
            datasets: [{
                label: 'Water Intake',
                data: [5, 7, 6, 8, 7, 9, 6],
                backgroundColor: '#42a5f5',
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}
