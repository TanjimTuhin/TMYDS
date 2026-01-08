import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus } from 'lucide-react';
import { saveMessage, getUserMessages } from '../../lib/database';

interface VaultMessage {
  id: string;
  content: string;
  position: { x: number; y: number };
  createdAt: Date;
}

interface VaultProps {
  isOpen: boolean;
  onClose: () => void;
  onShardReleased: (message: string, position: { x: number; y: number }) => void;
}

export const Vault = ({ isOpen, onShardReleased }: VaultProps) => {
  const [messages, setMessages] = useState<VaultMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [selectedMessage, setSelectedMessage] = useState<VaultMessage | null>(null);
  const [draggingShard, setDraggingShard] = useState<string | null>(null);
  const [showReleaseText, setShowReleaseText] = useState(false);
  const [autoSaveIndicator, setAutoSaveIndicator] = useState(false);
  
  const vaultRef = useRef<HTMLDivElement>(null);
  const autoSaveTimerRef = useRef<number | null>(null);
  const releaseTimerRef = useRef<number | null>(null);

  // Load vault messages on open
  useEffect(() => {
    if (isOpen) {
      loadVaultMessages();
    }
  }, [isOpen]);

  // Auto-save every 5 seconds
  useEffect(() => {
    if (newMessage.trim()) {
      autoSaveTimerRef.current = window.setTimeout(() => {
        saveVaultMessage(newMessage);
        setAutoSaveIndicator(true);
        setTimeout(() => setAutoSaveIndicator(false), 1000);
      }, 5000);
    }

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [newMessage]);

  const loadVaultMessages = async () => {
    try {
      const userMessages = await getUserMessages();
      const vaultMessages = userMessages
        .filter(msg => msg.is_vault)
        .map((msg, index) => ({
          id: msg.id,
          content: msg.content,
          position: generateShardPosition(index),
          createdAt: new Date(msg.sent_at)
        }));
      setMessages(vaultMessages);
    } catch (error) {
      console.error('Failed to load vault messages:', error);
    }
  };

  const generateShardPosition = (index: number) => {
    const angle = (index * 137.5) * (Math.PI / 180); // Golden angle
    const radius = 150 + (index % 3) * 50;
    return {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius
    };
  };

  const saveVaultMessage = async (content: string) => {
    try {
      const result = await saveMessage('vault-star', 'star', content, 0, true);
      if (result.success && result.messageId) {
        const newVaultMessage: VaultMessage = {
          id: result.messageId,
          content,
          position: generateShardPosition(messages.length),
          createdAt: new Date()
        };
        setMessages(prev => [...prev, newVaultMessage]);
      }
    } catch (error) {
      console.error('Failed to save vault message:', error);
    }
  };

  const handleAddMessage = () => {
    if (newMessage.trim()) {
      saveVaultMessage(newMessage);
      setNewMessage('');
    }
  };

  const handleShardClick = (message: VaultMessage) => {
    setSelectedMessage(message);
  };

  const handleShardDragStart = (messageId: string) => {
    setDraggingShard(messageId);
  };

  const handleShardDragEnd = () => {
    if (draggingShard) {
      setDraggingShard(null);
      setShowReleaseText(false);
      if (releaseTimerRef.current) {
        clearTimeout(releaseTimerRef.current);
      }
    }
  };

  const handleEdgeHover = (messageId: string) => {
    if (draggingShard === messageId) {
      setShowReleaseText(true);
      
      // Start 2-second hold timer
      releaseTimerRef.current = window.setTimeout(() => {
        releaseShard(messageId);
      }, 2000);
    }
  };

  const handleEdgeLeave = () => {
    if (releaseTimerRef.current) {
      clearTimeout(releaseTimerRef.current);
    }
    setShowReleaseText(false);
  };

  const releaseShard = async (messageId: string) => {
    const message = messages.find(m => m.id === messageId);
    if (message) {
      // Trigger shard release animation
      onShardReleased(message.content, message.position);
      
      // Remove from vault messages
      setMessages(prev => prev.filter(m => m.id !== messageId));
      setSelectedMessage(null);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 bg-black"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5 }}
        >
          <div ref={vaultRef} className="relative w-full h-full overflow-hidden">
            {/* Exit hint */}
            <div className="absolute top-4 right-4 text-white/20 text-sm">
              Press ESC to exit vault
            </div>

            {/* Auto-save indicator */}
            <AnimatePresence>
              {autoSaveIndicator && (
                <motion.div
                  className="absolute top-4 left-4 text-green-400 text-sm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  Vault saved
                </motion.div>
              )}
            </AnimatePresence>

            {/* Message input */}
            <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
              <div className="flex items-center gap-4">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Write your vault message..."
                  className="bg-transparent border-none outline-none text-white placeholder-white/30 text-lg w-80"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleAddMessage();
                    }
                  }}
                />
                <button
                  onClick={handleAddMessage}
                  className="text-white/40 hover:text-white transition-colors"
                >
                  <Plus size={20} />
                </button>
              </div>
            </div>

            {/* Frozen light shards */}
            <div className="absolute inset-0 flex items-center justify-center">
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  className="absolute cursor-pointer"
                  style={{
                    left: '50%',
                    top: '50%',
                    transform: `translate(calc(-50% + ${message.position.x}px), calc(-50% + ${message.position.y}px))`
                  }}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ 
                    scale: 1, 
                    opacity: 0.8,
                    rotate: Math.random() * 360
                  }}
                  transition={{ duration: 0.8, delay: Math.random() * 0.5 }}
                  whileHover={{ scale: 1.1, opacity: 1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleShardClick(message)}
                  draggable
                  onDragStart={() => handleShardDragStart(message.id)}
                  onDragEnd={handleShardDragEnd}
                >
                  <div className="relative">
                    {/* Shard shape */}
                    <div className="w-4 h-12 bg-gradient-to-b from-white/40 to-white/10 transform rotate-45 shadow-lg shadow-white/20" />
                    
                    {/* Inner glow */}
                    <div className="absolute inset-0 w-4 h-12 bg-gradient-to-b from-white/20 to-transparent transform rotate-45" />
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Edge release zones */}
            <div className="absolute inset-0 pointer-events-none">
              {/* Top edge */}
              <div 
                className="absolute top-0 left-0 right-0 h-16 pointer-events-auto"
                onMouseEnter={() => handleEdgeHover(draggingShard!)}
                onMouseLeave={handleEdgeLeave}
              />
              {/* Bottom edge */}
              <div 
                className="absolute bottom-0 left-0 right-0 h-16 pointer-events-auto"
                onMouseEnter={() => handleEdgeHover(draggingShard!)}
                onMouseLeave={handleEdgeLeave}
              />
              {/* Left edge */}
              <div 
                className="absolute top-0 left-0 w-16 h-full pointer-events-auto"
                onMouseEnter={() => handleEdgeHover(draggingShard!)}
                onMouseLeave={handleEdgeLeave}
              />
              {/* Right edge */}
              <div 
                className="absolute top-0 right-0 w-16 h-full pointer-events-auto"
                onMouseEnter={() => handleEdgeHover(draggingShard!)}
                onMouseLeave={handleEdgeLeave}
              />
            </div>

            {/* Release text */}
            <AnimatePresence>
              {showReleaseText && (
                <motion.div
                  className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white text-center pointer-events-none"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <p className="text-lg font-light mb-2">This cannot return.</p>
                  <p className="text-sm text-white/60">Hold for 2 seconds to release</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Selected message modal */}
            <AnimatePresence>
              {selectedMessage && (
                <motion.div
                  className="absolute inset-0 flex items-center justify-center bg-black/80 pointer-events-auto"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setSelectedMessage(null)}
                >
                  <motion.div
                    className="bg-black/50 border border-white/20 rounded-lg p-8 max-w-lg"
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <p className="text-white text-lg leading-relaxed">
                      {selectedMessage.content}
                    </p>
                    <p className="text-white/40 text-sm mt-4">
                      {selectedMessage.createdAt.toLocaleDateString()}
                    </p>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
