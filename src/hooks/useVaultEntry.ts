import { useState, useEffect, useCallback, useRef } from 'react';

export const useVaultEntry = (onVaultOpen: () => void) => {
  const [isHoldingV, setIsHoldingV] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [showVaultHint, setShowVaultHint] = useState(false);
  
  const holdTimerRef = useRef<number | null>(null);
  const progressTimerRef = useRef<number | null>(null);

  const startVaultEntry = useCallback(() => {
    setIsHoldingV(true);
    setHoldProgress(0);
    
    // Progress animation over 3 seconds
    progressTimerRef.current = window.setInterval(() => {
      setHoldProgress(prev => {
        if (prev >= 100) {
          if (progressTimerRef.current) {
            clearInterval(progressTimerRef.current);
          }
          return 100;
        }
        return prev + (100 / 30); // Update every ~100ms for 3 seconds
      });
    }, 100);

    // Complete vault entry after 3 seconds
    holdTimerRef.current = window.setTimeout(() => {
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current);
      }
      setIsHoldingV(false);
      setHoldProgress(0);
      onVaultOpen(); // Open vault
    }, 3000);
  }, [onVaultOpen]);

  const cancelVaultEntry = useCallback(() => {
    setIsHoldingV(false);
    setHoldProgress(0);
    setShowVaultHint(false);
    
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    
    if (progressTimerRef.current) {
      clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in an input or textarea
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;
      
      // Only trigger if 'V' key is pressed and no other modifiers
      if (e.key === 'v' || e.key === 'V') {
        if (!e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
          e.preventDefault();
          
          if (!isHoldingV) {
            setShowVaultHint(true);
            startVaultEntry();
          }
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if ((e.key === 'v' || e.key === 'V') && isHoldingV) {
        e.preventDefault();
        cancelVaultEntry();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      cancelVaultEntry();
    };
  }, [isHoldingV, startVaultEntry, cancelVaultEntry]);

  return {
    isHoldingV,
    holdProgress,
    showVaultHint,
    cancelVaultEntry
  };
};
