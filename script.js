/* ==========================================================================
   GLOBAL STATE & INITIALIZATION
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
    // Canvas Background
    initParticleCanvas();

    // Navigation and Page Routing
    initNavigation();

    // Game Hub Tab Switching
    initGameTabs();

    // Letter Envelope
    initEnvelope();

    // Sound Synthesizer & Audio Control
    initAudioSynthesizer();

    // Mini-Games
    initNameTapGame();
    initMemoryGame();
    initLoveQuiz();

    // Gift Unwrapper & Lock Gate
    initGiftBoxes();
});

// Switch between the different mini-game panels
function initGameTabs() {
    const tabBtns = document.querySelectorAll(".tab-btn");
    const gameContainers = document.querySelectorAll(".game-container");

    tabBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            const targetGame = btn.getAttribute("data-game");

            // Update tab buttons
            tabBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            // Update game containers
            gameContainers.forEach(container => {
                if (container.id === targetGame) {
                    container.classList.add("active");
                } else {
                    container.classList.remove("active");
                }
            });

            playSynthChime();
        });
    });
}

// Track game completion to unlock gifts
const gameStatus = {
    nameTap: false,
    memoryMatch: false,
    loveQuiz: false
};

function updateUnlockGate() {
    const badge1 = document.getElementById("badgeGame1");
    const badge2 = document.getElementById("badgeGame2");
    const badge3 = document.getElementById("badgeGame3");

    badge1.innerHTML = gameStatus.nameTap ? "Name Tap: ✅" : "Name Tap: ❌";
    if (gameStatus.nameTap) badge1.classList.add("success");

    badge2.innerHTML = gameStatus.memoryMatch ? "Memory Match: ✅" : "Memory Match: ❌";
    if (gameStatus.memoryMatch) badge2.classList.add("success");

    badge3.innerHTML = gameStatus.loveQuiz ? "Love Quiz: ✅" : "Love Quiz: ❌";
    if (gameStatus.loveQuiz) badge3.classList.add("success");

    // Unlock boxes if 2 or more games completed
    const completedCount = Object.values(gameStatus).filter(Boolean).length;
    if (completedCount >= 2) {
        document.getElementById("lockGate").style.display = "none";
        document.getElementById("giftsGrid").classList.remove("locked");
        createConfettiBurst(window.innerWidth / 2, window.innerHeight / 2);
    }
}

/* ==========================================================================
   PARTICLE CANVAS (FLOATING HEARTS)
   ========================================================================== */
function initParticleCanvas() {
    const canvas = document.getElementById("particleCanvas");
    const ctx = canvas.getContext("2d");
    let particles = [];

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();

    class HeartParticle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = canvas.height + Math.random() * 100;
            this.size = Math.random() * 15 + 8;
            this.speedY = -(Math.random() * 1.5 + 0.5);
            this.speedX = Math.sin(Math.random() * Math.PI) * 0.5;
            this.alpha = Math.random() * 0.5 + 0.3;
            this.decay = Math.random() * 0.002 + 0.001;
            this.color = Math.random() > 0.5 ? '275' : '330'; // Purple or Pink
            this.rotation = Math.random() * Math.PI;
            this.rotSpeed = (Math.random() - 0.5) * 0.02;
        }

        draw() {
            ctx.save();
            ctx.globalAlpha = this.alpha;
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);
            ctx.fillStyle = `hsl(${this.color}, 80%, 75%)`;
            
            // Draw heart shape
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(-this.size / 2, -this.size / 2, -this.size, 0, 0, this.size);
            ctx.bezierCurveTo(this.size, 0, this.size / 2, -this.size / 2, 0, 0);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }

        update() {
            this.y += this.speedY;
            this.x += this.speedX;
            this.rotation += this.rotSpeed;
            this.speedX += Math.sin(this.y / 30) * 0.02; // Gentle weave
            
            if (this.y < -50) {
                this.y = canvas.height + 50;
                this.x = Math.random() * canvas.width;
                this.alpha = Math.random() * 0.5 + 0.3;
            }
        }
    }

    // Populate particles
    for (let i = 0; i < 40; i++) {
        particles.push(new HeartParticle());
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animate);
    }
    animate();
}

/* ==========================================================================
   NAVIGATION SYSTEM
   ========================================================================== */
function initNavigation() {
    const navItems = document.querySelectorAll(".nav-item");
    const sections = document.querySelectorAll(".section");

    navItems.forEach(item => {
        item.addEventListener("click", (e) => {
            e.preventDefault();
            const target = item.getAttribute("data-target");

            // Update Active Link
            navItems.forEach(n => n.classList.remove("active"));
            item.classList.add("active");

            // Update Active Section
            sections.forEach(sec => {
                if (sec.id === target) {
                    sec.classList.add("active");
                } else {
                    sec.classList.remove("active");
                }
            });

            // Trigger name game reset to recalculate true responsive dimensions
            if (target === "games" && typeof window.resetNameGame === "function") {
                // Small timeout to let the DOM update display: block first
                setTimeout(() => {
                    window.resetNameGame();
                }, 50);
            }

            // Trigger beautiful sound chime
            playSynthChime();
        });
    });
}

/* ==========================================================================
   LETTER ENVELOPE SURPRISE
   ========================================================================== */
function initEnvelope() {
    const envelope = document.getElementById("envelope");
    
    envelope.addEventListener("click", () => {
        envelope.classList.toggle("open");
        playSynthSparkle();
    });
}

/* ==========================================================================
   AUDIO SYNTHESIZER (MUSIC BOX HAPPY BIRTHDAY)
   ========================================================================== */
let audioCtx = null;
let musicPlaying = false;
let currentNoteIndex = 0;
let synthTimer = null;

// Happy Birthday Melody in C Major (Music box style)
// Elements: [noteName, oct, durationMultiple]
const birthdayMelody = [
    ['G', 4, 1], ['G', 4, 0.5], ['A', 4, 1.5], ['G', 4, 1.5], ['C', 5, 1.5], ['B', 4, 3],
    ['G', 4, 1], ['G', 4, 0.5], ['A', 4, 1.5], ['G', 4, 1.5], ['D', 5, 1.5], ['C', 5, 3],
    ['G', 4, 1], ['G', 4, 0.5], ['G', 5, 1.5], ['E', 5, 1.5], ['C', 5, 1.5], ['B', 4, 1.5], ['A', 4, 2],
    ['F', 5, 1], ['F', 5, 0.5], ['E', 5, 1.5], ['C', 5, 1.5], ['D', 5, 1.5], ['C', 5, 3]
];

// Note frequencies mapping
const noteFreqs = {
    'G4': 392.00, 'A4': 440.00, 'B4': 493.88, 'C5': 523.25, 
    'D5': 587.33, 'E5': 659.25, 'F5': 698.46, 'G5': 783.99
};

function initAudioSynthesizer() {
    const toggleBtn = document.getElementById("musicToggle");
    const playIcon = toggleBtn.querySelector(".play-icon");
    const pauseIcon = toggleBtn.querySelector(".pause-icon");
    const visualizer = document.getElementById("visualizer");

    toggleBtn.addEventListener("click", () => {
        if (!audioCtx) {
            // Initialize Web Audio context on first user click (browser security constraint)
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }

        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        if (!musicPlaying) {
            musicPlaying = true;
            playIcon.classList.add("hidden");
            pauseIcon.classList.remove("hidden");
            visualizer.classList.add("playing");
            playBirthdayLoop();
        } else {
            musicPlaying = false;
            playIcon.classList.remove("hidden");
            pauseIcon.classList.add("hidden");
            visualizer.classList.remove("playing");
            clearTimeout(synthTimer);
        }
    });
}

function playBirthdayLoop() {
    if (!musicPlaying) return;

    const note = birthdayMelody[currentNoteIndex];
    const noteName = note[0];
    const octave = note[1];
    const duration = note[2] * 400; // note speed multiplier

    const freqKey = noteName + octave;
    const freq = noteFreqs[freqKey] || 440;

    // Synthesize beautiful music box chime
    playMusicBoxChime(freq);

    // Dynamic Visualizer Bounce
    const visualizer = document.getElementById("visualizer");
    if (visualizer.classList.contains("playing")) {
        const bars = visualizer.querySelectorAll(".bar");
        bars.forEach(bar => {
            bar.style.height = `${Math.random() * 12 + 3}px`;
        });
    }

    currentNoteIndex = (currentNoteIndex + 1) % birthdayMelody.length;
    synthTimer = setTimeout(playBirthdayLoop, duration);
}

// Procedural Music Box Synthesizer
function playMusicBoxChime(frequency) {
    if (!audioCtx) return;

    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();

    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    // Triangle wave gives a soft flute/bell like clarity
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);

    // Music Box pluck envelope
    gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.3, audioCtx.currentTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.2);

    // Highpass filter removes lower hums to sound metallic & crisp
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(150, audioCtx.currentTime);

    osc.start();
    osc.stop(audioCtx.currentTime + 1.5);
}

// Simple quick chime for clicks
function playSynthChime() {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
    osc.frequency.exponentialRampToValueAtTime(783.99, audioCtx.currentTime + 0.15); // Slide to G5

    gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.3);
}

// Sweet sparkle sweep for openings
function playSynthSparkle() {
    if (!audioCtx) return;
    const baseFreq = 880; // A5
    for (let i = 0; i < 4; i++) {
        setTimeout(() => {
            if (!audioCtx) return;
            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            osc.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            osc.type = 'sine';
            osc.frequency.setValueAtTime(baseFreq * (1 + i * 0.25), audioCtx.currentTime);
            gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.2);
        }, i * 60);
    }
}

// Game failure buzzer
function playSynthBuzzer() {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, audioCtx.currentTime);
    gainNode.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.25);
}

/* ==========================================================================
   GAME 1: NAME TAP PUZZLE
   ========================================================================== */
function initNameTapGame() {
    const mTrack = document.getElementById("mihiranga-track");
    const uTrack = document.getElementById("umanda-track");
    const bubbleArea = document.getElementById("bubbleArea");
    const resetBtn = document.getElementById("resetNameGame");

    const mTarget = "MIHIRANGA";
    const uTarget = "UMANDA";
    let mCurrentIdx = 0;
    let uCurrentIdx = 0;

    function buildTracks() {
        mTrack.innerHTML = '';
        uTrack.innerHTML = '';
        
        for (let char of mTarget) {
            const slot = document.createElement("div");
            slot.className = "letter-slot";
            slot.setAttribute("data-char", char);
            mTrack.appendChild(slot);
        }
        for (let char of uTarget) {
            const slot = document.createElement("div");
            slot.className = "letter-slot";
            slot.setAttribute("data-char", char);
            uTrack.appendChild(slot);
        }
    }

    function spawnBubbles() {
        bubbleArea.innerHTML = '';

        // Use getBoundingClientRect for reliable dimensions even on mobile
        const rect = bubbleArea.getBoundingClientRect();
        const areaW = rect.width  || bubbleArea.offsetWidth  || 300;
        const areaH = rect.height || bubbleArea.offsetHeight || 250;

        // Smaller bubbles on mobile so they fit nicely
        const isMobile = areaW < 480;
        const size = isMobile ? 40 : 50;

        // Fewer filler letters on mobile to avoid overcrowding
        const filler = isMobile ? "LOVE" : "LOVEALWAYS";
        let letterPool = (mTarget + uTarget + filler).split('');
        letterPool.sort(() => Math.random() - 0.5);

        letterPool.forEach((char) => {
            const bubble = document.createElement("div");
            bubble.className = "letter-bubble";
            bubble.innerText = char;
            bubble.style.width  = `${size}px`;
            bubble.style.height = `${size}px`;
            bubble.style.fontSize = isMobile ? '1rem' : '1.2rem';

            // Safe spawn zone: keep bubbles fully inside visible area
            const maxX = Math.max(areaW - size - 5, 5);
            const maxY = Math.max(areaH - size - 5, 5);
            const posX = Math.random() * maxX + 2;
            const posY = Math.random() * maxY + 2;
            bubble.style.left = `${posX}px`;
            bubble.style.top  = `${posY}px`;

            // Simple bouncing physics
            let dx = (Math.random() - 0.5) * (isMobile ? 1 : 1.5);
            let dy = (Math.random() - 0.5) * (isMobile ? 1 : 1.5);
            // Ensure movement is never zero
            if (Math.abs(dx) < 0.3) dx = 0.4;
            if (Math.abs(dy) < 0.3) dy = 0.4;

            function bounceMove() {
                if (!bubble.parentNode) return;
                const liveRect = bubbleArea.getBoundingClientRect();
                const liveW = liveRect.width  || areaW;
                const liveH = liveRect.height || areaH;

                let curLeft = parseFloat(bubble.style.left);
                let curTop  = parseFloat(bubble.style.top);

                if (curLeft <= 0)             { curLeft = 0;            dx = Math.abs(dx); }
                if (curLeft >= liveW - size)  { curLeft = liveW - size; dx = -Math.abs(dx); }
                if (curTop  <= 0)             { curTop  = 0;            dy = Math.abs(dy); }
                if (curTop  >= liveH - size)  { curTop  = liveH - size; dy = -Math.abs(dy); }

                bubble.style.left = `${curLeft + dx}px`;
                bubble.style.top  = `${curTop  + dy}px`;

                requestAnimationFrame(bounceMove);
            }
            requestAnimationFrame(bounceMove);

            // Handle letter tap
            bubble.addEventListener("click", () => {
                if (char === mTarget[mCurrentIdx]) {
                    // Correct Mihiranga letter!
                    const slot = mTrack.children[mCurrentIdx];
                    slot.innerText = char;
                    slot.classList.add("filled");
                    mCurrentIdx++;
                    playSynthChime();
                    bubble.remove();
                    checkNameGameCompletion();
                } else if (char === uTarget[uCurrentIdx]) {
                    // Correct Umanda letter!
                    const slot = uTrack.children[uCurrentIdx];
                    slot.innerText = char;
                    slot.classList.add("filled");
                    uCurrentIdx++;
                    playSynthChime();
                    bubble.remove();
                    checkNameGameCompletion();
                } else {
                    // Incorrect letter
                    playSynthBuzzer();
                    bubble.style.border = "3px solid #ff1744";
                    setTimeout(() => { bubble.style.border = "none"; }, 500);
                }
            });

            bubbleArea.appendChild(bubble);
        });
    }

    function checkNameGameCompletion() {
        if (mCurrentIdx === mTarget.length && uCurrentIdx === uTarget.length) {
            gameStatus.nameTap = true;
            updateUnlockGate();
            playSynthSparkle();
            createConfettiBurst(window.innerWidth / 2, window.innerHeight / 2);
            alert("💖 Brilliant! You completed the Name Connection game and unlocked the Soulmate Heart!");
        }
    }

    function resetGame() {
        mCurrentIdx = 0;
        uCurrentIdx = 0;
        buildTracks();
        spawnBubbles();
    }

    resetBtn.addEventListener("click", () => {
        resetGame();
        playSynthChime();
    });

    // Expose reset function globally to allow recalculation on navigation
    window.resetNameGame = resetGame;

    // Initial setup
    resetGame();
}

/* ==========================================================================
   GAME 2: SOULMATE MEMORY MATCH
   ========================================================================== */
function initMemoryGame() {
    const grid = document.getElementById("memoryGrid");
    const movesText = document.getElementById("memoryMoves");
    const matchesText = document.getElementById("memoryMatches");
    const resetBtn = document.getElementById("resetMemoryGame");

    const cardsData = [
        { name: "heart", content: "💖", isText: false },
        { name: "rose", content: "🌹", isText: false },
        { name: "key", content: "🔑", isText: false },
        { name: "star", content: "🌟", isText: false },
        { name: "umanda", content: "Umanda", isText: true },
        { name: "mihiranga", content: "Mihiranga", isText: true }
    ];

    // Double dataset for pairs
    let cardsArray = [...cardsData, ...cardsData];
    let firstCard = null;
    let secondCard = null;
    let lockBoard = false;
    let moves = 0;
    let matches = 0;

    function shuffle() {
        cardsArray.sort(() => Math.random() - 0.5);
    }

    function buildBoard() {
        grid.innerHTML = '';
        shuffle();

        cardsArray.forEach(data => {
            const card = document.createElement("div");
            card.className = "memory-card";
            card.dataset.name = data.name;

            card.innerHTML = `
                <div class="card-inner">
                    <div class="card-front">🔮</div>
                    <div class="card-back ${data.isText ? 'text-card' : ''}">${data.content}</div>
                </div>
            `;

            card.addEventListener("click", flipCard);
            grid.appendChild(card);
        });
    }

    function flipCard() {
        if (lockBoard) return;
        if (this === firstCard) return;

        this.classList.add("flipped");

        if (!firstCard) {
            firstCard = this;
            playSynthChime();
            return;
        }

        secondCard = this;
        lockBoard = true;
        moves++;
        movesText.innerText = moves;

        checkMatch();
    }

    function checkMatch() {
        const isMatch = firstCard.dataset.name === secondCard.dataset.name;
        if (isMatch) {
            disableCards();
        } else {
            unflipCards();
        }
    }

    function disableCards() {
        matches++;
        matchesText.innerText = matches;
        playSynthChime();

        // Special easter egg on Umanda/Mihiranga matching
        if (firstCard.dataset.name === "umanda" || firstCard.dataset.name === "mihiranga") {
            playSynthSparkle();
        }

        resetBoardState();

        if (matches === cardsData.length) {
            gameStatus.memoryMatch = true;
            updateUnlockGate();
            playSynthSparkle();
            createConfettiBurst(window.innerWidth / 2, window.innerHeight / 2);
            alert("🔮 Wonderful Memory Work! You matched all the romantic elements!");
        }
    }

    function unflipCards() {
        playSynthBuzzer();
        setTimeout(() => {
            firstCard.classList.remove("flipped");
            secondCard.classList.remove("flipped");
            resetBoardState();
        }, 1000);
    }

    function resetBoardState() {
        [firstCard, secondCard] = [null, null];
        lockBoard = false;
    }

    function resetGame() {
        moves = 0;
        matches = 0;
        movesText.innerText = moves;
        matchesText.innerText = matches;
        resetBoardState();
        buildBoard();
    }

    resetBtn.addEventListener("click", () => {
        resetGame();
        playSynthChime();
    });

    buildBoard();
}

/* ==========================================================================
   GAME 3: LOVE QUIZ ("HOW WELL DO YOU KNOW MIHIRANGA?")
   ========================================================================== */
const quizQuestions = [
    {
        question: "1. What is Mihiranga's absolute favorite thing about Umanda?",
        options: [
            "Your beautiful glowing smile 🌸",
            "Your kind and caring heart 💜",
            "How cute you get when you're angry 😉",
            "All of the above! (Correct Answer) 🥰"
        ],
        answer: 3
    },
    {
        question: "2. Which color makes Mihiranga think of Umanda instantly?",
        options: [
            "Ocean Blue 💙",
            "Deep Royal Purple 💜",
            "Sunny Yellow 💛",
            "Rose Pink 💖"
        ],
        answer: 1
    },
    {
        question: "3. If Mihiranga could take Umanda anywhere in the world tomorrow, where would it be?",
        options: [
            "A cozy wooden cabin in Nuwara Eliya 🏔️",
            "A beautiful sandy beach in Galle 🏖️",
            "A magical castle in Disneyland 🏰",
            "Anywhere, as long as you are with him! 💑"
        ],
        answer: 3
    },
    {
        question: "4. What is our ultimate relationship goals slogan?",
        options: [
            "Always and Forever ♾️",
            "Through thick and thin 🤝",
            "To the moon and back 🌙",
            "Love you infinite! 💜"
        ],
        answer: 0
    }
];

function initLoveQuiz() {
    const questionText = document.getElementById("questionText");
    const optionsList = document.getElementById("optionsList");
    const progress = document.getElementById("quizProgress");
    const quizBox = document.getElementById("quizBox");
    const quizResult = document.getElementById("quizResult");
    const scoreDisplay = document.getElementById("quizScore");
    const restartBtn = document.getElementById("restartQuiz");

    let currentQ = 0;
    let score = 0;

    function loadQuestion() {
        if (currentQ >= quizQuestions.length) {
            showResults();
            return;
        }

        const q = quizQuestions[currentQ];
        questionText.innerText = q.question;
        optionsList.innerHTML = '';

        // Progress bar calculation
        const percent = (currentQ / quizQuestions.length) * 100;
        progress.style.width = `${percent}%`;

        q.options.forEach((opt, idx) => {
            const btn = document.createElement("button");
            btn.className = "option-btn";
            btn.innerText = opt;
            btn.addEventListener("click", () => handleOptionSelection(idx));
            optionsList.appendChild(btn);
        });
    }

    function handleOptionSelection(selectedIndex) {
        const q = quizQuestions[currentQ];
        const buttons = optionsList.querySelectorAll(".option-btn");

        // Prevent double clicking
        buttons.forEach(b => b.style.pointerEvents = "none");

        if (selectedIndex === q.answer) {
            buttons[selectedIndex].classList.add("correct");
            score++;
            playSynthChime();
        } else {
            buttons[selectedIndex].classList.add("incorrect");
            buttons[q.answer].classList.add("correct");
            playSynthBuzzer();
        }

        setTimeout(() => {
            currentQ++;
            loadQuestion();
        }, 1200);
    }

    function showResults() {
        quizBox.classList.add("hidden");
        quizResult.classList.remove("hidden");
        progress.style.width = "100%";

        const lovePercent = Math.round((score / quizQuestions.length) * 100);
        scoreDisplay.innerText = lovePercent;

        if (lovePercent === 100) {
            gameStatus.loveQuiz = true;
            updateUnlockGate();
        }

        createConfettiBurst(window.innerWidth / 2, window.innerHeight / 2);
    }

    function restartQuiz() {
        currentQ = 0;
        score = 0;
        quizBox.classList.remove("hidden");
        quizResult.classList.add("hidden");
        loadQuestion();
    }

    restartBtn.addEventListener("click", () => {
        restartQuiz();
        playSynthChime();
    });

    loadQuestion();
}

/* ==========================================================================
   GIFT BOX UNWRAPPER & LOCK GATE BYPASS
   ========================================================================== */
function initGiftBoxes() {
    const bypassBtn = document.getElementById("bypassGate");
    const giftCards = document.querySelectorAll(".gift-card");
    const overlays = document.querySelectorAll(".gift-reveal-content");

    bypassBtn.addEventListener("click", () => {
        gameStatus.nameTap = true;
        gameStatus.memoryMatch = true;
        gameStatus.loveQuiz = true;
        updateUnlockGate();
        playSynthSparkle();
    });

    giftCards.forEach((card, index) => {
        card.addEventListener("click", (e) => {
            // If locked, do not allow clicking
            if (document.getElementById("giftsGrid").classList.contains("locked")) return;

            // Prevent double triggers if clicking internal buttons
            if (e.target.tagName === 'BUTTON') return;

            // Trigger modal
            const reveal = card.querySelector(".gift-reveal-content");
            reveal.classList.add("active");
            playSynthSparkle();
            createConfettiBurst(e.clientX, e.clientY);
        });
    });

    // Close buttons inside models
    document.querySelectorAll(".close-reveal-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const reveal = btn.closest(".gift-reveal-content");
            reveal.classList.remove("active");
            playSynthChime();
        });
    });

    // Final Fireworks overlay toggle
    const fireworksTrigger = document.getElementById("fireworksTrigger");
    const celebrationOverlay = document.getElementById("celebrationOverlay");
    const closeCelebration = document.getElementById("closeCelebration");

    fireworksTrigger.addEventListener("click", () => {
        // Close parent modal first
        fireworksTrigger.closest(".gift-reveal-content").classList.remove("active");

        // Open grand screen
        celebrationOverlay.classList.add("active");
        initFireworksEngine();
        playSynthSparkle();
    });

    closeCelebration.addEventListener("click", () => {
        celebrationOverlay.classList.remove("active");
        stopFireworksEngine();
        playSynthChime();
    });
}

/* ==========================================================================
   2D CANVAS FIREWORKS & CONFETTI CELEBRATION ENGINE
   ========================================================================== */
let fwCanvas = null;
let fwCtx = null;
let fwParticles = [];
let fwInterval = null;
let fwActive = false;

function initFireworksEngine() {
    fwCanvas = document.getElementById("fireworksCanvas");
    fwCtx = fwCanvas.getContext("2d");
    fwActive = true;
    fwParticles = [];

    function resizeFwCanvas() {
        fwCanvas.width = window.innerWidth;
        fwCanvas.height = window.innerHeight;
    }
    window.addEventListener("resize", resizeFwCanvas);
    resizeFwCanvas();

    // Start auto launcher
    fwInterval = setInterval(() => {
        if (!fwActive) return;
        launchFirework(Math.random() * fwCanvas.width, fwCanvas.height);
    }, 800);

    function loop() {
        if (!fwActive) return;
        fwCtx.fillStyle = 'rgba(10, 3, 20, 0.2)'; // trail effect
        fwCtx.fillRect(0, 0, fwCanvas.width, fwCanvas.height);

        for (let i = fwParticles.length - 1; i >= 0; i--) {
            const p = fwParticles[i];
            p.update();
            p.draw();
            if (p.alpha <= 0) {
                fwParticles.splice(i, 1);
            }
        }
        requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
}

function stopFireworksEngine() {
    fwActive = false;
    clearInterval(fwInterval);
}

class FwParticle {
    constructor(x, y, color, speedX, speedY, isSparkler = false) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.speedX = speedX;
        this.speedY = speedY;
        this.alpha = 1;
        this.gravity = isSparkler ? 0.08 : 0.05;
        this.decay = Math.random() * 0.02 + 0.008;
    }

    draw() {
        fwCtx.save();
        fwCtx.globalAlpha = this.alpha;
        fwCtx.fillStyle = this.color;
        fwCtx.beginPath();
        fwCtx.arc(this.x, this.y, 3, 0, Math.PI * 2);
        fwCtx.fill();
        fwCtx.restore();
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.speedY += this.gravity;
        this.alpha -= this.decay;
    }
}

function launchFirework(targetX, startY) {
    const endY = Math.random() * (fwCanvas.height * 0.4) + fwCanvas.height * 0.15;
    const speed = (startY - endY) * 0.015;
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.2;
    
    const speedX = Math.cos(angle) * speed;
    const speedY = Math.sin(angle) * speed;

    let x = targetX;
    let y = startY;

    function ascent() {
        if (!fwActive) return;
        fwCtx.fillStyle = 'rgba(186, 104, 200, 0.5)';
        fwCtx.beginPath();
        fwCtx.arc(x, y, 4, 0, Math.PI*2);
        fwCtx.fill();

        x += speedX;
        y += speedY;

        if (y <= endY) {
            explodeFirework(x, y);
        } else {
            requestAnimationFrame(ascent);
        }
    }
    requestAnimationFrame(ascent);
}

function explodeFirework(x, y) {
    const colors = ['#f06292', '#ba68c8', '#ea80fc', '#ff80ab', '#ffffff', '#e040fb'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const count = 60;

    for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const force = Math.random() * 6 + 2;
        const speedX = Math.cos(angle) * force;
        const speedY = Math.sin(angle) * force;

        fwParticles.push(new FwParticle(x, y, color, speedX, speedY, false));
    }
}

// Confetti burst system (triggered on wins and unwraps)
function createConfettiBurst(x, y) {
    if (!fwCanvas && document.getElementById("fireworksCanvas")) {
        fwCanvas = document.getElementById("fireworksCanvas");
        fwCtx = fwCanvas.getContext("2d");
    }
    if (!fwCtx) return;

    const colors = ['#f06292', '#ba68c8', '#9c27b0', '#ff4081', '#ea80fc'];
    const count = 40;

    for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const force = Math.random() * 5 + 1;
        const speedX = Math.cos(angle) * force;
        const speedY = Math.sin(angle) * force;
        const color = colors[Math.floor(Math.random() * colors.length)];

        // Treat as sparklers that disappear
        fwParticles.push(new FwParticle(x, y, color, speedX, speedY, true));
    }

    if (!fwActive) {
        fwActive = true;
        function singleConfettiLoop() {
            if (fwParticles.length === 0) {
                fwActive = false;
                fwCtx.clearRect(0, 0, fwCanvas.width, fwCanvas.height);
                return;
            }
            fwCtx.clearRect(0, 0, fwCanvas.width, fwCanvas.height);
            for (let i = fwParticles.length - 1; i >= 0; i--) {
                const p = fwParticles[i];
                p.update();
                p.draw();
                if (p.alpha <= 0) fwParticles.splice(i, 1);
            }
            requestAnimationFrame(singleConfettiLoop);
        }
        requestAnimationFrame(singleConfettiLoop);
    }
}
