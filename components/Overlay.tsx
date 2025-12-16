import React from 'react';
import { Sparkles, MousePointer2 } from 'lucide-react';

const Overlay: React.FC = () => {
  return (
    <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-10 p-8 flex flex-col justify-between">
      
      {/* Header */}
      <header className="flex flex-col items-start gap-2">
        <h1 className="text-5xl md:text-7xl font-serif text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-yellow-400 to-yellow-600 drop-shadow-[0_0_10px_rgba(255,215,0,0.5)]">
          Noël Lumière
        </h1>
        <div className="flex items-center gap-2 text-yellow-100/70 font-sans tracking-widest text-sm uppercase">
          <Sparkles className="w-4 h-4" />
          <span>Interactive 3D Experience</span>
        </div>
      </header>

      {/* Footer / Instructions */}
      <footer className="flex flex-col items-end gap-4 text-white/50">
        <div className="flex items-center gap-3 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
          <MousePointer2 className="w-4 h-4 animate-pulse" />
          <span className="text-xs tracking-wider">DRAG TO ROTATE • SCROLL TO ZOOM</span>
        </div>
        <p className="text-[10px] uppercase tracking-widest opacity-40">
          WebGL Particle System • React Three Fiber
        </p>
      </footer>
    </div>
  );
};

export default Overlay;