import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  Gamepad, 
  Image as ImageIcon, 
  PenTool, 
  Camera, 
  Sparkles, 
  Cpu, 
  LogOut,
  RotateCcw,
  Eraser,
  Scan,
  Rocket,
  Pizza,
  Wand2,
  Scroll,
  Terminal,
  Play,
  Crosshair,
  Hammer,
  TrendingUp
} from 'lucide-react';
import { playSound } from '../utils/audio';
import { useGeminiLive, Message } from '../hooks/useGeminiLive';
import MathJetGame from './MathJetGame';
import MathCannonGame from './MathCannonGame';
import ZooArchitectGame from './ZooArchitectGame';
import ParabolaSiegeGame from './ParabolaSiegeGame';
import FractionChefGame from './FractionChefGame';

const MODES = [
  { id: 'holodeck', label: 'Holodeck', icon: ImageIcon, color: 'text-blue-400', bg: 'bg-blue-500/10' },
  { id: 'arcade', label: 'Arcade', icon: Gamepad, color: 'text-purple-400', bg: 'bg-purple-600' }, 
  { id: 'canvas', label: 'Canvas', icon: PenTool, color: 'text-green-400', bg: 'bg-green-500/10' },
  { id: 'mirror', label: 'Mirror', icon: Camera, color: 'text-pink-400', bg: 'bg-pink-500/10' },
];

const COLORS = [
  { name: 'black', hex: '#000000' },
  { name: 'white', hex: '#FFFFFF' },
  { name: 'red', hex: '#EF4444' },
  { name: 'blue', hex: '#3B82F6' },
  { name: 'green', hex: '#22C55E' },
  { name: 'yellow', hex: '#EAB308' },
  { name: 'purple', hex: '#A855F7' },
];

const ARCADE_GAMES = [
    { id: 'math-jet', title: 'Math Jet', icon: Rocket, color: 'from-blue-500 to-cyan-500', desc: 'Sky Defender' },
    { id: 'math-cannon', title: 'Math Cannon', icon: Crosshair, color: 'from-red-500 to-orange-500', desc: 'Number Defense' },
    { id: 'zoo-architect', title: 'Zoo Architect', icon: Hammer, color: 'from-lime-500 to-green-600', desc: 'Build & Measure' },
    { id: 'parabola-siege', title: 'Parabola Siege', icon: TrendingUp, color: 'from-blue-600 to-indigo-600', desc: 'Trajectory Master' },
    { id: 'fraction-pizza', title: 'Fraction Chef', icon: Pizza, color: 'from-orange-500 to-red-500', desc: 'Chef Master' },
];

// --- SUB-COMPONENTS ---

/**
 * Mode 1: The Arcade
 */
interface ArcadeViewProps {
    activeGame: string | null;
    setActiveGame: (game: string | null) => void;
    gameSetting?: string; // Optional setting passed by AI (e.g. 'ADD')
    arcadeRef: React.RefObject<HTMLDivElement>;
}

const ArcadeView: React.FC<ArcadeViewProps> = ({ activeGame, setActiveGame, gameSetting, arcadeRef }) => {

  // We wrap the active game in the ref so the vision system can capture the iframe
  const renderGame = () => {
      if (activeGame === 'math-jet') {
          return <MathJetGame onBack={() => setActiveGame(null)} initialMode={gameSetting} />;
      }
      if (activeGame === 'math-cannon') {
          return <MathCannonGame onBack={() => setActiveGame(null)} initialMode={gameSetting} />;
      }
      if (activeGame === 'zoo-architect') {
          return <ZooArchitectGame onBack={() => setActiveGame(null)} />;
      }
      if (activeGame === 'parabola-siege') {
          return <ParabolaSiegeGame onBack={() => setActiveGame(null)} />;
      }
      if (activeGame === 'fraction-pizza') {
          return <FractionChefGame onBack={() => setActiveGame(null)} />;
      }
      return null;
  };

  if (activeGame) {
      return (
          <div ref={arcadeRef} className="w-full h-full relative">
              {renderGame()}
          </div>
      );
  }

  return (
    <div className="flex-1 flex flex-col p-8 animate-in fade-in zoom-in duration-300 relative overflow-y-auto">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/10 to-transparent pointer-events-none"></div>
        
        <div className="relative z-10 mb-8 flex items-center justify-between">
            <div>
                <h2 className="text-3xl font-black text-white tracking-tight">The Arcade</h2>
                <p className="text-purple-300">Choose your training simulation</p>
            </div>
            <div className="bg-purple-900/50 px-4 py-2 rounded-full border border-purple-500/30 flex items-center gap-2">
                <Gamepad className="w-4 h-4 text-purple-400" />
                <span className="text-sm font-bold text-purple-200">5 GAMES ACTIVE</span>
            </div>
        </div>

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ARCADE_GAMES.map((game) => (
                <button
                    key={game.id}
                    onClick={() => {
                        playSound('click');
                        setActiveGame(game.id);
                    }}
                    className="group relative bg-[#1A1F2B] hover:bg-[#232938] border border-white/5 hover:border-purple-500/50 rounded-2xl p-6 transition-all duration-300 text-left flex flex-col h-48 overflow-hidden hover:shadow-[0_0_30px_rgba(124,58,237,0.2)] hover:-translate-y-1"
                >
                    <div className={`absolute top-0 right-0 p-20 bg-gradient-to-br ${game.color} opacity-5 group-hover:opacity-10 rounded-full blur-2xl transform translate-x-10 -translate-y-10 transition-opacity`}></div>
                    
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${game.color} flex items-center justify-center shadow-lg mb-4 group-hover:scale-110 transition-transform`}>
                        <game.icon className="w-6 h-6 text-white" />
                    </div>
                    
                    <h3 className="text-xl font-bold text-white mb-1">{game.title}</h3>
                    <p className="text-sm text-slate-400 mb-4">{game.desc}</p>
                    
                    <div className="mt-auto flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 group-hover:text-white transition-colors">
                        <Play className="w-3 h-3 fill-current" /> Play Now
                    </div>
                </button>
            ))}
        </div>
    </div>
  );
};

/**
 * Mode 2: The Holodeck
 */
interface HolodeckViewProps {
  currentVisual: string | null;
  isGenerating: boolean;
}

const HolodeckView: React.FC<HolodeckViewProps> = ({ currentVisual, isGenerating }) => (
  <div className="flex-1 relative flex flex-col">
    <div className="flex-1 relative overflow-hidden bg-black animate-in fade-in duration-500">
      {isGenerating ? (
        <div className="absolute inset-0 z-20 bg-black flex flex-col items-center justify-center">
            <video 
              src="https://res.cloudinary.com/dexsrupym/video/upload/v1765517160/Generative_School_Video_Creation_vtl7xd.mp4" 
              autoPlay 
              loop 
              playsInline
              className="w-full h-full object-cover opacity-80"
            />
            <div className="absolute bottom-12 left-0 right-0 text-center">
               <div className="inline-flex items-center gap-3 bg-black/50 backdrop-blur-md px-6 py-3 rounded-full border border-purple-500/30">
                  <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce delay-75"></div>
                  <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce delay-150"></div>
                  <span className="text-purple-200 font-bold tracking-widest text-sm">GENERATING WORLD...</span>
               </div>
            </div>
        </div>
      ) : (
        <img 
          src={currentVisual || "https://res.cloudinary.com/dlyuqehdp/image/upload/v1765559994/defaultimage_lj2rxx.png"} 
          alt="Holodeck Visual" 
          className="w-full h-full object-cover opacity-80 transition-all duration-1000"
        />
      )}
      
      {!isGenerating && (
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/50 to-transparent p-8">
          <h2 className="text-3xl font-bold text-white mb-2">
            {currentVisual ? "Generated Reality" : "Ready for Imagination"}
          </h2>
          <p className="text-blue-200">
             {currentVisual ? "Visual generated by Super Teacher." : "Ask Super Teacher to 'generate' a world..."}
          </p>
        </div>
      )}
    </div>
    <div className="h-16 bg-[#1A1F2B] border-t border-white/10 flex items-center px-6 gap-4">
       <Sparkles className="w-5 h-5 text-purple-400 animate-pulse" />
       <input 
         disabled
         placeholder="Describe a world..."
         className="flex-1 bg-transparent text-slate-400 border-none outline-none font-mono text-sm"
       />
       <div className="text-xs text-slate-500 uppercase font-bold">Holodeck v2.5</div>
    </div>
  </div>
);

/**
 * Mode 3: The Canvas
 */
interface CanvasViewProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  isScanning: boolean;
}

const CanvasView: React.FC<CanvasViewProps> = ({ canvasRef, isScanning }) => {
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#FFFFFF');
  const [brushSize, setBrushSize] = useState(4);
  const lastPos = useRef<{x: number, y: number} | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.fillStyle = "#151923";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
  }, []);

  const getCoordinates = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };

  const startDrawing = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const coords = getCoordinates(e);
    lastPos.current = coords;
    setIsDrawing(true);
    
    // Draw dot at start position for instant feedback
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(coords.x, coords.y, brushSize / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const draw = (e: React.MouseEvent) => {
    if (!isDrawing || !lastPos.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const coords = getCoordinates(e);

    ctx.strokeStyle = color;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
    
    lastPos.current = coords;
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    lastPos.current = null;
  };

  const clearCanvas = () => {
    playSound('swipe');
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = "#151923";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#151923] relative h-full animate-in fade-in duration-300">
      
      {/* Scanning Effect Overlay */}
      {isScanning && (
        <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden rounded-3xl">
          {/* Green Grid Overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,0,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,0,0.1)_1px,transparent_1px)] bg-[size:20px_20px] opacity-20"></div>
          
          {/* Moving Scan Line */}
          <div className="absolute left-0 right-0 h-1 bg-green-500 shadow-[0_0_20px_rgba(34,197,94,1)] animate-[scan_2s_linear_infinite]"></div>
          
          {/* Text Status */}
          <div className="absolute top-4 right-4 flex items-center gap-2 bg-black/50 backdrop-blur border border-green-500/30 px-3 py-1.5 rounded-full">
             <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
             <span className="text-green-400 text-xs font-mono font-bold tracking-wider">ANALYZING DRAWING...</span>
          </div>
        </div>
      )}

      <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-[#252b3b] p-2 rounded-full border border-white/10 shadow-xl flex items-center gap-4 z-10">
        <div className="flex items-center gap-2 border-r border-white/10 pr-4">
          {COLORS.map((c) => (
            <button 
              key={c.name}
              onClick={() => { setColor(c.hex); playSound('click'); }}
              className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${color === c.hex ? 'border-white scale-110' : 'border-transparent'}`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
        <div className="flex items-center gap-2 text-slate-400">
           <button onClick={() => { setBrushSize(4); playSound('click'); }} className={`p-2 hover:bg-white/10 rounded-lg ${brushSize === 4 && color !== '#151923' ? 'text-green-400 bg-white/5' : ''}`}>
             <PenTool className="w-4 h-4" />
           </button>
           <button onClick={() => {setColor('#151923'); setBrushSize(20); playSound('click'); }} className={`p-2 hover:bg-white/10 rounded-lg ${color === '#151923' ? 'text-green-400 bg-white/5' : ''}`}>
             <Eraser className="w-4 h-4" />
           </button>
           <button onClick={clearCanvas} className="p-2 hover:bg-red-500/20 hover:text-red-400 rounded-lg transition-colors">
             <RotateCcw className="w-4 h-4" />
           </button>
        </div>
      </div>
      <canvas 
        ref={canvasRef}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        className="flex-1 touch-none"
        style={{
          cursor: `url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTE3IDNhMi44MjggMi44MjggMCAxIDEgNCA0TDcuNSAyMC41IDIgMjJsMS41LTUuNUwxNyAzeiIvPjwvc3ZnPg==') 0 24, auto`
        }}
      />
    </div>
  );
};

/**
 * Mode 4: The Mirror (Updated for Real Camera)
 */
interface MirrorViewProps {
  videoRef: React.RefObject<HTMLVideoElement>;
}

const MirrorView: React.FC<MirrorViewProps> = ({ videoRef }) => {
  const [hasPermission, setHasPermission] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setHasPermission(true);
        }
      } catch (err) {
        console.error("Camera access denied:", err);
        setError("Camera access denied. Please enable camera permissions.");
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [videoRef]);

  return (
    <div className="flex-1 flex flex-col bg-black relative overflow-hidden animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-[#0F1219] flex items-center justify-center">
        {/* Real Video Element */}
        <video 
           ref={videoRef}
           autoPlay 
           playsInline 
           muted 
           className="absolute inset-0 w-full h-full object-cover transform scale-x-[-1]" // Mirror effect
        />
        
        {!hasPermission && !error && (
           <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-20">
              <div className="text-center animate-pulse">
                <Camera className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                <p className="text-slate-400 font-mono">INITIALIZING CAMERA...</p>
              </div>
           </div>
        )}

        {error && (
           <div className="absolute inset-0 flex items-center justify-center bg-black/90 z-20">
              <div className="text-center text-red-400">
                <LogOut className="w-12 h-12 mx-auto mb-4" />
                <p>{error}</p>
              </div>
           </div>
        )}

        {/* Overlay UI */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-64 h-64 border-2 border-yellow-500/50 rounded-lg pointer-events-none">
           <div className="absolute -top-2 -left-2 w-4 h-4 border-t-2 border-l-2 border-yellow-500"></div>
           <div className="absolute -top-2 -right-2 w-4 h-4 border-t-2 border-r-2 border-yellow-500"></div>
           <div className="absolute -bottom-2 -left-2 w-4 h-4 border-b-2 border-l-2 border-yellow-500"></div>
           <div className="absolute -bottom-2 -right-2 w-4 h-4 border-b-2 border-r-2 border-yellow-500"></div>
           <div className="absolute -top-8 left-0 bg-yellow-500/20 text-yellow-500 text-[10px] font-bold px-2 py-1 rounded backdrop-blur-md flex items-center gap-2">
              <Scan className="w-3 h-3" /> SCANNING
           </div>
        </div>
      </div>
      
      {/* HUD Overlay */}
      <div className="absolute inset-0 pointer-events-none p-8 flex flex-col justify-between z-10">
        <div className="flex justify-between items-start">
          <div className="flex gap-2 items-center">
             <div className="bg-red-500 w-3 h-3 rounded-full animate-pulse shadow-[0_0_10px_red]"></div>
             <span className="text-red-500 font-mono text-xs font-bold tracking-widest">LIVE FEED</span>
          </div>
          <div className="text-green-500 font-mono text-xs bg-black/40 px-2 py-1 rounded">
             MAGIC MIRROR ACTIVE
          </div>
        </div>
        <div className="flex justify-between items-end">
          <div className="space-y-1">
            <div className="text-[10px] text-slate-500 font-mono">MODE</div>
            <div className="text-blue-400 font-mono text-xs font-bold">INTERACTIVE VISION</div>
          </div>
          <div className="flex gap-2 pointer-events-auto">
            <button onClick={() => playSound('success')} className="bg-white/10 hover:bg-white/20 p-4 rounded-full backdrop-blur-md transition-colors border border-white/10">
               <Sparkles className="w-6 h-6 text-yellow-300" />
            </button>
            <button onClick={() => playSound('click')} className="bg-white p-4 rounded-full hover:scale-105 transition-transform shadow-[0_0_20px_rgba(255,255,255,0.3)]">
               <div className="w-6 h-6 rounded-full border-2 border-slate-900"></div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};


// --- MAIN COMPONENTS ---

/**
 * Left Panel: The Connection Zone
 */
interface ConnectionZoneProps {
  status: string;
  isAiSpeaking: boolean;
  transcripts: Message[];
  toggleMic: () => void;
  onExit: () => void;
  audioLevel: number;
}

const ConnectionZone: React.FC<ConnectionZoneProps> = ({ 
  status, 
  isAiSpeaking, 
  transcripts, 
  toggleMic, 
  onExit,
  audioLevel
}) => {
  const isConnected = status === 'connected';
  const isIdle = status === 'disconnected';
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [transcripts]);

  return (
    <div className="w-full lg:w-[30%] bg-[#0B0E14] flex flex-col p-6 border-r border-white/5 relative z-20 shadow-2xl h-full">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-8 shrink-0">
        <div className="text-xs font-bold text-slate-500 tracking-widest uppercase">
          Connection Zone
        </div>
        <button 
          onClick={() => { playSound('click'); onExit(); }}
          className="group flex items-center gap-2 p-2 rounded-lg text-slate-600 hover:text-red-400 hover:bg-white/5 transition-all duration-200"
          title="End Session"
        >
          <span className="text-[10px] font-bold uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity hidden sm:block">Exit</span>
          <LogOut className="w-4 h-4" />
        </button>
      </div>

      {/* Avatar Section */}
      <div className="flex-1 flex flex-col items-center justify-center relative shrink-0 min-h-[250px]">
        {/* Audio Visualizer Rings - Only active when AI is speaking */}
        {isAiSpeaking && (
          <>
            <div className="absolute w-48 h-48 border border-green-500/20 rounded-full animate-ping opacity-20" style={{ animationDuration: '2s' }}></div>
            <div className="absolute w-36 h-36 border border-green-500/30 rounded-full animate-pulse opacity-30" style={{ animationDuration: '1.5s' }}></div>
          </>
        )}
        
        {/* Avatar Circle */}
        <div 
          className={`relative w-32 h-32 rounded-full bg-slate-800 border-2 transition-all duration-200 flex items-center justify-center mb-4 shadow-[0_0_30px_rgba(0,0,0,0.5)] overflow-hidden ${isAiSpeaking ? 'border-green-500/50' : 'border-slate-700'}`}
          style={{ transform: isAiSpeaking ? 'scale(1.05)' : 'scale(1)' }}
        >
          <img 
            src="https://res.cloudinary.com/dexsrupym/image/upload/v1765554057/Untitled_design_4_o1zyjk.png" 
            alt="Super Teacher Avatar" 
            className="w-full h-full object-cover"
          />
          
          {/* Status Indicator - The Mic on Avatar */}
          {/* By default red, becomes green when AI speaking */}
          <div className={`absolute bottom-1 right-1 rounded-full p-1.5 border-4 border-[#0B0E14] transition-all duration-300 ${isAiSpeaking ? 'bg-green-500 scale-110 shadow-[0_0_10px_#22c55e]' : 'bg-red-500'}`}>
            <Mic className="w-3 h-3 text-white" />
          </div>
        </div>

        <h2 className={`font-bold text-xl tracking-wide transition-colors ${isAiSpeaking ? 'text-green-400' : 'text-white'}`}>Super Teacher</h2>
        
        {/* AI Speaking Visuals */}
        {isAiSpeaking ? (
          <div className="flex gap-1 mt-2 h-4 items-center">
            <div className="w-1 h-3 bg-green-500 rounded-full animate-[bounce_1s_infinite]"></div>
            <div className="w-1 h-5 bg-green-500 rounded-full animate-[bounce_1.2s_infinite]"></div>
            <div className="w-1 h-3 bg-green-500 rounded-full animate-[bounce_0.8s_infinite]"></div>
          </div>
        ) : (
          <div className="h-4 mt-2 text-xs text-slate-600 font-mono uppercase tracking-widest">Idle</div>
        )}
      </div>

      {/* Live Transcript Chat Area */}
      <div 
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto mb-6 mt-4 pr-2 space-y-3 scroll-smooth no-scrollbar"
        style={{ maskImage: 'linear-gradient(to bottom, transparent, black 10%, black 90%, transparent)' }}
      >
        {transcripts.length === 0 && (
           <div className="text-center text-slate-600 text-sm italic mt-10">
              Start the conversation...
           </div>
        )}
        
        {transcripts.map((msg, index) => (
          <div key={index} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-blue-600/20 text-blue-100 rounded-br-none border border-blue-500/20' 
                : 'bg-slate-800 text-slate-300 rounded-bl-none border border-slate-700'
            }`}>
              {msg.text}
            </div>
            <span className="text-[10px] text-slate-500 mt-1 uppercase font-bold">{msg.role === 'user' ? 'You' : 'Teacher'}</span>
          </div>
        ))}
      </div>

      {/* Mic Button Area */}
      <div className="flex justify-center pb-4 shrink-0">
        <div className="relative inline-flex flex-col items-center">
          
          {/* "Click here to start" Bubble - Side Version */}
          {isIdle && (
            <div className="absolute left-full top-1/2 -translate-y-1/2 ml-5 w-32 z-30 pointer-events-none hidden sm:block">
               <div className="bg-blue-600 text-white text-xs font-bold py-2 px-4 rounded-xl shadow-[0_0_15px_rgba(37,99,235,0.5)] relative flex items-center animate-pulse">
                  <span>Click to start!</span>
                  {/* Arrow */}
                  <div className="absolute top-1/2 -translate-y-1/2 -left-2 w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-r-[8px] border-r-blue-600"></div>
               </div>
            </div>
          )}

          <button 
            onClick={toggleMic}
            disabled={status === 'connecting'}
            className={`w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 transform hover:scale-105 active:scale-95 border-4 border-[#0B0E14] 
              ${isConnected 
                ? 'bg-green-500 shadow-[0_0_20px_rgba(34,197,94,0.6)]' 
                : 'bg-red-500 hover:bg-red-400 shadow-[0_0_15px_rgba(239,68,68,0.4)]'
              } ${status === 'connecting' ? 'opacity-50 cursor-wait' : ''}`}
          >
            {status === 'connecting' ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <Mic 
                className={`w-8 h-8 text-white fill-current transition-transform duration-200`} 
                style={{ transform: isConnected ? `scale(${1 + audioLevel * 2})` : 'scale(1)' }}
              />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

interface DashboardProps {
  onExit: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onExit }) => {
  const [activeMode, setActiveMode] = useState('canvas'); // Default to canvas
  const [activeGame, setActiveGame] = useState<string | null>(null); // Lifted state
  const [gameSetting, setGameSetting] = useState<string | undefined>(undefined); // Optional game settings (e.g. 'ADD')
  const [isScanning, setIsScanning] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const arcadeRef = useRef<HTMLDivElement>(null); // To capture arcade iframe
  
  // Use the custom hook for Gemini Live integration
  // Pass refs so the hook can capture vision on demand
  const { status, connect, disconnect, isAiSpeaking, transcripts, audioLevel, currentVisual, isGenerating } = useGeminiLive({
    canvasRef,
    videoRef,
    arcadeRef,
    activeMode,
    setActiveMode: (mode) => {
      setActiveMode(mode);
      playSound('swipe');
    },
    setActiveGame: (game, setting) => {
      setActiveGame(game);
      setGameSetting(setting);
      playSound('click');
    },
    onCanvasScanStart: () => setIsScanning(true),
    onCanvasScanEnd: () => setIsScanning(false)
  });

  // Handle connection toggle
  const toggleMic = () => {
    playSound('toggle');
    if (status === 'connected' || status === 'connecting') {
      disconnect();
    } else {
      connect();
    }
  };

  // Disconnect on exit
  const handleExit = () => {
    disconnect();
    onExit();
  };

  return (
    <div className="h-screen w-full bg-[#0B0E14] text-white font-sans flex overflow-hidden selection:bg-purple-500 selection:text-white">
      {/* 1. Left Panel (Connection Zone) */}
      <ConnectionZone 
        status={status}
        isAiSpeaking={isAiSpeaking}
        transcripts={transcripts}
        toggleMic={toggleMic} 
        onExit={handleExit}
        audioLevel={audioLevel}
      />

      {/* 2. Right Panel (The Playground) */}
      <div className="flex-1 bg-[#0F1219] p-4 lg:p-8 flex flex-col h-full overflow-hidden">
        <div className="flex justify-center mb-6 shrink-0">
          <div className="bg-[#1A1F2B] p-1.5 rounded-full inline-flex gap-2 shadow-lg border border-white/5 overflow-x-auto max-w-full no-scrollbar">
            {MODES.map((mode) => {
              const isActive = activeMode === mode.id;
              return (
                <button
                  key={mode.id}
                  onClick={() => { setActiveMode(mode.id); playSound('swipe'); }}
                  onMouseEnter={() => playSound('hover')}
                  className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold transition-all duration-300 whitespace-nowrap ${
                    isActive 
                      ? 'bg-[#7C3AED] text-white shadow-md transform scale-105' 
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <mode.icon className={`w-4 h-4 ${isActive ? 'text-white' : ''}`} />
                  {mode.label}
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex-1 bg-[#151923] rounded-3xl border border-white/5 relative overflow-hidden shadow-2xl flex flex-col min-h-0">
          {activeMode === 'arcade' && <ArcadeView activeGame={activeGame} setActiveGame={setActiveGame} gameSetting={gameSetting} arcadeRef={arcadeRef} />}
          {activeMode === 'holodeck' && <HolodeckView currentVisual={currentVisual} isGenerating={isGenerating} />}
          {activeMode === 'canvas' && <CanvasView canvasRef={canvasRef} isScanning={isScanning} />}
          {activeMode === 'mirror' && <MirrorView videoRef={videoRef} />}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;