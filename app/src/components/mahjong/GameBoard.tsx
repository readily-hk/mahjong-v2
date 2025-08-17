import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PlayerHand from './PlayerHand';
import MahjongTile from './MahjongTile';

export default function GameBoard({
  gameState,
  onTileClick,
  selectedTile,
  onDiscardTile,
  lastDiscard
}) {
  const { playerHands, currentTurn, discardedTiles, wallTiles, playerMelds } = gameState;

  return (
    <div className="relative w-full h-full bg-emerald-900 rounded-lg md:rounded-3xl shadow-2xl overflow-hidden p-1 md:p-4">
      {/* Table Felt Texture */}
      <div 
        className="absolute inset-0 bg-emerald-800 opacity-80" 
        style={{backgroundImage: "url('https://www.transparenttextures.com/patterns/felt.png')"}}
      ></div>
      <div className="absolute inset-0 bg-gradient-radial from-emerald-900/10 via-emerald-900/50 to-emerald-900/90"></div>

      {/* Center area */}
      <div className="absolute inset-0 flex items-center justify-center z-0">
        <div className="relative w-32 h-32 md:w-80 md:h-80 bg-emerald-800/50 rounded-lg md:rounded-2xl border-2 md:border-4 border-emerald-700/50 flex flex-wrap items-start justify-center p-1 md:p-2 gap-1 overflow-y-auto">
           {/* Wall visualization */}
           <div className="absolute -inset-4 md:-inset-12 border-2 md:border-4 border-teal-800/50 rounded-2xl md:rounded-3xl pointer-events-none">
            <div className="text-xs absolute -top-5 left-1/2 -translate-x-1/2 text-teal-400">牌牆: {wallTiles.length}</div>
           </div>

           <AnimatePresence>
            {discardedTiles.map((tile, index) => (
              <motion.div
                key={`${tile}-${index}`}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.05 * index }}
              >
                <MahjongTile tile={tile} size="small" disabled />
              </motion.div>
            ))}
           </AnimatePresence>
        </div>
      </div>
      
      {/* Player Hand Areas - Increased height for human player */}
      {/* Bottom (Human) - Much more space to accommodate melds */}
      <div className="absolute bottom-1 md:bottom-2 left-0 right-0 h-40 md:h-52 px-2 md:px-4 z-20 overflow-visible">
        <PlayerHand 
          player={0} 
          hand={playerHands[0] || []} 
          melds={playerMelds?.[0] || []}
          isCurrentPlayer={currentTurn === 0} 
          isHuman={true} 
          onTileClick={onTileClick} 
          selectedTile={selectedTile} 
          position="bottom"
        />
      </div>

      {/* Top (CPU) */}
      <div className="absolute top-1 md:top-2 left-0 right-0 h-16 md:h-28 z-10">
        <PlayerHand 
          player={2} 
          hand={playerHands[2] || []} 
          melds={playerMelds?.[2] || []}
          isCurrentPlayer={currentTurn === 2} 
          position="top"
        />
      </div>
      
      {/* Left (CPU) */}
      <div className="absolute left-1 md:left-2 top-0 bottom-0 w-16 md:w-28 z-10">
        <PlayerHand 
          player={3} 
          hand={playerHands[3] || []} 
          melds={playerMelds?.[3] || []}
          isCurrentPlayer={currentTurn === 3} 
          position="left"
        />
      </div>
      
      {/* Right (CPU) */}
      <div className="absolute right-1 md:right-2 top-0 bottom-0 w-16 md:w-28 z-10">
        <PlayerHand 
          player={1} 
          hand={playerHands[1] || []} 
          melds={playerMelds?.[1] || []}
          isCurrentPlayer={currentTurn === 1} 
          position="right"
        />
      </div>

      {/* Action Buttons - Moved up to avoid overlap with increased player area */}
      {currentTurn === 0 && selectedTile !== null && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute bottom-44 md:bottom-56 left-1/2 -translate-x-1/2 z-30"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onDiscardTile}
            className="px-4 md:px-8 py-2 md:py-3 bg-gradient-to-br from-amber-500 to-amber-600 text-white rounded-full font-bold shadow-lg text-base md:text-lg border-2 border-amber-300"
          >
            打牌
          </motion.button>
        </motion.div>
      )}
    </div>
  );
}