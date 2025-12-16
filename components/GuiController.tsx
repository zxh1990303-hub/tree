import React, { useEffect, useRef } from 'react';
import GUI from 'lil-gui';
import { TreeConfig, EffectConfig } from '../types';

interface GuiControllerProps {
  treeConfig: TreeConfig;
  setTreeConfig: React.Dispatch<React.SetStateAction<TreeConfig>>;
  effectConfig: EffectConfig;
  setEffectConfig: React.Dispatch<React.SetStateAction<EffectConfig>>;
}

const GuiController: React.FC<GuiControllerProps> = ({
  treeConfig,
  setTreeConfig,
  effectConfig,
  setEffectConfig,
}) => {
  const guiRef = useRef<GUI | null>(null);

  useEffect(() => {
    // Prevent double instantiation
    if (guiRef.current) return;

    const gui = new GUI({ title: '🎄 Holiday Settings' });
    guiRef.current = gui;

    // --- Tree Folder ---
    const treeFolder = gui.addFolder('Tree Structure');
    
    const configProxy = { ...treeConfig };

    treeFolder.add(configProxy, 'particleCount', 500, 10000, 100).name('Particle Count').onFinishChange((v: number) => {
      setTreeConfig(prev => ({ ...prev, particleCount: v }));
    });
    
    treeFolder.add(configProxy, 'treeHeight', 5, 20).name('Height').onChange((v: number) => {
      setTreeConfig(prev => ({ ...prev, treeHeight: v }));
    });

    treeFolder.add(configProxy, 'baseRadius', 2, 10).name('Base Radius').onChange((v: number) => {
      setTreeConfig(prev => ({ ...prev, baseRadius: v }));
    });

    treeFolder.add(configProxy, 'spiralTurns', 2, 20).name('Spiral Turns').onChange((v: number) => {
      setTreeConfig(prev => ({ ...prev, spiralTurns: v }));
    });

    // --- Appearance Folder ---
    const lookFolder = gui.addFolder('Appearance');

    lookFolder.addColor(configProxy, 'colorInner').name('Core Color').onChange((v: string) => {
      setTreeConfig(prev => ({ ...prev, colorInner: v }));
    });

    lookFolder.addColor(configProxy, 'colorOuter').name('Tip Color').onChange((v: string) => {
      setTreeConfig(prev => ({ ...prev, colorOuter: v }));
    });

    lookFolder.add(configProxy, 'particleSize', 0.05, 0.5).name('Particle Size').onChange((v: number) => {
      setTreeConfig(prev => ({ ...prev, particleSize: v }));
    });

    lookFolder.add(configProxy, 'blinkSpeed', 0, 5).name('Twinkle Speed').onChange((v: number) => {
      setTreeConfig(prev => ({ ...prev, blinkSpeed: v }));
    });

    lookFolder.add(configProxy, 'rotationSpeed', -2, 2).name('Spin Speed').onChange((v: number) => {
      setTreeConfig(prev => ({ ...prev, rotationSpeed: v }));
    });

    // --- Effects Folder ---
    const fxFolder = gui.addFolder('Cinematic Effects');
    
    const fxProxy = { ...effectConfig };

    fxFolder.add(fxProxy, 'bloomIntensity', 0, 3).name('Glow Strength').onChange((v: number) => {
      setEffectConfig(prev => ({ ...prev, bloomIntensity: v }));
    });
    
    fxFolder.add(fxProxy, 'bloomThreshold', 0, 1).name('Glow Threshold').onChange((v: number) => {
      setEffectConfig(prev => ({ ...prev, bloomThreshold: v }));
    });

    // Close folders by default except one maybe?
    treeFolder.close();
    
    return () => {
      gui.destroy();
      guiRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty dependency array ensures we only init once on mount. Updates flow via state setters inside callbacks.

  return null;
};

export default GuiController;