import React, { useState, useEffect, useCallback } from "react";
import "./GameBoard.css";

// Tile types - moved outside component to fix React Hook warning
const TILE_TYPES = {
  EMPTY: "empty",
  WALL: "wall",
  FLOOR: "floor",
  GENERATOR: "generator",
  GENERATOR_USED: "generator_used", // New type for used generators
  TARGET: "target",
  DANGER: "danger", // New red danger tile
};

// Level configurations
const LEVELS = {
  1: {
    size: 16,
    hasDanger: false,
    walls: [
      // Border walls
      [0, 0],
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
      [0, 5],
      [0, 6],
      [0, 7],
      [0, 8],
      [0, 9],
      [0, 10],
      [0, 11],
      [0, 12],
      [0, 13],
      [0, 14],
      [0, 15],
      [15, 0],
      [15, 1],
      [15, 2],
      [15, 3],
      [15, 4],
      [15, 5],
      [15, 6],
      [15, 7],
      [15, 8],
      [15, 9],
      [15, 10],
      [15, 11],
      [15, 12],
      [15, 13],
      [15, 14],
      [15, 15],
      [1, 0],
      [2, 0],
      [3, 0],
      [4, 0],
      [5, 0],
      [6, 0],
      [7, 0],
      [8, 0],
      [9, 0],
      [10, 0],
      [11, 0],
      [12, 0],
      [13, 0],
      [14, 0],
      [1, 15],
      [2, 15],
      [3, 15],
      [4, 15],
      [5, 15],
      [6, 15],
      [7, 15],
      [8, 15],
      [9, 15],
      [10, 15],
      [11, 15],
      [12, 15],
      [13, 15],
      [14, 15],

      // Strategic internal walls - creating interesting paths without overwhelming
      [4, 4],
      [4, 5],
      [4, 6],
      [4, 7],
      [4, 8],
      [4, 9],
      [4, 10],
      [4, 11],
      [11, 4],
      [11, 5],
      [11, 6],
      [11, 7],
      [11, 8],
      [11, 9],
      [11, 10],
      [11, 11],
      [4, 4],
      [5, 4],
      [6, 4],
      [7, 4],
      [8, 4],
      [9, 4],
      [10, 4],
      [11, 4],
      [4, 11],
      [5, 11],
      [6, 11],
      [7, 11],
      [8, 11],
      [9, 11],
      [10, 11],
      [11, 11],

      // Central strategic barrier - reduced size
      [7, 7],
      [8, 8],

      // Strategic bottlenecks - reduced number
      [2, 7],
      [13, 8],
      [7, 2],
      [8, 13],
    ],
    generators: [
      [1, 1], // Top-left corner
      [1, 14], // Top-right corner
      [14, 1], // Bottom-left corner
      [14, 14], // Bottom-right corner
      [3, 3], // Inner corner near top-left
      [12, 12], // Inner corner near bottom-right
      [3, 12], // Inner corner near top-right
      [12, 3], // Inner corner near bottom-left
      [6, 6], // Inner strategic position
      [9, 9], // Inner strategic position
    ],
    targets: [
      [1, 8], // Top middle
      [8, 1], // Left middle
      [8, 14], // Right middle
      [14, 8], // Bottom middle
      [3, 6], // Inner strategic
      [6, 3], // Inner strategic
      [6, 12], // Inner strategic
      [12, 6], // Inner strategic
      [9, 6], // Inner strategic
      [6, 9], // Inner strategic
      [9, 12], // Inner strategic
      [12, 9], // Inner strategic
    ],
    dangers: [],
    maxScore: 2000,
  },
};

const GameBoard = ({ gameState, setGameState }) => {
  const [board, setBoard] = useState([]);
  const [playerTurn, setPlayerTurn] = useState(true);
  const [movesUsed, setMovesUsed] = useState(0);

  // Initialize the game board
  const initializeBoard = useCallback(() => {
    const levelConfig = LEVELS[1]; // Assuming level 1 is the default for now
    const newBoard = [];

    for (let y = 0; y < levelConfig.size; y++) {
      const row = [];
      for (let x = 0; x < levelConfig.size; x++) {
        // Create walls around the edges
        if (
          x === 0 ||
          x === levelConfig.size - 1 ||
          y === 0 ||
          y === levelConfig.size - 1
        ) {
          row.push(TILE_TYPES.WALL);
        }
        // Add level-specific walls
        else if (levelConfig.walls.some(([wx, wy]) => wx === x && wy === y)) {
          row.push(TILE_TYPES.WALL);
        }
        // Add level-specific generators
        else if (
          levelConfig.generators.some(([gx, gy]) => gx === x && gy === y)
        ) {
          row.push(TILE_TYPES.GENERATOR);
        }
        // Add level-specific targets
        else if (levelConfig.targets.some(([tx, ty]) => tx === x && ty === y)) {
          row.push(TILE_TYPES.TARGET);
        }
        // Add level-specific dangers
        else if (levelConfig.dangers.some(([dx, dy]) => dx === x && dy === y)) {
          row.push(TILE_TYPES.DANGER);
        }
        // Rest is empty
        else {
          row.push(TILE_TYPES.EMPTY);
        }
      }
      newBoard.push(row);
    }
    setBoard(newBoard);
  }, []);

  useEffect(() => {
    initializeBoard();
  }, [initializeBoard]);

  const calculateScore = (moves, level) => {
    const levelConfig = LEVELS[level];
    const maxScore = levelConfig.maxScore;

    if (moves <= 0) {
      // No par moves, so perfect score is 1000
      return maxScore;
    } else {
      const penalty = Math.floor((moves - 1) * (maxScore / 10)); // Penalize moves
      return Math.max(100, maxScore - penalty); // Minimum score of 100
    }
  };

  const handleCellClick = async (x, y) => {
    if (!playerTurn || gameState.gameOver) return;

    const cell = board[y][x];

    if (cell === TILE_TYPES.GENERATOR) {
      // Increment move counter
      const newMovesUsed = movesUsed + 1;
      setMovesUsed(newMovesUsed);

      // Generate floors in all four directions until hitting walls, floors, or targets
      const newBoard = [...board];
      const levelConfig = LEVELS[1]; // Assuming level 1 is the default for now

      // Mark this generator as used
      newBoard[y][x] = TILE_TYPES.FLOOR;
      setBoard([...newBoard]);

      // Find the maximum distance we need to go in each direction separately
      let maxDistanceRight = 0;
      let maxDistanceLeft = 0;
      let maxDistanceDown = 0;
      let maxDistanceUp = 0;

      // Check right direction
      for (let dx = 1; x + dx < levelConfig.size; dx++) {
        if (
          newBoard[y][x + dx] === TILE_TYPES.WALL ||
          newBoard[y][x + dx] === TILE_TYPES.FLOOR ||
          newBoard[y][x + dx] === TILE_TYPES.GENERATOR ||
          newBoard[y][x + dx] === TILE_TYPES.TARGET
        )
          break;
        maxDistanceRight = dx;
      }

      // Check left direction
      for (let dx = 1; x - dx >= 0; dx++) {
        if (
          newBoard[y][x - dx] === TILE_TYPES.WALL ||
          newBoard[y][x - dx] === TILE_TYPES.FLOOR ||
          newBoard[y][x - dx] === TILE_TYPES.GENERATOR ||
          newBoard[y][x - dx] === TILE_TYPES.TARGET
        )
          break;
        maxDistanceLeft = dx;
      }

      // Check down direction
      for (let dy = 1; y + dy < levelConfig.size; dy++) {
        if (
          newBoard[y + dy][x] === TILE_TYPES.WALL ||
          newBoard[y + dy][x] === TILE_TYPES.FLOOR ||
          newBoard[y + dy][x] === TILE_TYPES.GENERATOR ||
          newBoard[y + dy][x] === TILE_TYPES.TARGET
        )
          break;
        maxDistanceDown = dy;
      }

      // Check up direction
      for (let dy = 1; y - dy >= 0; dy++) {
        if (
          newBoard[y - dy][x] === TILE_TYPES.WALL ||
          newBoard[y - dy][x] === TILE_TYPES.FLOOR ||
          newBoard[y - dy][x] === TILE_TYPES.GENERATOR ||
          newBoard[y - dy][x] === TILE_TYPES.TARGET
        )
          break;
        maxDistanceUp = dy;
      }

      // Find the overall maximum distance for the loop
      const maxDistance = Math.max(
        maxDistanceRight,
        maxDistanceLeft,
        maxDistanceDown,
        maxDistanceUp
      );

      // Generate floors in all directions simultaneously, one layer at a time
      for (let distance = 1; distance <= maxDistance; distance++) {
        let madeChanges = false;

        // Right
        if (x + distance < levelConfig.size && distance <= maxDistanceRight) {
          if (
            newBoard[y][x + distance] !== TILE_TYPES.WALL &&
            newBoard[y][x + distance] !== TILE_TYPES.FLOOR &&
            newBoard[y][x + distance] !== TILE_TYPES.GENERATOR
          ) {
            // If next tile ahead is a target, stop here (don't go through it)
            if (
              x + distance + 1 < levelConfig.size &&
              newBoard[y][x + distance + 1] === TILE_TYPES.TARGET
            ) {
              newBoard[y][x + distance] = TILE_TYPES.FLOOR;
              madeChanges = true;
            } else {
              newBoard[y][x + distance] = TILE_TYPES.FLOOR;
              madeChanges = true;
            }
          }
        }

        // Left
        if (x - distance >= 0 && distance <= maxDistanceLeft) {
          if (
            newBoard[y][x - distance] !== TILE_TYPES.WALL &&
            newBoard[y][x - distance] !== TILE_TYPES.FLOOR &&
            newBoard[y][x - distance] !== TILE_TYPES.GENERATOR
          ) {
            // If next tile ahead is a target, stop here (don't go through it)
            if (
              x - distance - 1 >= 0 &&
              newBoard[y][x - distance - 1] === TILE_TYPES.TARGET
            ) {
              newBoard[y][x - distance] = TILE_TYPES.FLOOR;
              madeChanges = true;
            } else {
              newBoard[y][x - distance] = TILE_TYPES.FLOOR;
              madeChanges = true;
            }
          }
        }

        // Down
        if (y + distance < levelConfig.size && distance <= maxDistanceDown) {
          if (
            newBoard[y + distance][x] !== TILE_TYPES.WALL &&
            newBoard[y + distance][x] !== TILE_TYPES.FLOOR &&
            newBoard[y + distance][x] !== TILE_TYPES.GENERATOR
          ) {
            // If next tile ahead is a target, stop here (don't go through it)
            if (
              y + distance + 1 < levelConfig.size &&
              newBoard[y + distance + 1][x] === TILE_TYPES.TARGET
            ) {
              newBoard[y + distance][x] = TILE_TYPES.FLOOR;
              madeChanges = true;
            } else {
              newBoard[y + distance][x] = TILE_TYPES.FLOOR;
              madeChanges = true;
            }
          }
        }

        // Up
        if (y - distance >= 0 && distance <= maxDistanceUp) {
          if (
            newBoard[y - distance][x] !== TILE_TYPES.WALL &&
            newBoard[y - distance][x] !== TILE_TYPES.FLOOR &&
            newBoard[y - distance][x] !== TILE_TYPES.GENERATOR
          ) {
            // If next tile ahead is a target, stop here (don't go through it)
            if (
              y - distance - 1 >= 0 &&
              newBoard[y - distance - 1][x] === TILE_TYPES.TARGET
            ) {
              newBoard[y - distance][x] = TILE_TYPES.FLOOR;
              madeChanges = true;
            } else {
              newBoard[y - distance][x] = TILE_TYPES.FLOOR;
              madeChanges = true;
            }
          }
        }

        if (madeChanges) {
          setBoard([...newBoard]);
          await new Promise((resolve) => setTimeout(resolve, 150));
        }
      }

      // Check if any targets were reached and collect them
      for (let y = 0; y < levelConfig.size; y++) {
        for (let x = 0; x < levelConfig.size; x++) {
          if (newBoard[y][x] === TILE_TYPES.TARGET) {
            // Check if any adjacent tile is a floor
            const adjacentToFloor =
              (x > 0 && newBoard[y][x - 1] === TILE_TYPES.FLOOR) ||
              (x < levelConfig.size - 1 &&
                newBoard[y][x + 1] === TILE_TYPES.FLOOR) ||
              (y > 0 && newBoard[y - 1][x] === TILE_TYPES.FLOOR) ||
              (y < levelConfig.size - 1 &&
                newBoard[y + 1][x] === TILE_TYPES.FLOOR);

            if (adjacentToFloor) {
              newBoard[y][x] = TILE_TYPES.EMPTY; // Target disappears
            }
          }
        }
      }

      // Check if all targets are reached
      if (checkWinCondition(newBoard)) {
        const finalScore = calculateScore(newMovesUsed, 1); // Assuming level 1
        const levelConfig = LEVELS[1];
        const isPerfect = newMovesUsed <= 0; // No par moves, so perfect is 0 moves

        setGameState((prev) => ({
          ...prev,
          gameOver: true,
          score: prev.score + finalScore,
          message: `Puzzle Complete! Score: ${finalScore} (Moves: ${newMovesUsed})`,
        }));
        return;
      }

      // Check if no more generators are available
      if (checkNoMoreGenerators(newBoard)) {
        const finalScore = calculateScore(newMovesUsed, 1); // Assuming level 1
        setGameState((prev) => ({
          ...prev,
          gameOver: true,
          score: prev.score + finalScore,
          message: `Puzzle Complete! Score: ${finalScore} (Moves: ${newMovesUsed})`,
        }));
        return;
      }

      // Switch turns
      setPlayerTurn(false);
      setTimeout(() => {
        setPlayerTurn(true);
      }, 500);
    }
  };

  const checkWinCondition = (currentBoard) => {
    const levelConfig = LEVELS[1]; // Assuming level 1 is the default for now
    // Check if all target tiles have been reached
    for (let y = 0; y < levelConfig.size; y++) {
      for (let x = 0; x < levelConfig.size; x++) {
        if (currentBoard[y][x] === TILE_TYPES.TARGET) {
          // If any target is not reached, game is not won
          return false;
        }
      }
    }
    return true;
  };

  const checkNoMoreGenerators = (currentBoard) => {
    const levelConfig = LEVELS[1]; // Assuming level 1 is the default for now
    // Check if any generators are still available
    for (let y = 0; y < levelConfig.size; y++) {
      for (let x = 0; x < levelConfig.size; x++) {
        if (currentBoard[y][x] === TILE_TYPES.GENERATOR) {
          return false; // Still has available generators
        }
      }
    }
    return true; // No more generators available
  };

  const restartLevel = () => {
    setPlayerTurn(true);
    setMovesUsed(0);
    setGameState((prev) => ({
      ...prev,
      turn: 1,
      gameOver: false,
      message: `Paths to Gold`,
    }));
    initializeBoard();
  };

  const renderCell = (cellType, x, y) => {
    let cellClass = "cell";
    let backgroundColor = "";

    switch (cellType) {
      case TILE_TYPES.EMPTY:
        cellClass += " empty";
        backgroundColor = "#87CEEB"; // Light blue for empty/water
        break;
      case TILE_TYPES.WALL:
        cellClass += " wall";
        backgroundColor = "#8B4513"; // Brown for walls
        break;
      case TILE_TYPES.FLOOR:
        cellClass += " floor";
        backgroundColor = "#228B22"; // Dark green for floors
        break;
      case TILE_TYPES.GENERATOR:
        cellClass += " generator";
        backgroundColor = "#32CD32"; // Medium green for generators
        break;
      case TILE_TYPES.GENERATOR_USED:
        cellClass += " generator-used";
        backgroundColor = "#FFD700"; // Bright gold for used generators
        break;
      case TILE_TYPES.TARGET:
        cellClass += " target";
        backgroundColor = "#DAA520"; // Dull gold for targets
        break;
      case TILE_TYPES.DANGER:
        cellClass += " danger";
        backgroundColor = "#FF0000"; // Red for dangers
        break;
      default:
        backgroundColor = "#87CEEB";
    }

    return (
      <div
        key={`${x}-${y}`}
        className={cellClass}
        style={{ backgroundColor }}
        onClick={() => handleCellClick(x, y)}
      />
    );
  };

  const levelConfig = LEVELS[1]; // Assuming level 1 is the default for now

  return (
    <div className="game-board">
      <div className="level-info">
        <p>Your moves: {movesUsed}</p>
      </div>
      <div className="board-container">
        {board.map((row, y) => (
          <div key={y} className="board-row">
            {row.map((cell, x) => renderCell(cell, x, y))}
          </div>
        ))}
      </div>
      <div className="game-controls">
        <button className="restart-button" onClick={restartLevel}>
          Restart
        </button>
      </div>
    </div>
  );
};

export default GameBoard;
