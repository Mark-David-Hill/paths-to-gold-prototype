import React from "react";
import "./GameInfo.css";

const GameInfo = ({ gameState }) => {
  return (
    <div className="game-info">
      <div className="info-row">
        <div className="info-item">
          <span className="label">Level:</span>
          <span className="value">{gameState.level}</span>
        </div>
        <div className="info-item">
          <span className="label">Turn:</span>
          <span className="value">{gameState.turn}</span>
        </div>
        <div className="info-item">
          <span className="label">Score:</span>
          <span className="value">{gameState.score}</span>
        </div>
      </div>
      <div className="game-message">{gameState.message}</div>
      <div className="tile-legend">
        <h4>Tile Legend:</h4>
        <div className="legend-items">
          <div className="legend-item">
            <div className="legend-color empty"></div>
            <span>Empty Space (Light Blue)</span>
          </div>
          <div className="legend-item">
            <div className="legend-color wall"></div>
            <span>Wall (Brown)</span>
          </div>
          <div className="legend-item">
            <div className="legend-color floor"></div>
            <span>Floor (Dark Green)</span>
          </div>
          <div className="legend-item">
            <div className="legend-color generator"></div>
            <span>Generator (Light Green)</span>
          </div>
          <div className="legend-item">
            <div className="legend-color generator-used"></div>
            <span>Generator Used (Dark Green)</span>
          </div>
          <div className="legend-item">
            <div className="legend-color target"></div>
            <span>Target (Gold)</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameInfo;
