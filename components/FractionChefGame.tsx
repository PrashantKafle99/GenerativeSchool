import React from 'react';

const FractionChefGame = ({ onBack }: { onBack: () => void }) => {
  const gameHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Fraction Chef: Master Class</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Fredoka+One&family=Nunito:wght@700&display=swap');

        body {
            font-family: 'Nunito', sans-serif;
            background-color: #fef3c7;
            background-image: radial-gradient(#fcd34d 2px, transparent 2px);
            background-size: 32px 32px;
            overflow: hidden;
            touch-action: manipulation;
            user-select: none;
        }

        h1, .font-display {
            font-family: 'Fredoka One', cursive;
        }

        /* Animations */
        @keyframes slideIn {
            from { transform: translateX(100vw) rotate(180deg); }
            to { transform: translateX(0) rotate(0); }
        }

        @keyframes slideOut {
            to { transform: translateX(-100vw) rotate(-180deg); opacity: 0; }
        }

        @keyframes pop {
            0% { transform: scale(1); }
            50% { transform: scale(1.15); }
            100% { transform: scale(1); }
        }

        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-8px); }
            75% { transform: translateX(8px); }
        }

        @keyframes heartBreak {
            0% { transform: scale(1); }
            50% { transform: scale(1.3); }
            100% { transform: scale(0); opacity: 0; }
        }

        .pizza-enter { animation: slideIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1); }
        .pizza-exit { animation: slideOut 0.5s ease-in forwards; }
        .pop-effect { animation: pop 0.2s ease-out; }
        .shake-effect { animation: shake 0.3s ease-in-out; }
        
        .heart-lost { animation: heartBreak 0.4s forwards; }

        /* Pizza Slice Interaction */
        .pizza-slice {
            transition: fill 0.2s, transform 0.2s;
            cursor: pointer;
            stroke: #b45309;
            stroke-width: 4;
            fill: #fef3c7;
        }

        .pizza-slice:hover {
            fill: #fffbeb;
            filter: brightness(1.05);
        }

        .pizza-slice.active {
            fill: #ef4444;
        }

        /* Topping Icons */
        .topping-icon {
            pointer-events: none;
            transition: opacity 0.2s, transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
            opacity: 0;
            transform: scale(0);
            transform-origin: center;
        }

        .topping-icon.show {
            opacity: 1;
            transform: scale(1);
        }

        /* Buttons */
        .btn-game {
            box-shadow: 0 4px 0 rgba(0,0,0,0.2);
            transition: all 0.1s;
        }
        .btn-game:active {
            transform: translateY(4px);
            box-shadow: 0 0 0 rgba(0,0,0,0);
        }
    </style>
</head>
<body class="h-screen w-screen flex items-center justify-center text-slate-800 p-2 md:p-4">

    <div id="game-container" class="relative w-full max-w-2xl h-full md:h-auto md:max-h-[90vh] flex flex-col bg-white/90 backdrop-blur-md shadow-2xl rounded-xl overflow-hidden md:border-8 md:border-orange-200">
        
        <div class="bg-orange-500 p-2 md:p-4 flex justify-between items-center text-white shadow-md z-10 shrink-0">
            <div class="flex items-center gap-2">
                <div class="bg-white text-orange-600 rounded-full w-10 h-10 md:w-12 md:h-12 flex items-center justify-center font-display text-lg md:text-xl border-4 border-orange-200 shadow-inner">
                    <span id="level-display">1</span>
                </div>
                <div>
                    <div class="text-[10px] font-bold uppercase opacity-80">Level</div>
                    <div class="h-2 w-16 bg-orange-700 rounded-full overflow-hidden">
                        <div id="level-progress" class="h-full bg-yellow-300 w-0 transition-all duration-300"></div>
                    </div>
                </div>
            </div>
            
            <div class="hidden md:block text-center">
                <h1 class="text-2xl drop-shadow-md">Fraction Chef</h1>
            </div>

            <div class="flex flex-col items-end">
                <div id="lives-container" class="flex gap-1 mb-1">
                    </div>
                <div class="text-[10px] font-bold uppercase opacity-80">Score: <span id="score-display" class="text-yellow-200 text-lg">0</span></div>
            </div>
        </div>

        <div class="flex-1 relative flex flex-col items-center justify-start md:justify-center p-2 bg-orange-50 overflow-y-auto overflow-x-hidden">
            
            <div id="order-bubble" class="mt-2 md:mt-0 bg-white px-6 py-2 md:px-8 md:py-4 rounded-3xl shadow-xl border-4 border-slate-800 flex flex-col items-center z-20 transition-all duration-300 shrink-0">
                <p class="text-slate-500 font-bold uppercase text-[10px] tracking-wider mb-1">Current Order</p>
                <div class="flex items-center gap-4">
                    <div class="flex flex-col items-center font-display text-3xl md:text-4xl text-slate-800">
                        <span id="order-numerator">1</span>
                        <div class="w-full h-1 bg-slate-800 rounded-full my-1"></div>
                        <span id="order-denominator">2</span>
                    </div>
                    <div class="text-xl md:text-2xl text-slate-400 font-black">OF</div>
                    <div id="topping-name" class="text-lg md:text-xl font-bold text-red-600 uppercase flex items-center gap-2">
                        <span>Pepperoni</span>
                    </div>
                </div>
            </div>

            <div id="pizza-stage" class="relative w-[280px] h-[280px] md:w-[380px] md:h-[380px] mt-4 mb-2 md:mt-8 transition-all shrink-1 min-h-0 flex items-center justify-center">
                <svg id="pizza-svg" viewBox="-110 -110 220 220" class="w-full h-full drop-shadow-2xl">
                    </svg>
            </div>

            <div id="feedback-overlay" class="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 transition-opacity duration-300 z-30">
                <div id="feedback-text" class="font-display text-5xl md:text-6xl text-center text-white drop-shadow-[0_4px_0_rgba(0,0,0,0.5)] stroke-black" style="-webkit-text-stroke: 2px black;">
                    DELICIOUS!
                </div>
            </div>

        </div>

        <div class="bg-white p-4 md:p-6 border-t-2 border-orange-100 flex flex-col gap-2 z-20 shrink-0">
            <button id="serve-btn" class="btn-game w-full bg-green-500 hover:bg-green-400 text-white font-display text-xl md:text-2xl py-3 rounded-2xl shadow-lg flex items-center justify-center gap-3">
                <span>SERVE ORDER</span>
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                </svg>
            </button>
        </div>

        <div id="start-screen" class="absolute inset-0 bg-orange-500 z-50 flex flex-col items-center justify-center text-white p-8 text-center">
            <div class="bg-white text-orange-500 rounded-full p-6 mb-6 shadow-xl animate-bounce">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M10 2a4 4 0 00-4 4v1H5a1 1 0 00-.994.89l-1 9A1 1 0 004 18h12a1 1 0 001-1l-1-9A1 1 0 0015 7h-1V6a4 4 0 00-4-4zm2 5V6a2 2 0 10-4 0v1h4zm-6 3a1 1 0 112 0 1 1 0 01-2 0zm7-1a1 1 0 100 2 1 1 0 000-2z" clip-rule="evenodd" />
                </svg>
            </div>
            <h1 class="text-4xl md:text-5xl mb-2">Fraction Chef</h1>
            <p class="text-lg opacity-90 mb-8">Serve pizzas, learn math, don't get fired!</p>
            <button onclick="game.start()" class="btn-game bg-white text-orange-600 text-2xl font-bold py-4 px-12 rounded-full shadow-xl hover:scale-105 transition-transform">
                Start Cooking
            </button>
        </div>

        <div id="level-screen" class="hidden absolute inset-0 bg-blue-500/90 backdrop-blur-sm z-50 flex flex-col items-center justify-center text-white p-8 text-center">
            <h2 class="text-5xl font-display mb-2 text-yellow-300 drop-shadow-lg">LEVEL UP!</h2>
            <p class="text-xl mb-6">Kitchen is getting busier!</p>
            <div class="text-6xl mb-6">🔥</div>
            <button onclick="game.nextLevel()" class="btn-game bg-yellow-400 text-blue-900 text-xl font-bold py-3 px-10 rounded-full shadow-xl">
                I'm Ready!
            </button>
        </div>

        <div id="game-over-screen" class="hidden absolute inset-0 bg-slate-800/95 z-50 flex flex-col items-center justify-center text-white p-8 text-center">
            <h2 class="text-4xl font-display mb-2 text-red-400">YOU'RE FIRED!</h2>
            <p class="text-slate-400 mb-6">Just kidding, but you ran out of pizzas.</p>
            
            <div class="bg-slate-700 rounded-xl p-6 w-full max-w-sm mb-8">
                <div class="flex justify-between border-b border-slate-600 pb-2 mb-2">
                    <span>Final Level</span>
                    <span id="go-level" class="font-bold text-orange-400">1</span>
                </div>
                <div class="flex justify-between">
                    <span>Total Score</span>
                    <span id="go-score" class="font-bold text-yellow-400">0</span>
                </div>
            </div>

            <button onclick="game.start()" class="btn-game bg-white text-slate-900 text-xl font-bold py-3 px-10 rounded-full shadow-xl hover:scale-105">
                Try Again
            </button>
        </div>

    </div>

    <script>
        // --- CONFIGURATION ---
        const CONFIG = {
            maxLives: 3,
            questionsPerLevel: 3, // How many correct answers to level up
            baseRadius: 100
        };

        // --- GAME ENGINE ---
        const game = {
            state: {
                level: 1,
                score: 0,
                lives: 3,
                progress: 0, // Current correct answers in this level
                currentOrder: null,
                selectedSlices: [],
                isAnimating: false,
                isEquivalentMode: false
            },

            ui: {
                screens: {
                    start: document.getElementById('start-screen'),
                    level: document.getElementById('level-screen'),
                    gameOver: document.getElementById('game-over-screen')
                },
                hud: {
                    level: document.getElementById('level-display'),
                    score: document.getElementById('score-display'),
                    lives: document.getElementById('lives-container'),
                    progress: document.getElementById('level-progress'),
                    goLevel: document.getElementById('go-level'),
                    goScore: document.getElementById('go-score')
                },
                play: {
                    numerator: document.getElementById('order-numerator'),
                    denominator: document.getElementById('order-denominator'),
                    toppingName: document.getElementById('topping-name'),
                    pizzaSvg: document.getElementById('pizza-svg'),
                    stage: document.getElementById('pizza-stage'),
                    feedback: document.getElementById('feedback-overlay'),
                    feedbackText: document.getElementById('feedback-text')
                }
            },

            // Start a fresh game
            start() {
                this.state.level = 1;
                this.state.score = 0;
                this.state.lives = CONFIG.maxLives;
                this.state.progress = 0;
                
                // Hide all overlays
                Object.values(this.ui.screens).forEach(el => el.classList.add('hidden'));
                this.ui.screens.start.style.display = 'none'; // Special handling for start which uses display
                
                this.updateHUD();
                this.nextRound();
            },

            // Generate Math Problem based on Level
            generateProblem() {
                const lvl = this.state.level;
                let den, num, slices, isEquivalent;

                // Difficulty Curve
                if (lvl <= 2) {
                    // Level 1-2: Easy (Halves, Quarters)
                    den = Math.random() > 0.5 ? 2 : 4;
                    slices = den;
                    isEquivalent = false;
                } else if (lvl <= 4) {
                    // Level 3-4: Medium (Thirds, Fifths, Sixths)
                    const opts = [3, 5, 6];
                    den = opts[Math.floor(Math.random() * opts.length)];
                    slices = den;
                    isEquivalent = false;
                } else {
                    // Level 5+: Hard (Equivalent Fractions & Weird Denominators)
                    // 50% chance of Equivalent Fraction Mode
                    isEquivalent = Math.random() > 0.4; 
                    
                    if (isEquivalent) {
                        // Example: Order 1/2, Pizza has 6 slices
                        const bases = [2, 3, 4];
                        den = bases[Math.floor(Math.random() * bases.length)];
                        const multiplier = Math.floor(Math.random() * 2) + 2; // x2 or x3
                        slices = den * multiplier;
                    } else {
                        // Just hard denominators
                        const opts = [6, 8, 10, 12];
                        den = opts[Math.floor(Math.random() * opts.length)];
                        slices = den;
                    }
                }

                // Ensure numerator is valid (1 to den-1)
                num = Math.floor(Math.random() * (den - 1)) + 1;

                return { num, den, slices, isEquivalent };
            },

            // Setup the board for the next question
            nextRound() {
                if (this.state.lives <= 0) return;

                this.state.isAnimating = false;
                this.state.currentOrder = this.generateProblem();
                this.state.isEquivalentMode = this.state.currentOrder.isEquivalent;
                this.state.selectedSlices = new Array(this.state.currentOrder.slices).fill(false);

                // Update Text
                this.ui.play.numerator.innerText = this.state.currentOrder.num;
                this.ui.play.denominator.innerText = this.state.currentOrder.den;
                
                // Random Topping Name
                const toppings = ['Pepperoni', 'Mushroom', 'Cheese', 'Basil', 'Olive'];
                const topping = toppings[Math.floor(Math.random() * toppings.length)];
                this.ui.play.toppingName.innerHTML = \`<span>\${topping}</span>\`;

                // Render Pizza
                this.renderPizza(this.state.currentOrder.slices, topping);

                // Entry Animation
                this.ui.play.stage.classList.remove('pizza-exit');
                this.ui.play.stage.classList.add('pizza-enter');
                setTimeout(() => this.ui.play.stage.classList.remove('pizza-enter'), 600);
            },

            renderPizza(count, toppingType) {
                this.ui.play.pizzaSvg.innerHTML = '';
                const radius = CONFIG.baseRadius;
                const offset = radius * 0.6;

                for (let i = 0; i < count; i++) {
                    const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
                    
                    // Slice Path
                    const startA = (i * 360) / count;
                    const endA = ((i + 1) * 360) / count;
                    const x1 = Math.cos((startA - 90) * Math.PI / 180) * radius;
                    const y1 = Math.sin((startA - 90) * Math.PI / 180) * radius;
                    const x2 = Math.cos((endA - 90) * Math.PI / 180) * radius;
                    const y2 = Math.sin((endA - 90) * Math.PI / 180) * radius;
                    
                    const d = \`M 0 0 L \${x1} \${y1} A \${radius} \${radius} 0 0 1 \${x2} \${y2} Z\`;
                    
                    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
                    path.setAttribute("d", d);
                    path.setAttribute("class", "pizza-slice");
                    path.onclick = () => this.toggleSlice(i, path, i); // Pass index

                    // Topping
                    const midA = ((i + 0.5) * 360) / count - 90;
                    const tx = Math.cos(midA * Math.PI / 180) * offset;
                    const ty = Math.sin(midA * Math.PI / 180) * offset;
                    
                    const topG = document.createElementNS("http://www.w3.org/2000/svg", "g");
                    topG.innerHTML = this.getToppingSVG(toppingType);
                    topG.setAttribute("transform", \`translate(\${tx}, \${ty}) scale(1.5)\`);
                    topG.setAttribute("class", "topping-icon");
                    topG.setAttribute("id", \`top-\${i}\`);

                    group.appendChild(path);
                    group.appendChild(topG);
                    this.ui.play.pizzaSvg.appendChild(group);
                }
            },

            toggleSlice(index, pathElement) {
                if (this.state.isAnimating) return;
                
                this.state.selectedSlices[index] = !this.state.selectedSlices[index];
                const toppingEl = document.getElementById(\`top-\${index}\`);
                
                if (this.state.selectedSlices[index]) {
                    pathElement.classList.add('active');
                    toppingEl.classList.add('show');
                    // Pop effect on parent group
                    pathElement.parentElement.classList.add('pop-effect');
                    setTimeout(() => pathElement.parentElement.classList.remove('pop-effect'), 200);
                } else {
                    pathElement.classList.remove('active');
                    toppingEl.classList.remove('show');
                }
            },

            checkAnswer() {
                if (this.state.isAnimating) return;

                const selected = this.state.selectedSlices.filter(Boolean).length;
                const total = this.state.currentOrder.slices;
                const targetNum = this.state.currentOrder.num;
                const targetDen = this.state.currentOrder.den;

                // Math Check: selected/total == targetNum/targetDen
                // Cross multiply: selected * targetDen == targetNum * total
                const isCorrect = (selected * targetDen) === (targetNum * total);

                if (isCorrect) {
                    this.handleSuccess();
                } else {
                    this.handleFailure();
                }
            },

            handleSuccess() {
                this.state.isAnimating = true;
                this.state.score += 100 * this.state.level;
                this.state.progress++;
                
                this.updateHUD();
                this.showFeedback("TASTY!", "text-green-500");

                // Check Level Up
                if (this.state.progress >= CONFIG.questionsPerLevel) {
                    setTimeout(() => {
                        this.ui.screens.level.classList.remove('hidden');
                    }, 1000);
                } else {
                    // Next round normal
                    setTimeout(() => {
                        this.ui.play.stage.classList.add('pizza-exit');
                        setTimeout(() => this.nextRound(), 500);
                    }, 1000);
                }
            },

            handleFailure() {
                // Shake Animation
                this.ui.play.stage.classList.add('shake-effect');
                setTimeout(() => this.ui.play.stage.classList.remove('shake-effect'), 300);

                // Lose Life
                this.state.lives--;
                this.updateHUD();
                this.showFeedback("OH NO!", "text-red-500");

                if (this.state.lives <= 0) {
                    setTimeout(() => this.gameOver(), 1000);
                }
            },

            nextLevel() {
                this.state.level++;
                this.state.progress = 0;
                this.ui.screens.level.classList.add('hidden');
                this.updateHUD();
                
                this.ui.play.stage.classList.add('pizza-exit');
                setTimeout(() => this.nextRound(), 500);
            },

            gameOver() {
                this.ui.hud.goScore.innerText = this.state.score;
                this.ui.hud.goLevel.innerText = this.state.level;
                this.ui.screens.gameOver.classList.remove('hidden');
            },

            updateHUD() {
                this.ui.hud.score.innerText = this.state.score;
                this.ui.hud.level.innerText = this.state.level;
                
                // Progress Bar
                const pct = (this.state.progress / CONFIG.questionsPerLevel) * 100;
                this.ui.hud.progress.style.width = \`\${pct}%\`;

                // Lives (Hearts)
                this.ui.hud.lives.innerHTML = '';
                for (let i = 0; i < CONFIG.maxLives; i++) {
                    const heart = document.createElement('div');
                    heart.innerHTML = \`<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 md:h-8 md:w-8" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clip-rule="evenodd" /></svg>\`;
                    
                    if (i < this.state.lives) {
                        heart.className = "text-red-500 transition-transform hover:scale-110";
                    } else {
                        heart.className = "text-slate-300 heart-lost";
                    }
                    this.ui.hud.lives.appendChild(heart);
                }
            },

            showFeedback(text, color) {
                const el = this.ui.play.feedbackText;
                const container = this.ui.play.feedback;
                
                el.innerText = text;
                el.className = \`font-display text-4xl md:text-6xl drop-shadow-lg stroke-black \${color}\`;
                
                container.style.opacity = 1;
                container.style.transform = "scale(1.2)";
                setTimeout(() => {
                    container.style.opacity = 0;
                    container.style.transform = "scale(1)";
                }, 1000);
            },

            getToppingSVG(type) {
                switch(type) {
                    case 'Pepperoni': return '<circle cx="0" cy="0" r="8" fill="#ef4444" opacity="0.9" />';
                    case 'Mushroom': return '<path d="M-6 4 Q-6 -6 0 -8 Q6 -6 6 4 Z M-2 4 L-2 8 M2 4 L2 8" fill="#d6d3d1" />';
                    case 'Cheese': return '<rect x="-6" y="-6" width="12" height="12" fill="#fbbf24" rx="2" />';
                    case 'Basil': return '<path d="M0 8 Q-8 0 0 -8 Q8 0 0 8" fill="#22c55e" />';
                    case 'Olive': return '<circle cx="0" cy="0" r="6" fill="none" stroke="black" stroke-width="3" />';
                    default: return '<circle cx="0" cy="0" r="5" fill="red" />';
                }
            }
        };

        // Initialize Listeners
        document.getElementById('serve-btn').addEventListener('click', () => game.checkAnswer());

    </script>
</body>
</html>
  `;

  return (
    <div className="absolute inset-0 z-50 bg-[#fef3c7] flex flex-col">
        {/* Back Button Overlay */}
        <button 
            onClick={onBack}
            className="absolute top-4 left-4 z-[100] bg-white/50 hover:bg-white/80 backdrop-blur-md border border-orange-600/20 text-orange-800 px-4 py-2 rounded-lg font-bold text-sm transition-all flex items-center gap-2 shadow-sm"
        >
            ← Back to Arcade
        </button>
        <iframe 
            srcDoc={gameHtml}
            className="w-full h-full border-none"
            title="Fraction Chef Game"
        />
    </div>
  );
};

export default FractionChefGame;