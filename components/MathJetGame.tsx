import React from 'react';

const MathJetGame = ({ onBack, initialMode }: { onBack: () => void; initialMode?: string }) => {
  // Use a safer string interpolation for the mode
  const safeMode = initialMode || '';

  const gameHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>Math Jet: Sky Defender</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@400;600&display=swap');

        body {
            margin: 0;
            overflow: hidden;
            background-color: #0f0f1a;
            font-family: 'Orbitron', sans-serif;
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

        /* UI Overlays */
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
            text-align: center;
            z-index: 10;
        }

        .menu-screen {
            background: rgba(16, 20, 30, 0.95);
            padding: 30px;
            border-radius: 20px;
            border: 3px solid #00d2ff;
            box-shadow: 0 0 30px rgba(0, 210, 255, 0.4);
            pointer-events: auto;
            max-width: 90%;
            min-width: 340px;
            backdrop-filter: blur(10px);
            animation: float 3s ease-in-out infinite;
            display: flex;
            flex-direction: column;
            align-items: center;
        }

        @keyframes float {
            0% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
            100% { transform: translateY(0px); }
        }

        h1 {
            color: #ffcc00;
            font-size: 2.5rem;
            margin: 0 0 10px 0;
            text-shadow: 0 0 15px #ffcc00;
            letter-spacing: 2px;
            text-transform: uppercase;
        }

        h2 {
            font-size: 1.5rem;
            margin-bottom: 20px;
            color: #fff;
        }

        p {
            font-size: 1.1rem;
            color: #a0a0ff;
            font-family: 'Fredoka', sans-serif;
            margin-bottom: 20px;
        }

        .btn-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 15px;
            margin-top: 10px;
            width: 100%;
        }

        .btn-grid.numbers {
            grid-template-columns: repeat(4, 1fr);
            gap: 10px;
        }

        button {
            background: linear-gradient(180deg, #00d2ff, #0077ff);
            border: none;
            padding: 15px;
            color: white;
            font-family: 'Orbitron', sans-serif;
            font-size: 1.1rem;
            font-weight: bold;
            border-radius: 12px;
            cursor: pointer;
            transition: all 0.2s;
            box-shadow: 0 4px 0 #0055aa;
            text-shadow: 0 1px 2px rgba(0,0,0,0.5);
            -webkit-tap-highlight-color: transparent;
            width: 100%;
        }

        button:active {
            transform: translateY(4px);
            box-shadow: 0 0 0 #0055aa;
        }

        button:hover {
            filter: brightness(1.2);
            transform: translateY(-2px);
            box-shadow: 0 6px 0 #0055aa;
        }

        button.close-btn {
            background: linear-gradient(180deg, #ff4444, #cc0000);
            box-shadow: 0 4px 0 #aa0000;
            margin-top: 20px;
            grid-column: span 4;
        }
        
        button.save-btn {
            background: linear-gradient(180deg, #00ff00, #00aa00);
            box-shadow: 0 4px 0 #006600;
        }
        button.save-btn:active { box-shadow: 0 0 0 #006600; }
        button.save-btn:hover { box-shadow: 0 6px 0 #006600; }
        button:disabled { filter: grayscale(1); cursor: not-allowed; transform: none; box-shadow: none;}

        /* HUD */
        #hud {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            padding: 20px;
            box-sizing: border-box;
            display: flex;
            justify-content: space-between;
            font-size: 1.5rem;
            pointer-events: none;
            z-index: 5;
            display: none; /* Hidden on menu */
            text-shadow: 0 2px 4px rgba(0,0,0,0.8);
        }

        .hud-item {
            background: rgba(0,0,0,0.6);
            padding: 8px 20px;
            border-radius: 20px;
            border: 2px solid rgba(255,255,255,0.1);
            font-weight: bold;
        }

        #currentQuestionContainer {
            position: absolute;
            top: 15%;
            width: 100%;
            text-align: center;
            pointer-events: none;
            z-index: 4;
            display: none;
        }

        .question-box {
            display: inline-block;
            background: rgba(0, 0, 0, 0.7);
            border: 3px solid #fff;
            padding: 15px 40px;
            border-radius: 50px;
            font-size: 3rem;
            font-weight: bold;
            box-shadow: 0 0 30px rgba(0, 210, 255, 0.3);
            font-family: 'Fredoka', sans-serif;
            color: #fff;
        }

        /* Leaderboard Styles */
        input#playerName {
            background: rgba(0,0,0,0.4);
            color: white;
            font-family: 'Orbitron', sans-serif;
            font-size: 1.2rem;
            text-align: center;
            width: 100%;
            padding: 12px;
            margin-bottom: 15px;
            border: 2px solid #00d2ff;
            border-radius: 10px;
            box-sizing: border-box;
        }
        
        #leaderboardSection {
            width: 100%;
            text-align: center;
        }
        
        #scoreList {
            list-style: none;
            padding: 0;
            margin: 10px 0;
            width: 100%;
            max-height: 150px;
            overflow-y: auto;
            text-align: left;
            background: rgba(0,0,0,0.3);
            border-radius: 10px;
        }
        
        #scoreList li {
            padding: 8px 15px;
            border-bottom: 1px solid rgba(255,255,255,0.1);
            display: flex;
            justify-content: space-between;
            font-family: 'Fredoka', sans-serif;
        }
        
        #scoreList li:last-child { border-bottom: none; }
        
        /* Scrollbar for leaderboard */
        #scoreList::-webkit-scrollbar { width: 5px; }
        #scoreList::-webkit-scrollbar-track { background: rgba(0,0,0,0.1); }
        #scoreList::-webkit-scrollbar-thumb { background: #00d2ff; border-radius: 5px; }

        .hidden { display: none !important; }

        /* Mobile specific adjustments */
        @media (max-width: 600px) {
            h1 { font-size: 2rem; }
            .btn-grid { gap: 10px; }
            button { padding: 12px; font-size: 1rem; }
            .question-box { font-size: 2rem; padding: 10px 30px; }
            #hud { font-size: 1.2rem; padding: 10px; }
        }
    </style>
</head>
<body>

    <!-- HUD -->
    <div id="hud">
        <div class="hud-item" id="scoreDisplay">SCORE: 0</div>
        <div class="hud-item" id="livesDisplay">❤️❤️❤️</div>
    </div>
    
    <div id="currentQuestionContainer">
        <div id="currentQuestion" class="question-box"></div>
    </div>

    <!-- Canvas -->
    <canvas id="gameCanvas"></canvas>

    <!-- UI Overlay -->
    <div id="ui-layer">
        
        <!-- Main Menu -->
        <div id="mainMenu" class="menu-screen">
            <h1>MATH JET</h1>
            <p>Tap, Shoot, or Crash into the answer!</p>
            <div class="btn-grid">
                <button onclick="selectMode('ADD')">Addition (+)</button>
                <button onclick="selectMode('SUB')">Subtraction (-)</button>
                <button onclick="selectMode('MUL')">Multiplication (×)</button>
                <button onclick="selectMode('DIV')">Division (÷)</button>
            </div>
            <!-- High Scores Button -->
             <div style="margin-top: 15px; width: 100%;">
                <button onclick="showLeaderboardOnly()" style="background: rgba(255,255,255,0.1); font-size: 0.9rem;">🏆 View High Scores</button>
             </div>
        </div>

        <!-- Multiplication Selector -->
        <div id="multMenu" class="menu-screen hidden">
            <h2>Select Table</h2>
            <div class="btn-grid numbers">
                <button onclick="startGame('MUL', 2)">2</button>
                <button onclick="startGame('MUL', 3)">3</button>
                <button onclick="startGame('MUL', 4)">4</button>
                <button onclick="startGame('MUL', 5)">5</button>
                <button onclick="startGame('MUL', 6)">6</button>
                <button onclick="startGame('MUL', 7)">7</button>
                <button onclick="startGame('MUL', 8)">8</button>
                <button onclick="startGame('MUL', 9)">9</button>
                <button onclick="startGame('MUL', 10)">10</button>
                <button onclick="startGame('MUL', 11)">11</button>
                <button onclick="startGame('MUL', 12)">12</button>
                <button onclick="startGame('MUL', 0)">ALL</button>
                <button class="close-btn" onclick="backToMain()">Back</button>
            </div>
        </div>

        <!-- Game Over -->
        <div id="gameOver" class="menu-screen hidden">
            <h1 style="color: #ff4444;">GAME OVER</h1>
            <p id="finalScore" style="font-size: 2rem; color: white; margin-bottom: 20px;">Score: 0</p>
            
            <!-- Save Section -->
            <div id="saveSection" style="width: 100%;">
                <input type="text" id="playerName" placeholder="Enter Pilot Name" maxlength="12">
                <button id="saveBtn" class="save-btn" onclick="saveScore()">SAVE SCORE</button>
            </div>
            
            <!-- Leaderboard Section (Hidden initially) -->
            <div id="leaderboardSection" class="hidden">
                <h2 style="color:#00d2ff; margin-bottom: 10px;">TOP PILOTS</h2>
                <ul id="scoreList">
                    <li>(Offline Mode)</li>
                </ul>
            </div>

            <div style="margin-top: 20px; width: 100%;">
                <button onclick="backToMain()">Play Again</button>
            </div>
        </div>
    </div>

    <script>
        // ERROR HANDLING
        window.onerror = function(msg, url, line) {
            console.error("Game Error: " + msg);
        };

        // --- GAME LOGIC ---
        const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');

        function resize() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            if (canvas.width === 0) { // Fallback if 0
                canvas.width = 800;
                canvas.height = 600;
            }
        }
        window.addEventListener('resize', resize);
        
        let gameState = 'MENU';
        let mathMode = 'ADD';
        let multTable = 0;
        let score = 0;
        let lives = 3;
        
        const player = { x: 0, y: 0, w: 50, h: 50, speed: 0.08, cooldown: 0 };
        let bullets = [];
        let bubbles = [];
        let particles = [];
        let stars = [];
        
        let currentQ = { text: "", answer: 0 };
        let levelAnswered = true; 

        // Initial Input State
        let inputX = window.innerWidth / 2;
        let isInputActive = false; // Tracks clicks/touches for shooting
        const keys = {}; 

        function initStars(count) {
            stars = [];
            for(let i=0; i<count; i++) {
                stars.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    size: Math.random() * 2.5 + 0.5,
                    speed: Math.random() * 4 + 1,
                    alpha: Math.random()
                });
            }
        }

        // --- CORE LOOP ---
        function loop() {
            // ALWAYS Clear and Draw BG
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            drawStars();

            if (gameState === 'MENU') {
                requestAnimationFrame(loop);
                return;
            }
            
            if (gameState === 'GAMEOVER') {
                requestAnimationFrame(loop);
                return;
            }

            // GAMEPLAY
            player.y = canvas.height - 100; // Force valid Y position
            if (player.x === 0) player.x = canvas.width / 2; // Init X if 0

            // Input Handling (Keyboard overrides mouse position momentarily)
            if (keys['ArrowLeft'] || keys['KeyA']) {
                inputX -= 12;
            }
            if (keys['ArrowRight'] || keys['KeyD']) {
                inputX += 12;
            }
            
            // Bounds
            if (inputX < 30) inputX = 30;
            if (inputX > canvas.width - 30) inputX = canvas.width - 30;
            
            // Smoothly move player towards inputX (Mouse or Key updated target)
            player.x += (inputX - player.x) * player.speed;

            drawJet(player.x, player.y);

            // Shooting: Enabled by Click (isInputActive) OR Key Press
            const isShooting = isInputActive || keys['Space'] || keys['ArrowUp'] || keys['KeyW'];

            if (player.cooldown > 0) player.cooldown--;
            if (isShooting && player.cooldown <= 0) {
                bullets.push({ x: player.x, y: player.y - 40, speed: 18 });
                player.y += 5; // Recoil
                player.cooldown = 8; 
            }

            // Draw Bullets
            ctx.fillStyle = '#ffcc00';
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#ffcc00';
            for (let i = bullets.length - 1; i >= 0; i--) {
                let b = bullets[i];
                b.y -= b.speed;
                ctx.beginPath();
                ctx.arc(b.x, b.y, 6, 0, Math.PI * 2);
                ctx.fill();
                if (b.y < -20) bullets.splice(i, 1);
            }
            ctx.shadowBlur = 0;

            let levelResetNeeded = false;

            // Draw Bubbles
            for (let i = bubbles.length - 1; i >= 0; i--) {
                let bub = bubbles[i];
                bub.y += bub.speed;
                bub.wobble += 0.03; 
                bub.x += Math.sin(bub.wobble) * 0.5; 

                drawBubble(bub);

                // Bullet Collision
                for (let j = bullets.length - 1; j >= 0; j--) {
                    let b = bullets[j];
                    let dist = Math.hypot(b.x - bub.x, b.y - bub.y);
                    if (dist < bub.r + 15) {
                        bullets.splice(j, 1);
                        processBubbleHit(bub, i);
                        break; 
                    }
                }

                // Player Collision
                // Check i exists because splice might have happened above
                if (bubbles[i] === bub) {
                    let distPlayer = Math.hypot(player.x - bub.x, player.y - bub.y);
                    if (distPlayer < (40 + bub.r)) {
                        processBubbleHit(bub, i);
                    }
                }

                // Off Screen
                if (bubbles[i] === bub && bub.y > canvas.height + 50) {
                     bubbles.splice(i, 1);
                     if (bub.val === currentQ.answer) {
                         takeDamage();
                         spawnTextPopup(canvas.width/2, canvas.height/2, "MISSED!", "#ffaa00");
                         levelResetNeeded = true;
                     }
                }
            }

            updateParticles();

            if (levelResetNeeded) {
                updateScoreLives();
                if (lives > 0) generateLevel();
            }

            requestAnimationFrame(loop);
        }

        // --- DRAWING ---
        function drawStars() {
            ctx.fillStyle = '#ffffff';
            stars.forEach(star => {
                star.y += star.speed;
                if (star.y > canvas.height) {
                    star.y = 0;
                    star.x = Math.random() * canvas.width;
                }
                ctx.globalAlpha = star.alpha;
                ctx.beginPath();
                ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
                ctx.fill();
            });
            ctx.globalAlpha = 1.0;
        }

        function drawJet(x, y) {
            ctx.save();
            ctx.translate(x, y);
            
            // Flames
            let flameHeight = Math.random() * 20 + 20;
            ctx.beginPath();
            ctx.moveTo(-8, 25);
            ctx.lineTo(8, 25);
            ctx.lineTo(0, 25 + flameHeight);
            ctx.fillStyle = '#ff5500';
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#ff5500';
            ctx.fill();
            
            ctx.beginPath();
            ctx.moveTo(-5, 25);
            ctx.lineTo(5, 25);
            ctx.lineTo(0, 25 + (flameHeight * 0.6));
            ctx.fillStyle = '#ffff00';
            ctx.fill();
            ctx.shadowBlur = 0;

            // Wings
            ctx.fillStyle = '#0055aa';
            ctx.beginPath();
            ctx.moveTo(0, 10);
            ctx.lineTo(-40, 30);
            ctx.lineTo(-40, 10);
            ctx.lineTo(0, -10);
            ctx.fill();
            
            ctx.beginPath();
            ctx.moveTo(0, 10);
            ctx.lineTo(40, 30);
            ctx.lineTo(40, 10);
            ctx.lineTo(0, -10);
            ctx.fill();

            // Body
            ctx.fillStyle = '#e0e0e0';
            ctx.beginPath();
            ctx.ellipse(0, 0, 15, 40, 0, 0, Math.PI * 2);
            ctx.fill();

            // Cockpit
            ctx.fillStyle = '#00d2ff';
            ctx.beginPath();
            ctx.ellipse(0, -10, 8, 15, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Glint
            ctx.fillStyle = 'rgba(255,255,255,0.8)';
            ctx.beginPath();
            ctx.ellipse(-3, -15, 2, 4, Math.PI/4, 0, Math.PI * 2);
            ctx.fill();

            // Guns
            ctx.fillStyle = '#333';
            ctx.fillRect(-18, 10, 4, 15);
            ctx.fillRect(14, 10, 4, 15);

            ctx.restore();
        }

        function drawBubble(bub) {
            ctx.save();
            ctx.translate(bub.x, bub.y);
            
            ctx.shadowBlur = 15;
            ctx.shadowColor = bub.color;
            
            ctx.beginPath();
            ctx.arc(0, 0, bub.r, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(20, 20, 40, 0.8)';
            ctx.fill();
            
            ctx.lineWidth = 3;
            ctx.strokeStyle = bub.color;
            ctx.stroke();
            
            ctx.shadowBlur = 0;

            // Shine
            ctx.beginPath();
            ctx.arc(-10, -10, 10, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255,255,255,0.1)';
            ctx.fill();
            
            // Number
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 28px "Orbitron", Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(bub.val, 0, 2);

            ctx.restore();
        }

        function createParticles(x, y, color) {
            for(let i=0; i<20; i++) {
                particles.push({
                    x: x,
                    y: y,
                    vx: (Math.random() - 0.5) * 12,
                    vy: (Math.random() - 0.5) * 12,
                    life: 1.0,
                    color: color,
                    size: Math.random() * 6 + 2,
                    type: 'rect'
                });
            }
        }

        function spawnTextPopup(x, y, text, color) {
            particles.push({
                x: x,
                y: y,
                vx: 0,
                vy: -2,
                life: 1.5,
                color: color,
                text: text,
                type: 'text',
                size: 30
            });
        }

        function updateParticles() {
            for(let i=particles.length-1; i>=0; i--) {
                let p = particles[i];
                p.x += p.vx;
                p.y += p.vy;
                p.life -= 0.03;

                if(p.life <= 0) {
                    particles.splice(i, 1);
                    continue;
                }

                ctx.globalAlpha = p.life;
                
                if (p.type === 'text') {
                    ctx.font = \`bold \${p.size}px Arial\`;
                    ctx.fillStyle = p.color;
                    ctx.fillText(p.text, p.x, p.y);
                } else {
                    ctx.fillStyle = p.color;
                    ctx.fillRect(p.x, p.y, p.size, p.size);
                }
            }
            ctx.globalAlpha = 1.0;
        }

        // --- GAME PLAY LOGIC ---
        function startGame(mode, table) {
            mathMode = mode;
            multTable = table;
            score = 0;
            lives = 3;
            bullets = [];
            bubbles = [];
            particles = [];
            
            initStars(150);

            document.getElementById('mainMenu').classList.add('hidden');
            document.getElementById('multMenu').classList.add('hidden');
            document.getElementById('gameOver').classList.add('hidden');
            document.getElementById('hud').style.display = 'flex';
            document.getElementById('currentQuestionContainer').style.display = 'block';
            
            updateScoreLives();
            generateLevel();
            gameState = 'PLAYING';
            
            // Sync initial inputX to center
            inputX = canvas.width / 2;
            player.x = canvas.width / 2;
        }

        function generateLevel() {
            let n1, n2, ans, symbol;

            if (mathMode === 'ADD') {
                n1 = Math.floor(Math.random() * 10) + 1 + Math.floor(score/50);
                n2 = Math.floor(Math.random() * 10) + 1 + Math.floor(score/50);
                ans = n1 + n2;
                symbol = '+';
            } else if (mathMode === 'SUB') {
                n1 = Math.floor(Math.random() * 20) + 5 + Math.floor(score/30);
                n2 = Math.floor(Math.random() * (n1 - 1)) + 1;
                ans = n1 - n2;
                symbol = '-';
            } else if (mathMode === 'MUL') {
                n1 = multTable === 0 ? Math.floor(Math.random() * 11) + 2 : multTable;
                n2 = Math.floor(Math.random() * 10) + 1; 
                if(score > 100) n2 = Math.floor(Math.random() * 12) + 1; 
                ans = n1 * n2;
                symbol = '×';
            } else if (mathMode === 'DIV') {
                n2 = Math.floor(Math.random() * 9) + 2; 
                ans = Math.floor(Math.random() * 10) + 1;
                n1 = n2 * ans;
                symbol = '÷';
            }

            currentQ = { text: \`\${n1} \${symbol} \${n2} = ?\`, answer: ans };
            document.getElementById('currentQuestion').innerText = currentQ.text;

            bubbles = [];
            let answers = [ans];
            
            let numberOfFakes = 3;
            if (canvas.width < 500) numberOfFakes = 2; 

            while (answers.length < numberOfFakes + 1) {
                let offset = Math.floor(Math.random() * 10) + 1;
                if(Math.random() > 0.5) offset *= -1;
                let fake = ans + offset;
                if (fake >= 0 && !answers.includes(fake)) {
                    answers.push(fake);
                }
            }

            answers.sort(() => Math.random() - 0.5);

            let spacing = canvas.width / answers.length;
            for (let i = 0; i < answers.length; i++) {
                bubbles.push({
                    x: (spacing * i) + (spacing/2),
                    y: -Math.random() * 100 - 80, 
                    r: 40,
                    val: answers[i],
                    speed: (Math.random() * 0.8 + 0.8) * (1 + (score/300)), 
                    color: \`hsl(\${Math.random() * 60 + 200}, 80%, 60%)\`, 
                    wobble: Math.random() * Math.PI * 2
                });
            }
            levelAnswered = false;
        }

        function processBubbleHit(bub, index) {
            createParticles(bub.x, bub.y, bub.color);
            bubbles.splice(index, 1);
            
            if (bub.val === currentQ.answer) {
                score += 10;
                spawnTextPopup(bub.x, bub.y, "+10", "#00ff00");
                updateScoreLives();
                if (lives > 0) generateLevel();
            } else {
                takeDamage();
                spawnTextPopup(bub.x, bub.y, "WRONG!", "#ff0000");
            }
        }

        function updateScoreLives() {
            document.getElementById('scoreDisplay').innerText = \`SCORE: \${score}\`;
            let heartStr = '';
            for(let i=0; i<lives; i++) heartStr += '❤️';
            document.getElementById('livesDisplay').innerText = heartStr;
        }

        function takeDamage() {
            lives--;
            updateScoreLives();
            
            canvas.style.transform = \`translate(\${Math.random()*20-10}px, \${Math.random()*20-10}px)\`;
            setTimeout(() => canvas.style.transform = 'translate(0,0)', 100);
            
            let flash = document.createElement('div');
            flash.style.position = 'absolute';
            flash.style.top = 0; flash.style.left = 0;
            flash.style.width = '100%'; flash.style.height = '100%';
            flash.style.backgroundColor = 'rgba(255,0,0,0.3)';
            flash.style.pointerEvents = 'none';
            document.body.appendChild(flash);
            setTimeout(() => flash.remove(), 100);

            if (lives <= 0) {
                endGame();
            }
        }

        function endGame() {
            gameState = 'GAMEOVER';
            document.getElementById('finalScore').innerText = "Final Score: " + score;
            document.getElementById('hud').style.display = 'none';
            document.getElementById('currentQuestionContainer').style.display = 'none';
            document.getElementById('gameOver').classList.remove('hidden');
        }

        // --- EVENTS ---
        window.addEventListener('keydown', (e) => { keys[e.code] = true; });
        window.addEventListener('keyup', (e) => { keys[e.code] = false; });
        
        // Update inputX constantly based on mouse movement
        canvas.addEventListener('mousemove', (e) => { 
            inputX = e.clientX; 
        });
        
        canvas.addEventListener('mousedown', (e) => {
            isInputActive = true;
            inputX = e.clientX;
            // Also check if we clicked a bubble directly (optional for mobile feel)
            checkDirectInput(e.clientX, e.clientY);
        });
        
        canvas.addEventListener('mouseup', () => isInputActive = false);
        
        canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            inputX = e.touches[0].clientX;
            isInputActive = true; 
        }, {passive: false});
        
        canvas.addEventListener('touchstart', (e) => {
             e.preventDefault();
             inputX = e.touches[0].clientX;
             isInputActive = true;
             checkDirectInput(e.touches[0].clientX, e.touches[0].clientY);
        }, {passive: false});
        
        canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            isInputActive = false;
        });

        function checkDirectInput(x, y) {
            if (gameState !== 'PLAYING') return;
            for (let i = bubbles.length - 1; i >= 0; i--) {
                let bub = bubbles[i];
                let dist = Math.hypot(x - bub.x, y - bub.y);
                if (dist < bub.r + 20) {
                    processBubbleHit(bub, i);
                    return; 
                }
            }
        }

        // --- MENU HELPERS ---
        window.selectMode = function(mode) {
            mathMode = mode;
            if (mode === 'MUL') {
                document.getElementById('mainMenu').classList.add('hidden');
                document.getElementById('multMenu').classList.remove('hidden');
            } else {
                startGame(mode, 0);
            }
        };

        window.backToMain = function() {
            document.getElementById('mainMenu').classList.remove('hidden');
            document.getElementById('multMenu').classList.add('hidden');
            document.getElementById('gameOver').classList.add('hidden');
            document.getElementById('hud').style.display = 'none';
            document.getElementById('currentQuestionContainer').style.display = 'none';
            
            gameState = 'MENU';
            initStars(50); 
        };

        window.showLeaderboardOnly = function() {
            document.getElementById('mainMenu').classList.add('hidden');
            document.getElementById('gameOver').classList.remove('hidden');
            document.getElementById('saveSection').classList.add('hidden');
            document.getElementById('leaderboardSection').classList.remove('hidden');
            document.querySelector('#gameOver h1').innerText = "HALL OF FAME";
            document.getElementById('finalScore').style.display = 'none';
        };

        window.saveScore = function() {
            const saveBtn = document.getElementById('saveBtn');
            saveBtn.innerText = "SAVED (LOCAL)";
            saveBtn.disabled = true;
            setTimeout(() => {
                document.getElementById('saveSection').classList.add('hidden');
                document.getElementById('leaderboardSection').classList.remove('hidden');
                const list = document.getElementById('scoreList');
                list.innerHTML = "<li><span style='color:#ffcc00'>#1 YOU</span> <span>" + score + "</span></li>";
            }, 500);
        };

        // --- BOOTSTRAP ---
        // Safer initialization sequence
        window.onload = function() {
            console.log("Game Loaded");
            resize();
            initStars(50);
            
            const autoStartMode = "${safeMode}";
            
            if (autoStartMode && autoStartMode !== 'undefined') {
                console.log("Auto starting mode:", autoStartMode);
                startGame(autoStartMode, 0);
            } else {
                console.log("Starting in Menu Mode");
                gameState = 'MENU';
            }
            
            // Start Loop
            requestAnimationFrame(loop);
        };

    </script>
</body>
</html>
  `;

  return (
    <div className="absolute inset-0 z-50 bg-[#0f0f1a] flex flex-col">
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
            title="Math Jet Game"
        />
    </div>
  );
};

export default MathJetGame;