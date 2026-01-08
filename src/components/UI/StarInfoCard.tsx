import { motion, AnimatePresence } from 'framer-motion';
import type { StarData } from '../../data/starData';
import { X, ExternalLink } from 'lucide-react';

interface StarInfoCardProps {
  data: StarData | null;
  onClose: () => void;
}

export const StarInfoCard = ({ data, onClose }: StarInfoCardProps) => {
  if (!data) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="fixed bottom-8 left-8 w-[400px] z-50 text-white font-sans"
      >
        {/* Glass Container */}
        <div className="relative overflow-hidden rounded-2xl border border-white/20 bg-[#0f1014]/80 backdrop-blur-xl shadow-2xl">

          {/* Header Gradient */}
          <div className="bg-gradient-to-r from-red-900/80 to-blue-900/80 p-6 relative">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-3xl font-bold flex items-baseline gap-2">
                  {data.name}
                  {data.chineseName && (
                    <span className="text-lg opacity-60 font-normal">({data.chineseName})</span>
                  )}
                </h2>
                <p className="text-blue-200 font-mono text-sm mt-1">{data.flamsteed}</p>
              </div>
              <button
                onClick={onClose}
                className="p-1 rounded-full hover:bg-white/10 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Content Body */}
          <div className="p-6 space-y-6">

            {/* Description Section */}
            <div>
              <h3 className="text-teal-400 text-xs uppercase tracking-wider font-bold mb-2">Etymology & Lore</h3>
              <p className="text-sm text-gray-300 leading-relaxed">
                {data.description}
              </p>
            </div>

            {/* Data Table */}
            <div className="bg-black/30 rounded-lg border border-white/5 overflow-hidden">
              <TableRow label="Constellation" value={data.constellation} />
              <TableRow label="Spectral Type" value={data.spectralType} />
              <TableRow label="Mass" value={data.mass} />
              <TableRow label="Radius" value={data.radius} />
              <TableRow label="Temperature" value={data.temperature} />
              <TableRow label="Distance" value={data.distance} highlight />
            </div>

            {/* Footer / IAU Logo Mock */}
            <div className="flex justify-between items-center pt-2 border-t border-white/10">
              <div className="text-[10px] text-gray-500 flex gap-2">
                <span>IAU OFFICIAL DATA</span>
                <span>•</span>
                <span>HIP {data.id}</span>
              </div>
              <a
                href={`https://simbad.cds.unistra.fr/simbad/sim-basic?Ident=${data.name}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"
              >
                View in SIMBAD <ExternalLink size={10} />
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

// Helper sub-component for rows
const TableRow = ({ label, value, highlight = false }: { label: string, value: string, highlight?: boolean }) => (
  <div className={`flex justify-between items-center px-4 py-2 border-b border-white/5 last:border-0 ${highlight ? 'bg-white/5' : ''}`}>
    <span className="text-sm text-gray-400">{label}</span>
    <span className={`text-sm font-medium ${highlight ? 'text-white' : 'text-gray-200'}`}>{value}</span>
  </div>
);
