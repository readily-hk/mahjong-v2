
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import GameBoard from '../components/mahjong/GameBoard';
import ActionDialog from '../components/mahjong/ActionDialog';
import {
  createFullDeck,
  dealInitialHands,
  sortHand,
  cpuChooseDiscard,
  checkWinCondition,
  getAvailableActions,
  canChow,
  canPong,
  canKong
} from '../components/mahjong/GameLogic';
import { Confetti } from '../components/mahjong/Confetti';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RotateCcw, Trophy, Clock } from 'lucide-react';

export default function MahjongGame() {
  const [gameState, setGameState] = useState({
    phase: 'setup' as 'setup' | 'playing' | 'finished',
    currentTurn: 0,
    playerHands: [[], [], [], []] as string[][],
    wallTiles: [] as string[],
    discardedTiles: [] as string[],
    winner: null as number | null,
    scores: [0, 0, 0, 0],
    gameStartTime: null as number | null,
    playerMelds: [[], [], [], []] as Array<Array<{type: string, tiles: string[]}>>
  });

  const [selectedTile, setSelectedTile] = useState<number | null>(null);
  const [lastDiscard, setLastDiscard] = useState<{tile: string, player: number} | null>(null);
  const [pendingAction, setPendingAction] = useState<{actions: any[], discardedTile: string, discardingPlayer: number} | null>(null); // For action dialog
  const [gameStats, setGameStats] = useState({
    gamesPlayed: 0,
    wins: 0,
    totalTime: 0
  });

  const initializeGame = useCallback(() => {
    const fullDeck = createFullDeck();
    const { hands, remainingDeck } = dealInitialHands(fullDeck);

    // Sort hands
    hands[0] = sortHand(hands[0]);
    hands[1] = sortHand(hands[1]);
    hands[2] = sortHand(hands[2]);
    hands[3] = sortHand(hands[3]);

    // Human player draws the first tile
    if (remainingDeck.length > 0) {
      hands[0].push(remainingDeck[0]);
      hands[0] = sortHand(hands[0]);
    }

    setGameState({
      phase: 'playing',
      currentTurn: 0,
      playerHands: hands,
      wallTiles: remainingDeck.slice(1),
      discardedTiles: [],
      winner: null,
      scores: [0, 0, 0, 0],
      gameStartTime: Date.now(),
      playerMelds: [[], [], [], []]
    });
    setSelectedTile(null);
    setLastDiscard(null);
    setPendingAction(null);
  }, []);

  const endGame = useCallback((winner) => {
    const gameTime = Date.now() - gameState.gameStartTime;
    setGameState(prev => ({
      ...prev,
      phase: 'finished',
      winner
    }));
    
    setGameStats(prev => ({
      gamesPlayed: prev.gamesPlayed + 1,
      wins: winner === 0 ? prev.wins + 1 : prev.wins,
      totalTime: prev.totalTime + gameTime
    }));
  }, [gameState.gameStartTime]);

  const handleTileClick = useCallback((tile, index) => {
    // Allow discarding if it's player's turn, game is playing, and hand size is 14 (normal draw) or 11 (after meld)
    const isValidHandLength = gameState.playerHands[0].length === 14 || gameState.playerHands[0].length === 11;
    if (gameState.currentTurn !== 0 || gameState.phase !== 'playing' || !isValidHandLength) return;
    setSelectedTile(selectedTile === index ? null : index);
  }, [gameState.currentTurn, gameState.phase, selectedTile, gameState.playerHands]);

  const handleDiscardTile = useCallback(() => {
    // This function is for the human player discarding.
    // We assume CPUs do not yet have logic to claim a human's discard.
    if (selectedTile === null || gameState.currentTurn !== 0) return;

    const newHands = [...gameState.playerHands];
    const discardedTileValue = newHands[0][selectedTile];
    
    setLastDiscard({ tile: discardedTileValue, player: 0 });
    
    newHands[0].splice(selectedTile, 1);
    setSelectedTile(null);

    setTimeout(() => {
      setGameState(prev => ({
        ...prev,
        playerHands: newHands,
        discardedTiles: [...prev.discardedTiles, discardedTileValue],
        currentTurn: (prev.currentTurn + 1) % 4
      }));

      if (checkWinCondition(newHands[0])) {
        endGame(0);
      }
    }, 400);
  }, [selectedTile, gameState, endGame]);

  const handleAction = useCallback((actionType, chowTiles = null) => {
    console.log('🎯 Human Action Triggered:', {
      actionType,
      chowTiles,
      pendingAction: !!pendingAction,
      discardedTile: pendingAction?.discardedTile,
      humanHandSizeBefore: gameState.playerHands[0]?.length
    });

    if (!pendingAction) {
      console.log('❌ No pending action available');
      return;
    }
    
    const { discardedTile, discardingPlayer } = pendingAction;
    const newHands = [...gameState.playerHands];
    const newMelds = [...gameState.playerMelds];
    
    if (actionType === 'chow' && chowTiles) {
      console.log('🍜 Processing Chow:', { chowTiles, discardedTile });
      // Remove the two tiles from hand that match the chow (excluding discarded tile)
      chowTiles.forEach((tile: string) => {
        if (tile !== discardedTile) {
          const index = newHands[0].indexOf(tile);
          if (index > -1) {
            console.log('🗑️ Removing chow tile from hand:', tile);
            newHands[0].splice(index, 1);
          }
        }
      });
      // Don't add discarded tile to hand, it goes directly to meld
      newMelds[0].push({ type: 'chow', tiles: chowTiles.sort() });
      console.log('✅ Chow completed, hand size now:', newHands[0].length);
    } else if (actionType === 'pong') {
      console.log('🤜 Processing Pong:', { discardedTile });
      // Remove two matching tiles from hand
      for (let i = 0; i < 2; i++) {
        const index = newHands[0].indexOf(discardedTile);
        if (index > -1) {
          console.log(`🗑️ Removing pong tile ${i+1}/2:`, discardedTile);
          newHands[0].splice(index, 1);
        }
      }
      // Don't add discarded tile to hand, it goes directly to meld
      newMelds[0].push({ type: 'pong', tiles: [discardedTile, discardedTile, discardedTile] });
      console.log('✅ Pong completed, hand size now:', newHands[0].length);
    } else if (actionType === 'kong') {
      console.log('🀄 Processing Kong:', { discardedTile });
      // Remove three matching tiles from hand
      for (let i = 0; i < 3; i++) {
        const index = newHands[0].indexOf(discardedTile);
        if (index > -1) {
          console.log(`🗑️ Removing kong tile ${i+1}/3:`, discardedTile);
          newHands[0].splice(index, 1);
        }
      }
      // Don't add discarded tile to hand, it goes directly to meld
      newMelds[0].push({ type: 'kong', tiles: [discardedTile, discardedTile, discardedTile, discardedTile] });
      
      // For kong, player draws an extra tile from the wall
      if (gameState.wallTiles.length > 0) {
        console.log('🎴 Kong bonus draw:', gameState.wallTiles[0]);
        newHands[0].push(gameState.wallTiles[0]);
      }
      console.log('✅ Kong completed, hand size now:', newHands[0].length);
    }
    
    newHands[0] = sortHand(newHands[0]);
    
    // CRITICAL FIX: Set current turn to 0 and clear pending action
    setGameState(prev => ({
      ...prev,
      playerHands: newHands,
      playerMelds: newMelds,
      currentTurn: 0, // Human player's turn to discard
      wallTiles: actionType === 'kong' && prev.wallTiles.length > 0 ? prev.wallTiles.slice(1) : prev.wallTiles
      // The discarded tile is NOT added to discard pile yet - it was claimed
    }));
    
    // Clear pending action and selection
    setPendingAction(null);
    setSelectedTile(null);
  }, [pendingAction, gameState]);

  const handleSkipAction = useCallback(() => {
    if (!pendingAction) return;
    
    const { discardedTile, discardingPlayer } = pendingAction;

    setGameState(prev => ({
      ...prev,
      // The turn proceeds to the player AFTER the one who discarded.
      currentTurn: (discardingPlayer + 1) % 4,
      // The tile is now officially in the discard pile.
      discardedTiles: [...prev.discardedTiles, discardedTile]
    }));
    
    setPendingAction(null);
  }, [pendingAction]);

  const processCPUTurn = useCallback(() => {
    console.log('🤖 CPU Turn Processing:', {
      currentTurn: gameState.currentTurn,
      phase: gameState.phase,
      wallTiles: gameState.wallTiles.length,
      isHumanTurn: gameState.currentTurn === 0
    });

    if (gameState.currentTurn === 0 || gameState.phase !== 'playing' || gameState.wallTiles.length === 0) {
      console.log('🚫 CPU Turn Blocked:', {
        isHumanTurn: gameState.currentTurn === 0,
        wrongPhase: gameState.phase !== 'playing',
        noWallTiles: gameState.wallTiles.length === 0
      });
      return;
    }

    const currentPlayer = gameState.currentTurn;
    const newHands = [...gameState.playerHands];
    
    console.log(`🎴 CPU Player ${currentPlayer} Drawing:`, {
      handSizeBefore: newHands[currentPlayer].length,
      nextTile: gameState.wallTiles[0]
    });
    
    // CPU draws a tile.
    newHands[currentPlayer].push(gameState.wallTiles[0]);
    newHands[currentPlayer] = sortHand(newHands[currentPlayer]);
    const newWall = gameState.wallTiles.slice(1);

    // Check for win after drawing.
    if (checkWinCondition(newHands[currentPlayer])) {
      console.log(`🏆 CPU Player ${currentPlayer} Won!`);
      setTimeout(() => {
        setGameState(prev => ({ ...prev, playerHands: newHands, wallTiles: newWall }));
        endGame(currentPlayer);
      }, 800);
      return;
    }
    
    const discardTileValue = cpuChooseDiscard(newHands[currentPlayer]);
    console.log(`🗑️ CPU Player ${currentPlayer} Discarding:`, discardTileValue);
    setLastDiscard({ tile: discardTileValue, player: currentPlayer });

    setTimeout(() => {
      const tileIndex = newHands[currentPlayer].indexOf(discardTileValue);
      if (tileIndex > -1) newHands[currentPlayer].splice(tileIndex, 1);

      // CRITICAL CHANGE: After ANY CPU discard, check for actions for the human player.
      const fromPreviousPlayer = currentPlayer === 3; // Chow is only possible from previous player (player 3)
      const actions = getAvailableActions(newHands[0], discardTileValue, true); // Allow chow from any player

      console.log('🎯 Checking Human Actions After CPU Discard:', {
        cpuPlayer: currentPlayer,
        discardedTile: discardTileValue,
        humanHandSize: newHands[0].length,
        availableActions: actions.map(a => a.type),
        fromPreviousPlayer
      });

      if (actions.length > 0) {
        // Human can act. Pause the game, update state, and show the dialog.
        console.log('⏸️ Pausing for Human Action:', actions.map(a => a.type));
        setGameState(prev => ({
          ...prev,
          playerHands: newHands,
          wallTiles: newWall,
          // currentTurn does NOT change yet, we wait for the human's decision.
        }));
        setPendingAction({
          actions,
          discardedTile: discardTileValue,
          discardingPlayer: currentPlayer
        });
      } else {
        // No actions available. Proceed to the next player's turn.
        const nextTurn = (currentPlayer + 1) % 4;
        console.log('➡️ No Actions, Next Turn:', {
          from: currentPlayer,
          to: nextTurn,
          isHumanNext: nextTurn === 0
        });
        setGameState(prev => ({
          ...prev,
          playerHands: newHands,
          wallTiles: newWall,
          discardedTiles: [...prev.discardedTiles, discardTileValue],
          currentTurn: nextTurn
        }));
      }
    }, 800); // Delay for discard animation
  }, [gameState, endGame]);

  // When it becomes human player's turn, draw a tile automatically
  useEffect(() => {
    console.log('👤 Human Turn Effect:', {
      currentTurn: gameState.currentTurn,
      phase: gameState.phase,
      wallTiles: gameState.wallTiles.length,
      humanHandSize: gameState.playerHands[0]?.length,
      pendingAction: !!pendingAction,
      isHumanTurn: gameState.currentTurn === 0,
      shouldDraw: gameState.currentTurn === 0 && gameState.phase === 'playing' && gameState.wallTiles.length > 0
    });

    if (gameState.currentTurn === 0 && gameState.phase === 'playing' && gameState.wallTiles.length > 0) {
      const humanHand = gameState.playerHands[0] || [];
      const humanMelds = gameState.playerMelds[0] || [];
      
      // Calculate expected hand size based on meld types
      let expectedHandSize = 13;
      let hasKongs = false;
      
      humanMelds.forEach(meld => {
        if (meld.type === 'kong') {
          expectedHandSize -= 3; // Kong removes 3 tiles from hand (4th is claimed)
          hasKongs = true; // Track if player has any kongs
        } else {
          expectedHandSize -= meld.tiles.length; // Chow/Pong remove all tiles from hand
        }
      });
      
      // Kong logic: After kong action, you have 11 tiles and should discard (no draw)
      // On subsequent turns, you have 10 tiles and should draw to 11, then discard to 10
      // So draw when you have exactly expectedHandSize (10 after kong), skip when you have expectedHandSize+1 (11 after kong action)
      const shouldDraw = humanHand.length === expectedHandSize;
      
      console.log('🎯 Human Turn Conditions:', {
        handSize: humanHand.length,
        meldCount: humanMelds.length,
        meldTypes: humanMelds.map(m => m.type),
        expectedHandSize,
        hasKongs,
        shouldDraw,
        hasPendingAction: !!pendingAction,
        willDraw: shouldDraw && !pendingAction
      });

      // Draw if hand size matches expected size (accounting for meld types) and no pending action
      if (shouldDraw && !pendingAction) { 
        console.log('🎴 Human Drawing Tile:', {
          nextTile: gameState.wallTiles[0],
          handSizeBefore: humanHand.length
        });

        const newHands = [...gameState.playerHands];
        newHands[0].push(gameState.wallTiles[0]);
        newHands[0] = sortHand(newHands[0]);
        
        setTimeout(() => {
          console.log('✅ Human Draw Complete:', {
            handSizeAfter: newHands[0].length,
            wallRemaining: gameState.wallTiles.length - 1
          });

          setGameState(prev => ({
            ...prev,
            playerHands: newHands,
            wallTiles: prev.wallTiles.slice(1)
          }));

          // Check for win condition after drawing
          if (checkWinCondition(newHands[0])) {
            console.log('🏆 Human Won After Draw!');
            endGame(0);
          }
        }, 500);
      } else {
        console.log('🚫 Human Draw Skipped:', {
          wrongHandSize: !shouldDraw,
          hasPendingAction: !!pendingAction,
          actualHandSize: humanHand.length,
          expectedHandSize,
          hasKongs
        });
      }
    }
  }, [gameState.currentTurn, gameState.phase, gameState.playerHands, gameState.wallTiles, endGame, pendingAction]);

  // Auto-process CPU turns
  useEffect(() => {
    if (gameState.currentTurn !== 0 && gameState.phase === 'playing' && !pendingAction) {
      const timer = setTimeout(processCPUTurn, 1500);
      return () => clearTimeout(timer);
    }
  }, [gameState.currentTurn, gameState.phase, processCPUTurn, pendingAction]);

  // Initialize game on mount
  useEffect(() => {
    if (gameState.phase === 'setup') {
      initializeGame();
    }
  }, [initializeGame, gameState.phase]);

  if (gameState.phase === 'setup') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-900 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center text-white"
        >
          <div className="text-4xl mb-4">🀄</div>
          <div className="text-2xl font-bold mb-2">正在準備麻將遊戲...</div>
          <div className="text-emerald-200">Loading Mahjong Game...</div>
        </motion.div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen w-full bg-slate-900 flex flex-col overflow-hidden"
      style={{
        backgroundImage: "radial-gradient(circle at top left, #1e293b, #0f172a 60%)",
        height: '100vh'
      }}
    >
      {/* Header */}
      <header className="flex-shrink-0 flex flex-wrap justify-between items-center p-2 md:p-4 gap-2">
        <h1 className="text-lg md:text-3xl font-bold text-white flex items-center gap-2 md:gap-3">
          <span className="text-amber-400">🀄</span>
          <span>廣東麻將</span>
        </h1>
        
        <div className="flex items-center gap-1 md:gap-4">
          <div className="text-center bg-slate-800/50 px-2 md:px-3 py-1 rounded-lg">
              <div className="text-xs text-amber-300">牌牆</div>
              <div className="text-white font-semibold text-sm">{gameState.wallTiles.length}</div>
          </div>
            <div className="text-center bg-slate-800/50 px-2 md:px-3 py-1 rounded-lg">
              <div className="text-xs text-green-300">勝場</div>
              <div className="text-white font-semibold text-sm">{gameStats.wins}/{gameStats.gamesPlayed}</div>
          </div>
          
          <Button 
            variant="outline" 
            size="sm"
            onClick={initializeGame}
            className="bg-slate-700 border-slate-600 text-white hover:bg-slate-600 px-2 md:px-4"
          >
            <RotateCcw className="w-4 h-4 md:mr-2" />
            <span className="hidden md:inline">新遊戲</span>
          </Button>
        </div>
      </header>

      {/* Game Board */}
      <main className="flex-1 p-1 md:p-4 overflow-hidden">
        <div className="w-full h-full">
          <GameBoard
            gameState={gameState}
            onTileClick={handleTileClick}
            selectedTile={selectedTile}
            onDiscardTile={handleDiscardTile}
            lastDiscard={lastDiscard}
          />
        </div>
      </main>

      {/* Action Dialog */}
      <AnimatePresence>
        {pendingAction && (
          <ActionDialog
            actions={pendingAction.actions}
            discardedTile={pendingAction.discardedTile}
            onAction={handleAction}
            onSkip={handleSkipAction}
          />
        )}
      </AnimatePresence>

      {/* Game Over Modal */}
      <AnimatePresence>
        {gameState.phase === 'finished' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
          >
            {gameState.winner === 0 && <Confetti />}
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 50 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 50 }}
              transition={{ type: 'spring', damping: 15, stiffness: 200 }}
            >
              <Card className="w-full max-w-sm bg-gradient-to-br from-slate-800 to-slate-900 border-amber-500 shadow-2xl shadow-amber-500/10">
                <CardHeader className="items-center text-center">
                  <Trophy className="w-16 h-16 text-amber-400 drop-shadow-lg" />
                  <CardTitle className="text-3xl font-bold text-white pt-2">
                    遊戲結束
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-center space-y-4">
                  <p className="text-xl font-bold text-amber-300">
                    {gameState.winner === 0 ? '🎉 恭喜你贏了！' : `玩家 ${gameState.winner + 1} 獲勝`}
                  </p>
                  <div className="text-slate-300 flex items-center justify-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>遊戲時長: {Math.floor((Date.now() - gameState.gameStartTime) / 1000)} 秒</span>
                  </div>
                  <Button 
                    onClick={initializeGame}
                    size="lg"
                    className="w-full bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold text-lg mt-4"
                  >
                    再來一局
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
