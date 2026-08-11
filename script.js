// ==========================================
// WORKOUT PLANNER
// ==========================================


// ------------------------------------------
// ELEMENTS
// ------------------------------------------

const homePage =
    document.querySelector("#homePage");

const plannerPage =
    document.querySelector("#plannerPage");

const activeWorkoutPage =
    document.querySelector("#activeWorkoutPage");


const weekList =
    document.querySelector("#weekList");

const todayWorkoutName =
    document.querySelector("#todayWorkoutName");

const todayWorkoutInfo =
    document.querySelector("#todayWorkoutInfo");

const todayStartButton =
    document.querySelector("#todayStartButton");


const workoutNameInput =
    document.querySelector("#workoutName");

const exerciseList =
    document.querySelector("#exerciseList");

const dayButtons =
    document.querySelectorAll(
        "#daySelector button"
    );


const activeWorkoutName =
    document.querySelector("#activeWorkoutName");

const activeExerciseName =
    document.querySelector("#activeExerciseName");

const activeExerciseInfo =
    document.querySelector("#activeExerciseInfo");

const setCounter =
    document.querySelector("#setCounter");

const progressBar =
    document.querySelector("#progressBar");

const progressText =
    document.querySelector("#progressText");

const completeSetButton =
    document.querySelector("#completeSetButton");


const restTimer =
    document.querySelector("#restTimer");

const timerDisplay =
    document.querySelector("#timer");

const skipRestButton =
    document.querySelector("#skipRestButton");


const finishCard =
    document.querySelector("#finishCard");


// ------------------------------------------
// DAYS
// ------------------------------------------

const days = [

    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday"

];


// ------------------------------------------
// VARIABLES
// ------------------------------------------

let selectedDay =
    getTodayName();

let currentWorkout =
    null;

let currentExerciseIndex =
    0;

let currentSet =
    1;

let timerInterval =
    null;

let remainingTime =
    0;


// ------------------------------------------
// STORAGE
// ------------------------------------------

function getWorkouts() {

    return JSON.parse(
        localStorage.getItem(
            "workouts"
        ) || "{}"
    );

}


function saveWorkouts(workouts) {

    localStorage.setItem(
        "workouts",
        JSON.stringify(workouts)
    );

}


// ------------------------------------------
// TODAY
// ------------------------------------------

function getTodayName() {

    const today =
        new Date().getDay();

    return days[
        today === 0
            ? 6
            : today - 1
    ];

}


function updateTodayCard() {

    const workouts =
        getWorkouts();

    const workout =
        workouts[getTodayName()];


    if (!workout) {

        todayWorkoutName.textContent =
            "Rest Day";

        todayWorkoutInfo.textContent =
            "No workout planned";

        todayStartButton.style.display =
            "none";

        return;

    }


    todayWorkoutName.textContent =
        workout.name;

    todayWorkoutInfo.textContent =
        `${workout.exercises.length} exercises`;


    todayStartButton.style.display =
        "block";


    todayStartButton.onclick =
        function () {

            startWorkout(
                getTodayName()
            );

        };

}


// ------------------------------------------
// HOME WEEK
// ------------------------------------------

function renderWeek() {

    weekList.innerHTML = "";

    const workouts =
        getWorkouts();

    const today =
        getTodayName();


    days.forEach(day => {

        const workout =
            workouts[day];


        const item =
            document.createElement("div");

        item.className =
            "week-day";


        if (day === today) {

            item.classList.add(
                "today"
            );

        }


        const shortDay =
            day.substring(
                0,
                2
            );


        item.innerHTML = `

            <div class="week-day-left">

                <div class="day-circle">
                    ${shortDay}
                </div>

                <div>

                    <div class="week-day-name">
                        ${day}
                    </div>

                    <div class="week-day-workout">
                        ${
                            workout
                                ? workout.name
                                : "Rest Day"
                        }
                    </div>

                </div>

            </div>

            <div>

                ${
                    workout
                        ? "›"
                        : "<span class='rest-label'>Rest</span>"
                }

            </div>

        `;


        item.addEventListener(
            "click",
            function () {

                if (workout) {

                    startWorkout(day);

                } else {

                    openPlanner(day);

                }

            }
        );


        weekList.appendChild(item);

    });

}


// ------------------------------------------
// NAVIGATION
// ------------------------------------------

function showPage(page) {

    homePage.classList.add(
        "hidden"
    );

    plannerPage.classList.add(
        "hidden"
    );

    activeWorkoutPage.classList.add(
        "hidden"
    );


    page.classList.remove(
        "hidden"
    );

}


function openHome() {

    stopTimer();

    showPage(
        homePage
    );

    updateTodayCard();

    renderWeek();

}


function openPlanner(day = selectedDay) {

    selectedDay =
        day;

    showPage(
        plannerPage
    );

    loadPlanner();

    updateSelectedDay();

}


function openActiveWorkout() {

    showPage(
        activeWorkoutPage
    );

}


// ------------------------------------------
// NAV BUTTONS
// ------------------------------------------

document
    .querySelector("#homeNavButton")
    .addEventListener(
        "click",
        openHome
    );


document
    .querySelector("#plannerNavButton")
    .addEventListener(
        "click",
        function () {

            openPlanner();

        }
    );


document
    .querySelector("#openPlannerButton")
    .addEventListener(
        "click",
        function () {

            openPlanner();

        }
    );


document
    .querySelector("#openWorkoutButton")
    .addEventListener(
        "click",
        function () {

            startWorkout(
                getTodayName()
            );

        }
    );


document
    .querySelector("#plannerBackButton")
    .addEventListener(
        "click",
        openHome
    );


document
    .querySelector("#activeBackButton")
    .addEventListener(
        "click",
        function () {

            stopTimer();

            openHome();

        }
    );


document
    .querySelector("#finishButton")
    .addEventListener(
        "click",
        openHome
    );


// ------------------------------------------
// DAY SELECTOR
// ------------------------------------------

dayButtons.forEach(
    button => {

        button.addEventListener(
            "click",
            function () {

                selectedDay =
                    button.dataset.day;

                updateSelectedDay();

                loadPlanner();

            }
        );

    }
);


function updateSelectedDay() {

    dayButtons.forEach(
        button => {

            button.classList.toggle(
                "selected",
                button.dataset.day ===
                selectedDay
            );

        }
    );

}


// ------------------------------------------
// LOAD PLANNER
// ------------------------------------------

function loadPlanner() {

    exerciseList.innerHTML =
        "";

    const workouts =
        getWorkouts();

    const workout =
        workouts[selectedDay];


    if (!workout) {

        workoutNameInput.value =
            "";

        return;

    }


    workoutNameInput.value =
        workout.name;


    workout.exercises.forEach(
        exercise => {

            addExercise(
                exercise.name,
                exercise.sets,
                exercise.reps,
                exercise.rest
            );

        }
    );

}


// ------------------------------------------
// ADD EXERCISE
// ------------------------------------------

function addExercise(
    name = "",
    sets = 3,
    reps = 10,
    rest = 60
) {

    const card =
        document.createElement(
            "div"
        );


    card.className =
        "exercise";


    card.innerHTML = `

        <input
            class="exercise-name"
            type="text"
            placeholder="Exercise name"
            value="${name}"
        >


        <div class="exercise-row">

            <input
                class="exercise-sets"
                type="number"
                min="1"
                value="${sets}"
                placeholder="Sets"
            >


            <input
                class="exercise-reps"
                type="number"
                min="1"
                value="${reps}"
                placeholder="Reps"
            >


            <input
                class="exercise-rest"
                type="number"
                min="0"
                value="${rest}"
                placeholder="Rest (sec)"
            >

        </div>


        <div class="exercise-actions">

            <button
                class="move-up"
            >
                ↑
            </button>


            <button
                class="move-down"
            >
                ↓
            </button>


            <button
                class="remove-button"
            >
                Remove
            </button>

        </div>

    `;


    exerciseList.appendChild(
        card
    );


    // REMOVE

    card
        .querySelector(
            ".remove-button"
        )
        .addEventListener(
            "click",
            function () {

                card.remove();

            }
        );


    // MOVE UP

    card
        .querySelector(
            ".move-up"
        )
        .addEventListener(
            "click",
            function () {

                const previous =
                    card.previousElementSibling;


                if (previous) {

                    exerciseList.insertBefore(
                        card,
                        previous
                    );

                }

            }
        );


    // MOVE DOWN

    card
        .querySelector(
            ".move-down"
        )
        .addEventListener(
            "click",
            function () {

                const next =
                    card.nextElementSibling;


                if (next) {

                    exerciseList.insertBefore(
                        next,
                        card
                    );

                }

            }
        );

}


// ------------------------------------------
// ADD EXERCISE BUTTON
// ------------------------------------------

document
    .querySelector(
        "#addExerciseButton"
    )
    .addEventListener(
        "click",
        function () {

            addExercise();

        }
    );


// ------------------------------------------
// SAVE WORKOUT
// ------------------------------------------

document
    .querySelector(
        "#saveWorkoutButton"
    )
    .addEventListener(
        "click",
        function () {

            const name =
                workoutNameInput
                    .value
                    .trim();


            if (!name) {

                alert(
                    "Give your workout a name first."
                );

                return;

            }


            const exercises =
                [];


            document
                .querySelectorAll(
                    ".exercise"
                )
                .forEach(
                    card => {

                        const exerciseName =
                            card
                                .querySelector(
                                    ".exercise-name"
                                )
                                .value
                                .trim();


                        if (!exerciseName) {

                            return;

                        }


                        exercises.push({

                            name:
                                exerciseName,

                            sets:
                                Number(
                                    card
                                        .querySelector(
                                            ".exercise-sets"
                                        )
                                        .value
                                ),

                            reps:
                                Number(
                                    card
                                        .querySelector(
                                            ".exercise-reps"
                                        )
                                        .value
                                ),

                            rest:
                                Number(
                                    card
                                        .querySelector(
                                            ".exercise-rest"
                                        )
                                        .value
                                )

                        });

                    }
                );


            const workouts =
                getWorkouts();


            workouts[selectedDay] = {

                name:
                    name,

                exercises:
                    exercises

            };


            saveWorkouts(
                workouts
            );


            alert(
                selectedDay +
                "'s workout saved!"
            );


            renderWeek();

        }
    );


// ------------------------------------------
// DELETE WORKOUT
// ------------------------------------------

document
    .querySelector(
        "#deleteWorkoutButton"
    )
    .addEventListener(
        "click",
        function () {

            const workouts =
                getWorkouts();


            if (!workouts[selectedDay]) {

                return;

            }


            const confirmed =
                confirm(
                    "Delete " +
                    selectedDay +
                    "'s workout?"
                );


            if (!confirmed) {

                return;

            }


            delete workouts[
                selectedDay
            ];


            saveWorkouts(
                workouts
            );


            loadPlanner();

            renderWeek();

        }
    );


// ------------------------------------------
// START WORKOUT
// ------------------------------------------

function startWorkout(day) {

    const workouts =
        getWorkouts();


    const workout =
        workouts[day];


    if (
        !workout ||
        workout.exercises.length === 0
    ) {

        alert(
            "No workout is planned for " +
            day +
            "."
        );

        openPlanner(day);

        return;

    }


    selectedDay =
        day;


    currentWorkout =
        workout;


    currentExerciseIndex =
        0;


    currentSet =
        1;


    finishCard.classList.add(
        "hidden"
    );


    completeSetButton.style.display =
        "block";


    restTimer.classList.add(
        "hidden"
    );


    activeWorkoutName.textContent =
        workout.name;


    openActiveWorkout();


    showCurrentExercise();

}


// ------------------------------------------
// SHOW EXERCISE
// ------------------------------------------

function showCurrentExercise() {

    const exercise =
        currentWorkout
            .exercises[
                currentExerciseIndex
            ];


    if (!exercise) {

        finishWorkout();

        return;

    }


    activeExerciseName.textContent =
        exercise.name;


    activeExerciseInfo.textContent =
        `${exercise.sets} sets × ${exercise.reps} reps`;


    setCounter.textContent =
        `${currentSet} / ${exercise.sets}`;


    progressText.textContent =
        `Exercise ${
            currentExerciseIndex + 1
        } of ${
            currentWorkout.exercises.length
        }`;


    const percentage =
        (
            currentExerciseIndex /
            currentWorkout.exercises.length
        ) * 100;


    progressBar.style.width =
        percentage + "%";

}


// ------------------------------------------
// COMPLETE SET
// ------------------------------------------

completeSetButton
    .addEventListener(
        "click",
        function () {

            const exercise =
                currentWorkout
                    .exercises[
                        currentExerciseIndex
                    ];


            if (
                currentSet <
                exercise.sets
            ) {

                currentSet++;

                startRestTimer(
                    exercise.rest
                );

                return;

            }


            currentExerciseIndex++;


            if (
                currentExerciseIndex >=
                currentWorkout.exercises.length
            ) {

                finishWorkout();

                return;

            }


            currentSet =
                1;


            startRestTimer(
                exercise.rest
            );

        }
    );


// ------------------------------------------
// REST TIMER
// ------------------------------------------

function startRestTimer(seconds) {

    stopTimer();


    remainingTime =
        seconds;


    if (
        remainingTime <= 0
    ) {

        showCurrentExercise();

        return;

    }


    restTimer.classList.remove(
        "hidden"
    );


    completeSetButton.disabled =
        true;


    timerDisplay.textContent =
        remainingTime;


    timerInterval =
        setInterval(
            function () {

                remainingTime--;


                timerDisplay.textContent =
                    remainingTime;


                if (
                    remainingTime <= 0
                ) {

                    stopTimer();

                    restTimer.classList.add(
                        "hidden"
                    );

                    completeSetButton.disabled =
                        false;

                    showCurrentExercise();

                }

            },
            1000
        );

}


// ------------------------------------------
// SKIP REST
// ------------------------------------------

skipRestButton
    .addEventListener(
        "click",
        function () {

            stopTimer();

            restTimer.classList.add(
                "hidden"
            );

            completeSetButton.disabled =
                false;

            showCurrentExercise();

        }
    );


// ------------------------------------------
// STOP TIMER
// ------------------------------------------

function stopTimer() {

    if (
        timerInterval
    ) {

        clearInterval(
            timerInterval
        );

    }


    timerInterval =
        null;


    completeSetButton.disabled =
        false;

}


// ------------------------------------------
// FINISH WORKOUT
// ------------------------------------------

function finishWorkout() {

    stopTimer();


    progressBar.style.width =
        "100%";


    completeSetButton.style.display =
        "none";


    activeExerciseName.textContent =
        "Workout Complete!";


    activeExerciseInfo.textContent =
        currentWorkout.name;


    setCounter.textContent =
        "✓ Finished";


    progressText.textContent =
        "All exercises completed";


    restTimer.classList.add(
        "hidden"
    );


    finishCard.classList.remove(
        "hidden"
    );

}


// ------------------------------------------
// INITIAL LOAD
// ------------------------------------------

document
    .querySelector(
        "#todayText"
    )
    .textContent =
        new Date()
            .toLocaleDateString(
                undefined,
                {
                    weekday: "long",
                    month: "long",
                    day: "numeric"
                }
            );


updateTodayCard();

renderWeek();

updateSelectedDay();