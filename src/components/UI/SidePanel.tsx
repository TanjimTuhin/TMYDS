import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Star, Zap, Heart, Clock, Circle } from 'lucide-react';
import { useStarFetcher, type StarAPIData } from '../../hooks/useStarFetcher';

// Message types with their properties
const MESSAGE_TYPES = [
  {
    id: 'star',
    icon: Star,
    name: 'Normal Star',
    description: 'It will orbit forever.',
    color: 'text-white'
  },
  {
    id: 'comet',
    icon: Zap,
    name: 'Comet',
    description: 'This will burn once and vanish.',
    color: 'text-orange-300'
  },
  {
    id: 'silent',
    icon: Heart,
    name: 'Silent',
    description: 'No one will answer.',
    color: 'text-gray-400'
  },
  {
    id: 'capsule',
    icon: Clock,
    name: 'Time Capsule',
    description: "You'll receive this back in 1 year.",
    color: 'text-blue-300'
  },
  {
    id: 'hole',
    icon: Circle,
    name: 'Black Hole',
    description: 'This can never be retrieved.',
    color: 'text-purple-400'
  }
];

interface SidePanelProps {
  isOpen: boolean;
  onClose: () => void;
  starDistance: string;
  starName: string;
  onSendMessage: (message: string, type: string) => void;
}

export const SidePanel = ({ isOpen, onClose, starDistance, starName, onSendMessage }: SidePanelProps) => {
  const { fetchStarData, loading } = useStarFetcher();
  const [realData, setRealData] = useState<StarAPIData | null>(null);
  const [message, setMessage] = useState('');
  const [selectedType, setSelectedType] = useState('star');
  const [isSending, setIsSending] = useState(false);
  const [sendProgress, setSendProgress] = useState(0);
  const [showDraftSaved, setShowDraftSaved] = useState(false);
  const [hoveredType, setHoveredType] = useState<string | null>(null);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const sendTimerRef = useRef<number | null>(null);
  const autoSaveTimerRef = useRef<number | null>(null);

  // When panel opens with a new star name, fetch the data
  useEffect(() => {
    if (isOpen && starName) {
      console.log("Fetching data for:", starName); // Debug log
      setRealData(null); // Clear old data
      fetchStarData(starName).then((data) => {
        if (data) setRealData(data);
      });
    }
  }, [isOpen, starName]);

  // Auto-focus on open
  useEffect(() => {
    if (isOpen && textareaRef.current) {
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 300); // Wait for slide-in animation
    }
  }, [isOpen]);

  // Auto-save to localStorage every 10 seconds
  useEffect(() => {
    if (message.trim()) {
      autoSaveTimerRef.current = setTimeout(() => {
        localStorage.setItem('tmyds_draft', message);
        setShowDraftSaved(true);
        setTimeout(() => setShowDraftSaved(false), 1000);
      }, 10000);
    }

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [message]);

  // Load draft on mount
  useEffect(() => {
    const draft = localStorage.getItem('tmyds_draft');
    if (draft) {
      setMessage(draft);
    }
  }, []);

  // ESC key to close
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const handleSendStart = () => {
    setIsSending(true);
    setSendProgress(0);

    // Progress animation over 3 seconds
    const interval = setInterval(() => {
      setSendProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + (100 / 30); // Update every 100ms for 3 seconds
      });
    }, 100);

    // Complete send after 3 seconds
    sendTimerRef.current = setTimeout(() => {
      clearInterval(interval);
      handleSendComplete();
    }, 3000);
  };

  const handleSendRelease = () => {
    if (!isSending) return;
    
    // Cancel if not held for full 3 seconds
    if (sendTimerRef.current) {
      clearTimeout(sendTimerRef.current);
      sendTimerRef.current = null;
    }
    
    setIsSending(false);
    setSendProgress(0);
  };

  const handleSendComplete = () => {
    onSendMessage(message, selectedType);
    localStorage.removeItem('tmyds_draft'); // Clear draft
    setMessage('');
    setIsSending(false);
    setSendProgress(0);
    onClose();
  };

  const characterCount = message.length;
  const isNearLimit = characterCount >= 450;
  const deliveryYears = Math.round(parseInt(starDistance) || 42);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-40 pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/20 pointer-events-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          
          {/* Panel */}
          <motion.div
            className="absolute right-0 top-0 h-full w-96 pointer-events-auto"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            <div className="h-full backdrop-blur-xl bg-white/5 border-l border-white/10 p-6 flex flex-col">
              {/* Header */}
              <div className="flex justify-between items-start mb-6">
                <div className="flex-1">
                  <h2 className="text-2xl font-light text-white mb-2">{starName}</h2>
                  <p className="text-white/60 text-sm">{starDistance}</p>
                  <p className="text-white/40 text-xs mt-1">
                    Your message will arrive in {deliveryYears} years.
                  </p>
                  
                  {/* LOADING STATE */}
                  {loading && (
                    <div className="text-blue-400 text-sm animate-pulse mt-2">
                      Connecting to Deep Space Network...
                    </div>
                  )}

                  {/* REAL DATA DISPLAY */}
                  {realData ? (
                    <div className="mt-4 space-y-3 bg-white/5 p-4 rounded-lg border border-white/10">
                      <p className="text-white/80 text-sm leading-relaxed">
                        {realData.description}
                      </p>
                      
                      <div className="grid grid-cols-2 gap-4 mt-4 text-xs">
                        <div>
                          <span className="text-white/40 block">Mass</span>
                          <span className="text-white">{realData.mass}</span>
                        </div>
                        <div>
                          <span className="text-white/40 block">Temp</span>
                          <span className="text-white">{realData.temperature}</span>
                        </div>
                        <div>
                          <span className="text-white/40 block">Constellation</span>
                          <span className="text-white">{realData.constellation}</span>
                        </div>
                        <div>
                          <span className="text-white/40 block">Spectral</span>
                          <span className="text-white">{realData.spectral_class}</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    // FALLBACK FOR GENERATED STARS
                    !loading && (
                      <p className="text-white/60 text-sm mt-2">
                        Uncharted System. No data available in archives.
                      </p>
                    )
                  )}
                </div>
                <button
                  onClick={onClose}
                  className="text-white/40 hover:text-white transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Message Types */}
              <div className="mb-6">
                <h3 className="text-white/60 text-xs uppercase tracking-wider mb-3">Message Type</h3>
                <div className="flex flex-wrap gap-3">
                  {MESSAGE_TYPES.map((type) => {
                    const Icon = type.icon;
                    return (
                      <button
                        key={type.id}
                        onClick={() => setSelectedType(type.id)}
                        onMouseEnter={() => setHoveredType(type.id)}
                        onMouseLeave={() => setHoveredType(null)}
                        className={`relative p-3 rounded-lg border transition-all ${
                          selectedType === type.id
                            ? 'border-white/30 bg-white/10'
                            : 'border-white/10 hover:border-white/20'
                        }`}
                      >
                        <Icon size={20} className={type.color} />
                        
                        {/* Hover description */}
                        {hoveredType === type.id && (
                          <motion.div
                            className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black/80 text-white text-xs rounded whitespace-nowrap"
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                          >
                            {type.description}
                          </motion.div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Message Input */}
              <div className="flex-1 flex flex-col">
                <textarea
                  ref={textareaRef}
                  value={message}
                  onChange={(e) => setMessage(e.target.value.slice(0, 500))}
                  placeholder="Your message..."
                  className="flex-1 bg-transparent border-none outline-none text-white placeholder-white/30 resize-none text-lg leading-relaxed"
                  style={{ fieldSizing: 'content' }}
                />
                
                {/* Character count and draft saved */}
                <div className="flex justify-between items-center mt-2">
                  <span className={`text-xs transition-colors ${
                    isNearLimit ? 'text-orange-400' : 'text-white/40'
                  }`}>
                    {characterCount}/500
                  </span>
                  
                  <AnimatePresence>
                    {showDraftSaved && (
                      <motion.span
                        className="text-xs text-green-400"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        Draft saved
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Send Button */}
              <div className="mt-6">
                <button
                  onMouseDown={handleSendStart}
                  onMouseUp={handleSendRelease}
                  onMouseLeave={handleSendRelease}
                  disabled={!message.trim() || isSending}
                  className="relative w-20 h-20 mx-auto rounded-full border-2 border-white/30 flex items-center justify-center transition-all disabled:opacity-30 disabled:cursor-not-allowed hover:border-white/50"
                >
                  {/* Progress ring */}
                  {isSending && (
                    <svg className="absolute inset-0 w-full h-full -rotate-90">
                      <circle
                        cx="40"
                        cy="40"
                        r="36"
                        stroke="white"
                        strokeWidth="2"
                        fill="none"
                        strokeDasharray={`${2 * Math.PI * 36}`}
                        strokeDashoffset={`${2 * Math.PI * 36 * (1 - sendProgress / 100)}`}
                        className="transition-all duration-100"
                      />
                    </svg>
                  )}
                  
                  <Send size={24} className="text-white" />
                </button>
                
                {isSending && (
                  <p className="text-center text-white/60 text-xs mt-3 animate-pulse">
                    Once sent, it will begin its journey.
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
