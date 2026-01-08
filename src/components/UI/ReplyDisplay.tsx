import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getStarMessages } from '../../lib/database';
import type { MessageData } from '../../lib/database';

interface ReplyDisplayProps {
  starId: string | null;
  onClose: () => void;
  position?: { x: number; y: number };
}

export const ReplyDisplay = ({ starId, onClose }: ReplyDisplayProps) => {
  const [messages, setMessages] = useState<MessageData[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (starId) {
      setLoading(true);
      getStarMessages(starId)
        .then(setMessages)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [starId]);

  if (!starId) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: 20 }}
          animate={{ y: 0 }}
          exit={{ y: 20 }}
          className="bg-black/90 backdrop-blur-md rounded-2xl p-8 max-w-md w-full mx-4 border border-white/10 pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
          style={{
            boxShadow: '0 0 40px rgba(255, 255, 255, 0.1)',
          }}
        >
          <div className="flex justify-between items-start mb-6">
            <h3 className="text-2xl font-light text-white/90">Star Messages</h3>
            <button
              onClick={onClose}
              className="text-white/50 hover:text-white/90 transition-colors text-xl"
            >
              ×
            </button>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <div className="text-white/50">Listening to the stars...</div>
            </div>
          ) : messages.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-white/50">This star is silent</div>
            </div>
          ) : (
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {messages.map((message, index) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-4 rounded-lg border ${
                    message.is_reply 
                      ? 'bg-blue-900/20 border-blue-400/30' 
                      : 'bg-white/5 border-white/10'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className={`text-xs ${
                      message.is_reply 
                        ? 'text-blue-400' 
                        : 'text-white/50'
                    }`}>
                      {message.is_reply ? 'Cosmic Reply' : 'Your Message'}
                    </span>
                    <span className="text-xs text-white/30">
                      {new Date(message.sent_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-white/80 text-sm leading-relaxed">
                    {message.content}
                  </p>
                  {message.distance && (
                    <div className="mt-2 text-xs text-white/40">
                      Distance: {message.distance}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-white/10">
            <p className="text-xs text-white/40 text-center">
              Stars remember. The cosmos replies in its own time.
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
