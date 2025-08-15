# Pathfinding Visualizer

An interactive web application that visualizes various pathfinding algorithms in real-time with **step-by-step algorithm exploration**. Users can draw walls, generate mazes, and watch algorithms find the shortest path while understanding exactly how each algorithm works internally.

![Pathfinding Visualizer Demo](https://img.shields.io/badge/Status-Enhanced-success)
![Technologies](https://img.shields.io/badge/Technologies-HTML%20%7C%20CSS%20%7C%20JavaScript-blue)
![Features](https://img.shields.io/badge/Features-Step--by--Step%20%7C%20Enhanced%20Visualization-orange)

## ✨ New Enhanced Features

### 🔍 **Step-by-Step Algorithm Visualization**
- **Real-time Algorithm Status**: See exactly what the algorithm is thinking at each step
- **Visual Node States**: 
  - 🟢 **Open Set** (green): Nodes ready to be explored
  - 🔴 **Closed Set** (red): Already explored nodes
  - 🟡 **Current Node** (yellow, pulsing): Node currently being processed
  - 🟣 **Exploring Neighbors** (purple, flashing): Neighbors being evaluated
- **Algorithm Values**: Hover over nodes to see f, g, h values (A*), distances (Dijkstra), etc.

### 🎮 **Complete Playback Controls**
- **⏸️ Pause/▶️ Play**: Pause visualization at any step and resume
- **⏮️ Previous Step**: Go backward to review algorithm decisions
- **⏭️ Next Step**: Manually advance one step at a time for detailed learning
- **📊 Step Counter**: Track progress with "Step X of Y" display

### 🎯 **Enhanced Final Path Display**
- **🌟 Prominent Highlighting**: Final path with bright orange color, border, and glow effect
- **🎬 Animated Path Drawing**: Watch the path draw step-by-step when found
- **🔍 Always Visible**: Path remains highlighted during step navigation

## 🚀 Features

### Core Functionality
- **Interactive Grid**: Click and drag to create walls or move start/end points
- **Enhanced Step-by-Step Visualization**: Watch algorithms explore with detailed internal state display
- **Algorithm Education**: Understand HOW algorithms work, not just see the final result
- **Responsive Design**: Works on desktop and mobile devices
- **Sound Effects**: Audio feedback for visualization events (using Tone.js)

### Pathfinding Algorithms with Detailed Visualization
- **A* Search**: See f=g+h calculations, open/closed sets, and heuristic guidance in real-time
- **Dijkstra's Algorithm**: Watch distance updates and uniform exploration pattern
- **Breadth-First Search (BFS)**: Observe level-by-level queue-based exploration
- **Depth-First Search (DFS)**: See stack-based deep exploration behavior
- **Greedy Best-First Search**: Watch heuristic-only decision making

### Advanced Features
- **Step-by-Step Control**: Pause, play, step forward/backward through algorithm execution
- **Algorithm Status Display**: Real-time explanation of what the algorithm is doing
- **Interactive Legend**: Visual guide to understand node states and colors
- **Algorithm Comparison**: Run two algorithms simultaneously and compare their performance
- **Beat the Algorithm**: Challenge yourself to find a path before the algorithm does
- **Maze Generation**: Generate random mazes using recursive division or Prim's algorithm
- **Diagonal Movement**: Toggle diagonal movement for more realistic pathfinding
- **Adjustable Speed**: Control visualization speed with a slider

## 🎮 How to Use

### Getting Started
1. Open `pathfinder.html` in your web browser
2. The green node (▶️) is the start point, the red node (🎯) is the end point
3. Click and drag to create walls (black squares)
4. Select an algorithm from the dropdown menu
5. Click "Visualize!" to watch the algorithm find the path

### Enhanced Step-by-Step Learning
1. **Start Visualization**: Click "Visualize!" to begin algorithm execution
2. **Watch Real-time Status**: Read the algorithm status display to understand each step
3. **Pause Anytime**: Hit ⏸️ to pause and examine the current state
4. **Step Through Manually**: Use ⏮️ and ⏭️ to go backward/forward one step at a time
5. **Resume Playback**: Click ▶️ to continue automatic visualization
6. **Observe Final Path**: Watch the bright orange highlighted path when found

### Controls
- **Mouse/Touch**: Draw walls, move start/end points
- **⏸️ Pause**: Stop visualization to examine current state
- **▶️ Play**: Resume automatic visualization
- **⏮️ Previous**: Go back one algorithm step
- **⏭️ Next**: Advance one algorithm step
- **Clear Board**: Remove all walls
- **Clear Path**: Remove visualization results only
- **Generate Maze**: Create a random maze pattern
- **Speed Slider**: Adjust visualization speed (1-100)
- **Allow Diagonals**: Enable/disable diagonal movement

### Special Modes
- **Compare Mode**: Check the "Compare" checkbox to run two algorithms simultaneously
- **Beat the Algorithm**: Challenge yourself to draw a path faster than the algorithm can find one

## 📊 Algorithm Information

| Algorithm | Optimal Path | Speed | Best Use Case | What You'll Learn |
|-----------|--------------|-------|---------------|-------------------|
| A* Search | ✅ | Fast | General purpose, best overall | See f=g+h calculations, balanced exploration |
| Dijkstra's | ✅ | Medium | Weighted graphs, guaranteed optimal | Watch uniform distance-based expansion |
| BFS | ✅ | Medium | Unweighted grids, shortest hop count | Observe level-by-level queue exploration |
| DFS | ❌ | Fast | Quick exploration, not for shortest path | See stack-based deep-first behavior |
| Greedy BFS | ❌ | Very Fast | When speed matters more than optimality | Watch heuristic-only greedy decisions |

### 🔍 **What Each Algorithm Shows You**
- **A* Search**: Balances actual distance (g) + estimated remaining distance (h) = total cost (f)
- **Dijkstra's**: Guarantees shortest path by always exploring the closest unvisited node
- **BFS**: Explores all neighbors before going deeper, perfect for unweighted shortest paths
- **DFS**: Goes as deep as possible before backtracking, fast but often finds suboptimal paths
- **Greedy Best-First**: Only considers estimated distance to goal, fast but can be misled

## 🛠️ Technical Details

### File Structure
```
pathfinder.html    # Main HTML file with UI structure
script.js          # Core JavaScript with algorithms and visualization
style.css          # Styling and animations
```

### Key Technologies
- **Vanilla JavaScript**: Core functionality and algorithms
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Tone.js**: Web audio library for sound effects
- **CSS Animations**: Smooth visualization transitions

### Grid System
- Responsive grid that adapts to screen size
- Default: 51x21 cells on desktop, smaller on mobile
- Each cell is a node with properties for pathfinding algorithms

### Performance Features
- Efficient node management with class-based structure
- Optimized animation loops with timeout controls
- Responsive design that adjusts grid size based on viewport

## 🎨 Visual Elements

### Enhanced Node States
- **Start Node** (Green with play icon): Algorithm starting point
- **End Node** (Red with target icon): Algorithm destination
- **Wall Node** (Dark gray): Impassable obstacles
- **Open Set** (Green with border, pulsing): Nodes in the frontier, ready to be explored
- **Closed Set** (Red with border): Nodes already explored by the algorithm
- **Current Node** (Yellow with glow, pulsing): Node currently being processed
- **Exploring Neighbors** (Purple, flashing): Neighbors being evaluated right now
- **Final Path** (Bright orange with border and glow): The shortest path found
- **User Path** (Green): Player-drawn path in Beat the Algorithm mode

### Interactive Elements
- **Algorithm Status Display**: Real-time text explaining what's happening
- **Step Counter**: Shows current step number and total steps
- **Visual Legend**: Color-coded guide to understand all node states
- **Hover Tooltips**: Show algorithm values (f, g, h for A*, distances for Dijkstra)

### Animations
- **Smooth state transitions** for node color changes
- **Pulsing animations** for active nodes (open set, current node)
- **Flashing effects** for neighbors being explored
- **Glowing final path** with enhanced visibility
- **Step-by-step path drawing** when solution is found

## 🔧 Browser Compatibility

- **Chrome**: Full support (recommended)
- **Firefox**: Full support
- **Safari**: Full support
- **Edge**: Full support

Requires a modern browser with JavaScript enabled.

## 🎯 Educational Value

This enhanced visualizer is perfect for:
- **Computer Science Students**: Deep understanding of algorithm internals and decision-making
- **Algorithm Learners**: See step-by-step how different algorithms explore and make choices
- **Developers**: Learn pathfinding for games, robotics, and AI applications
- **Educators**: Teach graph algorithms interactively with pause/step controls
- **Self-Learners**: Control your own pace with backward/forward stepping
- **Algorithm Enthusiasts**: Compare and contrast different algorithmic approaches

### 🧠 **Learning Benefits**
- **Visual Understanding**: See exactly how algorithms think and make decisions
- **Interactive Learning**: Pause, step back, and replay to fully understand
- **Comparative Analysis**: Run different algorithms on the same problem to see differences
- **Hands-on Experience**: Control the learning pace with step-by-step navigation
- **Real-time Feedback**: Algorithm status explains each decision as it happens

## 🚀 Getting Started

1. **Download**: Clone or download all three files to a folder
2. **Open**: Open `pathfinder.html` in any modern web browser
3. **Explore**: No installation required - it runs entirely in the browser!
4. **Learn**: Use step controls to understand how algorithms really work!

## 💡 Tips for Best Learning Experience

### For Beginners
- Start with **BFS** to understand basic graph exploration
- Use **step-by-step mode** to see each decision clearly
- Read the **algorithm status** to understand what's happening
- Try the same maze with different algorithms to see differences

### For Advanced Users
- Compare **A* vs Dijkstra** to understand heuristic benefits
- Use **diagonal movement** to see how algorithms handle weighted edges
- Challenge yourself with **Beat the Algorithm** mode
- Create complex mazes to see algorithm behavior in difficult scenarios

### General Tips
- Use headphones/speakers for the full audio experience
- **Pause frequently** when learning - don't rush through visualizations
- **Step backward** to review decisions you missed
- **Hover over nodes** to see algorithm-specific values
- Try different maze patterns to see how algorithms adapt
- Use comparison mode to understand algorithm trade-offs

## 📝 License

This project is open source and available for educational and personal use.

---

**Enjoy exploring the fascinating world of pathfinding algorithms with unprecedented detail and control!** 🎉

*Now featuring step-by-step algorithm exploration, enhanced visualizations, and complete playback control for the ultimate learning experience.*
