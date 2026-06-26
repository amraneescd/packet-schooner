import React, { useRef } from 'react';
import OceanCanvas from './components/OceanCanvas';
import UIOverlay from './components/UIOverlay';
import { useSpeedTest } from './hooks/useSpeedTest';
import { Scene } from './canvas/Scene';

const App: React.FC = () => {
  const { state, startTest, resetTest } = useSpeedTest();
  const sceneRef = useRef<Scene | null>(null);

  // Get sound engine from scene (set via ref in OceanCanvas)
  const getSoundEngine = () => {
    return sceneRef.current?.getSoundEngine() ?? null;
  };

  return (
    <div className="app" style={{
      width: '100vw',
      height: '100vh',
      overflow: 'hidden',
      position: 'relative',
      background: '#F5F0E8',
    }}>
      <OceanCanvas speedTestState={state} sceneRef={sceneRef} />
      <UIOverlay 
        speedTestState={state} 
        onStartTest={startTest} 
        onResetTest={resetTest}
        soundEngine={getSoundEngine()}
      />
    </div>
  );
};

export default App;
