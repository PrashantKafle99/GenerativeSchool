import React from 'react';

interface NavbarProps {
  onNavigate: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onNavigate }) => {
  return (
    <nav className="fixed top-4 left-0 right-0 z-50 px-4 md:px-8">
      <div className="max-w-7xl mx-auto bg-white/70 backdrop-blur-md border border-white/40 shadow-lg rounded-full px-6 py-3 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <img 
            src="https://res.cloudinary.com/dexsrupym/image/upload/e_background_removal/f_png/v1765468828/Logo_w7m2bl.png" 
            alt="Generative School for Kids Logo" 
            className="h-10 w-10 md:h-12 md:w-12 hover:rotate-12 transition-transform duration-300 object-contain"
          />
          <span className="text-xl md:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500 tracking-tight cursor-default">
            Generative School for Kids
          </span>
        </div>
        <button 
          onClick={onNavigate}
          className="hidden md:flex bg-yellow-400 hover:bg-yellow-300 text-yellow-900 font-bold py-2 px-6 rounded-full shadow-[0_4px_0_rgb(202,138,4)] active:shadow-none active:translate-y-1 transition-all"
        >
          Parent Login
        </button>
      </div>
    </nav>
  );
};

export default Navbar;