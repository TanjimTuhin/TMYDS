import { useState } from 'react';
import { Search, Globe, Zap, Circle, Star, Menu } from 'lucide-react';
import { motion } from 'framer-motion';

interface TopPanelProps {
  onSearch: (query: string) => void;
  onFilterSelect: (filter: string) => void;
}

const FILTERS = [
  { id: 'all', label: 'All', icon: Globe },
  { id: 'galaxy', label: 'Galaxies', icon: Star },
  { id: 'asteroid', label: 'Asteroids', icon: Circle },
  { id: 'comet', label: 'Comets', icon: Zap },
];

export const TopPanel = ({ onSearch, onFilterSelect }: TopPanelProps) => {
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const handleFilterClick = (id: string) => {
    setActiveFilter(id);
    onFilterSelect(id);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery);
  };

  return (
    <div className="fixed top-4 left-0 right-0 z-50 px-4 pointer-events-none flex flex-col items-center gap-3">
      {/* 1. Search Bar Container */}
      <motion.div 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full max-w-xl pointer-events-auto flex items-center gap-2"
      >
        <form 
          onSubmit={handleSearchSubmit}
          className="flex-1 flex items-center bg-[#1a1a1e] border border-white/20 rounded-full px-4 py-3 shadow-2xl backdrop-blur-md transition-colors hover:bg-[#25252a] hover:border-white/30"
        >
          {/* Hamburger Menu (Decoration) */}
          <button type="button" className="p-2 mr-1 text-white/50 hover:text-white transition-colors">
            <Menu size={20} />
          </button>

          {/* Input Field */}
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search the galaxy..."
            className="flex-1 bg-transparent border-none outline-none text-white placeholder-white/50 text-sm ml-2"
          />

          {/* Search Icon / Submit */}
          <button 
            type="submit"
            className="p-2 ml-1 text-blue-400 hover:text-blue-300 transition-colors"
          >
            <Search size={20} />
          </button>
        </form>

        {/* Profile Circle (Optional Decoration) */}
        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 border border-white/20 shadow-lg flex-shrink-0" />
      </motion.div>

      {/* 2. Filter Chips Row */}
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="flex gap-2 overflow-x-auto max-w-full pb-2 pointer-events-auto no-scrollbar"
      >
        {FILTERS.map((filter) => {
          const Icon = filter.icon;
          const isActive = activeFilter === filter.id;

          return (
            <button
              key={filter.id}
              onClick={() => handleFilterClick(filter.id)}
              className={`
                flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border transition-all whitespace-nowrap
                ${isActive 
                  ? 'bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.3)]' 
                  : 'bg-[#1a1a1e]/80 text-white/70 border-white/10 hover:bg-[#25252a] hover:border-white/30 hover:text-white'
                }
              `}
            >
              <Icon size={14} className={isActive ? 'text-black' : 'text-white/50'} />
              {filter.label}
            </button>
          );
        })}
      </motion.div>
    </div>
  );
};
