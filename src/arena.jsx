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

  // foods array (instead of single food)
  const [foods, setFoods] = useState([generateRandomFood()]);
  const [Growfood, setGrowfood] = useState(null); // rare blue food

  const [direction, setDirection] = useState("right");
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);

  let powerups = {
    yellowfood: { effect: "speed", spawnchance: 0.6 },
    blackfood: { effect: "invincibility", spawnchance: 0.2 },
    pinkfood: { effect: "food-randomizer", spawnchance: 0.3 },
  };

  // extra powerups logic including spawning and effects
  const [activepowerup, setActivepowerup] = useState(null);
  const [tickRate, setTickRate] = useState(100); // default 100ms
  const [isInvincible, setIsInvincible] = useState(false);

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
          if (!isInvincible) {
            setGameOver(true);
            return newSnake;
          }
        }


        newSnake[0] = head;

        // Self-collision
        for (let i = 1; i < newSnake.length; i++) {
          if (head.x === newSnake[i].x && head.y === newSnake[i].y) {
            if (!isInvincible) {
              setGameOver(true);
            }
          }
          }


        // --- Check normal foods ---
        foods.forEach((f, idx) => {
          if (head.x === f.x && head.y === f.y) {
            newSnake.push(tail);
            setScore((prev) => prev + 1);

            setFoods((prev) => {
              const updated = [...prev];
              updated.splice(idx, 1);
              updated.push(generateRandomFood(newSnake));
              return updated;
            });
          }
        });

        // --- Check active powerup ---
        if (activepowerup && head.x === activepowerup.x && head.y === activepowerup.y) {
          setScore((prev) => prev + 5);
          let effect = powerups[activepowerup.type].effect;
          applyEffect(effect);
          setActivepowerup(null);
        }

        // --- Check Growfood ---
        if (Growfood && head.x === Growfood.x && head.y === Growfood.y) {
          newSnake.push(tail);
          newSnake.push(tail); // grow by 2
          setGrowfood(null);
          setScore((prev) => prev + 2); // bonus points
        }


        // --- Random spawns --- 
        if (!Growfood && Math.random() < 0.01) {
          setGrowfood(generateRandomFood(newSnake));
        }

        if (!activepowerup && Math.random() < 0.02) {
          const types = Object.keys(powerups);
          const type = types[Math.floor(Math.random() * types.length)];
          setActivepowerup({
            ...generateRandomFood(newSnake),
            type,
          });
        }
        return newSnake;
      });
    }, tickRate);

    return () => clearInterval(interval);
  }, [direction, gameOver, foods, Growfood, activepowerup, tickRate]);

  // --- Helper to generate random food not on snake ---
  function generateRandomFood(currentSnake = snake) {
    let x, y;
    do {
      x = Math.floor(Math.random() * gridSize);
      y = Math.floor(Math.random() * gridSize);
    } while (currentSnake.some((seg) => seg.x === x && seg.y === y));
    return { x, y };
  }

  // --- Apply effects ---
  function applyEffect(effect) {
    if (effect === "speed") {
      setTickRate(50);
      setTimeout(() => setTickRate(100), 6000);
    }
    if (effect === "invincibility") {
      setIsInvincible(true);
      setTimeout(() => setIsInvincible(false), 9000);
    }
    if (effect === 'food-randomizer') {
      // spawn multiple foods
      setFoods(prev => [
        ...prev,
        generateRandomFood(),
        generateRandomFood(),
        generateRandomFood(),
        generateRandomFood()
      ]);

      // after 8s, reset back to a single food
      setTimeout(() => {
        setFoods([generateRandomFood()]);
      }, 4000);
}

  }

  // --- Render ---
  return (
  <div className="main-container">
    <div className="container">
     <div class="info-box">
      <h3>🍏 Powerup Guide</h3>
      <ul>
        <li><span class="sample Food"></span><span>Normal food (+1)</span></li>
        <li><span class="sample growfood"></span><span>Grow big (+2)</span></li>
        <li><span class="sample yellowfood"></span><span>Speed (6s)</span></li>
        <li><span class="sample blackfood"></span><span>Invincible (9s)</span></li>
        <li><span class="sample pinkfood"></span><span>Food randomizer (4s)</span></li>
      </ul>
      </div>

      
      
      <div className="arena">
        {/*  Snake rendering segments to rounded corner*/}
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

        {/*  Normal food */}
        {!gameOver &&
          foods.map((f, i) => (
            <div
              key={i}
              className="Food"
              style={{ left: `${f.x * 20}px`, top: `${f.y * 20}px` }}
            ></div>
          ))}

        {/* Growfood */}
        {Growfood && (
          <div
            className="growfood"
            style={{
              left: `${Growfood.x * 20}px`,
              top: `${Growfood.y * 20}px`,
            }}
          ></div>
        )}

        {/*  Active Powerups */}
        {activepowerup && (
          <div
            className={activepowerup.type}
            style={{
              left: `${activepowerup.x * 20}px`,
              top: `${activepowerup.y * 20}px`,
            }}
          ></div>
        )}

        {/*  Game Over */}
        {gameOver && <div className="game-over">Game Over!</div>}
      </div>

      {/* Score board */}
      <div className="Score">Score: {score}</div>
    </div>
  </div>
);
};


export default Arena;
