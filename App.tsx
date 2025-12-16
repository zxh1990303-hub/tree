import React, { useState } from 'react';
import Scene from './components/Scene';
import Overlay from './components/Overlay';
import GuiController from './components/GuiController';
import { TreeConfig, EffectConfig, DEFAULT_CONFIG, DEFAULT_EFFECTS } from './types';

const App: React.FC = () => {
  const [treeConfig, setTreeConfig] = useState<TreeConfig>(DEFAULT_CONFIG);
  const [effectConfig, setEffectConfig] = useState<EffectConfig>(DEFAULT_EFFECTS);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-serif">
      {/* 3D Scene Layer */}
      <div className="absolute inset-0 z-0">
        <Scene treeConfig={treeConfig} effectConfig={effectConfig} />
      </div>

      {/* UI Overlay Layer */}
      <Overlay />

      {/* Invisible Controller logic */}
      <GuiController 
        treeConfig={treeConfig} 
        setTreeConfig={setTreeConfig}
        effectConfig={effectConfig}
        setEffectConfig={setEffectConfig}
      />
    </div>
  );
};

export default App;