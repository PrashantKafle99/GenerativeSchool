import React from 'react';
import { Star } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="py-20 px-4 bg-gradient-to-br from-indigo-900 to-blue-900 text-center relative overflow-hidden">
        {/* Simple geometric pattern overlay */}
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#ffffff 2px, transparent 2px)', backgroundSize: '30px 30px' }}></div>
        
        <div className="relative z-10 max-w-3xl mx-auto">
          <Star className="w-12 h-12 text-yellow-400 mx-auto mb-6 animate-spin-slow" />
          <h2 className="text-4xl md:text-5xl font-black text-white mb-8 leading-tight">
            Ready to give them superpowers?
          </h2>
          <button className="bg-yellow-400 hover:bg-yellow-300 text-yellow-900 font-black text-xl py-4 px-12 rounded-full shadow-[0_6px_0_rgb(202,138,4)] active:shadow-none active:translate-y-2 transition-all transform hover:scale-105">
            Get Started
          </button>
          
          <div className="mt-12 border-t border-blue-800/50 pt-8 flex flex-col items-center gap-4">
            <p className="text-blue-200 text-sm">
              © 2025 Generative School for Kids. All magical rights reserved.
            </p>
            
            <div className="flex flex-col items-center gap-2">
              <p className="text-blue-300 text-sm font-medium">
                Built by <a href="https://x.com/PrashantaBuilds" target="_blank" rel="noopener noreferrer" className="text-yellow-400 hover:text-yellow-300 transition-colors">Prashanta Kafle</a>
              </p>
              
              <div className="flex items-center gap-6 text-sm text-blue-300">
                <a href="https://x.com/PrashantaBuilds" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-white transition-colors group">
                  <svg className="w-4 h-4 fill-current opacity-70 group-hover:opacity-100" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path></svg>
                  <span>@PrashantaBuilds</span>
                </a>
                <span className="text-blue-800">•</span>
                <a href="https://x.com/GSforKids" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-white transition-colors group">
                  <svg className="w-4 h-4 fill-current opacity-70 group-hover:opacity-100" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path></svg>
                  <span>@GSforKids</span>
                </a>
              </div>
            </div>
          </div>
        </div>
    </footer>
  );
};

export default Footer;