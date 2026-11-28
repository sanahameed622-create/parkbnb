import React from 'react';
import { Sparkles, MessageCircle } from 'lucide-react';

interface FloatingAIWidgetProps {
  onOpen: () => void;
}

export const FloatingAIWidget: React.FC<FloatingAIWidgetProps> = ({ onOpen }) => {
  return (
    <div className="fixed bottom-6 right-6 z-40 flex items-center">
      <button
        onClick={onOpen}
        className="group relative flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-bold text-xs sm:text-sm shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 border-2 border-white/20"
        title="Ask Parkbnb AI for instant parking spots anytime"
      >
        <span className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75" />
          <span className="relative inline-flex rounded-full h-3 w-3 bg-white" />
        </span>
        <Sparkles className="w-4 h-4 text-emerald-200 group-hover:rotate-12 transition-transform" />
        <span className="tracking-wide">Need Parking? Ask AI</span>
        <div className="hidden md:flex items-center justify-center w-5 h-5 rounded-full bg-white/20 text-white text-[10px]">
          💬
        </div>
      </button>
    </div>
  );
};
