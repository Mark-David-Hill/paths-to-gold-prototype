import React, { useState } from "react";
import "./App.css";
import GameBoard from "./components/GameBoard";

function App() {
  const [gameState, setGameState] = useState({
    level: 1,
    turn: 1,
    score: 0,
    gameOver: false,
    message: "Level 1: Click generators to reach all gold targets!",
  });

  const resetGame = () => {
    setGameState({
      level: 1,
      turn: 1,
      score: 0,
      gameOver: false,
      message: "Level 1: Click generators to reach all gold targets!",
    });
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Paths to Gold</h1>
      </header>
      <main>
        <GameBoard gameState={gameState} setGameState={setGameState} />
        {gameState.gameOver && (
          <div className="game-over">
            <h2>Level Complete!</h2>
            <p>Final Score: {gameState.score}</p>
            <button onClick={resetGame}>Play Again</button>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
