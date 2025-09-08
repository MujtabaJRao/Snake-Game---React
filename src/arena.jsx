import React, { useState, useEffect } from "react";
import "./Arena.css";

function Arena() {
  const gridSize = 20;

  // --- States ---
  const [snake, setSnake] = useState([
    { x: 0, y: 0 },
    { x: -1, y: 0 },
    { x: -2, y: 0 },
  ]);

  const [food, setFood] = useState(generateRandomFood());
  const [Growfood, setGrowfood] = useState(null); // rare blue food
  
  const [direction, setDirection] = useState("right");
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);

 
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "ArrowUp") setDirection("up");
      else if (e.key === "ArrowDown") setDirection("down");
      else if (e.key === "ArrowLeft") setDirection("left");
      else if (e.key === "ArrowRight") setDirection("right");
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // --- Game Loop ---
  useEffect(() => {
    if (gameOver) return;

    const interval = setInterval(() => {
      setSnake((prevSnake) => {
        const newSnake = [...prevSnake];
        const tail = { ...newSnake[newSnake.length - 1] };

        // Move body
        for (let i = newSnake.length - 1; i > 0; i--) {
          newSnake[i] = { ...newSnake[i - 1] };
        }

        // Move head
        const head = { ...newSnake[0] };
        if (direction === "right") head.x += 1;
        else if (direction === "left") head.x -= 1;
        else if (direction === "up") head.y -= 1;
        else if (direction === "down") head.y += 1;

        // Boundary check
        if (head.x < 0 || head.x >= gridSize || head.y < 0 || head.y >= gridSize) {
          setGameOver(true);
          return newSnake;
        }

        newSnake[0] = head;

        // Self-collision
        for (let i = 1; i < newSnake.length; i++) {
          if (head.x === newSnake[i].x && head.y === newSnake[i].y) {
            setGameOver(true);
          }
        }

        //  Check normal food 
        if (head.x === food.x && head.y === food.y) {
          newSnake.push(tail); // grow by 1
          setFood(generateRandomFood(newSnake));
          setScore((prev) => prev + 1);

          // Chance to spawn Growfood
          if (!Growfood && Math.random() < 0.1) {
            setGrowfood(generateRandomFood(newSnake));
          }
        }

        // --- Check Growfood ---
        if (Growfood && head.x === Growfood.x && head.y === Growfood.y) {
          newSnake.push(tail);
          newSnake.push(tail); // grow by 2
          setGrowfood(null);
          setScore((prev) => prev + 2); // bonus points
        }

        return newSnake;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [direction, gameOver, food, Growfood]);

  // --- Helper to generate random food not on snake ---
  function generateRandomFood(currentSnake = snake) {
    let x, y;
    do {
      x = Math.floor(Math.random() * gridSize);
      y = Math.floor(Math.random() * gridSize);
    } while (currentSnake.some((seg) => seg.x === x && seg.y === y));
    return { x, y };
  }

  // --- Render ---
  return (
    <div className="main-container">
      <div className="container">
        <div className="arena">
          {snake.map((segment, index) => (
            <div
              key={index}
              className="snake"
              style={{
                left: `${segment.x * 20}px`,
                top: `${segment.y * 20}px`,
              }}
            ></div>
          ))}

          {!gameOver && (
            <div
              className="Food"
              style={{ left: `${food.x * 20}px`, top: `${food.y * 20}px` }}
            ></div>
          )}

          {Growfood && (
            <div
              className="growfood"
              style={{ left: `${Growfood.x * 20}px`, top: `${Growfood.y * 20}px` }}
            ></div>
          )}

          {gameOver && <div className="game-over">Game Over!</div>}
        </div>

        <div className="Score">Score: {score}</div>
      </div>
    </div>
  );
}

export default Arena;
