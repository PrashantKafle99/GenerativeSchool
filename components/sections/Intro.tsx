import React from 'react';

const Intro: React.FC = () => {
  return (
    <section className="pt-24 px-4 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 relative">
            {/* Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-blue-100/40 rounded-full blur-3xl -z-10"></div>
            
            {/* Fully Visible Logo - Increased Size & Moved Further Upward */}
            <img 
              src="https://res.cloudinary.com/dexsrupym/image/upload/e_background_removal/f_png/v1765468828/Logo_w7m2bl.png"
              alt="Generative School Icon"
              className="w-40 h-40 md:w-64 md:h-64 mx-auto -mt-12 mb-4 object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-300 relative z-0"
            />
            
            <h2 className="text-4xl md:text-5xl font-black text-slate-800 mb-4 relative z-10">
              Why kids love our SuperTeacher AI
            </h2>
            <p className="text-slate-500 text-xl max-w-2xl mx-auto relative z-10 mb-10">
              It doesn't feel like school. It feels like a superpower.
            </p>

            {/* SuperTeacher Image */}
            <div className="relative z-10 px-2 md:px-0 mb-16">
               <img 
                 src="https://res.cloudinary.com/dexsrupym/image/upload/v1765534404/Gemini_Generated_Image_2kr6lc2kr6lc2kr6_tpybxk.png" 
                 alt="SuperTeacher AI Character" 
                 className="w-full max-w-3xl mx-auto rounded-3xl shadow-2xl border-4 border-white/80 ring-1 ring-blue-100"
               />
            </div>
          </div>
      </div>
    </section>
  );
};

export default Intro;