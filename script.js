let water = localStorage.getItem("water") || 0;

document.getElementById("waterCount").innerText =
    water + " Glasses";

function calculateBMI() {

    let height =
        document.getElementById("height").value / 100;

    let weight =
        document.getElementById("weight").value;

    let bmi =
        weight / (height * height);

    document.getElementById("bmiResult").innerText =
        "BMI: " + bmi.toFixed(1);
}

function addWater() {

    water++;

    localStorage.setItem("water", water);

    document.getElementById("waterCount").innerText =
        water + " Glasses";
}

function saveSteps() {

    let steps =
        document.getElementById("steps").value;

    localStorage.setItem("steps", steps);

    document.getElementById("stepsResult").innerText =
        "Today's Steps: " + steps;
}

function saveMood() {

    let mood =
        document.getElementById("mood").value;

    localStorage.setItem("mood", mood);

    document.getElementById("moodResult").innerText =
        "Today's Mood: " + mood;
}
