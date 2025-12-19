
import React, { useState, useRef, useEffect } from 'react';
import Scene from './components/Scene';
import HandTracker from './components/HandTracker';
import { TreeState, HandData } from './types';
import { LAST_CHRISTMAS_URL } from './constants';
import { Volume2, VolumeX, Hand, Star } from 'lucide-react';

const App: React.FC = () => {
  const [treeState, setTreeState] = useState<TreeState>(TreeState.FORMED);
  const [handData, setHandData] = useState<HandData>({ isOpen: false, position: { x: 0, y: 0 }, detected: false });
  const [isStarted, setIsStarted] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (handData.detected) {
      setTreeState(handData.isOpen ? TreeState.CHAOS : TreeState.FORMED);
    }
  }, [handData]);

  const handleStart = () => {
    setIsStarted(true);
    if (audioRef.current) {
      audioRef.current.play().catch(e => console.log("Autoplay blocked", e));
    }
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !audioRef.current.muted;
      setIsMuted(audioRef.current.muted);
    }
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#051a05] text-white">
      {/* Audio Element */}
      <audio ref={audioRef} loop src={LAST_CHRISTMAS_URL} />

      {/* Main UI Overlay */}
      {!isStarted && (
        <div className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-[#051a05]/95">
          <div className="max-w-2xl text-center px-6">
            <h1 className="text-6xl md:text-8xl font-cinzel font-black text-transparent bg-clip-text bg-gradient-to-b from-[#FFD700] via-[#D4AF37] to-[#8B7500] mb-8 drop-shadow-2xl">
              GRAND LUXURY<br/>CHRISTMAS
            </h1>
            <p className="text-xl md:text-2xl font-light text-emerald-200/80 mb-12 tracking-[0.2em]">
              EXPERIENCE CINEMATIC FESTIVITY
            </p>
            <button
              onClick={handleStart}
              className="group relative px-12 py-5 bg-gradient-to-r from-yellow-700 to-yellow-500 rounded-full font-cinzel text-xl font-bold text-[#051a05] overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-[0_0_50px_rgba(212,175,55,0.3)]"
            >
              <span className="relative z-10 flex items-center gap-3">
                <Star className="fill-current" />
                ENTER THE SYMPHONY
              </span>
              <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
            </button>
          </div>
        </div>
      )}

      {/* Interactive UI */}
      {isStarted && (
        <>
          <div className="absolute top-10 left-10 z-10 pointer-events-none">
            <h2 className="text-4xl font-cinzel font-bold text-yellow-500 mb-2 drop-shadow-lg">
              ESTATE OF HOLIDAY
            </h2>
            <div className="flex items-center gap-3 text-emerald-200/60 font-medium tracking-widest text-sm">
              <div className={`w-2 h-2 rounded-full ${handData.detected ? 'bg-green-500 shadow-[0_0_10px_green]' : 'bg-red-500'}`} />
              VISION CONTROL: {handData.detected ? 'ACTIVE' : 'OFFLINE'}
            </div>
          </div>

          <div className="absolute top-10 right-10 z-10 flex gap-4">
            <button 
              onClick={toggleMute}
              className="p-4 bg-yellow-600/20 hover:bg-yellow-600/40 rounded-full border border-yellow-600/50 backdrop-blur-md transition-all"
            >
              {isMuted ? <VolumeX className="text-yellow-500" /> : <Volume2 className="text-yellow-500" />}
            </button>
            <button 
              onClick={() => setTreeState(s => s === TreeState.CHAOS ? TreeState.FORMED : TreeState.CHAOS)}
              className="px-6 py-4 bg-yellow-600/20 hover:bg-yellow-600/40 rounded-full border border-yellow-600/50 backdrop-blur-md font-cinzel text-yellow-500 flex items-center gap-2 transition-all"
            >
              <Hand size={18} />
              {treeState === TreeState.FORMED ? 'UNLEASH CHAOS' : 'FORM TRADITION'}
            </button>
          </div>

          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 text-center max-w-md pointer-events-none">
            <p className="text-yellow-500/80 font-cinzel text-sm uppercase tracking-[0.3em] mb-2">
              Gestural Command
            </p>
            <div className="flex items-center justify-center gap-6">
              <div className="flex flex-col items-center">
                <div className={`w-12 h-12 rounded-lg border border-yellow-500/30 flex items-center justify-center mb-2 bg-yellow-500/10 ${!handData.isOpen && handData.detected ? 'scale-110 shadow-[0_0_15px_gold]' : 'opacity-40'}`}>
                   ✊
                </div>
                <span className="text-[10px] tracking-widest text-white/50">CLOSE TO FORM</span>
              </div>
              <div className="w-12 h-[1px] bg-yellow-500/30" />
              <div className="flex flex-col items-center">
                <div className={`w-12 h-12 rounded-lg border border-yellow-500/30 flex items-center justify-center mb-2 bg-yellow-500/10 ${handData.isOpen ? 'scale-110 shadow-[0_0_15px_gold]' : 'opacity-40'}`}>
                   🖐️
                </div>
                <span className="text-[10px] tracking-widest text-white/50">OPEN TO SCATTER</span>
              </div>
            </div>
          </div>

          {/* Hand Tracker Logic (Invisible UI) */}
          <HandTracker onHandUpdate={setHandData} />
        </>
      )}

      {/* 3D Canvas */}
      <Scene treeState={treeState} handData={handData} />
      
      {/* Cinematic Border Overlay */}
      <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_150px_rgba(0,0,0,0.8)]" />
    </div>
  );
};

export default App;
