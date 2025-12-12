import React from 'react';

const ParabolaSiegeGame = ({ onBack }: { onBack: () => void }) => {
  const gameHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>Parabola Siege: Canvas Edition</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700&family=Roboto+Mono:wght@400;700&display=swap');
        
        body { 
            margin: 0;
            overflow: hidden;
            background-color: #020617;
            touch-action: none; /* Prevent scrolling on mobile */
        }
        canvas {
            display: block;
        }
    </style>
</head>
<body>

<canvas id="gameCanvas"></canvas>

<script>
/**
 * PARABOLA SIEGE: PURE CANVAS EDITION
 * All rendering and UI interaction happens within the Canvas API.
 */

// --- CONFIGURATION ---
const CONFIG = {
    hudHeight: 180,       // Height of the bottom control panel
    scale: 40,            // Pixels per math unit
    originX: 80,          // Math X=0 screen position
    colors: {
        bg: '#020617',
        grid: '#1e293b',
        axis: '#475569',
        text: '#e2e8f0',
        accent: '#38bdf8', // Sky blue
        warn: '#ef4444',   // Red
        good: '#4ade80',   // Green
        gold: '#facc15',   // Yellow
        panel: 'rgba(15, 23, 42, 0.95)',
        panelBorder: '#334155'
    }
};

// --- LEVEL DATA ---
const LEVELS = [
    { target: {x: 12, y: 0}, walls: [] },
    { target: {x: 15, y: 0}, walls: [{x: 8, h: 5}] },
    { target: {x: 18, y: 0}, walls: [{x: 10, h: 8}, {x: 5, h: 3}] },
    { target: {x: 22, y: 0}, walls: [{x: 12, h: 10}] },
    { target: {x: 10, y: 8}, walls: [{x: 10, h: 6}] }, 
    { target: {x: 25, y: 0}, walls: [{x: 15, h: 12}, {x: 20, h: 4}] }
];

// --- GAME STATE ---
const state = {
    // Physics / Math
    a: -0.1, h: 5, k: 5,
    
    // Game Progress
    level: 0,
    score: 0,
    
    // Objects
    projectile: null, // {x, y, vx, vy, trail[]}
    particles: [],
    
    // Visuals
    width: 0, 
    height: 0, 
    pixelRatio: 1,
    groundY: 0, // Calculated ground position
    shake: 0,
    message: { text: "", opacity: 0, scale: 1 },
    
    // Input
    mouse: { x: 0, y: 0, isDown: false },
    dragging: null, // 'a', 'h', 'k'
    hovering: null  // 'a', 'h', 'k', 'fire'
};

// --- UI DEFINITIONS ---
// Defined dynamically in resize()
const UI = {
    sliders: {
        a: { label: "a", min: -0.5, max: -0.01, color: '#f87171', rect: {} },
        h: { label: "h", min: -5, max: 25, color: '#4ade80', rect: {} },
        k: { label: "k", min: 0, max: 15, color: '#facc15', rect: {} }
    },
    btnFire: { label: "FIRE", rect: {}, color: CONFIG.colors.accent }
};

// --- DOM SETUP ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// --- INITIALIZATION ---
function init() {
    window.addEventListener('resize', resize);
    
    // Input Listeners
    canvas.addEventListener('mousedown', handleInputStart);
    canvas.addEventListener('mousemove', handleInputMove);
    canvas.addEventListener('mouseup', handleInputEnd);
    
    // Touch Support
    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const touch = e.touches[0];
        handleInputStart({ clientX: touch.clientX, clientY: touch.clientY });
    }, {passive: false});
    
    canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        const touch = e.touches[0];
        handleInputMove({ clientX: touch.clientX, clientY: touch.clientY });
    }, {passive: false});
    
    canvas.addEventListener('touchend', handleInputEnd);

    resize();
    loop();
}

function resize() {
    state.pixelRatio = window.devicePixelRatio || 1;
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    
    canvas.width = state.width * state.pixelRatio;
    canvas.height = state.height * state.pixelRatio;
    
    canvas.style.width = state.width + 'px';
    canvas.style.height = state.height + 'px';
    
    ctx.scale(state.pixelRatio, state.pixelRatio);
    
    // Recalculate Layout
    state.groundY = state.height - CONFIG.hudHeight - 50;
    layoutUI();
}

function layoutUI() {
    const pad = 20;
    const hudTop = state.height - CONFIG.hudHeight;
    const sliderWidth = Math.min(300, state.width * 0.4);
    
    // Sliders Position
    let sy = hudTop + 50;
    UI.sliders.a.rect = { x: pad + 40, y: sy, w: sliderWidth, h: 20 };
    UI.sliders.h.rect = { x: pad + 40, y: sy + 40, w: sliderWidth, h: 20 };
    UI.sliders.k.rect = { x: pad + 40, y: sy + 80, w: sliderWidth, h: 20 };
    
    // Fire Button Position
    const btnSize = Math.min(100, CONFIG.hudHeight - 40);
    UI.btnFire.rect = { 
        x: state.width - btnSize - pad - 20, 
        y: hudTop + (CONFIG.hudHeight - btnSize)/2, 
        w: btnSize, 
        h: btnSize 
    };
}

// --- MATH FUNCTIONS ---
// y = a(x-h)^2 + k
const f = (x) => state.a * Math.pow(x - state.h, 2) + state.k;
const slope = (x) => 2 * state.a * (x - state.h);

const toScreen = (x, y) => ({
    x: CONFIG.originX + (x * CONFIG.scale),
    y: state.groundY - (y * CONFIG.scale)
});

// --- INPUT LOGIC ---
function handleInputStart(e) {
    state.mouse.isDown = true;
    updateMousePos(e);
    
    const mx = state.mouse.x;
    const my = state.mouse.y;
    
    // Check Sliders
    for (let key in UI.sliders) {
        const s = UI.sliders[key];
        // Hit detection on slider area (expanded for touch)
        if (mx >= s.rect.x - 20 && mx <= s.rect.x + s.rect.w + 20 &&
            my >= s.rect.y - 15 && my <= s.rect.y + s.rect.h + 15) {
            state.dragging = key;
            updateSliderValue(key, mx);
            return;
        }
    }
    
    // Check Fire Button
    const b = UI.btnFire.rect;
    if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) {
        fire();
    }
}

function handleInputMove(e) {
    updateMousePos(e);
    const mx = state.mouse.x;
    const my = state.mouse.y;
    
    // Handle Dragging
    if (state.dragging) {
        updateSliderValue(state.dragging, mx);
        return;
    }
    
    // Handle Hover State
    state.hovering = null;
    for (let key in UI.sliders) {
        const s = UI.sliders[key];
        if (mx >= s.rect.x && mx <= s.rect.x + s.rect.w &&
            my >= s.rect.y && my <= s.rect.y + s.rect.h) {
            state.hovering = key;
        }
    }
    const b = UI.btnFire.rect;
    if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) {
        state.hovering = 'fire';
    }
}

function handleInputEnd() {
    state.mouse.isDown = false;
    state.dragging = null;
}

function updateMousePos(e) {
    const rect = canvas.getBoundingClientRect();
    state.mouse.x = e.clientX - rect.left;
    state.mouse.y = e.clientY - rect.top;
}

function updateSliderValue(key, mx) {
    const s = UI.sliders[key];
    // Clamp mouse X to slider width
    let pct = (mx - s.rect.x) / s.rect.w;
    pct = Math.max(0, Math.min(1, pct));
    
    // Map percentage to min/max
    let val = s.min + pct * (s.max - s.min);
    
    // Snap/Step logic
    if (key === 'a') state.a = Math.round(val * 100) / 100;
    else state.h = Math.round(val * 10) / 10;
    if (key === 'k') state.k = Math.round(val * 10) / 10;
    
    // Update local variable too for consistency if needed
    if (key === 'h') state.h = Math.round(val * 10) / 10;
}

// --- GAME LOGIC ---
function fire() {
    if (state.projectile) return;
    
    state.projectile = {
        x: 0,
        y: f(0),
        vx: 0.25, // Constant horizontal speed
        trail: []
    };
}

function update() {
    // 1. Shake Decay
    if (state.shake > 0) {
        state.shake *= 0.9;
        if (state.shake < 0.5) state.shake = 0;
    }
    
    // 2. Physics
    if (state.projectile) {
        const p = state.projectile;
        
        // Add trail
        if (p.x * CONFIG.scale % 15 < 10) {
             p.trail.push({x: p.x, y: p.y});
             if(p.trail.length > 25) p.trail.shift();
        }
        
        // Move
        p.x += p.vx;
        p.y = f(p.x);
        
        // Collisions
        const hit = checkCollision(p.x, p.y);
        if (hit) {
            handleCollision(hit);
        } else if (p.y < -10 || p.x > 50) {
            state.projectile = null; // Missed/Out of bounds
        }
    }
    
    // 3. Particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
        const pt = state.particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vy += 0.2; // Gravity
        pt.life -= 0.02;
        if (pt.life <= 0) state.particles.splice(i, 1);
    }

    // 4. Message Animation
    if (state.message.opacity > 0) {
        state.message.opacity -= 0.01;
        state.message.scale = 1 + Math.sin(Date.now() / 100) * 0.05;
    }
}

function checkCollision(x, y) {
    const lvl = LEVELS[state.level];
    
    // Target
    const dx = x - lvl.target.x;
    const dy = y - lvl.target.y;
    if (Math.sqrt(dx*dx + dy*dy) < 0.8) return {type: 'TARGET', x, y};
    
    // Walls
    for (let w of lvl.walls) {
        if (x > w.x - 0.5 && x < w.x + 0.5 && y < w.h && y > 0) {
            return {type: 'WALL', x, y};
        }
    }
    
    // Ground
    if (y <= 0) return {type: 'GROUND', x, y};
    
    return null;
}

function handleCollision(hit) {
    state.projectile = null;
    state.shake = 10;
    
    // Particles
    const color = hit.type === 'TARGET' ? CONFIG.colors.warn : 
                  (hit.type === 'WALL' ? '#94a3b8' : CONFIG.colors.gold);
    spawnParticles(hit.x, hit.y, color, hit.type === 'TARGET' ? 30 : 10);
    
    if (hit.type === 'TARGET') {
        state.score += 1000 + (state.level * 500);
        state.message = { text: "TARGET DESTROYED", opacity: 2.0, scale: 1 };
        setTimeout(() => {
            state.level = (state.level + 1) % LEVELS.length;
        }, 1500);
    }
}

function spawnParticles(x, y, color, count) {
    for(let i=0; i<count; i++) {
        state.particles.push({
            x: x, y: y,
            vx: (Math.random() - 0.5) * 1.5,
            vy: (Math.random() - 0.5) * 1.5 + 0.5,
            life: 1.0,
            color: color
        });
    }
}

// --- DRAWING ---
function draw() {
    // --- SETUP ---
    // Apply Shake
    const shakeX = (Math.random() - 0.5) * state.shake;
    const shakeY = (Math.random() - 0.5) * state.shake;
    
    ctx.save();
    ctx.translate(shakeX, shakeY);
    
    // Clear Background
    ctx.fillStyle = CONFIG.colors.bg;
    ctx.fillRect(0, 0, state.width, state.height);
    
    // --- WORLD ---
    drawGrid();
    drawLevel();
    drawTrajectory();
    drawCannon();
    drawProjectile();
    drawParticles();
    
    // --- HUD & UI (Always on top) ---
    // Remove shake for UI so it stays static
    ctx.restore(); 
    
    drawHUD();
    drawFeedback();
}

function drawGrid() {
    ctx.lineWidth = 1;
    ctx.strokeStyle = CONFIG.colors.grid;
    
    // Vertical
    for (let i = 0; i < state.width; i += CONFIG.scale) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, state.groundY); ctx.stroke();
    }
    // Horizontal
    for (let i = 0; i < state.groundY; i += CONFIG.scale) {
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(state.width, i); ctx.stroke();
    }
    
    // Axis
    ctx.lineWidth = 2;
    ctx.strokeStyle = CONFIG.colors.axis;
    const origin = toScreen(0, 0);
    ctx.beginPath();
    ctx.moveTo(origin.x, 0); ctx.lineTo(origin.x, state.groundY); // Y
    ctx.moveTo(0, origin.y); ctx.lineTo(state.width, origin.y); // X
    ctx.stroke();
}

function drawLevel() {
    const lvl = LEVELS[state.level];
    
    // Walls
    ctx.fillStyle = '#64748b';
    for (let w of lvl.walls) {
        const b = toScreen(w.x - 0.5, 0);
        const t = toScreen(w.x + 0.5, w.h);
        ctx.fillRect(b.x, t.y, t.x - b.x, b.y - t.y);
        
        // Brick texture detail
        ctx.strokeStyle = '#334155';
        ctx.strokeRect(b.x, t.y, t.x - b.x, b.y - t.y);
    }
    
    // Target
    const pos = toScreen(lvl.target.x, lvl.target.y);
    const pulse = Math.sin(Date.now() / 200) * 2;
    ctx.fillStyle = CONFIG.colors.warn;
    ctx.beginPath(); ctx.arc(pos.x, pos.y, 8, 0, Math.PI*2); ctx.fill();
    
    ctx.strokeStyle = CONFIG.colors.warn;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(pos.x, pos.y, 14 + pulse, 0, Math.PI*2); ctx.stroke();
}

function drawTrajectory() {
    // Ghost Line
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    
    let moved = false;
    for (let x = -2; x < 40; x += 0.5) {
        const y = f(x);
        const p = toScreen(x, y);
        if (p.y > state.groundY + 100 || p.y < -100) continue;
        if (!moved) { ctx.moveTo(p.x, p.y); moved = true; }
        else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Vertex
    const v = toScreen(state.h, state.k);
    ctx.fillStyle = CONFIG.colors.gold;
    ctx.beginPath(); ctx.arc(v.x, v.y, 4, 0, Math.PI*2); ctx.fill();
    
    // Vertex Text
    if (!state.dragging) {
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px Roboto Mono';
        ctx.fillText(\`V(\${state.h}, \${state.k})\`, v.x + 8, v.y - 8);
    }
}

function drawCannon() {
    const y0 = f(0);
    const pos = toScreen(0, y0);
    const ground = toScreen(0, 0);
    
    ctx.save();
    ctx.translate(pos.x, pos.y);
    
    // Lift
    if (y0 > 0) {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0, ground.y - pos.y); ctx.stroke();
    }
    
    // Rotation
    const m = slope(0);
    const angle = Math.atan(-m);
    ctx.rotate(angle);
    
    // Barrel
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    // RoundRect substitute
    ctx.moveTo(-10, -10);
    ctx.lineTo(40, -10);
    ctx.lineTo(40, 10);
    ctx.lineTo(-10, 10);
    ctx.closePath();
    ctx.fill();
    
    // Highlight
    ctx.fillStyle = CONFIG.colors.accent;
    ctx.fillRect(0, -2, 30, 4);
    
    ctx.restore();
    
    // Base
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(pos.x - 15, ground.y - 8, 30, 8);
}

function drawProjectile() {
    if (!state.projectile) return;
    const p = state.projectile;
    const pos = toScreen(p.x, p.y);
    
    // Trail
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    p.trail.forEach((pt, i) => {
        const sc = toScreen(pt.x, pt.y);
        if(i===0) ctx.moveTo(sc.x, sc.y);
        else ctx.lineTo(sc.x, sc.y);
    });
    ctx.stroke();
    
    // Bullet
    ctx.fillStyle = '#fff';
    ctx.shadowColor = CONFIG.colors.accent;
    ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(pos.x, pos.y, 5, 0, Math.PI*2); ctx.fill();
    ctx.shadowBlur = 0;
}

function drawParticles() {
    state.particles.forEach(p => {
        const pos = toScreen(p.x, p.y);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life;
        ctx.beginPath(); ctx.arc(pos.x, pos.y, 3, 0, Math.PI*2); ctx.fill();
    });
    ctx.globalAlpha = 1;
}

function drawHUD() {
    const h = CONFIG.hudHeight;
    const top = state.height - h;
    
    // 1. Panel BG
    ctx.fillStyle = CONFIG.colors.panel;
    ctx.fillRect(0, top, state.width, h);
    ctx.strokeStyle = CONFIG.colors.panelBorder;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, top); ctx.lineTo(state.width, top); ctx.stroke();
    
    // 2. Equation Display
    ctx.font = 'bold 16px Roboto Mono';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    
    // Draw Text Parts
    let eqX = 40;
    let eqY = top + 25;
    
    const drawEqPart = (txt, col) => {
        ctx.fillStyle = col;
        ctx.fillText(txt, eqX, eqY);
        eqX += ctx.measureText(txt).width;
    };
    
    drawEqPart("y = ", '#64748b');
    drawEqPart(state.a.toFixed(2), UI.sliders.a.color);
    drawEqPart("(x ", '#64748b');
    drawEqPart((state.h >= 0 ? "- " : "+ "), '#64748b');
    drawEqPart(Math.abs(state.h).toFixed(1), UI.sliders.h.color);
    drawEqPart(")² ", '#64748b');
    drawEqPart((state.k >= 0 ? "+ " : "- "), '#64748b');
    drawEqPart(Math.abs(state.k).toFixed(1), UI.sliders.k.color);
    
    // 3. Sliders
    for(let key in UI.sliders) {
        drawSlider(key);
    }
    
    // 4. Fire Button
    const b = UI.btnFire;
    const br = b.rect;
    
    // Glow effect
    if(state.hovering === 'fire' || state.projectile) {
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 20;
    }
    
    // Button Circle shape
    ctx.fillStyle = state.projectile ? '#1e293b' : b.color; // Dim if firing
    ctx.beginPath();
    ctx.arc(br.x + br.w/2, br.y + br.h/2, br.w/2, 0, Math.PI*2);
    ctx.fill();
    
    ctx.shadowBlur = 0;
    
    // Button Text / Icon
    ctx.fillStyle = state.projectile ? '#64748b' : '#000';
    ctx.font = 'bold 16px Orbitron';
    ctx.textAlign = 'center';
    ctx.fillText(state.projectile ? "BUSY" : "FIRE", br.x + br.w/2, br.y + br.h/2);

    // 5. Score & Level
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px Roboto Mono';
    ctx.textAlign = 'right';
    ctx.fillText(\`SEC: \${(state.level+1).toString().padStart(2,'0')} | SCR: \${state.score}\`, state.width - 20, top + 25);
}

function drawSlider(key) {
    const s = UI.sliders[key];
    const r = s.rect;
    
    // Label
    ctx.fillStyle = s.color;
    ctx.font = 'bold 14px Roboto Mono';
    ctx.textAlign = 'right';
    ctx.fillText(s.label, r.x - 10, r.y + r.h/2);
    
    // Track
    ctx.fillStyle = '#334155';
    ctx.beginPath(); 
    ctx.roundRect(r.x, r.y + r.h/2 - 2, r.w, 4, 2); 
    ctx.fill();
    
    // Filled Track
    let val = (key === 'a') ? state.a : (key === 'h' ? state.h : state.k);
    let pct = (val - s.min) / (s.max - s.min);
    
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.roundRect(r.x, r.y + r.h/2 - 2, r.w * pct, 4, 2);
    ctx.fill();
    
    // Handle
    const hX = r.x + (r.w * pct);
    const hY = r.y + r.h/2;
    
    if (state.dragging === key || state.hovering === key) {
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#fff';
    } else {
        ctx.fillStyle = s.color;
    }
    
    ctx.beginPath();
    ctx.arc(hX, hY, 8, 0, Math.PI*2);
    ctx.fill();
    ctx.shadowBlur = 0;
}

function drawFeedback() {
    if (state.message.opacity <= 0) return;
    
    ctx.save();
    ctx.globalAlpha = Math.min(1, state.message.opacity);
    ctx.translate(state.width/2, state.height/2);
    ctx.scale(state.message.scale, state.message.scale);
    
    ctx.fillStyle = '#fff';
    ctx.shadowColor = CONFIG.colors.accent;
    ctx.shadowBlur = 20;
    ctx.font = '900 40px Orbitron';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.message.text, 0, 0);
    
    ctx.restore();
}

// Loop
function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
}

// Start
init();

</script>
</body>
</html>
  `;

  return (
    <div className="absolute inset-0 z-50 bg-[#020617] flex flex-col">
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
            title="Parabola Siege Game"
        />
    </div>
  );
};

export default ParabolaSiegeGame;