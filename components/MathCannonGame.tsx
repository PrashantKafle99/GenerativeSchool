import React from 'react';

const MathCannonGame = ({ onBack, initialMode }: { onBack: () => void; initialMode?: string }) => {
  const gameHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>Math Cannon: Number Defense</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Black+Ops+One&family=Roboto+Mono:wght@500&display=swap');

        body {
            margin: 0;
            overflow: hidden;
            background-color: #1a1a2e;
            font-family: 'Black Ops One', system-ui;
            color: white;
            touch-action: none;
            user-select: none;
            -webkit-user-select: none;
        }

        #gameCanvas {
            display: block;
            width: 100vw;
            height: 100vh;
        }

        /* UI Layer */
        #ui-layer {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            z-index: 20;
        }

        /* Input Display (The number you are typing) */
        #inputDisplayWrapper {
            position: absolute;
            bottom: 140px; /* Above keypad */
            left: 50%;
            transform: translateX(-50%);
            z-index: 15;
            pointer-events: none;
            display: none; /* Hidden on menu */
        }

        #currentInput {
            background: rgba(0, 0, 0, 0.8);
            border: 2px solid #00ffaa;
            color: #00ffaa;
            padding: 10px 30px;
            font-size: 3rem;
            border-radius: 10px;
            font-family: 'Roboto Mono', monospace;
            min-width: 100px;
            text-align: center;
            box-shadow: 0 0 20px rgba(0, 255, 170, 0.4);
        }

        /* Virtual Keypad for Mobile/Mouse */
        #virtualKeypad {
            position: absolute;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            display: grid;
            grid-template-columns: repeat(6, 1fr); /* wider layout */
            gap: 8px;
            z-index: 30;
            pointer-events: auto;
            display: none;
            background: rgba(0,0,0,0.5);
            padding: 10px;
            border-radius: 15px;
        }

        .key-btn {
            width: 50px;
            height: 50px;
            background: linear-gradient(180deg, #444, #222);
            border: 1px solid #666;
            border-radius: 8px;
            color: white;
            font-size: 1.5rem;
            font-family: 'Roboto Mono', monospace;
            cursor: pointer;
            display: flex;
            justify-content: center;
            align-items: center;
            box-shadow: 0 4px 0 #111;
        }
        
        .key-btn:active {
            transform: translateY(4px);
            box-shadow: none;
        }

        .key-btn.action {
            background: linear-gradient(180deg, #ff4444, #aa0000);
            border-color: #ff6666;
        }

        /* Menus */
        .menu-screen {
            background: rgba(20, 20, 30, 0.95);
            padding: 40px;
            border-radius: 20px;
            border: 4px solid #ff8800;
            box-shadow: 0 0 40px rgba(255, 136, 0, 0.3);
            pointer-events: auto;
            max-width: 90%;
            min-width: 350px;
            text-align: center;
            backdrop-filter: blur(10px);
        }

        h1 {
            color: #ff8800;
            font-size: 3rem;
            margin: 0 0 10px 0;
            text-shadow: 4px 4px 0px #000;
            text-transform: uppercase;
            letter-spacing: 3px;
        }

        p {
            font-family: 'Roboto Mono', monospace;
            color: #ccc;
            margin-bottom: 20px;
        }

        button.menu-btn {
            background: #ff8800;
            color: #000;
            border: none;
            padding: 15px 20px;
            font-family: 'Black Ops One', system-ui;
            font-size: 1.2rem;
            margin: 5px;
            cursor: pointer;
            border-radius: 5px;
            width: 100%;
            text-transform: uppercase;
            transition: transform 0.1s;
        }

        button.menu-btn:hover { background: #ffaa33; }
        button.menu-btn:active { transform: scale(0.98); }

        .btn-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
        }
        
        .btn-grid.numbers { grid-template-columns: repeat(4, 1fr); }

        /* HUD */
        #hud {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            padding: 20px;
            display: flex;
            justify-content: space-between;
            pointer-events: none;
            z-index: 10;
            box-sizing: border-box;
        }

        .hud-stat {
            font-size: 1.5rem;
            color: #fff;
            text-shadow: 2px 2px 0 #000;
        }

        .hidden { display: none !important; }

        /* Leaderboard */
        #leaderboardSection {
            margin-top: 10px;
            width: 100%;
        }
        #scoreList {
            list-style: none;
            padding: 0;
            background: rgba(0,0,0,0.3);
            max-height: 150px;
            overflow-y: auto;
            text-align: left;
            margin-bottom: 10px;
        }
        #scoreList li {
            padding: 5px 10px;
            border-bottom: 1px solid #444;
            font-family: 'Roboto Mono', monospace;
            font-size: 0.9rem;
            display: flex;
            justify-content: space-between;
        }
        
        input#playerName {
            width: 100%;
            padding: 10px;
            margin-bottom: 10px;
            background: #333;
            border: 1px solid #555;
            color: white;
            font-family: 'Roboto Mono', monospace;
            text-align: center;
        }

        /* Mobile specific */
        @media (max-width: 600px) {
            #virtualKeypad { display: grid; } /* Show keypad on mobile */
            #inputDisplayWrapper { bottom: 180px; }
            h1 { font-size: 2rem; }
        }
    </style>
</head>
<body>

    <!-- HUD -->
    <div id="hud" class="hidden">
        <div class="hud-stat" id="scoreDisplay">SCORE: 0</div>
        <div class="hud-stat" id="livesDisplay">SHIELDS: 100%</div>
    </div>

    <!-- Input Buffer Display -->
    <div id="inputDisplayWrapper">
        <div id="currentInput"></div>
    </div>

    <!-- On-screen Keypad -->
    <div id="virtualKeypad">
        <div class="key-btn" onclick="pressKey('1')">1</div>
        <div class="key-btn" onclick="pressKey('2')">2</div>
        <div class="key-btn" onclick="pressKey('3')">3</div>
        <div class="key-btn" onclick="pressKey('4')">4</div>
        <div class="key-btn" onclick="pressKey('5')">5</div>
        <div class="key-btn action" onclick="pressKey('C')">C</div>
        
        <div class="key-btn" onclick="pressKey('6')">6</div>
        <div class="key-btn" onclick="pressKey('7')">7</div>
        <div class="key-btn" onclick="pressKey('8')">8</div>
        <div class="key-btn" onclick="pressKey('9')">9</div>
        <div class="key-btn" onclick="pressKey('0')">0</div>
        <div class="key-btn action" onclick="pressKey('DEL')">⌫</div>
    </div>

    <!-- Game Canvas -->
    <canvas id="gameCanvas"></canvas>

    <!-- UI Overlay -->
    <div id="ui-layer">
        
        <!-- Main Menu -->
        <div id="mainMenu" class="menu-screen">
            <h1>MATH CANNON</h1>
            <p>Type the Answer to Shoot the Bubble!</p>
            <div class="btn-grid">
                <button class="menu-btn" onclick="selectMode('ADD')">Add (+)</button>
                <button class="menu-btn" onclick="selectMode('SUB')">Sub (-)</button>
                <button class="menu-btn" onclick="selectMode('MUL')">Mult (×)</button>
                <button class="menu-btn" onclick="selectMode('DIV')">Div (÷)</button>
            </div>
            <div style="margin-top: 15px;">
                <button class="menu-btn" style="background:#444; font-size: 1rem;" onclick="showLeaderboardOnly()">🏆 High Scores</button>
            </div>
        </div>

        <!-- Multiplication Menu -->
        <div id="multMenu" class="menu-screen hidden">
            <h2>Select Table</h2>
            <div class="btn-grid numbers">
                <button class="menu-btn" onclick="startGame('MUL', 2)">2</button>
                <button class="menu-btn" onclick="startGame('MUL', 3)">3</button>
                <button class="menu-btn" onclick="startGame('MUL', 4)">4</button>
                <button class="menu-btn" onclick="startGame('MUL', 5)">5</button>
                <button class="menu-btn" onclick="startGame('MUL', 6)">6</button>
                <button class="menu-btn" onclick="startGame('MUL', 7)">7</button>
                <button class="menu-btn" onclick="startGame('MUL', 8)">8</button>
                <button class="menu-btn" onclick="startGame('MUL', 9)">9</button>
                <button class="menu-btn" onclick="startGame('MUL', 10)">10</button>
                <button class="menu-btn" onclick="startGame('MUL', 11)">11</button>
                <button class="menu-btn" onclick="startGame('MUL', 12)">12</button>
                <button class="menu-btn" onclick="startGame('MUL', 0)">ALL</button>
            </div>
            <button class="menu-btn" style="background: #ff4444; margin-top: 10px;" onclick="backToMain()">BACK</button>
        </div>

        <!-- Game Over -->
        <div id="gameOver" class="menu-screen hidden">
            <h1 style="color: #ff4444;">BASE BREACHED</h1>
            <p id="finalScore" style="font-size: 1.5rem; color: white;">Final Score: 0</p>
            
            <div id="saveSection">
                <input type="text" id="playerName" placeholder="ENTER NAME" maxlength="10">
                <button class="menu-btn" style="background: #00ffaa;" id="saveBtn" onclick="saveScore()">SAVE RECORD</button>
            </div>

            <div id="leaderboardSection" class="hidden">
                <h3 style="color:#00ffaa; margin: 5px;">TOP DEFENDERS</h3>
                <ul id="scoreList"><li>Loading...</li></ul>
            </div>

            <button class="menu-btn" style="margin-top: 15px;" onclick="backToMain()">RESTART SYSTEM</button>
        </div>
    </div>

    <script>
        // --- Mock Backend for Offline Play ---
        window.saveScore = function() {
            const saveBtn = document.getElementById('saveBtn');
            saveBtn.innerText = "SAVED (LOCAL)";
            saveBtn.disabled = true;
            setTimeout(() => {
                document.getElementById('saveSection').classList.add('hidden');
                document.getElementById('leaderboardSection').classList.remove('hidden');
                const list = document.getElementById('scoreList');
                list.innerHTML = "<li><span style='color:#ff8800'>#1 YOU</span> <span>" + score + "</span></li>";
            }, 500);
        }

        window.showLeaderboardOnly = function() {
            document.getElementById('mainMenu').classList.add('hidden');
            document.getElementById('gameOver').classList.remove('hidden');
            document.getElementById('saveSection').classList.add('hidden');
            document.getElementById('leaderboardSection').classList.remove('hidden');
            document.querySelector('#gameOver h1').innerText = "HALL OF FAME";
            document.getElementById('finalScore').style.display = 'none';
        }

        // --- Game Logic ---
        const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');

        function resize() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        window.addEventListener('resize', resize);
        resize();

        // Game Variables
        let gameState = 'MENU';
        let mathMode = 'ADD';
        let multTable = 0;
        let score = 0;
        let lives = 100;
        let userInput = "";
        
        let bubbles = []; // Active questions
        let projectiles = [];
        let particles = [];
        let spawnRate = 2000;
        let lastSpawn = 0;

        const cannon = {
            x: canvas.width / 2,
            y: canvas.height - 50,
            angle: -Math.PI / 2,
            recoil: 0
        };

        // --- Input Handling ---
        window.addEventListener('keydown', (e) => {
            if(gameState !== 'PLAYING') return;
            
            if (e.key >= '0' && e.key <= '9') {
                processInput(e.key);
            } else if (e.key === 'Backspace') {
                userInput = userInput.slice(0, -1);
                updateInputDisplay();
            } else if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') {
                userInput = "";
                updateInputDisplay();
            }
        });

        // Global function for virtual keypad
        window.pressKey = function(key) {
            if (gameState !== 'PLAYING') return;
            if (key === 'DEL') {
                userInput = userInput.slice(0, -1);
            } else if (key === 'C') {
                userInput = "";
            } else {
                processInput(key);
            }
            updateInputDisplay();
        };

        function processInput(num) {
            userInput += num;
            updateInputDisplay();
            checkAnswer();
        }

        function updateInputDisplay() {
            const display = document.getElementById('currentInput');
            display.innerText = userInput;
            
            // Visual feedback
            if (userInput.length > 0) {
                display.style.transform = "scale(1.1)";
                setTimeout(() => display.style.transform = "scale(1)", 100);
            }
        }

        function checkAnswer() {
            const val = parseInt(userInput);
            if (isNaN(val)) return;

            // Find matching bubble
            // Prioritize bubbles closer to the bottom (higher y)
            bubbles.sort((a, b) => b.y - a.y);
            
            const targetIndex = bubbles.findIndex(b => b.answer === val);

            if (targetIndex !== -1) {
                // FIRE!
                fireCannon(bubbles[targetIndex]);
                userInput = ""; // Clear input immediately on success
                updateInputDisplay();
            }
        }

        function fireCannon(target) {
            const angle = Math.atan2(target.y - cannon.y, target.x - cannon.x);
            cannon.angle = angle;
            cannon.recoil = 10;
            
            projectiles.push({
                x: cannon.x,
                y: cannon.y,
                vx: Math.cos(angle) * 20, // Fast projectile
                vy: Math.sin(angle) * 20,
                targetId: target.id // Track which bubble we aimed at
            });

            // Muzzle flash particle
            createParticles(cannon.x + Math.cos(angle)*60, cannon.y + Math.sin(angle)*60, '#ff8800', 10);
        }

        // --- Game Flow ---
        window.selectMode = function(mode) {
            mathMode = mode;
            if (mode === 'MUL') {
                document.getElementById('mainMenu').classList.add('hidden');
                document.getElementById('multMenu').classList.remove('hidden');
            } else {
                startGame(mode, 0);
            }
        }

        window.backToMain = function() {
            document.getElementById('mainMenu').classList.remove('hidden');
            document.getElementById('multMenu').classList.add('hidden');
            document.getElementById('gameOver').classList.add('hidden');
            document.getElementById('hud').classList.add('hidden');
            document.getElementById('virtualKeypad').style.display = 'none';
            document.getElementById('inputDisplayWrapper').style.display = 'none';
            
            // Reset Game Over UI
            document.getElementById('saveSection').classList.remove('hidden');
            document.getElementById('leaderboardSection').classList.add('hidden');
            document.getElementById('saveBtn').disabled = false;
            document.getElementById('saveBtn').innerText = "SAVE RECORD";
            document.querySelector('#gameOver h1').innerText = "BASE BREACHED";
            document.getElementById('finalScore').style.display = 'block';

            gameState = 'MENU';
        }

        window.startGame = function(mode, table) {
            mathMode = mode;
            multTable = table;
            score = 0;
            lives = 100;
            userInput = "";
            bubbles = [];
            projectiles = [];
            particles = [];
            spawnRate = 2000;
            
            // UI Setup
            document.getElementById('mainMenu').classList.add('hidden');
            document.getElementById('multMenu').classList.add('hidden');
            document.getElementById('gameOver').classList.add('hidden');
            document.getElementById('hud').classList.remove('hidden');
            document.getElementById('inputDisplayWrapper').style.display = 'block';
            updateInputDisplay();
            updateHUD();

            // Show keypad if on mobile/small screen (simple check)
            if (window.innerWidth < 800) {
                document.getElementById('virtualKeypad').style.display = 'grid';
            }

            gameState = 'PLAYING';
            cannon.x = canvas.width / 2;
            cannon.y = canvas.height - 80;
            
            loop();
        }

        function updateHUD() {
            document.getElementById('scoreDisplay').innerText = \`SCORE: \${score}\`;
            document.getElementById('livesDisplay').innerText = \`SHIELDS: \${lives}%\`;
            document.getElementById('livesDisplay').style.color = lives < 30 ? '#ff4444' : '#00ffaa';
        }

        function spawnBubble() {
            let n1, n2, ans, text;

            if (mathMode === 'ADD') {
                n1 = Math.floor(Math.random() * 10) + 1 + Math.floor(score/100);
                n2 = Math.floor(Math.random() * 10) + 1 + Math.floor(score/100);
                ans = n1 + n2;
                text = \`\${n1} + \${n2}\`;
            } else if (mathMode === 'SUB') {
                n1 = Math.floor(Math.random() * 15) + 5 + Math.floor(score/50);
                n2 = Math.floor(Math.random() * (n1 - 1)) + 1;
                ans = n1 - n2;
                text = \`\${n1} - \${n2}\`;
            } else if (mathMode === 'MUL') {
                n1 = multTable === 0 ? Math.floor(Math.random() * 11) + 2 : multTable;
                n2 = Math.floor(Math.random() * 10) + 1;
                ans = n1 * n2;
                text = \`\${n1} × \${n2}\`;
            } else if (mathMode === 'DIV') {
                n2 = Math.floor(Math.random() * 9) + 2; 
                ans = Math.floor(Math.random() * 10) + 1;
                n1 = n2 * ans;
                text = \`\${n1} ÷ \${n2}\`;
            }
            
            const radius = 35;
            bubbles.push({
                id: Math.random(),
                x: Math.random() * (canvas.width - 100) + 50,
                y: -50,
                r: radius,
                text: text,
                answer: ans,
                speed: (Math.random() * 0.5 + 0.5) + (score / 1000),
                color: \`hsl(\${Math.random()*60}, 80%, 60%)\`
            });
        }

        // --- Loop ---
        function loop(timestamp) {
            if (gameState !== 'PLAYING') return;

            ctx.fillStyle = '#1a1a2e';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Draw Grid
            drawGrid();

            // Spawning
            if (timestamp - lastSpawn > spawnRate) {
                spawnBubble();
                lastSpawn = timestamp;
                if(spawnRate > 800) spawnRate -= 20; // Increase difficulty
            }

            // Update Cannon
            if (cannon.recoil > 0) cannon.recoil *= 0.8;
            drawCannon();

            // Bubbles
            for (let i = bubbles.length - 1; i >= 0; i--) {
                let b = bubbles[i];
                b.y += b.speed;
                
                // Draw Bubble
                ctx.beginPath();
                ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
                ctx.fillStyle = b.color;
                ctx.shadowBlur = 15;
                ctx.shadowColor = b.color;
                ctx.fill();
                ctx.shadowBlur = 0;
                
                // Inner ring
                ctx.beginPath();
                ctx.arc(b.x, b.y, b.r - 5, 0, Math.PI * 2);
                ctx.strokeStyle = 'rgba(255,255,255,0.5)';
                ctx.stroke();

                // Text
                ctx.fillStyle = '#000';
                ctx.font = 'bold 24px "Roboto Mono"';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(b.text, b.x, b.y);

                // Ground Hit
                if (b.y > canvas.height) {
                    lives -= 10;
                    updateHUD();
                    bubbles.splice(i, 1);
                    
                    // Shake
                    canvas.style.transform = \`translateY(5px)\`;
                    setTimeout(() => canvas.style.transform = \`none\`, 50);

                    if (lives <= 0) endGame();
                }
            }

            // Projectiles
            for (let i = projectiles.length - 1; i >= 0; i--) {
                let p = projectiles[i];
                p.x += p.vx;
                p.y += p.vy;

                ctx.fillStyle = '#00ffaa';
                ctx.beginPath();
                ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
                ctx.fill();

                // Collision
                for (let j = bubbles.length - 1; j >= 0; j--) {
                    let b = bubbles[j];
                    // If projectile was meant for this bubble or hit it by accident
                    let dist = Math.hypot(p.x - b.x, p.y - b.y);
                    if (dist < b.r + 5) {
                        // Hit!
                        createParticles(b.x, b.y, b.color, 20);
                        bubbles.splice(j, 1);
                        projectiles.splice(i, 1);
                        score += 10;
                        updateHUD();
                        break;
                    }
                }

                if (p.x < 0 || p.x > canvas.width || p.y < 0 || p.y > canvas.height) {
                    projectiles.splice(i, 1);
                }
            }

            // Particles
            for(let i=particles.length-1; i>=0; i--) {
                let p = particles[i];
                p.x += p.vx;
                p.y += p.vy;
                p.life -= 0.05;
                if(p.life <= 0) particles.splice(i,1);
                else {
                    ctx.globalAlpha = p.life;
                    ctx.fillStyle = p.color;
                    ctx.fillRect(p.x, p.y, p.size, p.size);
                }
            }
            ctx.globalAlpha = 1;

            requestAnimationFrame(loop);
        }

        // --- Drawing Helpers ---
        function drawGrid() {
            ctx.strokeStyle = 'rgba(255, 0, 255, 0.1)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            // Vertical lines perspective
            for (let x = 0; x <= canvas.width; x += 100) {
                ctx.moveTo(x, 0);
                ctx.lineTo(x, canvas.height);
            }
            // Horizontal lines
            for (let y = 0; y <= canvas.height; y += 80) {
                ctx.moveTo(0, y);
                ctx.lineTo(canvas.width, y);
            }
            ctx.stroke();

            // Ground Line
            ctx.fillStyle = '#222';
            ctx.fillRect(0, canvas.height - 20, canvas.width, 20);
            ctx.fillStyle = '#ff8800';
            ctx.fillRect(0, canvas.height - 20, canvas.width, 2);
        }

        function drawCannon() {
            ctx.save();
            ctx.translate(cannon.x, cannon.y);
            ctx.rotate(cannon.angle);
            
            // Recoil offset
            const off = -cannon.recoil;

            // Barrel
            ctx.fillStyle = '#444';
            ctx.fillRect(off, -15, 60, 30);
            ctx.fillStyle = '#666';
            ctx.fillRect(off + 10, -10, 40, 20);
            
            // Highlight
            ctx.fillStyle = '#00ffaa';
            ctx.fillRect(off + 10, -2, 40, 4);

            ctx.restore();

            // Base
            ctx.beginPath();
            ctx.arc(cannon.x, cannon.y, 40, 0, Math.PI, true);
            ctx.fillStyle = '#222';
            ctx.fill();
            ctx.lineWidth = 3;
            ctx.strokeStyle = '#00ffaa';
            ctx.stroke();
        }

        function createParticles(x, y, color, count) {
            for(let i=0; i<count; i++) {
                particles.push({
                    x: x,
                    y: y,
                    vx: (Math.random() - 0.5) * 10,
                    vy: (Math.random() - 0.5) * 10,
                    life: 1.0,
                    color: color,
                    size: Math.random() * 5 + 2
                });
            }
        }

        function endGame() {
            gameState = 'GAMEOVER';
            document.getElementById('finalScore').innerText = "Final Score: " + score;
            document.getElementById('hud').classList.add('hidden');
            document.getElementById('inputDisplayWrapper').style.display = 'none';
            document.getElementById('virtualKeypad').style.display = 'none';
            document.getElementById('gameOver').classList.remove('hidden');
        }

        // Auto-start logic if initialMode is provided
        const autoStartMode = "${initialMode}";
        if (autoStartMode && autoStartMode !== 'undefined') {
            setTimeout(() => {
                startGame(autoStartMode, 0);
            }, 500);
        } else {
            requestAnimationFrame(loop);
        }
    </script>
</body>
</html>
  `;

  return (
    <div className="absolute inset-0 z-50 bg-[#1a1a2e] flex flex-col">
        {/* Back Button Overlay */}
        <button 
            onClick={onBack}
            className="absolute top-4 left-4 z-[100] bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white px-4 py-2 rounded-lg font-bold text-sm transition-all flex items-center gap-2"
        >
            ← Back to Arcade
        </button>
        <iframe 
            srcDoc={gameHtml}
            className="w-full h-full border-none"
            title="Math Cannon Game"
        />
    </div>
  );
};

export default MathCannonGame;