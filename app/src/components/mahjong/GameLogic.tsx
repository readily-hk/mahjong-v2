// Mahjong game logic utilities

export const TILE_TYPES = {
    // Dots (筒子) - 36 tiles
    DOTS: Array.from({length: 9}, (_, i) => `dots_${i + 1}`),
    // Bamboo (条子) - 36 tiles  
    BAMBOO: Array.from({length: 9}, (_, i) => `bamboo_${i + 1}`),
    // Characters (万字) - 36 tiles
    CHARS: Array.from({length: 9}, (_, i) => `chars_${i + 1}`),
    // Winds (风牌) - 16 tiles
    WINDS: ['wind_east', 'wind_south', 'wind_west', 'wind_north'],
    // Dragons (三元牌) - 12 tiles
    DRAGONS: ['dragon_red', 'dragon_green', 'dragon_white']
  };
  
  export function createFullDeck() {
    const deck = [];
    
    // Add numbered tiles (4 of each)
    [...TILE_TYPES.DOTS, ...TILE_TYPES.BAMBOO, ...TILE_TYPES.CHARS].forEach(tile => {
      for (let i = 0; i < 4; i++) {
        deck.push(tile);
      }
    });
    
    // Add wind tiles (4 of each)
    TILE_TYPES.WINDS.forEach(tile => {
      for (let i = 0; i < 4; i++) {
        deck.push(tile);
      }
    });
    
    // Add dragon tiles (4 of each)
    TILE_TYPES.DRAGONS.forEach(tile => {
      for (let i = 0; i < 4; i++) {
        deck.push(tile);
      }
    });
    
    return shuffleDeck(deck);
  }
  
  export function shuffleDeck(deck) {
    const shuffled = [...deck];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
  
  export function dealInitialHands(deck) {
    const hands = [[], [], [], []];
    let deckIndex = 0;
    
    // Deal 13 tiles to each player
    for (let round = 0; round < 13; round++) {
      for (let player = 0; player < 4; player++) {
        hands[player].push(deck[deckIndex++]);
      }
    }
    
    return { hands, remainingDeck: deck.slice(deckIndex) };
  }
  
  export function sortHand(hand) {
    const tileOrder = {
      // Characters
      chars_1: 1, chars_2: 2, chars_3: 3, chars_4: 4, chars_5: 5,
      chars_6: 6, chars_7: 7, chars_8: 8, chars_9: 9,
      // Bamboo
      bamboo_1: 11, bamboo_2: 12, bamboo_3: 13, bamboo_4: 14, bamboo_5: 15,
      bamboo_6: 16, bamboo_7: 17, bamboo_8: 18, bamboo_9: 19,
      // Dots
      dots_1: 21, dots_2: 22, dots_3: 23, dots_4: 24, dots_5: 25,
      dots_6: 26, dots_7: 27, dots_8: 28, dots_9: 29,
      // Winds
      wind_east: 31, wind_south: 32, wind_west: 33, wind_north: 34,
      // Dragons
      dragon_red: 35, dragon_green: 36, dragon_white: 37
    };
    
    return [...hand].sort((a, b) => (tileOrder[a] || 0) - (tileOrder[b] || 0));
  }
  
  export function cpuChooseDiscard(hand) {
    // Simple AI: discard honor tiles first, then isolated tiles
    const sortedHand = [...hand];
    
    // Priority: Dragons, then Winds, then isolated number tiles
    const priorities = [
      (tile) => tile.includes('dragon'),
      (tile) => tile.includes('wind'),
      (tile) => {
        // Check if tile is isolated (no adjacent tiles)
        const tileNum = parseInt(tile.split('_')[1]);
        const tileType = tile.split('_')[0];
        if (isNaN(tileNum)) return false;
        
        const hasAdjacent = sortedHand.some(t => {
          const num = parseInt(t.split('_')[1]);
          const type = t.split('_')[0];
          return type === tileType && Math.abs(num - tileNum) === 1;
        });
        return !hasAdjacent;
      }
    ];
    
    for (let priority of priorities) {
      const tile = sortedHand.find(priority);
      if (tile) return tile;
    }
    
    // Default: return first tile
    return sortedHand[0];
  }
  
  export function checkWinCondition(hand) {
    // Simplified win condition: 4 sets + 1 pair
    // This is a basic implementation
    const tileCounts = {};
    hand.forEach(tile => {
      tileCounts[tile] = (tileCounts[tile] || 0) + 1;
    });
    
    let pairs = 0;
    let triplets = 0;
    
    Object.values(tileCounts).forEach(count => {
      if (count >= 2) pairs += Math.floor(count / 2);
      if (count >= 3) triplets += Math.floor(count / 3);
    });
    
    // Basic winning condition: at least 4 triplets and 1 pair
    return triplets >= 4 && pairs >= 1;
  }
  
  // New functions for chow, pong, kong detection
  export function canPong(hand, discardedTile) {
    const count = hand.filter(tile => tile === discardedTile).length;
    return count >= 2;
  }
  
  export function canKong(hand, discardedTile) {
    const count = hand.filter(tile => tile === discardedTile).length;
    return count >= 3;
  }
  
  export function canChow(hand, discardedTile) {
    // Can only chow from the previous player (left player)
    const [suit, numStr] = discardedTile.split('_');
    const num = parseInt(numStr);
    
    // Only numbered tiles can form chows
    if (isNaN(num) || !['dots', 'bamboo', 'chars'].includes(suit)) {
      return [];
    }
    
    const possibleChows = [];
    
    // Check for sequences: ABC (where B is the discarded tile)
    if (num >= 2 && num <= 8) {
      const tile1 = `${suit}_${num - 1}`;
      const tile2 = `${suit}_${num + 1}`;
      if (hand.includes(tile1) && hand.includes(tile2)) {
        possibleChows.push([tile1, discardedTile, tile2]);
      }
    }
    
    // Check for sequences: BAC (where A is the discarded tile)
    if (num >= 1 && num <= 7) {
      const tile1 = `${suit}_${num + 1}`;
      const tile2 = `${suit}_${num + 2}`;
      if (hand.includes(tile1) && hand.includes(tile2)) {
        possibleChows.push([discardedTile, tile1, tile2]);
      }
    }
    
    // Check for sequences: CBA (where C is the discarded tile)
    if (num >= 3 && num <= 9) {
      const tile1 = `${suit}_${num - 2}`;
      const tile2 = `${suit}_${num - 1}`;
      if (hand.includes(tile1) && hand.includes(tile2)) {
        possibleChows.push([tile1, tile2, discardedTile]);
      }
    }
    
    return possibleChows;
  }
  
  export function getAvailableActions(hand, discardedTile, fromPreviousPlayer) {
    const actions = [];
    
    if (canKong(hand, discardedTile)) {
      actions.push({ type: 'kong', priority: 3 });
    }
    
    if (canPong(hand, discardedTile)) {
      actions.push({ type: 'pong', priority: 2 });
    }
    
    const chowOptions = canChow(hand, discardedTile);
    if (chowOptions.length > 0) {
      // Check if any chow would result in a winning hand (食胡)
      let canChowToWin = false;
      for (const chowTiles of chowOptions) {
        // Simulate the chow: remove tiles from hand and add the meld
        const testHand = [...hand];
        chowTiles.forEach(tile => {
          if (tile !== discardedTile) {
            const index = testHand.indexOf(tile);
            if (index > -1) testHand.splice(index, 1);
          }
        });
        
        // Check if this would result in a win
        if (checkWinCondition(testHand)) {
          canChowToWin = true;
          break;
        }
      }
      
      // Allow chow if: from previous player (上) OR would result in win (食胡)
      if (fromPreviousPlayer || canChowToWin) {
        actions.push({ 
          type: 'chow', 
          priority: canChowToWin ? 4 : 1, // Higher priority for winning chow
          options: chowOptions,
          isWinningChow: canChowToWin
        });
      }
    }
    
    return actions.sort((a, b) => b.priority - a.priority);
  }