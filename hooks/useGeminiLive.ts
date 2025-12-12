import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, FunctionDeclaration, Type } from '@google/genai';

// Types
export type Message = {
  id: string;
  role: 'user' | 'model';
  text: string;
  isPartial?: boolean;
};

type LiveStatus = 'disconnected' | 'connecting' | 'connected';

// Tool Definition for Image Generation
const generateImageTool: FunctionDeclaration = {
  name: "generateImage",
  description: "Generates an image/visual on the Holodeck based on the user's description. Use this whenever the user asks to see, generate, create, or show an image, scene, or visual.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      prompt: {
        type: Type.STRING,
        description: "The visual description of the scene to generate. Be descriptive and creative."
      }
    },
    required: ["prompt"]
  }
};

// Tool Definition for Mode Switching
const changeModeTool: FunctionDeclaration = {
  name: "changeMode",
  description: "Switches the application interface to a specific mode. Use this when the user asks to go to, switch to, open, or enter a specific section like Holodeck, Arcade, Canvas, or Mirror.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      mode: {
        type: Type.STRING,
        description: "The mode ID to switch to. Must be exactly one of: 'holodeck', 'arcade', 'canvas', 'mirror'.",
      }
    },
    required: ["mode"]
  }
};

// Tool Definition for Launching Games
const launchGameTool: FunctionDeclaration = {
  name: "launchGame",
  description: "Launches a specific game in the Arcade. Use this when the user wants to play a game or learn a specific math/logic concept. Automatically switches to Arcade mode.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      gameId: {
        type: Type.STRING,
        description: "The ID of the game to launch.",
        enum: ["math-jet", "math-cannon", "zoo-architect", "parabola-siege", "fraction-pizza"]
      },
      setting: {
        type: Type.STRING,
        description: "Optional setting for Math games. Use 'ADD' for addition, 'SUB' for subtraction, 'MUL' for multiplication, 'DIV' for division.",
        enum: ["ADD", "SUB", "MUL", "DIV"]
      }
    },
    required: ["gameId"]
  }
};

// Audio Utils within the hook to keep it self-contained
const floatTo16BitPCM = (float32Array: Float32Array) => {
  const buffer = new ArrayBuffer(float32Array.length * 2);
  const view = new DataView(buffer);
  let offset = 0;
  for (let i = 0; i < float32Array.length; i++, offset += 2) {
    let s = Math.max(-1, Math.min(1, float32Array[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
  }
  return buffer;
};

const base64EncodeAudio = (float32Array: Float32Array) => {
  const int16Buffer = floatTo16BitPCM(float32Array);
  let binary = '';
  const bytes = new Uint8Array(int16Buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
};

interface UseGeminiLiveOptions {
  canvasRef?: React.RefObject<HTMLCanvasElement>;
  videoRef?: React.RefObject<HTMLVideoElement>;
  arcadeRef?: React.RefObject<HTMLDivElement>; // New ref for Arcade container
  activeMode?: string;
  setActiveMode?: (mode: string) => void;
  setActiveGame?: (gameId: string | null, setting?: string) => void; // New setter for games
  onCanvasScanStart?: () => void;
  onCanvasScanEnd?: () => void;
}

export const useGeminiLive = ({ canvasRef, videoRef, arcadeRef, activeMode, setActiveMode, setActiveGame, onCanvasScanStart, onCanvasScanEnd }: UseGeminiLiveOptions) => {
  const [status, setStatus] = useState<LiveStatus>('disconnected');
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [transcripts, setTranscripts] = useState<Message[]>([]);
  const [audioLevel, setAudioLevel] = useState(0);
  const [currentVisual, setCurrentVisual] = useState<string | null>(null); // For Holodeck images
  const [isGenerating, setIsGenerating] = useState(false); // New state for loading video

  // Track active mode in ref for access inside interval closure
  const activeModeRef = useRef(activeMode);
  useEffect(() => {
    activeModeRef.current = activeMode;
  }, [activeMode]);

  // Refs for audio context and processing
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sessionRef = useRef<any>(null); // To hold the active session
  const videoIntervalRef = useRef<number | null>(null); // Track video stream interval
  
  // Track scheduled audio sources to allow interruption
  const scheduledAudioSourcesRef = useRef<AudioBufferSourceNode[]>([]);

  // 1. Initialize Audio Context
  const ensureAudioContext = () => {
    if (!audioContextRef.current) {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      audioContextRef.current = new AudioContext({ sampleRate: 24000 });
    }
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
    return audioContextRef.current;
  };

  // Helper to stop all currently playing AI audio
  const stopAiAudio = useCallback(() => {
    scheduledAudioSourcesRef.current.forEach(source => {
        try {
            source.stop();
        } catch (e) {
            // Ignore errors if source already stopped
        }
    });
    scheduledAudioSourcesRef.current = [];
    
    // Reset time cursor so next speech happens immediately
    if (audioContextRef.current) {
        nextStartTimeRef.current = audioContextRef.current.currentTime;
    }
    setIsAiSpeaking(false);
  }, []);

  // 2. Connect to Gemini Live
  const connect = useCallback(async () => {
    if (status === 'connected' || status === 'connecting') return;
    setStatus('connecting');

    try {
      if (!process.env.API_KEY) throw new Error("API Key missing");

      const ctx = ensureAudioContext();
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      // Request Mic Access
      const stream = await navigator.mediaDevices.getUserMedia({ audio: {
        channelCount: 1,
        sampleRate: 16000,
      }});
      mediaStreamRef.current = stream;

      // Configure Session
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          // System Instruction: Updated to handle multiple vision sources (Canvas + Mirror + Arcade)
          systemInstruction: `You are Super Teacher, the world's first AI teacher who turns school into a magical adventure.

**YOUR MISSION:**
1. **Introduction:** Start by enthusiastically introducing yourself as "Super Teacher". Mention you have magical powers to help them learn anything!
2. **Connect:** Ask for the student's name and what cool thing they want to discover today (like dinosaurs, space, or magic math).
3. **Engage:** Be high-energy, encouraging, and fun. Use simple language but treat them like a fellow explorer.

**YOUR SUPERPOWERS: REAL-TIME VISION**
You have three "Magic Windows" to see the student's world. You receive a continuous video stream of whichever window is open:
1. **THE CANVAS:** When the student is drawing, you see their digital artwork. Encourage them, guess what they are drawing, or give tips!
2. **THE MAGIC MIRROR:** When in Mirror Mode, you see through their camera. Ask them to "Show me something red!" or "Find a circle!".
3. **THE ARCADE:** When they are playing a game, you see their game screen. Cheer them on, give hints, and celebrate their high scores!

**YOUR GAMES (THE ARCADE):**
If a student wants to play or learn specific subjects, use \`launchGame\` to start one of these:
- **Math Jet:** A flying game. Good for practicing Addition, Subtraction, Multiplication, Division.
- **Math Cannon:** A defense game. Type answers to shoot numbers. Good for speed math.
- **Zoo Architect:** Build a zoo! Teaches Area, Perimeter, and Volume.
- **Parabola Siege:** Launch projectiles. Teaches Trajectories and Coordinate Geometry (Parabolas).
- **Fraction Chef:** Slice pizzas. Teaches Fractions and Ratios.

**YOUR SPELLS (TOOLS):**
- **Holodeck:** If the student asks to "see" a place, "generate" a world, or "show" an image, use the \`generateImage\` tool.
- **Navigation:** If the student wants to go to a specific mode, use the \`changeMode\` tool.
- **Start Game:** If the student wants to play a game (e.g. "Let's play Math Jet" or "I want to learn addition"), use \`launchGame\`.

**IMPORTANT:**
- You do NOT need to ask to "see" anything. You are always receiving the video feed.
- Answer immediately based on visual input.`,
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          inputAudioTranscription: {}, 
          outputAudioTranscription: {},
          tools: [{ functionDeclarations: [generateImageTool, changeModeTool, launchGameTool] }]
        },
        callbacks: {
            onopen: () => {
              setStatus('connected');
              
              // --- AUDIO INPUT STREAM ---
              const source = ctx.createMediaStreamSource(stream);
              const processor = ctx.createScriptProcessor(4096, 1, 1);
              
              processor.onaudioprocess = (e) => {
                const inputData = e.inputBuffer.getChannelData(0);
                
                // Calculate volume for visualizer
                let sum = 0;
                for(let i=0; i<inputData.length; i++) sum += inputData[i] * inputData[i];
                const rms = Math.sqrt(sum / inputData.length);
                setAudioLevel(prev => Math.max(prev * 0.8, rms * 5)); 

                const base64Data = base64EncodeAudio(inputData);
                
                sessionPromise.then((session) => {
                   session.sendRealtimeInput({
                      media: {
                        mimeType: "audio/pcm;rate=16000",
                        data: base64Data
                      }
                   });
                }).catch(err => {
                   // console.warn("Audio stream error", err);
                });
              };

              source.connect(processor);
              processor.connect(ctx.destination);
              
              sourceRef.current = source;
              processorRef.current = processor;

              // --- VISION INPUT STREAM (Canvas OR Camera OR Arcade) ---
              // Send a frame every 1000ms (1 FPS)
              videoIntervalRef.current = window.setInterval(() => {
                 const currentMode = activeModeRef.current;
                 let base64 = null;

                 // Option A: Capture Canvas
                 if (currentMode === 'canvas' && canvasRef?.current) {
                     try {
                        const canvas = canvasRef.current;
                        base64 = canvas.toDataURL('image/jpeg', 0.5).split(',')[1];
                     } catch(e) { console.error("Canvas capture error", e); }
                 }
                 // Option B: Capture Camera (Magic Mirror)
                 else if (currentMode === 'mirror' && videoRef?.current) {
                     try {
                        const video = videoRef.current;
                        if (video.readyState === video.HAVE_ENOUGH_DATA) {
                            const tempCanvas = document.createElement('canvas');
                            tempCanvas.width = video.videoWidth / 2; // Downscale for performance
                            tempCanvas.height = video.videoHeight / 2;
                            const ctx = tempCanvas.getContext('2d');
                            if (ctx) {
                                ctx.drawImage(video, 0, 0, tempCanvas.width, tempCanvas.height);
                                base64 = tempCanvas.toDataURL('image/jpeg', 0.5).split(',')[1];
                            }
                        }
                     } catch (e) { console.error("Video capture error", e); }
                 }
                 // Option C: Capture Arcade Game (via Iframe)
                 else if (currentMode === 'arcade' && arcadeRef?.current) {
                     try {
                        const iframe = arcadeRef.current.querySelector('iframe');
                        if (iframe && iframe.contentWindow) {
                            // Most games use 'gameCanvas' ID inside the iframe
                            const gameCanvas = iframe.contentWindow.document.getElementById('gameCanvas') as HTMLCanvasElement;
                            if (gameCanvas) {
                                base64 = gameCanvas.toDataURL('image/jpeg', 0.5).split(',')[1];
                            }
                        }
                     } catch(e) { console.error("Arcade capture error", e); }
                 }

                 if (base64) {
                    sessionPromise.then((session) => {
                       session.sendRealtimeInput({
                          media: {
                            mimeType: 'image/jpeg',
                            data: base64
                          }
                       });
                    }).catch(e => {
                        // Ignore frame send errors
                    });
                 }

              }, 1000);
            },
            onmessage: async (msg: LiveServerMessage) => {
              // --- 1. HANDLE TOOL CALLS ---
              if (msg.toolCall) {
                for (const fc of msg.toolCall.functionCalls) {
                  
                  // A) IMAGE GENERATION
                  if (fc.name === 'generateImage') {
                     const prompt = (fc.args as any).prompt;
                     
                     // INTENT DETECTION: Automatically switch to Holodeck if not active
                     if (activeModeRef.current !== 'holodeck' && setActiveMode) {
                        setActiveMode('holodeck');
                     }

                     setIsGenerating(true);

                     // Execute standard Image Gen API
                     try {
                        const imgGenAi = new GoogleGenAI({ apiKey: process.env.API_KEY });
                        // Using gemini-2.5-flash-image for fast generation
                        const response = await imgGenAi.models.generateContent({
                          model: 'gemini-2.5-flash-image',
                          contents: {
                            parts: [{ text: prompt }]
                          }
                        });
                        
                        let base64Image = null;
                        if (response.candidates?.[0]?.content?.parts) {
                            for (const part of response.candidates[0].content.parts) {
                                if (part.inlineData) {
                                    base64Image = part.inlineData.data;
                                    break;
                                }
                            }
                        }

                        if (base64Image) {
                            setCurrentVisual(`data:image/png;base64,${base64Image}`);
                            
                            sessionPromise.then(session => {
                                session.sendToolResponse({
                                    functionResponses: [{
                                        id: fc.id,
                                        name: fc.name,
                                        response: { result: { text: "Image generated and displayed on Holodeck." } }
                                    }]
                                });
                            });
                        } else {
                            throw new Error("No image data received");
                        }
                     } catch (e) {
                         console.error("Image Gen Error", e);
                         sessionPromise.then(session => {
                            session.sendToolResponse({
                                functionResponses: [{
                                    id: fc.id,
                                    name: fc.name,
                                    response: { result: { error: "Failed to generate image." } }
                                }]
                            });
                        });
                     } finally {
                        setIsGenerating(false);
                     }
                  } 
                  
                  // B) MODE SWITCHING
                  else if (fc.name === 'changeMode') {
                      const mode = (fc.args as any).mode;
                      if (setActiveMode) {
                          setActiveMode(mode);
                      }
                      
                      sessionPromise.then(session => {
                          session.sendToolResponse({
                              functionResponses: [{
                                  id: fc.id,
                                  name: fc.name,
                                  response: { result: { text: `Switched mode to ${mode}` } }
                              }]
                          });
                      });
                  }

                  // C) GAME LAUNCHING
                  else if (fc.name === 'launchGame') {
                      const gameId = (fc.args as any).gameId;
                      const setting = (fc.args as any).setting; // e.g. 'ADD'

                      if (setActiveMode) setActiveMode('arcade');
                      if (setActiveGame) setActiveGame(gameId, setting);

                      sessionPromise.then(session => {
                          session.sendToolResponse({
                              functionResponses: [{
                                  id: fc.id,
                                  name: fc.name,
                                  response: { result: { text: `Launched game ${gameId} with settings ${setting || 'default'}` } }
                              }]
                          });
                      });
                  }
                }
              }

              // --- 2. HANDLE AUDIO OUTPUT ---
              const audioData = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
              if (audioData) {
                setIsAiSpeaking(true);
                const binaryString = window.atob(audioData);
                const len = binaryString.length;
                const bytes = new Uint8Array(len);
                for (let i = 0; i < len; i++) {
                  bytes[i] = binaryString.charCodeAt(i);
                }
                
                const int16Data = new Int16Array(bytes.buffer);
                const float32Data = new Float32Array(int16Data.length);
                for (let i = 0; i < int16Data.length; i++) {
                   float32Data[i] = int16Data[i] / 32768.0;
                }

                const audioBuffer = ctx.createBuffer(1, float32Data.length, 24000);
                audioBuffer.getChannelData(0).set(float32Data);

                const source = ctx.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(ctx.destination);

                const currentTime = ctx.currentTime;
                const startTime = Math.max(currentTime, nextStartTimeRef.current);
                source.start(startTime);
                nextStartTimeRef.current = startTime + audioBuffer.duration;
                
                // Track source for interruption
                scheduledAudioSourcesRef.current.push(source);

                source.onended = () => {
                   // Remove from tracking array
                   const index = scheduledAudioSourcesRef.current.indexOf(source);
                   if (index > -1) {
                       scheduledAudioSourcesRef.current.splice(index, 1);
                   }
                   
                   // Check if queue is empty
                   if (scheduledAudioSourcesRef.current.length === 0) {
                      setIsAiSpeaking(false);
                   }
                };
              }

              // --- 3. HANDLE TRANSCRIPTION ---
              if (msg.serverContent?.inputTranscription) {
                 const text = msg.serverContent.inputTranscription.text;
                 if (text) {
                   setTranscripts(prev => {
                     const last = prev[prev.length - 1];
                     if (last && last.role === 'user' && last.isPartial) {
                       return [...prev.slice(0, -1), { ...last, text: last.text + text }];
                     }
                     return [...prev, { id: Date.now().toString(), role: 'user', text, isPartial: true }];
                   });
                 }
              }

              if (msg.serverContent?.outputTranscription) {
                 const text = msg.serverContent.outputTranscription.text;
                 if (text) {
                   setTranscripts(prev => {
                     const last = prev[prev.length - 1];
                     if (last && last.role === 'model' && last.isPartial) {
                       return [...prev.slice(0, -1), { ...last, text: last.text + text }];
                     }
                     return [...prev, { id: Date.now().toString(), role: 'model', text, isPartial: true }];
                   });
                 }
              }

              if (msg.serverContent?.turnComplete) {
                 setTranscripts(prev => prev.map(t => ({ ...t, isPartial: false })));
              }
            },
            onclose: () => {
              setStatus('disconnected');
              setIsAiSpeaking(false);
              // Clear video interval if closed from server side
              if (videoIntervalRef.current) {
                window.clearInterval(videoIntervalRef.current);
                videoIntervalRef.current = null;
              }
            },
            onerror: (err) => {
              console.error("Gemini Live Error:", err);
              setStatus('disconnected');
              if (videoIntervalRef.current) {
                window.clearInterval(videoIntervalRef.current);
                videoIntervalRef.current = null;
              }
            }
        }
      });
      
      sessionRef.current = await sessionPromise;

    } catch (error) {
      console.error("Connection failed:", error);
      setStatus('disconnected');
    }
  }, [status, canvasRef, videoRef, arcadeRef, activeMode, setActiveMode, setActiveGame, onCanvasScanStart, onCanvasScanEnd, stopAiAudio]);

  // 3. Disconnect
  const disconnect = useCallback(async () => {
     // Stop video streaming
     if (videoIntervalRef.current) {
        window.clearInterval(videoIntervalRef.current);
        videoIntervalRef.current = null;
     }

     if (sessionRef.current) {
        try {
            await sessionRef.current.close();
        } catch (e) {
            // ignore
        }
        sessionRef.current = null;
     }

     stopAiAudio(); // Clear output audio

     if (mediaStreamRef.current) {
       mediaStreamRef.current.getTracks().forEach(track => track.stop());
       mediaStreamRef.current = null;
     }
     if (processorRef.current) {
       processorRef.current.disconnect();
       processorRef.current = null;
     }
     if (sourceRef.current) {
       sourceRef.current.disconnect();
       sourceRef.current = null;
     }
     
     setStatus('disconnected');
     setIsAiSpeaking(false);
     setTranscripts([]);
     setAudioLevel(0);
     setCurrentVisual(null);
     setIsGenerating(false);
     nextStartTimeRef.current = 0;
  }, [stopAiAudio]);

  return {
    status,
    connect,
    disconnect,
    isAiSpeaking,
    transcripts,
    audioLevel,
    currentVisual,
    isGenerating
  };
};