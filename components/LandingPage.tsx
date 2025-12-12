import React from 'react';
import Navbar from './layout/Navbar';
import Hero from './sections/Hero';
import Intro from './sections/Intro';
import Features from './sections/Features';
import Footer from './layout/Footer';

interface LandingPageProps {
  onNavigate: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-slate-50 font-sans overflow-x-hidden selection:bg-cyan-200 selection:text-cyan-900">
      <Navbar onNavigate={onNavigate} />
      <Hero onNavigate={onNavigate} />
      <Intro />
      <Features />
      <Footer />
      
      {/* CSS for custom animations */}
      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animate-spin-slow {
          animation: spin 3s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        /* New Shimmer Animation for the Button */
        @keyframes shimmer {
          0% { transform: translateX(-100%) skewX(-12deg); }
          100% { transform: translateX(100%) skewX(-12deg); }
        }
        .animate-shimmer {
          animation: shimmer 1.5s infinite;
        }
        @keyframes scan {
          0% { top: 0%; }
          50% { top: 100%; opacity: 0; }
          51% { top: 0%; opacity: 0; }
          55% { opacity: 1; }
          100% { top: 100%; }
        }
      `}</style>
    </div>
  );
};

export default LandingPage;