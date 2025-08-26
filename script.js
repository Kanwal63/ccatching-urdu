document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const gameArea = document.getElementById('game-area');
    const targetLetterDisplay = document.getElementById('target-letter');
    const clickCounterDisplay = document.getElementById('click-counter');
    const scoreDisplay = document.getElementById('score');
    const progressBar = document.getElementById('progress-bar');
    const stopBtn = document.getElementById('stop-btn');
    const restartBtn = document.getElementById('restart-btn');
    const winScreen = document.getElementById('win-screen');
    const finalScoreDisplay = document.getElementById('final-score');
    const playAgainBtn = document.getElementById('play-again-btn');

    // Game Variables
    const haroof = ['ا', 'ب', 'پ', 'ت', 'ٹ', 'ث', 'ج', 'چ', 'ح', 'خ', 'د', 'ڈ', 'ذ', 'ر', 'ڑ', 'ز', 'ژ', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ک', 'گ', 'ل', 'م', 'ن', 'و', 'ہ', 'ی', 'ے'];
    const haroofColors = [ '#FF5733', '#33FF57', '#3357FF', '#FF33A1', '#A133FF', '#33FFA1', '#FFC300', '#C70039', '#900C3F', '#581845', '#1ABC9C', '#2ECC71', '#3498DB', '#9B59B6', '#F1C40F', '#E67E22', '#E74C3C', '#ECF0F1', '#95A5A6', '#2C3E50', '#7D3C98', '#28B463', '#D35400', '#5D6D7E', '#16A085', '#D4AC0D', '#884EA0', '#1E8449', '#CB4335', '#21618C', '#F39C12', '#2980B9', '#C0392B', '#707B7C', '#17202A', '#8E44AD', '#27AE60' ];
    const CLICKS_PER_ROUND = 5;
    const BUBBLE_COUNT = 10;
    const MIN_TARGET_BUBBLES = 3;
    const TOTAL_LEVELS = haroof.length;

    let score = 0, currentClicks = 0, currentLevelIndex = 0;
    let bubbles = [], gameLoopInterval, isGameActive = false;

    // --- Game Logic ---
    function setupInitialBubbles() {
        gameArea.innerHTML = ''; bubbles = [];
        let currentTargetLetter = haroof[currentLevelIndex];
        targetLetterDisplay.textContent = currentTargetLetter;
        updateClickCounter();
        for (let i = 0; i < BUBBLE_COUNT; i++) {
            const letter = (i < MIN_TARGET_BUBBLES) ? currentTargetLetter : haroof[Math.floor(Math.random() * haroof.length)];
            createBubble(letter);
        }
    }

    function createBubble(letter) {
        const bubbleEl = document.createElement('div');
        bubbleEl.className = 'bubble';
        bubbleEl.textContent = letter;
        const letterIndex = haroof.indexOf(letter);
        const specificColor = haroofColors[letterIndex % haroofColors.length];
        bubbleEl.style.backgroundColor = specificColor;
        bubbleEl.style.border = `4px solid ${darkenColor(specificColor, 40)}`;

        const bubble = { el: bubbleEl, x: -100 - (Math.random() * 400), y: Math.random() * (gameArea.clientHeight - 80), speed: 0.5 + Math.random() * 1.0, radius: 40 };
        bubble.el.style.left = `${bubble.x}px`;
        bubble.el.style.top = `${bubble.y}px`;
        
        // ** YEH HAI FIX **
        // Ab click handler letter ko bahar se nahi lega, balke element ke andar se parhega.
        bubbleEl.addEventListener('click', () => handleBubbleClick(bubbleEl));

        bubbles.push(bubble);
        gameArea.appendChild(bubbleEl);
    }
    
    // ** YEH FUNCTION BHI UPDATE HUA HAI **
    function handleBubbleClick(bubbleEl) {
        // Clicked letter ko direct element se hasil karein
        const clickedLetter = bubbleEl.textContent;

        if (!isGameActive || clickedLetter !== haroof[currentLevelIndex]) { return; }
        
        bubbleEl.classList.add('flash-correct');
        setTimeout(() => { bubbleEl.classList.remove('flash-correct'); }, 400);

        score += 10;
        currentClicks++;
        scoreDisplay.textContent = score;
        updateClickCounter();

        if (currentClicks >= CLICKS_PER_ROUND) {
            currentLevelIndex++;
            updateMasterProgressBar();
            if (currentLevelIndex >= TOTAL_LEVELS) {
                endGame(true);
            } else {
                transitionToNextLevel();
            }
        }
    }
    
    function updateClickCounter() {
        clickCounterDisplay.textContent = `(${currentClicks}/${CLICKS_PER_ROUND})`;
    }

    function transitionToNextLevel() {
        currentClicks = 0;
        updateClickCounter();
        const newTargetLetter = haroof[currentLevelIndex];
        targetLetterDisplay.textContent = newTargetLetter;
        let wrongBubbles = bubbles.filter(b => b.el.textContent !== newTargetLetter).sort(() => Math.random() - 0.5);
        for(let i = 0; i < MIN_TARGET_BUBBLES; i++) {
            if(wrongBubbles[i]) {
                wrongBubbles[i].el.textContent = newTargetLetter;
                // Naye harf ke mutabiq rang bhi update karein
                const letterIndex = haroof.indexOf(newTargetLetter);
                const specificColor = haroofColors[letterIndex % haroofColors.length];
                wrongBubbles[i].el.style.backgroundColor = specificColor;
                wrongBubbles[i].el.style.border = `4px solid ${darkenColor(specificColor, 40)}`;
            }
        }
    }
    
    // --- Animation and Collision Loop ---
    function gameLoop() {
        if (!isGameActive) return;
        bubbles.forEach((bubble, index) => {
            bubble.x += bubble.speed;
            for (let i = index + 1; i < bubbles.length; i++) {
                const otherBubble = bubbles[i];
                const dx = bubble.x - otherBubble.x; const dy = bubble.y - otherBubble.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                const minDistance = bubble.radius + otherBubble.radius;
                if (distance < minDistance) { const overlap = minDistance - distance; bubble.y += overlap / 4; otherBubble.y -= overlap / 4; }
            }
            if (bubble.y < 0) bubble.y = 0;
            if (bubble.y > gameArea.clientHeight - 80) bubble.y = gameArea.clientHeight - 80;
            if (bubble.x > gameArea.clientWidth) { bubble.x = -100; bubble.y = Math.random() * (gameArea.clientHeight - 80); }
            bubble.el.style.left = `${bubble.x}px`;
            bubble.el.style.top = `${bubble.y}px`;
        });
    }

    // --- Control and Helper Functions ---
    function darkenColor(color, amount) { let usePound = false; if (color[0] == "#") { color = color.slice(1); usePound = true; } let num = parseInt(color, 16); let r = (num >> 16) - amount; if (r < 0) r = 0; let b = ((num >> 8) & 0x00FF) - amount; if (b < 0) b = 0; let g = (num & 0x0000FF) - amount; if (g < 0) g = 0; return (usePound ? "#" : "") + (g | (b << 8) | (r << 16)).toString(16).padStart(6, '0'); }
    function updateMasterProgressBar() { const percentage = (currentLevelIndex / TOTAL_LEVELS) * 100; progressBar.style.width = `${percentage}%`; }
    function startGame() { score = 0; currentLevelIndex = 0; currentClicks = 0; scoreDisplay.textContent = score; winScreen.style.display = 'none'; isGameActive = true; updateMasterProgressBar(); setupInitialBubbles(); gameLoopInterval = setInterval(gameLoop, 20); }
    function stopGame() { isGameActive = false; clearInterval(gameLoopInterval); }
    function endGame(isWin) { stopGame(); if (isWin) { finalScoreDisplay.textContent = score; winScreen.style.display = 'flex'; }}
    restartBtn.addEventListener('click', startGame);
    playAgainBtn.addEventListener('click', startGame);
    stopBtn.addEventListener('click', () => { isGameActive = !isGameActive; if (isGameActive) { stopBtn.textContent = "روکیں"; stopBtn.style.backgroundColor = '#f44336'; } else { stopBtn.textContent = "جاری رکھیں"; stopBtn.style.backgroundColor = '#4caf50'; } });
    
    // Initial Start
    startGame();
});