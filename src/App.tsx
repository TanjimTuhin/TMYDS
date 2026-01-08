import { useState } from 'react';
import { Scene } from './components/Galaxy/Scene';
import { LoadingScreen } from './components/UI/LoadingScreen';
import { AnimatePresence } from 'framer-motion';

function App() {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <main className="w-full h-screen bg-black overflow-hidden relative font-sans text-white select-none">
      <Scene />

      <AnimatePresence>
        {isLoading && <LoadingScreen onComplete={() => setIsLoading(false)} />}
      </AnimatePresence>

      <div className={`absolute top-0 left-0 w-full h-full pointer-events-none flex items-center justify-center transition-opacity duration-1000 ${isLoading ? 'opacity-0' : 'opacity-100'}`}>
        {/* UI Layer (visible after load) */}
      </div>
    </main>
  );
}

export default App;
