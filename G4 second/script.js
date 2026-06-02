const MAX_LEVELS = 50;
let currentLevel = 1;
let savedProgress = localStorage.getItem('wordQuestProgress') ? parseInt(localStorage.getItem('wordQuestProgress')) : 1;

const levelData = Array.from({ length: MAX_LEVELS }, (_, idx) => {
    const level = idx + 1;
    return {
        title: `LEVEL ${level}`,
        description: level <= 10 ? "Beginner challenges to master the basics!" : 
                     level <= 20 ? "Intermediate puzzles with trickier placements!" :
                     level <= 30 ? "Advanced grids with longer words!" :
                     level <= 40 ? "Expert-level challenges!" : "Master-tier puzzles!",
        gridSize: level <= 10 ? 8 : level <= 20 ? 10 : level <= 30 ? 12 : level <= 40 ? 14 : 15,
        timeLimit: level <= 10 ? 60 : level <= 20 ? 90 : level <= 30 ? 120 : level <= 40 ? 150 : 180,
        words: generateLevelWords(level)
    };
});

function generateLevelWords(level) {
    const wordBanks = {
        1: ["APPLE", "BALL", "CAT", "DOG", "EGG"],
        2: ["BOOK", "CAR", "DOOR", "FISH", "GOAT"],
        3: ["CHAIR", "DESK", "EAR", "FOOT", "GRASS"],
        4: ["HAT", "ICE", "JAR", "KEY", "LAMP"],
        5: ["MILK", "NOTE", "OCEAN", "PEN", "QUEEN"],
        6: ["RING", "SUN", "TREE", "UMBRELLA", "VAN"],
        7: ["WATER", "XRAY", "YARN", "ZEBRA", "BIRD"],
        8: ["CLOCK", "DRESS", "ELEPHANT", "FLOOR", "GAME"],
        9: ["HORSE", "ISLAND", "JUG", "KITE", "LEAF"],
        10: ["MONKEY", "NET", "ORANGE", "PIG", "QUILT"],
        11: ["RAINBOW", "STAR", "TABLE", "UFO", "VILLAGE"],
        12: ["WINDOW", "WIND", "YACHT", "ZOO", "BANANA"],
        13: ["CASTLE", "DANCE", "EARTH", "FIRE", "GHOST"],
        14: ["HONEY", "IRON", "JUNGLE", "KANGAROO", "LION"],
        15: ["MOON", "NIGHT", "OIL", "PANDA", "QUAKE"],
        16: ["RIVER", "SNOW", "TIGER", "UNICORN", "VOLCANO"],
        17: ["WAVE", "WHALE", "YELLOW", "ZEBRA", "BUTTERFLY"],
        18: ["CAMEL", "DIAMOND", "EAGLE", "FLOWER", "GUITAR"],
        19: ["HAMMER", "INSECT", "JEWEL", "KETTLE", "LIZARD"],
        20: ["MOUNTAIN", "NECKLACE", "OCTOPUS", "PEACOCK", "QUARTZ"],
        21: ["RAIN", "SAND", "THUNDER", "URCHIN", "VIOLET"],
        22: ["WHEEL", "WOLF", "YOGURT", "ZIRCON", "BAMBOO"],
        23: ["CLOUD", "DOLPHIN", "ECHO", "FROG", "GOLD"],
        24: ["HILL", "IVORY", "JELLY", "KNOT", "LIGHT"],
        25: ["MAGIC", "NEEDLE", "OLIVE", "PARROT", "QUIVER"],
        26: ["RABBIT", "SHADOW", "TOMATO", "UPSTAIRS", "VINE"],
        27: ["WAGON", "WITCH", "YACHT", "ZINC", "BASIL"],
        28: ["CACTUS", "DENIM", "ELDER", "FIG", "GINGER"],
        29: ["HAZEL", "INDIGO", "JASMINE", "KIWI", "LEMON"],
        30: ["MANGO", "NUTMEG", "OAT", "PEPPER", "QUINCE"],
        31: ["RADISH", "SAGE", "THYME", "ULTRAVIOLET", "VANILLA"],
        32: ["WALNUT", "WATERMELON", "YAM", "ZUCCHINI", "CINNAMON"],
        33: ["DAISY", "EUCALYPTUS", "FUCHSIA", "GERANIUM", "HYDRANGEA"],
        34: ["IRIS", "JUNIPER", "KALE", "LAVENDER", "MARIGOLD"],
        35: ["NARCISSUS", "ORCHID", "PANSY", "QUINCE", "ROSE"],
        36: ["SAGE", "TULIP", "VIOLET", "WISTERIA", "XYLOPHONE"],
        37: ["YEW", "ZINNIA", "BALLET", "CHOIR", "DRUMS"],
        38: ["FLUTE", "GUITAR", "HARP", "PIANO", "TRUMPET"],
        39: ["VIOLIN", "XYLOPHONE", "ACCORDION", "BANJO", "CLARINET"],
        40: ["DIDGERIDOO", "EUPHONIUM", "FIDDLE", "GANGA", "HARMONICA"],
        41: ["ICELAND", "JAPAN", "KENYA", "LIBYA", "MEXICO"],
        42: ["NEPAL", "OMAN", "PERU", "QATAR", "RUSSIA"],
        43: ["SPAIN", "THAILAND", "UGANDA", "VENEZUELA", "WALES"],
        44: ["YEMEN", "ZAMBIA", "ARGENTINA", "BRAZIL", "CANADA"],
        45: ["DENMARK", "EGYPT", "FINLAND", "GERMANY", "HUNGARY"],
        46: ["INDIA", "JORDAN", "KOREA", "LEBANON", "MOROCCO"],
        47: ["NETHERLANDS", "OMAN", "PAKISTAN", "QATAR", "ROMANIA"],
        48: ["SWEDEN", "TURKEY", "UKRAINE", "UNITED STATES", "VIETNAM"],
        49: ["WEST INDIES", "YEMEN", "ZIMBABWE", "ALGERIA", "BELGIUM"],
        50: ["SWITZERLAND", "SINGAPORE", "NEW ZEALAND", "SAUDI ARABIA", "SOUTH AFRICA"]
    };
    return wordBanks[level] || ["ERROR", "NO", "WORDS", "FOUND", "LEVEL"];
}

// -------------------------- GAME STATE --------------------------
let grid = [];
let foundWords = [];
let timeLeft = 0;
let timerInterval;
let isPlaying = false;
let isPaused = false;
let isDragging = false;
let startCell = null;
let selectedCells = [];

// -------------------------- DOM ELEMENTS --------------------------
const splashScreen = document.getElementById('splash-screen');
const loadingFill = document.getElementById('loading-fill');
const levelIntro = document.getElementById('level-intro');
const introTitle = document.getElementById('intro-title');
const introDesc = document.getElementById('intro-desc');
const levelTime = document.getElementById('level-time');
const levelWords = document.getElementById('level-words');
const levelGrid = document.getElementById('level-grid');
const btnStartLevel = document.getElementById('btn-start-level');
const mainWrapper = document.getElementById('main-wrapper');
const currentLevelEl = document.getElementById('current-level');
const timerEl = document.getElementById('timer');
const btnAudio = document.getElementById('btn-audio');
const btnPause = document.getElementById('btn-pause');
const wordBankEl = document.getElementById('word-bank');
const gridContainer = document.getElementById('grid-container');
const levelComplete = document.getElementById('level-complete');
const gameOver = document.getElementById('game-over');
const btnNextLevel = document.getElementById('btn-next-level');
const btnRetry = document.getElementById('btn-retry');
const btnResume = document.getElementById('btn-resume');
const btnRestart = document.getElementById('btn-restart');
const btnMenu = document.getElementById('btn-menu');
const bgMusic = document.getElementById('bg-music');
const progressFill = document.getElementById('progress-fill');
const levelBadge = document.getElementById('level-badge');
const btnResetProgress = document.getElementById('btn-reset-progress');
const btnResetInMenu = document.getElementById('btn-reset-in-menu');
const dragSound = document.getElementById('drag-sound');
const correctSound = document.getElementById('correct-sound');
const wrongSound = document.getElementById('wrong-sound');
const winSound = document.getElementById('win-sound');
const tickSound = document.getElementById('tick-sound');
const highlightSound = document.getElementById('highlight-sound');
const comboSound = document.getElementById('combo-sound');

// -------------------------- INITIALIZATION --------------------------
window.addEventListener('load', () => {
    currentLevel = savedProgress;
    updateProgressionBar();
    simulateLoading();
    initAudioControls();
    initResetButtons();
});

function updateProgressionBar() {
    const progressPercent = (currentLevel / MAX_LEVELS) * 100;
    progressFill.style.width = `${progressPercent}%`;
    levelBadge.textContent = `LEVEL ${currentLevel}`;
    document.documentElement.style.setProperty('--current-level', currentLevel);
}

function simulateLoading() {
    let progress = 0;
    const loadingInterval = setInterval(() => {
        progress += Math.random() * 5;
        if (progress >= 100) {
            progress = 100;
            clearInterval(loadingInterval);
            setTimeout(() => {
                splashScreen.style.opacity = 0;
                setTimeout(() => {
                    splashScreen.style.display = 'none';
                    showLevelIntro();
                }, 500);
            }, 500);
        }
        loadingFill.style.width = `${progress}%`;
    }, 100);
}

function initAudioControls() {
    document.addEventListener('click', () => {
        if (bgMusic.paused) {
            bgMusic.play().catch(err => console.log("Music play error:", err));
        }
    }, { once: true });

    btnAudio.addEventListener('click', () => {
        if (bgMusic.paused) {
            bgMusic.play();
            btnAudio.textContent = '🔊';
        } else {
            bgMusic.pause();
            btnAudio.textContent = '🔇';
        }
    });
}

function playClickSound() {
    dragSound.currentTime = 0;
    dragSound.play().catch(()=>{});
}

function playCorrectSound() {
    correctSound.currentTime = 0;
    correctSound.play().catch(()=>{});
}

function playWrongSound() {
    wrongSound.currentTime = 0;
    wrongSound.play().catch(()=>{});
}

function playWinSound() {
    winSound.currentTime = 0;
    winSound.play().catch(()=>{});
}

function playTickSound() {
    tickSound.currentTime = 1;
    tickSound.play().catch(()=>{});
}

function playLetterSound() {
    playClickSound();
}

function playHighlightSound() {
    highlightSound.currentTime = 0;
    highlightSound.play().catch(()=>{});
}

function playComboSound() {
    comboSound.currentTime = 0;
    comboSound.play().catch(()=>{});
}


const wordColors = [
"#ff6b6b",
"#4ecdc4",
"#ffe66d",
"#5f27cd",
"#54a0ff",
"#1dd1a1",
"#ff9f43",
"#ee5253",
"#10ac84",
"#f368e0"
];
let currentColorIndex = 0;
let currentHoverColor = wordColors[currentColorIndex];

// -------------------------- RESET PROGRESS FUNCTIONS --------------------------
function initResetButtons() {
    btnResetProgress.addEventListener('click', () => {
        if (confirm("Are you sure you want to reset progress to Level 1?")) {
            resetGameProgress();
        }
    });

    btnResetInMenu.addEventListener('click', () => {
        if (confirm("Are you sure you want to reset progress to Level 1?")) {
            document.getElementById('pause-menu').classList.remove('active');
            resetGameProgress();
        }
    });
}

function resetGameProgress() {
    currentLevel = 1;
    savedProgress = 1;
    localStorage.setItem('wordQuestProgress', savedProgress);
    updateProgressionBar();
    mainWrapper.classList.remove('active');
    showLevelIntro();
    clearInterval(timerInterval);
    isPlaying = false;
    isPaused = false;
}

// -------------------------- LEVEL FUNCTIONS --------------------------
function showLevelIntro() {
    const level = levelData[currentLevel - 1];
    introTitle.textContent = level.title;
    introDesc.textContent = level.description;
    levelTime.textContent = `${level.timeLimit} seconds`;
    levelWords.textContent = `${level.words.length} words`;
    levelGrid.textContent = `${level.gridSize}x${level.gridSize}`;
    levelIntro.classList.add('active');
}

btnStartLevel.addEventListener('click', startLevel);

function startLevel() {

    if (bgMusic.paused) {
    bgMusic.play().catch(()=>{});
}
    levelIntro.classList.remove('active');
    mainWrapper.classList.add('active');
    currentLevelEl.textContent = currentLevel;
    foundWords = [];
  generateGrid();

document.addEventListener("mouseover", function(e){

if(e.target.classList.contains("grid-cell") && !e.target.classList.contains("found")){

e.target.style.background = currentHoverColor;
e.target.style.color = "#fff";

}

});

document.addEventListener("mouseout", function(e){

if(e.target.classList.contains("grid-cell") && !e.target.classList.contains("found")){

e.target.style.background = "";
e.target.style.color = "";

}

});
    renderGrid();
    renderWordBank();
    startTimer();
    isPlaying = true;
    isPaused = false;
}

// -------------------------- GRID FUNCTIONS --------------------------
function generateGrid() {
    const level = levelData[currentLevel - 1];
    const size = level.gridSize;
    grid = Array(size).fill().map(() => Array(size).fill(''));

    level.words.forEach(word => {
        let placed = false;
        let attempts = 0;
        while (!placed && attempts < 50) {
            const dir = Math.floor(Math.random() * 4);
            let row = Math.floor(Math.random() * size);
            let col = Math.floor(Math.random() * size);
            let valid = true;

            for (let i = 0; i < word.length; i++) {
                let r = row, c = col;
                if (dir === 0) c += i;
                else if (dir === 1) r += i;
                else if (dir === 2) { r += i; c += i; }
                else if (dir === 3) { r += i; c -= i; }

                if (r >= size || r < 0 || c >= size || c < 0 || (grid[r][c] !== '' && grid[r][c] !== word[i])) {
                    valid = false;
                    break;
                }
            }

            if (valid) {
                for (let i = 0; i < word.length; i++) {
                    let r = row, c = col;
                    if (dir === 0) c += i;
                    else if (dir === 1) r += i;
                    else if (dir === 2) { r += i; c += i; }
                    else if (dir === 3) { r += i; c -= i; }
                    grid[r][c] = word[i];
                }
                placed = true;
            }
            attempts++;
        }
    });

    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (grid[r][c] === '') {
                grid[r][c] = letters[Math.floor(Math.random() * letters.length)];
            }
        }
    }
}

function renderGrid() {
    const level = levelData[currentLevel - 1];
    gridContainer.style.gridTemplateColumns = `repeat(${level.gridSize}, 1fr)`;
    gridContainer.innerHTML = '';

    for (let r = 0; r < level.gridSize; r++) {
        for (let c = 0; c < level.gridSize; c++) {
            const cell = document.createElement('div');
            cell.classList.add('grid-cell');
            cell.textContent = grid[r][c];
            cell.dataset.row = r;
            cell.dataset.col = c;

            cell.addEventListener('mousedown', (e) => {
    playLetterSound(); 
    startDrag(e);
});
            cell.addEventListener('mouseenter', dragOverCell);
            cell.addEventListener('mouseup', endDrag);
            cell.addEventListener('touchstart', (e) => {
                e.preventDefault();
                startDrag(e);
            });
            cell.addEventListener('touchmove', (e) => {
                e.preventDefault();
                const touch = e.touches[0];
                const target = document.elementFromPoint(touch.clientX, touch.clientY);
                if (target && target.classList.contains('grid-cell')) {
                    dragOverCell({ target });
                }
            });
            cell.addEventListener('touchend', endDrag);

            gridContainer.appendChild(cell);
        }
    }
}

function renderWordBank() {
    const level = levelData[currentLevel - 1];
    wordBankEl.innerHTML = '<h3>WORDS TO FIND</h3>';

    level.words.forEach(word => {
        const wordEl = document.createElement('div');
        wordEl.classList.add('word-item');
        wordEl.textContent = word;
        wordEl.id = `word-${word}`;
        wordBankEl.appendChild(wordEl);
    });
}

// -------------------------- DRAG & SELECT FUNCTIONS --------------------------
function startDrag(e) {
    if (!isPlaying || isPaused) return;

    dragSound.currentTime = 0;
        dragSound.play().catch(err => console.log("Drag sound error:", err));

    isDragging = true;
    startCell = e.target;
    clearSelection();
    startCell.classList.add('selected');
    selectedCells = [startCell];
}

function dragOverCell(e) {
    if (!isDragging || !startCell) return;

    const currentCell = e.target;
    if (!currentCell.classList.contains('grid-cell')) return;

    const startRow = parseInt(startCell.dataset.row);
    const startCol = parseInt(startCell.dataset.col);
    const currentRow = parseInt(currentCell.dataset.row);
    const currentCol = parseInt(currentCell.dataset.col);

    const rowDiff = currentRow - startRow;
    const colDiff = currentCol - startCol;
    const isLinear = (rowDiff === 0) || (colDiff === 0) || (Math.abs(rowDiff) === Math.abs(colDiff));

    if (isLinear) {

    playLetterSound();

    clearSelection();
    selectedCells = getCellsInLine(startRow, startCol, currentRow, currentCol);
    selectedCells.forEach(cell => cell.classList.add('selected'));
}
}

function endDrag() {
    if (!isDragging) return;

    isDragging = false;
    const selectedWord = selectedCells.map(cell => cell.textContent).join('');
    const level = levelData[currentLevel - 1];

    if (level.words.includes(selectedWord) && !foundWords.includes(selectedWord)) {
        markWordAsFound(selectedWord);
    } else {
    playWrongSound();
    setTimeout(clearSelection, 500);
}
    startCell = null;
}

function getCellsInLine(startRow, startCol, endRow, endCol) {
    const cells = [];
    const rowStep = endRow > startRow ? 1 : (endRow < startRow ? -1 : 0);
    const colStep = endCol > startCol ? 1 : (endCol < startCol ? -1 : 0);
    const steps = Math.max(Math.abs(endRow - startRow), Math.abs(endCol - startCol));

    for (let i = 0; i <= steps; i++) {
        const r = startRow + (rowStep * i);
        const c = startCol + (colStep * i);
        const cell = document.querySelector(`.grid-cell[data-row="${r}"][data-col="${c}"]`);
        if (cell) cells.push(cell);
    }
    return cells;
}

function clearSelection() {
    selectedCells.forEach(cell => cell.classList.remove('selected'));
    selectedCells = [];
}

function markWordAsFound(word) {

    playCorrectSound();
    playHighlightSound();

    if (foundWords.length > 0) {
        playComboSound();
    }

    const color = currentHoverColor;

    foundWords.push(word);

    const wordEl = document.getElementById(`word-${word}`);
    if (wordEl) {
        wordEl.classList.add('found');
        wordEl.style.background = color;
        wordEl.style.color = "#fff";
    }

    selectedCells.forEach(cell => {
        cell.classList.add('found');
        cell.style.background = color;
        cell.style.color = "#fff";
    });

    clearSelection();

    // change color for next word
    currentColorIndex++;

    if (currentColorIndex >= wordColors.length) {
        currentColorIndex = 0;
    }

    currentHoverColor = wordColors[currentColorIndex];

   if (foundWords.length === levelData[currentLevel - 1].words.length) {

    isPlaying = false;
    clearInterval(timerInterval);

    playWinSound();

    setTimeout(() => {
        levelComplete.classList.add('active');
        document.getElementById('result-time').textContent =
        `${levelData[currentLevel - 1].timeLimit - timeLeft}s`;

        document.getElementById('result-accuracy').textContent = '100%';
    }, 800);
}
}

// -------------------------- TIMER FUNCTIONS --------------------------
function startTimer() {
    const level = levelData[currentLevel - 1];
    timeLeft = level.timeLimit;
    timerEl.textContent = `${timeLeft}s`;
    timerEl.classList.remove('warning');

    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        if (!isPaused) {
            timeLeft--;
            timerEl.textContent = `${timeLeft}s`;

if (timeLeft === 10) {
    timerEl.classList.add('warning');
    playTickSound();
}

            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                gameOver.classList.add('active');
                isPlaying = false;
            }
        }
    }, 1000);
}

// -------------------------- BUTTON HANDLERS --------------------------
btnPause.addEventListener('click', () => {
    isPaused = !isPaused;
    btnPause.textContent = isPaused ? '▶️' : '⏸️';
    document.getElementById('pause-menu').classList.toggle('active');
    if (isPaused) {
        bgMusic.pause();
    } else {
        bgMusic.play().catch(err => console.log("Music play error:", err));
    }
});

btnNextLevel.addEventListener('click', () => {
    levelComplete.classList.remove('active');
    currentLevel++;
    savedProgress = currentLevel;
    localStorage.setItem('wordQuestProgress', savedProgress);
    updateProgressionBar();
    showLevelIntro();
});

btnRetry.addEventListener('click', () => {
    gameOver.classList.remove('active');
    startLevel();
});

btnResume.addEventListener('click', () => {
    document.getElementById('pause-menu').classList.remove('active');
    isPaused = !isPaused;
    btnPause.textContent = isPaused ? '⏸️' : '▶️';
    bgMusic.play().catch(err => console.log("Music play error:", err));
});

btnRestart.addEventListener('click', () => {
    document.getElementById('pause-menu').classList.remove('active');
    startLevel();
});

btnMenu.addEventListener('click', () => {
    document.getElementById('pause-menu').classList.remove('active');
    mainWrapper.classList.remove('active');
    showLevelIntro();
});

// -------------------------- OFFLINE SUPPORT --------------------------
window.addEventListener('beforeunload', () => {
    localStorage.setItem('wordQuestProgress', savedProgress);
});
