import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import MahjongTile from './MahjongTile';

export default function PlayerHand({
  player,
  hand,
  melds = [],
  isCurrentPlayer,
  isHuman = false,
  onTileClick,
  selectedTile,
  position = 'bottom'
}) {
  const [isFanned, setIsFanned] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const positionStyles = {
    bottom: {
      container: 'flex-col items-center w-full h-full',
      handContainer: 'flex-row justify-center items-end',
      info: 'mb-1 md:mb-2'
    },
    top: {
      container: 'flex-col items-center w-full',
      handContainer: 'flex-row-reverse justify-center',
      tileSpacing: '-space-x-2 md:-space-x-6',
      info: 'mt-1 md:mt-2 order-last'
    },
    left: {
      container: 'flex-row items-center h-full',
      handContainer: 'flex-col-reverse justify-center',
      tileSpacing: '-space-y-3 md:-space-y-8',
      info: 'mr-1 md:mr-2'
    },
    right: {
      container: 'flex-row items-center h-full',
      handContainer: 'flex-col justify-center',
      tileSpacing: '-space-y-3 md:-space-y-8',
      info: 'ml-1 md:ml-2 order-last'
    }
  };

  const style = positionStyles[position];

  const handVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.04,
      },
    },
  };

  // Auto-fan on mobile when there are too many tiles to fit
  const shouldAutoFan = isHuman && isMobile && hand.length > (isMobile ? 8 : 10);
  const effectivelyFanned = isFanned || shouldAutoFan;

  return (
    <div className={`flex ${style.container}`}>
      <div 
        className={`flex flex-col items-center ${style.info} ${isHuman ? 'cursor-pointer' : ''}`}
        onClick={() => isHuman && setIsFanned(!isFanned)}
        title={isHuman ? "點擊展開/收合手牌" : ""}
      >
        <div className={`
          w-8 h-8 md:w-12 md:h-12 rounded-full flex items-center justify-center text-sm md:text-lg font-bold
          transition-all duration-300
          ${isCurrentPlayer ? 'bg-amber-400 text-stone-800 ring-2 md:ring-4 ring-amber-200 shadow-lg' : 'bg-stone-600 text-stone-200'}
          ${isHuman && effectivelyFanned ? 'animate-pulse' : ''}
        `}>
          {isHuman ? '你' : `P${player + 1}`}
        </div>
        <div className="text-xs text-stone-300 mt-1">{hand.length}</div>
        {isHuman && isMobile && (
          <div className="text-xs text-amber-300 mt-1">
            {effectivelyFanned ? '點擊收合' : '點擊展開'}
          </div>
        )}
      </div>
      
      <div className="flex flex-col items-center gap-1 flex-1 overflow-visible">
        {/* Display melds first - more compact and positioned better */}
        {melds.length > 0 && (
          <div className="flex gap-1 md:gap-2 flex-wrap justify-center max-w-full">
            {melds.map((meld, meldIndex) => (
              <div key={meldIndex} className="flex gap-0.5 bg-slate-700/30 rounded-md p-0.5 md:p-1 items-center">
                {meld.tiles.map((tile, tileIndex) => (
                  <MahjongTile
                    key={tileIndex}
                    tile={tile}
                    size="small"
                    disabled
                    faceUp={true}
                  />
                ))}
                <div className="text-xs text-amber-300 ml-0.5 md:ml-1 self-center font-bold">
                  {meld.type === 'chow' ? '吃' : meld.type === 'pong' ? '碰' : '槓'}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Display hand tiles */}
        <motion.div
          className={`flex ${style.handContainer} ${isHuman && !effectivelyFanned ? 'gap-0.5 md:gap-2' : style.tileSpacing || ''}`}
          variants={handVariants}
          initial="hidden"
          animate="visible"
          layout
          style={{
            paddingBottom: isHuman && effectivelyFanned ? (isMobile ? '1.5rem' : '2rem') : '0',
            minHeight: isHuman && effectivelyFanned ? (isMobile ? '3rem' : '4rem') : 'auto'
          }}
        >
          {hand.map((tile, index) => {
            const totalTiles = hand.length;
            const middleIndex = (totalTiles - 1) / 2;

            // Genie effect calculations - better mobile handling
            const anglePerTile = isMobile
              ? (totalTiles > 12 ? 2.5 : 3.5)
              : (totalTiles > 12 ? 4.5 : 5.5);
            const rotation = isHuman && effectivelyFanned ? (index - middleIndex) * anglePerTile : 0;
            const arcHeight = isMobile ? 15 : 30;
            const yOffset = isHuman && effectivelyFanned
              ? -arcHeight * Math.cos((((index - middleIndex) / (totalTiles / 2)) * Math.PI) / 2)
              : 0;

            // Tighter spacing on mobile when fanned
            const marginLeft = index > 0 && isHuman && effectivelyFanned
              ? (isMobile ? '-1.2rem' : (totalTiles > 13 ? '-2rem' : '-1.8rem'))
              : '0';

            return (
              <motion.div
                key={isHuman ? `${tile}-${index}` : index}
                className="origin-bottom"
                style={{
                  marginLeft,
                  zIndex: isHuman && selectedTile === index ? 30 : (isHuman && effectivelyFanned ? 10 + index : index),
                }}
                animate={{
                  rotate: rotation,
                  y: yOffset,
                }}
                whileHover={isHuman ? {
                  y: yOffset - (isMobile ? 8 : 12),
                  zIndex: 40,
                  scale: isMobile ? 1.1 : 1.05
                } : {}}
                transition={{
                  type: "spring",
                  damping: 15,
                  stiffness: 300,
                  duration: 0.3
                }}
                layout
              >
                <MahjongTile
                  tile={tile}
                  faceUp={isHuman}
                  onClick={() => isHuman && onTileClick?.(tile, index)}
                  selected={isHuman && selectedTile === index}
                  size={isHuman ? (isMobile ? "small" : "normal") : "small"}
                />
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}