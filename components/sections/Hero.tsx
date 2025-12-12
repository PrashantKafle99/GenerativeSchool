import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Rocket, Play } from 'lucide-react';

interface HeroProps {
  onNavigate: () => void;
}

const Hero: React.FC<HeroProps> = ({ onNavigate }) => {
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);

  return (
    <header className="relative pt-32 pb-20 px-4 flex flex-col items-center justify-center min-h-screen overflow-hidden">
        {/* BACKGROUND VIDEO LAYER */}
        <div className="absolute inset-0 z-0">
            <video 
              autoPlay 
              loop 
              muted 
              playsInline
              onLoadedData={() => setIsVideoLoaded(true)}
              className={`w-full h-full object-cover transition-opacity duration-1000 ${isVideoLoaded ? 'opacity-100' : 'opacity-0'}`}
            >
              <source src="https://res.cloudinary.com/dexsrupym/video/upload/v1765469167/HeroSection_video_dioxtw.mp4" type="video/mp4" />
            </video>
            
            {/* Gradient Fade at bottom to blend into next section */}
            <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-slate-50 to-transparent"></div>
        </div>

        {/* Hero Content */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 text-center max-w-5xl mx-auto mt-10"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 border border-blue-100 text-blue-600 font-bold text-sm mb-6 shadow-sm hover:shadow-md transition-shadow cursor-pointer backdrop-blur-sm">
            <Sparkles size={16} className="text-yellow-500" />
            <span>The world's first AI Super Teacher</span>
          </div>
          
          <h1 className="text-5xl md:text-8xl font-black text-slate-900 leading-tight mb-6 tracking-tight drop-shadow-sm">
            School is boring.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600">
              Magic is forever.
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-slate-700 font-medium max-w-3xl mx-auto leading-relaxed mb-10 drop-shadow-sm">
            No books. No boring lectures. Just you, a Super Teacher, and a world that builds itself while you learn.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button 
              onClick={onNavigate}
              className="group relative bg-gradient-to-b from-blue-500 to-blue-600 text-white font-black text-lg py-5 px-12 rounded-2xl shadow-[0_10px_20px_-10px_rgba(59,130,246,0.5)] overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-[0_20px_40px_-10px_rgba(59,130,246,0.7)] active:scale-95"
            >
              <span className="relative z-10 flex items-center gap-2 text-xl">
                Start Adventure Free 
                <Rocket size={24} className="group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:rotate-12 transition-transform duration-300" />
              </span>
              {/* Magical Shimmer Effect */}
              <div className="absolute top-0 left-0 w-[150%] h-full bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full -skew-x-12 group-hover:animate-shimmer"></div>
            </button>
            <button className="flex items-center gap-2 text-slate-700 font-bold hover:text-blue-600 transition-colors group bg-white/50 px-6 py-4 rounded-2xl hover:bg-white/80 backdrop-blur-sm">
              <div className="w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform">
                <Play size={16} fill="currentColor" />
              </div>
              See how it works
            </button>
          </div>
        </motion.div>
    </header>
  );
};

export default Hero;