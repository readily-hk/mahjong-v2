import React from 'react';
import { motion } from 'framer-motion';

const tileInfo = {
  // Dots (筒子)
  'dots_1': { char: '🀙', color: 'text-blue-700' },
  'dots_2': { char: '🀚', color: 'text-blue-700' },
  'dots_3': { char: '🀛', color: 'text-blue-700' },
  'dots_4': { char: '🀜', color: 'text-blue-700' },
  'dots_5': { char: '🀝', color: 'text-red-700' },
  'dots_6': { char: '🀞', color: 'text-blue-700' },
  'dots_7': { char: '🀟', color: 'text-blue-700' },
  'dots_8': { char: '🀠', color: 'text-blue-700' },
  'dots_9': { char: '🀡', color: 'text-blue-700' },
  // Bamboo (条子)
  'bamboo_1': { char: '🀐', color: 'text-green-800' },
  'bamboo_2': { char: '🀑', color: 'text-green-800' },
  'bamboo_3': { char: '🀒', color: 'text-green-800' },
  'bamboo_4': { char: '🀓', color: 'text-green-800' },
  'bamboo_5': { char: '🀔', color: 'text-red-700' },
  'bamboo_6': { char: '🀕', color: 'text-green-800' },
  'bamboo_7': { char: '🀖', color: 'text-green-800' },
  'bamboo_8': { char: '🀗', color: 'text-green-800' },
  'bamboo_9': { char: '🀘', color: 'text-green-800' },
  // Characters (万字)
  'chars_1': { char: '🀇', color: 'text-slate-800' },
  'chars_2': { char: '🀈', color: 'text-slate-800' },
  'chars_3': { char: '🀉', color: 'text-slate-800' },
  'chars_4': { char: '🀊', color: 'text-slate-800' },
  'chars_5': { char: '🀋', color: 'text-red-700' },
  'chars_6': { char: '🀌', color: 'text-slate-800' },
  'chars_7': { char: '🀍', color: 'text-slate-800' },
  'chars_8': { char: '🀎', color: 'text-slate-800' },
  'chars_9': { char: '🀏', color: 'text-slate-800' },
  // Winds (风牌)
  'wind_east': { char: '🀀', color: 'text-slate-800' },
  'wind_south': { char: '🀁', color: 'text-slate-800' },
  'wind_west': { char: '🀂', color: 'text-slate-800' },
  'wind_north': { char: '🀃', color: 'text-slate-800' },
  // Dragons (三元牌)
  'dragon_red': { char: '🀄', color: 'text-red-700' },
  'dragon_green': { char: '🀅', color: 'text-green-800' },
  'dragon_white': { char: '🀆', color: 'text-slate-800' }
};

export default function MahjongTile({
  tile,
  size = 'normal',
  faceUp = true,
  onClick,
  selected = false,
  disabled = false,
  className = ''
}) {
  const sizeClasses = {
    small: 'w-8 h-11 text-lg md:w-10 md:h-14 md:text-xl',
    normal: 'w-10 h-14 text-xl md:w-14 md:h-20 md:text-3xl',
    large: 'w-14 h-20 text-2xl md:w-18 md:h-24 md:text-4xl'
  };

  const iconSizeClasses = {
    small: 'text-xl md:text-2xl',
    normal: 'text-3xl md:text-4xl',
    large: 'text-4xl md:text-5xl'
  };

  const commonClasses = `
    ${sizeClasses[size]}
    rounded-lg
    flex items-center justify-center
    shadow-xl border border-gray-300
    transition-all duration-300
    select-none
    relative
    transform-gpu
    ${className}
  `;

  if (!faceUp) {
    return (
      <div
        className={`
          ${commonClasses}
          bg-gradient-to-br from-emerald-600 to-emerald-700
          border-emerald-800
          cursor-pointer
          hover:shadow-2xl
        `}
        onClick={disabled ? undefined : onClick}
      >
        <div className="absolute inset-1 bg-gradient-to-br from-emerald-500/30 to-transparent rounded-md"></div>
        <div className="text-emerald-200 font-bold text-xs">麻</div>
      </div>
    );
  }

  const tileData = tileInfo[tile] || { char: '🀫', color: 'text-slate-800' };

  return (
    <motion.div
      whileHover={!disabled ? { 
        y: -3, 
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.1)',
        scale: 1.02
      } : {}}
      whileTap={!disabled ? { scale: 0.98 } : {}}
      className={`
        ${commonClasses}
        bg-white
        border-2
        ${selected ? 'border-amber-400 -translate-y-2 md:-translate-y-4 ring-2 ring-amber-400 shadow-amber-200' : 'border-gray-300 hover:border-gray-400'}
        cursor-${disabled ? 'not-allowed' : 'pointer'}
      `}
      onClick={disabled ? undefined : onClick}
    >
      {/* Inner white background with slight shadow for depth */}
      <div className="absolute inset-1 bg-white rounded-md shadow-inner"></div>
      
      {/* Tile content */}
      <div className={`
        font-black relative z-10 ${tileData.color} 
        ${iconSizeClasses[size]}
        drop-shadow-sm
        filter contrast-125
      `}>
        {tileData.char}
      </div>
      
      {/* Subtle inner border for premium look */}
      <div className="absolute inset-2 border border-gray-100 rounded-sm pointer-events-none"></div>
    </motion.div>
  );
}