;// ===========================================
// FRACTION RUNNER
// PART 1 - INITIAL SETUP
// ===========================================

// ---------- GAME STATE ----------

let currentLane = 1;
let coins = 0;
let distance = 0;
let hearts = 3;

let gameRunning = false;
let gameStarted = false;
let quizOpen = false;

let gameSpeed = 6;

// ---------- DOM ----------

const player = document.getElementById("player");
const road = document.getElementById("road");

const coinCount = document.getElementById("coinCount");
const distanceCount = document.getElementById("distanceCount");
const heartCount = document.getElementById("heartCount");

const quizOverlay = document.getElementById("quizOverlay");
const questionText = document.getElementById("questionText");
const answers = document.getElementById("answers");
const timer = document.getElementById("timer");

const gameOverScreen = document.getElementById("gameOver");
const finalCoins = document.getElementById("finalCoins");
const finalDistance = document.getElementById("finalDistance");
const restartBtn = document.getElementById("restartBtn");

// ---------- LANE POSITIONS ----------

// These values are based on your CSS road width.
const lanePositions = [25, 175, 325];

// ---------- PLAYER ----------

function updatePlayerPosition() {

    player.style.left = lanePositions[currentLane] + "px";

}

updatePlayerPosition();

// ---------- KEYBOARD ----------

document.addEventListener("keydown", function(e){

    if(!gameRunning) return;
    if(quizOpen) return;

    if(e.key === "ArrowLeft"){

        if(currentLane > 0){

            currentLane--;
            updatePlayerPosition();

        }

    }

    if(e.key === "ArrowRight"){

        if(currentLane < 2){

            currentLane++;
            updatePlayerPosition();

        }

    }

});

// ---------- HUD ----------

function updateHUD(){

    coinCount.textContent = coins;
    distanceCount.textContent = distance;
    heartCount.textContent = hearts;

}

updateHUD();

// ---------- DISTANCE ----------

setInterval(function(){

    if(!gameRunning) return;

    distance++;

    updateHUD();

},100);
// ===========================================
// PART 2 - COINS & OBSTACLES
// ===========================================

// Stores every object on the road
const objects = [];

// ---------- CREATE OBJECT ----------

function createObject(type) {

    const obj = document.createElement("div");

    obj.classList.add(type);

    obj.dataset.type = type;

    // Choose a random lane
    const lane = Math.floor(Math.random() * 3);

    obj.dataset.lane = lane;

    obj.style.position = "absolute";
    obj.style.left = lanePositions[lane] + "px";
    obj.style.top = "-60px";

    obj.style.width = "55px";
    obj.style.height = "55px";

    obj.style.display = "flex";
    obj.style.alignItems = "center";
    obj.style.justifyContent = "center";
    obj.style.fontSize = "36px";

   if (type === "coin") {

    obj.style.background = "gold";
    obj.style.border = "4px solid #FFD700";
    obj.style.borderRadius = "50%";
    obj.style.boxShadow = "0 0 20px gold";

} else {

    obj.textContent = "🚧";
    obj.style.background = "transparent";
    obj.style.fontSize = "42px";
    obj.style.width = "60px";
    obj.style.height = "60px";
    obj.style.display = "flex";
    obj.style.alignItems = "center";
    obj.style.justifyContent = "center";
    obj.style.filter = "drop-shadow(0 0 8px red)";
}

    road.appendChild(obj);

    objects.push(obj);

}

// ---------- MOVE OBJECTS ----------

function moveObjects() {

    if (!gameRunning) return;

    for (let i = objects.length - 1; i >= 0; i--) {

        const obj = objects[i];

        let y = parseFloat(obj.style.top);

        y += gameSpeed;

        obj.style.top = y + "px";

        // Remove if off screen

        if (y > 650) {

            obj.remove();

            objects.splice(i, 1);

            continue;

        }

        // Collision

        if (
            y > 430 &&
            y < 520 &&
            Number(obj.dataset.lane) === currentLane
        ) {

            if (obj.dataset.type === "coin") {

                coins += 10;

            } else {


        hearts--;

if (hearts <= 0) {

    hearts = 0;

    updateHUD();

    obj.remove();

    objects.splice(i,1);

    endGame();

    return;

}

            }

            updateHUD();

            obj.remove();

            objects.splice(i, 1);

        }

    }

}

// ---------- GAME LOOP ----------

setInterval(moveObjects, 20);

// ---------- SPAWN LOOP ----------

setInterval(function () {

    if (!gameRunning) return;

    if (Math.random() < 0.6) {

        createObject("coin");

    } else {

        createObject("obstacle");

    }

}, 900);
// ===========================================
// PART 3 - FRACTION QUIZ SYSTEM
// ===========================================

let currentQuestion = null;
let quizTimer = 15;
let quizInterval = null;

// ---------- START QUIZ ----------

function startQuiz() {

    if (!gameRunning) return;
    if (quizOpen) return;

    quizOpen = true;

    gameRunning = false;

    quizOverlay.classList.remove("hidden");

    currentQuestion =
        questions[Math.floor(Math.random() * questions.length)];

    questionText.textContent = currentQuestion.question;

    answers.innerHTML = "";

    currentQuestion.options.forEach(function(option){

        const btn = document.createElement("button");

        btn.textContent = option;

        btn.className = "answerBtn";

        btn.onclick = function(){

            checkAnswer(option);

        };

        answers.appendChild(btn);

    });

    startTimer();

}

// ---------- TIMER ----------

function startTimer(){

    quizTimer = 15;

    timer.textContent = quizTimer;

    clearInterval(quizInterval);

    quizInterval = setInterval(function(){

        quizTimer--;

        timer.textContent = quizTimer;

        if(quizTimer <= 0){

            clearInterval(quizInterval);

            wrongAnswer();

        }

    },1000);

}

// ---------- CORRECT ----------

function correctAnswer(){

    coins += 25;

    updateHUD();

    closeQuiz();

}

// ---------- WRONG ----------

function wrongAnswer(){

    hearts--;

    if(hearts < 0){

        hearts = 0;

    }

    updateHUD();

    if(hearts === 0){

        endGame();

    return;


    }

    closeQuiz();

}

// ---------- CHECK ----------

function checkAnswer(answer){

    clearInterval(quizInterval);

    if(answer === currentQuestion.answer){

        correctAnswer();

    }

    else{

        wrongAnswer();

    }

}

// ---------- CLOSE ----------

function closeQuiz(){

    quizOverlay.classList.add("hidden");

    quizOpen = false;

    if(hearts > 0){

    gameRunning = true;
}
}

// ---------- QUIZ LOOP ----------

setInterval(function(){

    if(gameRunning){

        startQuiz();

    }

},18000);
// ===========================================
// PART 4 - GAME OVER & RESTART
// ===========================================

// ---------- GAME OVER ----------

function endGame(){

    gameRunning = false;
    quizOpen = false;

    clearInterval(quizInterval);

    // Remove every remaining object

    while(objects.length > 0){

        objects[0].remove();

        objects.shift();

    }

    quizOverlay.classList.add("hidden");

    finalCoins.textContent = coins;
    finalDistance.textContent = distance;

    gameOverScreen.classList.remove("hidden");

}

// ---------- RESTART ----------

restartBtn.addEventListener("click",function(){

    location.reload();

});

// ---------- SPEED INCREASE ----------

setInterval(function(){

    if(gameRunning){

        gameSpeed += 0.3;

    }

},30000);
const startScreen = document.getElementById("startScreen");
const startBtn = document.getElementById("startBtn");
const countdown = document.getElementById("countdown");

startBtn.addEventListener("click", function(){

    startBtn.style.display = "none";

    let count = 3;

    countdown.classList.remove("hidden");
    countdown.textContent = count;

    const timer = setInterval(function(){

        count--;

        if(count > 0){

            countdown.textContent = count;

        }

        else if(count === 0){

            countdown.textContent = "GO!";

        }

        else{

            clearInterval(timer);

            countdown.classList.add("hidden");

            startScreen.style.display = "none";

            gameRunning = true;

            gameStarted = true;

        }

    },1000);

});