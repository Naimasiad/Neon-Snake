# 🐍 Neon Snake

A classic Snake game that runs in the browser, built with plain **HTML, CSS and JavaScript** and the `<canvas>` element. No frameworks, no build step, no dependencies.

## Features

- Arrow key controls (swipe controls on touch screens)
- Three difficulty levels: **Easy**, **Medium** and **Hard**
- Smooth movement: the game logic runs at a fixed rate while the canvas redraws every frame
- The snake speeds up gradually with every food you eat
- Live score and a separate best score for each level (saved in the browser)
- Pause with the Space bar
- Game over screen with a Restart button and a Change level button
- Light and dark mode support for the page

## Difficulty Levels

| Level  | Starting speed | Speed-up per food | Fastest speed | Extras       |
|--------|----------------|-------------------|---------------|--------------|
| Easy   | Very slow      | Very gentle       | Relaxed       | None         |
| Medium | Slow           | Gentle            | Moderate      | None         |
| Hard   | Moderate       | Gentle            | Fast          | 8 rock walls |

## How to Play

1. Choose a level on the start screen.
2. Use the **arrow keys** to steer the snake.
3. Eat the red food to grow and earn 10 points.
4. Avoid the walls, rocks (Hard level) and your own tail.
5. Press **Space** to pause or resume.

## Run It Locally

1. Download or clone this repository.
2. Keep `index.html`, `style.css` and `script.js` in the same folder.
3. Open `index.html` in any modern browser.

```bash
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>
# then open index.html in your browser
```

## Project Structure

```
├── index.html   # Page structure and screens
├── style.css    # Styling and light/dark theme
└── script.js    # Game loop, input, collisions, levels, scoring
```

## How It Works

- **Fixed timestep loop:** the snake moves one grid cell per tick, while each frame interpolates between the old and new positions so movement looks smooth.
- **Input queue:** up to two upcoming turns are buffered, and 180° reversals are blocked.
- **Levels:** edit the `LEVELS` object at the top of `script.js` to change `start`, `floor`, `step` (speed-up per food) and `rocks` for each level.
- **Best scores:** stored per level with `localStorage`.

## Customize

- Change the grid size with the `N` constant in `script.js`.
- Tweak difficulty in the `LEVELS` object.
- Change colors in `style.css` and in the `draw()` function.

## License

MIT. Free to use, modify and share.
