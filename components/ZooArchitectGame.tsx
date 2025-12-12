import React from 'react';

const ZooArchitectGame = ({ onBack }: { onBack: () => void }) => {
  const gameHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Zoo Architect: Cinematic Edition</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Fredoka+One&family=Varela+Round&display=swap" rel="stylesheet">
    <style>
        body { font-family: 'Varela Round', sans-serif; background-color: #ecfccb; }
        h1, h2, .font-display { font-family: 'Fredoka One', cursive; }
        
        canvas { cursor: crosshair; }

        /* Animations */
        @keyframes popIn {
            0% { transform: scale(0); opacity: 0; }
            70% { transform: scale(1.2); }
            100% { transform: scale(1); opacity: 1; }
        }
        .animate-pop { animation: popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }
        
        @keyframes float {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-5px); }
        }
        .speech-bubble { animation: float 3s ease-in-out infinite; }

        /* Specific for Height Slider */
        input[type=range] {
            -webkit-appearance: none; 
            background: transparent;
        }
        input[type=range]::-webkit-slider-thumb {
            -webkit-appearance: none;
            height: 24px;
            width: 24px;
            border-radius: 50%;
            background: #3b82f6;
            cursor: pointer;
            margin-top: -8px; 
            box-shadow: 0 0 5px rgba(0,0,0,0.3);
        }
        input[type=range]::-webkit-slider-runnable-track {
            width: 100%;
            height: 8px;
            cursor: pointer;
            background: #bfdbfe;
            border-radius: 4px;
        }
    </style>
</head>
<body class="h-screen w-screen flex flex-col md:flex-row overflow-hidden text-slate-800">

    <!-- SIDEBAR: MISSION CONTROL -->
    <div class="w-full md:w-1/3 bg-white p-4 md:p-6 flex flex-col shadow-xl border-r-4 border-lime-500 z-10 relative overflow-y-auto">
        
        <!-- Header -->
        <div class="flex items-center gap-3 mb-4 shrink-0">
            <div class="bg-lime-500 text-white p-3 rounded-full shadow-lg">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
            </div>
            <div>
                <h1 class="text-2xl md:text-3xl font-display text-lime-600">Zoo Architect</h1>
                <p class="text-sm text-slate-400 font-bold">Level <span id="level-num">1</span></p>
            </div>
        </div>

        <!-- The Task Card -->
        <div class="bg-lime-50 border-2 border-lime-200 rounded-2xl p-4 md:p-6 mb-4 relative overflow-visible shrink-0">
            <!-- Character Avatar -->
            <div class="absolute -top-6 -right-6 w-20 h-20 bg-yellow-400 rounded-full border-4 border-white shadow-lg flex items-center justify-center overflow-hidden">
                <div class="relative w-full h-full bg-blue-200">
                    <div class="absolute top-2 left-1/2 -translate-x-1/2 w-16 h-10 bg-yellow-500 rounded-t-full border-b-4 border-yellow-600 z-20"></div> 
                    <div class="absolute top-10 left-1/2 -translate-x-1/2 w-12 h-12 bg-orange-200 rounded-full z-10"></div> 
                    <div class="absolute top-16 left-1/2 -translate-x-1/2 w-16 h-16 bg-blue-600 rounded-t-xl z-0"></div> 
                </div>
            </div>
            
            <h2 class="text-lg font-display text-slate-700 mb-2">Builder Ben says:</h2>
            <div class="speech-bubble bg-white p-4 rounded-xl rounded-tr-none border border-slate-200 shadow-sm relative mb-4">
                    <p id="mission-text" class="text-md text-slate-600 font-medium leading-tight">
                    Loading mission...
                </p>
                <div class="absolute -right-2 top-0 w-4 h-4 bg-white border-t border-r border-slate-200 transform rotate-45"></div>
            </div>

            <!-- Requirements List -->
            <div class="space-y-2">
                <!-- Area Req -->
                <div id="req-area" class="flex justify-between items-center bg-white p-2 rounded-lg border border-slate-200 shadow-sm transition-all">
                    <div class="flex items-center gap-2">
                        <span class="w-3 h-3 bg-green-500 rounded-sm"></span>
                        <span class="text-xs font-bold uppercase tracking-wide text-slate-500">Area</span>
                    </div>
                    <span class="font-display text-lg text-slate-800" id="target-area-val">-</span>
                </div>

                <!-- Perimeter Req -->
                <div id="req-perim" class="flex justify-between items-center bg-white p-2 rounded-lg border border-slate-200 shadow-sm transition-all hidden">
                    <div class="flex items-center gap-2">
                        <span class="w-3 h-3 border-2 border-orange-500 rounded-sm"></span>
                        <span class="text-xs font-bold uppercase tracking-wide text-slate-500">Perimeter</span>
                    </div>
                    <span class="font-display text-lg text-slate-800" id="target-perim-val">-</span>
                </div>

                <!-- Volume Req (New) -->
                <div id="req-vol" class="flex justify-between items-center bg-white p-2 rounded-lg border border-slate-200 shadow-sm transition-all hidden">
                    <div class="flex items-center gap-2">
                        <span class="w-3 h-3 bg-blue-500 rounded-sm shadow-inner"></span>
                        <span class="text-xs font-bold uppercase tracking-wide text-slate-500">Target Volume</span>
                    </div>
                    <span class="font-display text-lg text-slate-800" id="target-vol-val">-</span>
                </div>
            </div>
        </div>

        <!-- Controls (Volume Mode Only) -->
        <div id="height-control" class="bg-blue-50 p-4 rounded-xl border border-blue-200 mb-4 hidden">
            <div class="flex justify-between items-center mb-2">
                <span class="text-xs font-bold uppercase text-blue-600">Building Height</span>
                <span class="font-display text-xl text-blue-800"><span id="curr-height">1</span> Layers</span>
            </div>
            <input type="range" id="slider-height" min="1" max="10" value="1" class="w-full">
            <p class="text-xs text-blue-400 mt-2 text-center">Drag grid to set base, slide to build up!</p>
        </div>

        <!-- Stats Display -->
        <div class="bg-slate-800 text-white rounded-2xl p-4 shadow-2xl mt-auto">
            <h3 class="text-slate-400 text-xs font-bold uppercase tracking-widest mb-4">Blueprint Stats</h3>
            
            <div class="grid grid-cols-3 gap-2 mb-4 text-center">
                <div>
                    <div class="text-slate-500 text-[10px] uppercase">Length</div>
                    <div class="font-display text-xl text-blue-300"><span id="curr-l">0</span></div>
                </div>
                <div>
                    <div class="text-slate-500 text-[10px] uppercase">Breadth</div>
                    <div class="font-display text-xl text-blue-300"><span id="curr-b">0</span></div>
                </div>
                <div id="stat-h-box" class="hidden">
                    <div class="text-slate-500 text-[10px] uppercase">Height</div>
                    <div class="font-display text-xl text-blue-300"><span id="curr-h">1</span></div>
                </div>
            </div>

            <div class="border-t border-slate-700 pt-4 grid grid-cols-2 gap-4">
                <div id="stat-area-box">
                    <div class="text-slate-400 text-xs flex items-center gap-1">Area <span class="text-[10px] opacity-50">(L×B)</span></div>
                    <div class="font-display text-2xl text-green-400"><span id="curr-area">0</span></div>
                </div>
                <div id="stat-perim-box">
                    <div class="text-slate-400 text-xs flex items-center gap-1">Perimeter <span class="text-[10px] opacity-50">(2L+2B)</span></div>
                    <div class="font-display text-2xl text-orange-400"><span id="curr-perim">0</span></div>
                </div>
                <div id="stat-vol-box" class="hidden col-span-2 bg-slate-700/50 p-2 rounded">
                    <div class="text-slate-300 text-xs flex items-center justify-between">
                        <span>Volume (L × B × H)</span>
                        <span class="text-blue-400 font-display text-2xl" id="curr-vol">0</span>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- GAME AREA -->
    <div class="flex-1 relative bg-[#eef2ff] overflow-hidden flex items-center justify-center">
        <canvas id="gameCanvas" class="shadow-2xl rounded-lg bg-white"></canvas>

        <!-- Tooltip -->
        <div id="tooltip" class="absolute pointer-events-none bg-slate-900 text-white text-xs px-2 py-1 rounded shadow-lg opacity-0 transition-opacity whitespace-nowrap z-50">
            5 x 4
        </div>

        <!-- Success Overlay -->
        <div id="success-overlay" class="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50 hidden">
            <div class="bg-white p-8 rounded-3xl shadow-2xl text-center transform animate-pop max-w-sm border-8 border-yellow-400 relative">
                <div class="absolute -top-12 left-1/2 -translate-x-1/2 text-6xl drop-shadow-lg">🎉</div>
                <div class="text-8xl mb-4 mt-4 filter drop-shadow-md transform hover:scale-110 transition-transform cursor-pointer" id="success-animal">🦁</div>
                <h2 class="text-3xl text-green-600 mb-2 font-display">Perfect!</h2>
                <p class="text-slate-500 mb-6 font-medium">Ben says: "Great measurements!"</p>
                <button onclick="nextLevel()" class="bg-yellow-400 hover:bg-yellow-500 text-yellow-900 font-display text-xl py-3 px-8 rounded-full shadow-lg transition-transform hover:scale-105 border-b-4 border-yellow-600">
                    Next Mission
                </button>
            </div>
        </div>
    </div>

    <script>
        // --- CONFIG ---
        const GRID_SIZE = 40; 
        const CANVAS_PADDING = 40;
        
        // --- LEVEL DESIGN ---
        const LEVELS = [
            // PHASE 1: 2D (Area/Perimeter)
            { 
                mode: '2d', animal: '🦁', name: 'Lion', 
                reqType: 'area', target: 12, animType: 'bounce',
                msg: "Let's start simple! The <b>Lion</b> needs an <b class='text-green-600'>Area of 12</b>." 
            },
            { 
                mode: '2d', animal: '🐼', name: 'Panda', 
                reqType: 'area', target: 16, animType: 'bounce',
                msg: "The <b>Panda</b> wants a perfect square with <b class='text-green-600'>Area 16</b>." 
            },
            { 
                mode: '2d', animal: '🦓', name: 'Zebra', 
                reqType: 'perimeter', target: 14, animType: 'run',
                msg: "Fences are expensive! Build a pen with <b class='text-orange-600'>Perimeter 14</b>." 
            },
            
            // PHASE 2: 3D (Volume)
            { 
                mode: '3d', animal: '🦛', name: 'Hippo', 
                reqType: 'volume', target: 24, blockStyle: 'water', animType: 'splash',
                msg: "<b>PHASE 2: CONSTRUCTION!</b><br>The <b>Hippo</b> needs a <b class='text-blue-500'>Water Tank</b> with <b class='text-blue-600'>Volume 24</b>." 
            },
            { 
                mode: '3d', animal: '🦜', name: 'Parrot', 
                reqType: 'volume', target: 18, blockStyle: 'cage', animType: 'fly',
                msg: "The <b>Parrot</b> needs a tall <b class='text-gray-500'>Metal Cage</b> to fly. <b class='text-blue-600'>Volume 18</b>." 
            },
            { 
                mode: '3d', animal: '🐬', name: 'Dolphin', 
                reqType: 'volume', target: 36, blockStyle: 'water', animType: 'splash',
                msg: "Grand Finale! The <b>Dolphin</b> needs a tank to jump in! <b class='text-blue-600'>Volume 36</b>. (Try Base 3x3, Height 4!)" 
            }
        ];

        // --- PARTICLE SYSTEM ---
        class Particle {
            constructor(x, y, type) {
                this.x = x;
                this.y = y;
                this.type = type;
                this.life = 1.0;
                
                if (type === 'splash') {
                    this.vx = (Math.random() - 0.5) * 4;
                    this.vy = -(Math.random() * 3 + 2);
                    this.size = Math.random() * 4 + 2;
                    this.color = \`rgba(200, 230, 255, \${Math.random() + 0.5})\`;
                } else if (type === 'confetti') {
                    this.vx = (Math.random() - 0.5) * 3;
                    this.vy = -(Math.random() * 5 + 3);
                    this.size = Math.random() * 6 + 3;
                    const colors = ['#f87171', '#fbbf24', '#34d399', '#60a5fa', '#a78bfa'];
                    this.color = colors[Math.floor(Math.random() * colors.length)];
                }
            }

            update() {
                this.x += this.vx;
                this.y += this.vy;
                this.life -= 0.02;

                if (this.type === 'splash') {
                    this.vy += 0.2; // Gravity
                } else if (this.type === 'confetti') {
                    this.vy += 0.1;
                    this.vx *= 0.98;
                }
            }

            draw(ctx) {
                ctx.globalAlpha = Math.max(0, this.life);
                ctx.fillStyle = this.color;
                
                if (this.type === 'splash') {
                    ctx.beginPath();
                    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                    ctx.fill();
                } else {
                    ctx.fillRect(this.x, this.y, this.size, this.size);
                }
                ctx.globalAlpha = 1.0;
            }
        }

        // --- STATE ---
        let state = {
            levelIdx: 0,
            isDragging: false,
            startPos: { x: 0, y: 0 },
            currRect: { x: 0, y: 0, w: 0, h: 0, z: 1 }, // z is height
            cinematicMode: false,
            animTimer: 0,
            particles: [],
            // Ben State
            ben: {
                x: 0, y: 0, 
                targetX: 0, targetY: 0,
                speed: 5,
                mood: 'idle', // idle, walking, building, cheering
                frame: 0
            }
        };

        // --- DOM ---
        const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');
        const tooltip = document.getElementById('tooltip');
        const ui = {
            levelNum: document.getElementById('level-num'),
            missionText: document.getElementById('mission-text'),
            
            // Reqs
            reqArea: document.getElementById('req-area'),
            reqPerim: document.getElementById('req-perim'),
            reqVol: document.getElementById('req-vol'),
            
            valArea: document.getElementById('target-area-val'),
            valPerim: document.getElementById('target-perim-val'),
            valVol: document.getElementById('target-vol-val'),
            
            // Stats
            currL: document.getElementById('curr-l'),
            currB: document.getElementById('curr-b'),
            currH: document.getElementById('curr-h'),
            currArea: document.getElementById('curr-area'),
            currPerim: document.getElementById('curr-perim'),
            currVol: document.getElementById('curr-vol'),
            
            // Boxes
            boxH: document.getElementById('stat-h-box'),
            boxPerim: document.getElementById('stat-perim-box'),
            boxVol: document.getElementById('stat-vol-box'),
            
            // Controls
            heightControl: document.getElementById('height-control'),
            heightSlider: document.getElementById('slider-height'),
            heightVal: document.getElementById('curr-height'),
            
            overlay: document.getElementById('success-overlay'),
            successAnimal: document.getElementById('success-animal')
        };

        // --- INIT ---
        function init() {
            resize();
            window.addEventListener('resize', resize);
            
            canvas.addEventListener('mousedown', onMouseDown);
            window.addEventListener('mousemove', onMouseMove);
            window.addEventListener('mouseup', onMouseUp);
            ui.heightSlider.addEventListener('input', onHeightChange);

            loadLevel(0);
            requestAnimationFrame(gameLoop);
        }

        function resize() {
            const container = canvas.parentElement;
            const w = Math.floor((container.clientWidth - CANVAS_PADDING) / GRID_SIZE) * GRID_SIZE;
            const h = Math.floor((container.clientHeight - CANVAS_PADDING) / GRID_SIZE) * GRID_SIZE;
            canvas.width = w;
            canvas.height = h;
            
            if(state.ben.x === 0) {
                state.ben.x = GRID_SIZE;
                state.ben.y = h - GRID_SIZE * 2;
                state.ben.targetX = state.ben.x;
                state.ben.targetY = state.ben.y;
            }
        }

        function loadLevel(idx) {
            state.levelIdx = idx;
            const level = LEVELS[idx];
            
            ui.levelNum.innerText = idx + 1;
            ui.successAnimal.innerText = level.animal;
            ui.missionText.innerHTML = \`"\${level.msg}"\`;

            // Reset UI
            ui.reqArea.classList.add('hidden');
            ui.reqPerim.classList.add('hidden');
            ui.reqVol.classList.add('hidden');
            ui.heightControl.classList.add('hidden');
            ui.boxH.classList.add('hidden');
            ui.boxVol.classList.add('hidden');
            ui.boxPerim.classList.remove('hidden');

            // Reset Selection
            state.currRect = { x:0, y:0, w:0, h:0, z:1 };
            ui.heightSlider.value = 1;
            ui.heightVal.innerText = 1;
            state.cinematicMode = false;
            state.animTimer = 0;
            state.particles = [];

            // Mode Switching
            if (level.mode === '3d') {
                ui.heightControl.classList.remove('hidden');
                ui.boxH.classList.remove('hidden');
                ui.boxVol.classList.remove('hidden');
                ui.boxPerim.classList.add('hidden'); 
                ui.reqVol.classList.remove('hidden');
                ui.valVol.innerText = level.target;
            } else {
                // 2D Mode
                if(level.reqType === 'area') {
                    ui.reqArea.classList.remove('hidden');
                    ui.valArea.innerText = level.target;
                } else {
                    ui.reqPerim.classList.remove('hidden');
                    ui.valPerim.innerText = level.target;
                }
            }

            // Ben Ready
            state.ben.mood = 'walking';
            state.ben.targetX = GRID_SIZE;
            state.ben.targetY = canvas.height - GRID_SIZE * 2;
        }

        function nextLevel() {
            ui.overlay.classList.add('hidden');
            if (state.levelIdx < LEVELS.length - 1) {
                loadLevel(state.levelIdx + 1);
            } else {
                alert("Game Complete! You are a master Zoo Architect!");
                loadLevel(0);
            }
        }

        // --- INPUT ---
        function getGridPos(evt) {
            const rect = canvas.getBoundingClientRect();
            return {
                x: Math.floor((evt.clientX - rect.left) / GRID_SIZE),
                y: Math.floor((evt.clientY - rect.top) / GRID_SIZE)
            };
        }

        function onMouseDown(e) {
            if (state.cinematicMode) return;
            const pos = getGridPos(e);
            state.isDragging = true;
            state.startPos = pos;
            state.currRect.x = pos.x;
            state.currRect.y = pos.y;
            state.currRect.w = 1;
            state.currRect.h = 1;
            
            state.ben.targetX = Math.max(0, (pos.x * GRID_SIZE) - GRID_SIZE);
            state.ben.targetY = Math.max(0, (pos.y * GRID_SIZE) + GRID_SIZE);
        }

        function onMouseMove(e) {
            if (!state.isDragging || state.cinematicMode) return;
            const pos = getGridPos(e);
            
            const x = Math.min(state.startPos.x, pos.x);
            const y = Math.min(state.startPos.y, pos.y);
            const w = Math.abs(pos.x - state.startPos.x) + 1;
            const h = Math.abs(pos.y - state.startPos.y) + 1;
            
            state.currRect.x = x;
            state.currRect.y = y;
            state.currRect.w = w;
            state.currRect.h = h;
            
            updateStats();
            
            tooltip.style.opacity = 1;
            tooltip.style.left = (e.clientX + 15) + 'px';
            tooltip.style.top = (e.clientY + 15) + 'px';
            tooltip.innerText = \`\${w} x \${h}\`;
        }

        function onMouseUp(e) {
            if (!state.isDragging) return;
            state.isDragging = false;
            tooltip.style.opacity = 0;
            checkWin();
        }

        function onHeightChange(e) {
            if (state.cinematicMode) return;
            state.currRect.z = parseInt(e.target.value);
            ui.heightVal.innerText = state.currRect.z;
            updateStats();
            state.ben.mood = 'building';
            checkWin();
        }

        function updateStats() {
            const { w, h, z } = state.currRect;
            const area = w * h;
            const perim = 2 * (w + h);
            const vol = area * z;
            
            ui.currL.innerText = w;
            ui.currB.innerText = h;
            ui.currH.innerText = z;
            
            ui.currArea.innerText = area;
            ui.currPerim.innerText = perim;
            ui.currVol.innerText = vol;
        }

        function checkWin() {
            const level = LEVELS[state.levelIdx];
            const { w, h, z, x, y } = state.currRect;
            const area = w * h;
            const perim = 2 * (w + h);
            const vol = area * z;
            
            let win = false;

            if(level.mode === '2d') {
                if(level.reqType === 'area' && area === level.target) win = true;
                if(level.reqType === 'perimeter' && perim === level.target) win = true;
            } else {
                if(vol === level.target) win = true;
            }

            // Highlights
            if(win) {
                if(level.mode === '3d') ui.reqVol.classList.add('bg-green-100', 'border-green-300');
                else ui.reqArea.classList.add('bg-green-100');

                // Ben Sequence
                const cx = (x * GRID_SIZE) + (w * GRID_SIZE)/2 - GRID_SIZE/2;
                const cy = (y * GRID_SIZE) + (h * GRID_SIZE)/2 - GRID_SIZE/2;
                
                state.ben.targetX = cx;
                state.ben.targetY = cy;
                state.ben.mood = 'walking';

                setTimeout(() => {
                    startCinematic(level);
                }, 1000);
            }
        }

        function startCinematic(level) {
            state.cinematicMode = true;
            state.ben.mood = 'cheering';
            
            // Start Particles
            if(level.mode === '3d') {
                // Delay showing overlay to let animation play
                setTimeout(() => ui.overlay.classList.remove('hidden'), 4000);
            } else {
                setTimeout(() => ui.overlay.classList.remove('hidden'), 2000);
            }
        }

        // --- RENDER ---
        function updateBen() {
            const dx = state.ben.targetX - state.ben.x;
            const dy = state.ben.targetY - state.ben.y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            
            if (dist > 5) {
                state.ben.x += (dx / dist) * state.ben.speed;
                state.ben.y += (dy / dist) * state.ben.speed;
                state.ben.mood = 'walking';
                state.ben.frame += 0.2;
            } else {
                if(state.ben.mood === 'walking') state.ben.mood = 'idle';
            }
            
            if(state.ben.mood === 'building' || state.ben.mood === 'cheering') {
                state.ben.frame += 0.3;
            }
        }

        function drawBen() {
            const x = state.ben.x;
            let bounce = 0;
            if (state.ben.mood === 'walking') bounce = Math.sin(state.ben.frame) * 3;
            if (state.ben.mood === 'cheering') bounce = Math.abs(Math.sin(state.ben.frame) * 10);
            
            const y = state.ben.y - bounce;
            
            ctx.save();
            ctx.translate(x, y);

            // Shovel Animation (Behind Ben)
            if(state.ben.mood === 'building') {
                const dig = Math.sin(state.ben.frame) * 10;
                ctx.save();
                ctx.translate(30, 20 + dig);
                ctx.rotate(Math.PI / 4 + (dig/20));
                // Handle
                ctx.fillStyle = '#94a3b8';
                ctx.fillRect(0, -20, 4, 30);
                // Spade
                ctx.fillStyle = '#64748b';
                ctx.beginPath();
                ctx.moveTo(-5, 10);
                ctx.lineTo(9, 10);
                ctx.lineTo(2, 25);
                ctx.fill();
                ctx.restore();
            }

            // Standard Ben Draw
            ctx.fillStyle = 'rgba(0,0,0,0.2)';
            ctx.beginPath(); ctx.ellipse(20, 40+bounce, 15, 5, 0, 0, Math.PI*2); ctx.fill();

            // Legs
            ctx.fillStyle = '#1e293b'; 
            if(state.ben.mood === 'walking') {
                ctx.fillRect(10 + Math.sin(state.ben.frame)*5, 25, 8, 15);
                ctx.fillRect(22 - Math.sin(state.ben.frame)*5, 25, 8, 15);
            } else {
                ctx.fillRect(10, 25, 8, 15); ctx.fillRect(22, 25, 8, 15);
            }

            // Body
            ctx.fillStyle = '#3b82f6'; ctx.fillRect(8, 15, 24, 15);
            // Arms
            ctx.fillStyle = '#fca5a5';
            if(state.ben.mood === 'cheering') { ctx.fillRect(2, 5, 8, 20); ctx.fillRect(30, 5, 8, 20); }
            else if (state.ben.mood === 'building') { ctx.fillRect(15, 15, 20, 8); } // Holding shovel
            else { ctx.fillRect(4, 15, 6, 15); ctx.fillRect(30, 15, 6, 15); }

            // Head
            ctx.fillStyle = '#fca5a5'; ctx.beginPath(); ctx.arc(20, 10, 12, 0, Math.PI*2); ctx.fill();
            // Helmet
            ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(20, 6, 13, Math.PI, 0); ctx.fill(); ctx.fillRect(6, 6, 28, 4);
            // Face
            ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(16, 10, 1.5, 0, Math.PI*2); ctx.arc(24, 10, 1.5, 0, Math.PI*2); ctx.fill();
            ctx.beginPath(); ctx.arc(20, 12, 3, 0.2, Math.PI-0.2); ctx.stroke();

            ctx.restore();
        }

        // 3D Block Renderer (Updated for Styles)
        function draw3DBlock(x, y, w, h, z, style) {
            const px = x * GRID_SIZE;
            const py = y * GRID_SIZE;
            const pw = w * GRID_SIZE;
            const ph = h * GRID_SIZE;
            const depth = z * 10; 

            const topY = py - depth;

            let fillSide1, fillSide2, fillTop, strokeTop;
            
            // Define Styles
            if (style === 'water') {
                fillSide1 = 'rgba(29, 78, 216, 0.6)'; // Blue
                fillSide2 = 'rgba(59, 130, 246, 0.6)'; // Lighter Blue
                fillTop = 'rgba(147, 197, 253, 0.5)'; // Very light blue
                strokeTop = '#1d4ed8';
            } else if (style === 'cage') {
                fillSide1 = 'rgba(71, 85, 105, 0.8)'; // Dark Gray
                fillSide2 = 'rgba(100, 116, 139, 0.8)'; // Gray
                fillTop = 'rgba(203, 213, 225, 0.2)'; // Light Gray
                strokeTop = '#334155';
            } else {
                // Default block
                fillSide1 = '#1e3a8a';
                fillSide2 = '#3b82f6';
                fillTop = 'rgba(59, 130, 246, 0.8)';
                strokeTop = '#1d4ed8';
            }

            // Draw shadow/base
            ctx.fillStyle = 'rgba(0,0,0,0.1)';
            ctx.fillRect(px + 5, py + 5, pw, ph);

            // 1. Draw Side Faces
            ctx.fillStyle = fillSide1;
            ctx.beginPath();
            ctx.moveTo(px, py + ph); 
            ctx.lineTo(px + pw, py + ph); 
            ctx.lineTo(px + pw, topY + ph); 
            ctx.lineTo(px, topY + ph); 
            ctx.fill();

            // CAGE BARS (Side 1)
            if(style === 'cage') {
                ctx.strokeStyle = '#334155';
                ctx.lineWidth = 2;
                ctx.beginPath();
                for(let i=10; i<pw; i+=10) {
                    ctx.moveTo(px + i, py + ph);
                    ctx.lineTo(px + i, topY + ph);
                }
                ctx.stroke();
            }

            ctx.fillStyle = fillSide2;
            ctx.beginPath();
            ctx.moveTo(px + pw, py); 
            ctx.lineTo(px + pw, py + ph); 
            ctx.lineTo(px + pw, topY + ph); 
            ctx.lineTo(px + pw, topY); 
            ctx.fill();

            // CAGE BARS (Side 2)
            if(style === 'cage') {
                ctx.strokeStyle = '#334155';
                ctx.lineWidth = 2;
                ctx.beginPath();
                for(let i=10; i<ph; i+=10) {
                    ctx.moveTo(px + pw, py + i);
                    ctx.lineTo(px + pw, topY + i); // Note: Simple vertical logic for effect
                }
                ctx.stroke();
            }

            // 2. Draw Top Face
            ctx.fillStyle = fillTop;
            ctx.fillRect(px, topY, pw, ph);
            ctx.strokeStyle = strokeTop;
            ctx.lineWidth = 2;
            ctx.strokeRect(px, topY, pw, ph);

            // Water Effect on Top
            if(style === 'water') {
                ctx.strokeStyle = 'rgba(255,255,255,0.4)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                // Simple waves
                ctx.moveTo(px + 5, topY + 10);
                ctx.quadraticCurveTo(px + 15, topY + 5, px + 25, topY + 10);
                ctx.moveTo(px + 10, topY + 20);
                ctx.quadraticCurveTo(px + 20, topY + 15, px + 30, topY + 20);
                ctx.stroke();
            }

            // 3. Draw "Layers" lines (only for blocks or tanks)
            if(style !== 'cage') {
                ctx.strokeStyle = 'rgba(255,255,255,0.3)';
                ctx.beginPath();
                for(let i=1; i<z; i++) {
                    let layerY = py + ph - (i * 10);
                    ctx.moveTo(px, layerY);
                    ctx.lineTo(px + pw, layerY);
                }
                ctx.stroke();
            }
            
            // Label
            ctx.fillStyle = 'white';
            ctx.font = 'bold 12px Arial';
            ctx.fillStyle = style === 'cage' ? '#fff' : '#fff';
            ctx.fillText(\`\${z} Layers\`, px + pw/2 - 20, topY + ph/2);
        }

        // --- ANIMATION RENDERER ---
        function renderCinematic(level, cx, cy, topY) {
            state.animTimer += 0.05;
            const t = state.animTimer;
            let animX = cx + 20;
            let animY = cy + 20 + topY; // Top of building

            // Draw Animal with Animation
            ctx.font = '40px Arial';
            ctx.textAlign = 'center';

            if (level.animType === 'splash') {
                // Parabolic Jump: x moves L to R, y follows sin wave
                const jumpHeight = Math.abs(Math.sin(t * 3) * 60); 
                animY -= jumpHeight;
                
                // Spawn Splashes when hitting "water" (approx when height is low)
                if (jumpHeight < 5 && Math.random() > 0.8) {
                    state.particles.push(new Particle(animX, animY + 15, 'splash'));
                }

                ctx.save();
                ctx.translate(animX, animY);
                // Rotate dolphin slightly based on jump
                ctx.rotate(Math.cos(t * 3) * 0.5);
                ctx.fillText(level.animal, 0, 0);
                ctx.restore();

            } else if (level.animType === 'fly') {
                // Circle flight
                const radius = 40;
                animX += Math.cos(t * 2) * radius;
                animY += Math.sin(t * 2) * radius - 30; // Fly above
                
                ctx.save();
                ctx.translate(animX, animY);
                // Flip sprite direction based on orbit
                if(Math.cos(t * 2) > 0) ctx.scale(-1, 1);
                ctx.fillText(level.animal, 0, 0);
                ctx.restore();
                
            } else {
                // Standard Bounce
                animY -= Math.abs(Math.sin(t * 5) * 20);
                ctx.fillText(level.animal, animX, animY);
            }

            // Confetti
            if (Math.random() > 0.9) {
                state.particles.push(new Particle(Math.random() * canvas.width, -10, 'confetti'));
            }
        }

        function render() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Grid
            ctx.fillStyle = '#cbd5e1';
            for (let x = 0; x <= canvas.width; x += GRID_SIZE) {
                for (let y = 0; y <= canvas.height; y += GRID_SIZE) {
                    ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill();
                }
            }

            // Current Shape
            const { x, y, w, h, z } = state.currRect;
            const level = LEVELS[state.levelIdx];

            if (w > 0 && h > 0) {
                if (level.mode === '3d') {
                    // Draw 3D Building with STYLE
                    draw3DBlock(x, y, w, h, z, level.blockStyle);
                } else {
                    // Draw 2D Area
                    const px = x * GRID_SIZE;
                    const py = y * GRID_SIZE;
                    ctx.fillStyle = 'rgba(74, 222, 128, 0.4)';
                    ctx.fillRect(px, py, w*GRID_SIZE, h*GRID_SIZE);
                    ctx.strokeStyle = '#ea580c';
                    ctx.lineWidth = 4;
                    ctx.strokeRect(px, py, w*GRID_SIZE, h*GRID_SIZE);
                    
                    ctx.fillStyle = '#1e293b';
                    ctx.font = 'bold 16px Varela Round';
                    ctx.textAlign = 'center';
                    ctx.fillText(\`\${w}\`, px + (w*GRID_SIZE)/2, py - 5);
                    ctx.fillText(\`\${h}\`, px - 15, py + (h*GRID_SIZE)/2);
                }
            }

            // Cinematic / Animal Rendering
            if (state.cinematicMode) {
                const cx = (x * GRID_SIZE) + (w * GRID_SIZE)/2 - GRID_SIZE/2;
                const cy = (y * GRID_SIZE) + (h * GRID_SIZE)/2 - GRID_SIZE/2;
                const topY = level.mode === '3d' ? -(z * 10) : 0;
                
                renderCinematic(level, cx, cy, topY);
            }

            // Update & Draw Particles
            for (let i = state.particles.length - 1; i >= 0; i--) {
                const p = state.particles[i];
                p.update();
                p.draw(ctx);
                if (p.life <= 0) state.particles.splice(i, 1);
            }

            drawBen();
        }

        function gameLoop() {
            updateBen();
            render();
            requestAnimationFrame(gameLoop);
        }

        init();
    </script>
</body>
</html>
  `;

  return (
    <div className="absolute inset-0 z-50 bg-[#ecfccb] flex flex-col">
        {/* Back Button Overlay */}
        <button 
            onClick={onBack}
            className="absolute top-4 left-4 z-[100] bg-white/50 hover:bg-white/80 backdrop-blur-md border border-lime-600/20 text-lime-800 px-4 py-2 rounded-lg font-bold text-sm transition-all flex items-center gap-2 shadow-sm"
        >
            ← Back to Arcade
        </button>
        <iframe 
            srcDoc={gameHtml}
            className="w-full h-full border-none"
            title="Zoo Architect Game"
        />
    </div>
  );
};

export default ZooArchitectGame;