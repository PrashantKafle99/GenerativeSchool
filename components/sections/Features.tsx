import React from 'react';
import { motion } from 'framer-motion';
import { Gamepad2, Palette, Eye, Bug, ArrowRight } from 'lucide-react';

// Removed the 5th feature (Magic Spellbook) as requested
const featuresList = [
  {
    id: 1,
    title: "Real-Time Game Generation",
    subtitle: "Generative Configuration",
    desc: "If a child is struggling with fractions, the Super Teacher doesn't give a lecture. It spins up a 'Pizza Slicer' game engine instantly, customizing the pizza to 'Eights' because that's what the child is stuck on.",
    icon: Gamepad2,
    color: "from-orange-400 to-red-500",
    bg: "bg-orange-50",
    shadow: "shadow-orange-200",
    layout: "left"
  },
  {
    id: 2,
    title: "Co-Creation",
    subtitle: "Collaborative Visualization",
    desc: "The child becomes the Art Director. Learning about castles? The AI asks: 'Mountain or Underwater?' The student says 'Underwater with sharks!', and the AI generates that exact image in real-time.",
    icon: Palette,
    color: "from-blue-400 to-cyan-500",
    bg: "bg-blue-50",
    shadow: "shadow-blue-200",
    layout: "right"
  },
  {
    id: 3,
    title: "The 'Show Me' Challenge",
    subtitle: "Computer Vision Magic",
    desc: "Bridging digital and physical. The AI says: 'I need a circle to finish this spell! Find one!' The child grabs a real plate and holds it to the camera. The AI sees it and cheers, 'Perfect Shield!'",
    icon: Eye,
    color: "from-green-400 to-emerald-600",
    bg: "bg-green-50",
    shadow: "shadow-green-200",
    layout: "left"
  },
  {
    id: 4,
    title: "Teach the Teacher",
    subtitle: "The Glitch Mode",
    desc: "Building confidence by allowing the child to correct the AI. The AI pretends to forget how to spell 'Dog', letting the child step up and explain the correct answer, reinforcing mastery.",
    icon: Bug,
    color: "from-purple-400 to-fuchsia-600",
    bg: "bg-purple-50",
    shadow: "shadow-purple-200",
    layout: "right"
  }
];

const Features: React.FC = () => {
  return (
    <section className="py-24 px-4 bg-white relative">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-6">The 4 Magic Spells</h2>
          <p className="text-xl text-slate-500 max-w-2xl mx-auto">
            How the system moves beyond a simple chatbot to create a living world.
          </p>
        </div>

        <div className="space-y-24">
          {featuresList.map((feature) => (
            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6 }}
              key={feature.id} 
              className={`flex flex-col ${feature.layout === 'right' ? 'md:flex-row-reverse' : 'md:flex-row'} items-center gap-12 md:gap-20`}
            >
              
              {/* Visual Side */}
              <div className="w-full md:w-1/2">
                <div className={`relative rounded-[2.5rem] p-12 ${feature.bg} overflow-hidden group hover:shadow-2xl transition-all duration-500 border border-slate-100`}>
                  {/* Decorative Blob */}
                  <div className={`absolute top-0 right-0 w-64 h-64 bg-gradient-to-br ${feature.color} opacity-10 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2 group-hover:scale-125 transition-transform duration-700`}></div>
                  
                  <div className="relative z-10">
                    <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center text-white mb-8 shadow-lg transform group-hover:rotate-6 transition-transform duration-300`}>
                      <feature.icon size={40} />
                    </div>
                    <div className="space-y-4">
                      {/* Fake UI Elements to simulate the feature */}
                      <div className="h-4 w-3/4 bg-slate-900/5 rounded-full"></div>
                      <div className="h-4 w-1/2 bg-slate-900/5 rounded-full"></div>
                      <div className="h-32 w-full bg-white rounded-2xl shadow-sm border border-slate-100 mt-6 flex items-center justify-center">
                        <span className="text-slate-300 font-bold text-sm uppercase tracking-widest">Interactive Preview</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Text Side */}
              <div className="w-full md:w-1/2 text-left">
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-gradient-to-r ${feature.color} text-white mb-4`}>
                  Feature 0{feature.id}
                </div>
                <h3 className="text-4xl font-black text-slate-900 mb-2">{feature.title}</h3>
                <h4 className="text-xl font-bold text-slate-500 mb-6">{feature.subtitle}</h4>
                <p className="text-lg text-slate-600 leading-relaxed mb-8">
                  {feature.desc}
                </p>
                <button className="group flex items-center gap-2 font-bold text-slate-900 hover:gap-4 transition-all">
                  See it in action <ArrowRight size={20} className={`text-transparent bg-clip-text bg-gradient-to-r ${feature.color}`} />
                </button>
              </div>

            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;