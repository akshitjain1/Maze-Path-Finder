document.addEventListener('DOMContentLoaded', () => {
        // --- DOM ELEMENTS ---
        const gridContainer = document.getElementById('grid');
        const startBtn = document.getElementById('start-btn');
        const clearPathBtn = document.getElementById('clear-path-btn');
        const clearBoardBtn = document.getElementById('clear-board-btn');
        const algorithmSelect = document.getElementById('algorithm-select');
        const algorithmSelect2 = document.getElementById('algorithm-select-2');
        const diagonalCheckbox = document.getElementById('diagonal-checkbox');
        const messageBar = document.getElementById('message-bar');
        const speedSlider = document.getElementById('speed-slider');
        const statsContainer = document.getElementById('stats-container');
        const learnMoreBtn = document.getElementById('learn-more-btn');
        const infoModal = document.getElementById('info-modal');
        const closeInfoModalBtn = document.getElementById('close-info-modal');
        const mazeBtn = document.getElementById('maze-btn');
        const stepControls = document.getElementById('step-controls');
        const pauseBtn = document.getElementById('pause-btn');
        const resumeBtn = document.getElementById('resume-btn');
        const nextStepBtn = document.getElementById('next-step-btn');
        const prevStepBtn = document.getElementById('prev-step-btn');
        const stepCounter = document.getElementById('step-counter');
        const compareCheckbox = document.getElementById('compare-checkbox');
        const beatAlgoCheckbox = document.getElementById('beat-algo-checkbox');

        // --- CONFIGURATION ---
        let GRID_WIDTH = 51, GRID_HEIGHT = 21;
        let START_NODE_ROW = 10, START_NODE_COL = 10;
        let END_NODE_ROW = 10, END_NODE_COL = 40;
        
        let grid = [], mouseIsPressed = false, isMovingStart = false, isMovingEnd = false;
        let isVisualizing = false, allowDiagonals = false;
        let animationSpeed = 80, isPaused = false;
        let visualizationTimeout, currentStep;
        let isCompareMode = false, isBeatTheAlgoMode = false, userPath = [];
        
        // --- ALGORITHM VISUALIZATION STATE ---
        let visualizationSteps = [];
        let currentStepIndex = 0;
        let showAlgorithmDetails = true;

        // --- SOUND EFFECTS ---
        let audioReady = false;
        const startSynth = new Tone.Synth({ oscillator: { type: 'fmsquare' }, envelope: { attack: 0.01, decay: 0.2, sustain: 0.1, release: 0.1 } }).toDestination();
        const successSynth = new Tone.PluckSynth({ attackNoise: 0.5, dampening: 4000, resonance: 0.7 }).toDestination();
        const failSynth = new Tone.MembraneSynth({ pitchDecay: 0.01, octaves: 2, envelope: { attack: 0.001, decay: 0.2, sustain: 0.01, release: 0.001 } }).toDestination();

        async function initAudio() {
            if (audioReady) return;
            await Tone.start();
            audioReady = true;
        }

        // --- NODE CLASS ---
        class Node {
            constructor(row, col) {
                this.row = row; this.col = col;
                this.isStart = row === START_NODE_ROW && col === START_NODE_COL;
                this.isEnd = row === END_NODE_ROW && col === END_NODE_COL;
                this.isWall = false; this.isVisited = false;
                this.distance = Infinity; this.previousNode = null;
                this.g = Infinity; this.h = 0; this.f = Infinity;
                // For comparison view
                this.isVisited2 = false; this.previousNode2 = null; this.distance2 = Infinity;
                this.g2 = Infinity; this.h2 = 0; this.f2 = Infinity;
                // For enhanced visualization
                this.isInOpenSet = false;
                this.isInClosedSet = false;
                this.isCurrent = false;
                this.isNeighborBeingExplored = false;
            }
        }

        // --- GRID INITIALIZATION ---
        function initializeGrid() {
            grid = []; gridContainer.innerHTML = '';
            
            if (window.innerWidth < 768) { GRID_WIDTH = 25; GRID_HEIGHT = 25; }
            else if (window.innerWidth < 1024) { GRID_WIDTH = 31; GRID_HEIGHT = 21; }
            else if (window.innerWidth < 1280) { GRID_WIDTH = 41; GRID_HEIGHT = 21; }
            else { GRID_WIDTH = 51; GRID_HEIGHT = 21; }

            START_NODE_ROW = Math.floor(GRID_HEIGHT / 2);
            START_NODE_COL = Math.floor(GRID_WIDTH / 4);
            END_NODE_ROW = Math.floor(GRID_HEIGHT / 2);
            END_NODE_COL = Math.floor(GRID_WIDTH * 3 / 4);

            for (let r = 0; r < GRID_HEIGHT; r++) {
                const row = [];
                const rowEl = document.createElement('div');
                rowEl.className = 'flex';
                for (let c = 0; c < GRID_WIDTH; c++) {
                    const node = new Node(r, c);
                    row.push(node);
                    const nodeEl = document.createElement('div');
                    nodeEl.id = `node-${r}-${c}`;
                    nodeEl.className = 'node';
                    if (node.isStart) nodeEl.classList.add('node-start');
                    if (node.isEnd) nodeEl.classList.add('node-end');
                    nodeEl.addEventListener('mousedown', (e) => handleMouseDown(e, r, c));
                    nodeEl.addEventListener('mouseenter', () => handleMouseEnter(r, c));
                    nodeEl.addEventListener('mouseup', () => handleMouseUp());
                    rowEl.appendChild(nodeEl);
                }
                grid.push(row);
                gridContainer.appendChild(rowEl);
            }
            updateStatsUI(); // Initialize stats UI
        }
        
        // --- EVENT HANDLERS ---
        function handleMouseDown(event, row, col) {
            initAudio();
            if (isVisualizing) return;
            event.preventDefault();

            if (isBeatTheAlgoMode) {
                handleDrawUserPath(row, col);
                mouseIsPressed = true;
                return;
            }

            const node = grid[row][col];
            if (node.isStart) isMovingStart = true;
            else if (node.isEnd) isMovingEnd = true;
            else toggleNodeState(row, col);
            mouseIsPressed = true;
        }
        function handleMouseEnter(row, col) {
            if (!mouseIsPressed || isVisualizing) return;
            if (isBeatTheAlgoMode) {
                handleDrawUserPath(row, col);
                return;
            }
            const node = grid[row][col];
            if (isMovingStart) { if(!node.isEnd && !node.isWall) updateStartNode(row, col); }
            else if (isMovingEnd) { if(!node.isStart && !node.isWall) updateEndNode(row, col); }
            else toggleNodeState(row, col);
        }
        function handleMouseUp() { mouseIsPressed = false; isMovingStart = false; isMovingEnd = false; }

        function toggleNodeState(row, col) {
            const node = grid[row][col];
            if (node.isStart || node.isEnd) return;
            const nodeEl = document.getElementById(`node-${row}-${col}`);
            node.isWall = !node.isWall;
            nodeEl.classList.toggle('node-wall', node.isWall);
        }
        function updateStartNode(newRow, newCol) {
            grid[START_NODE_ROW][START_NODE_COL].isStart = false;
            document.getElementById(`node-${START_NODE_ROW}-${START_NODE_COL}`).className = 'node';
            START_NODE_ROW = newRow; START_NODE_COL = newCol;
            grid[newRow][newCol].isStart = true;
            document.getElementById(`node-${newRow}-${newCol}`).className = 'node node-start';
        }
        function updateEndNode(newRow, newCol) {
            grid[END_NODE_ROW][END_NODE_COL].isEnd = false;
            document.getElementById(`node-${END_NODE_ROW}-${END_NODE_COL}`).className = 'node';
            END_NODE_ROW = newRow; END_NODE_COL = newCol;
            grid[newRow][newCol].isEnd = true;
            document.getElementById(`node-${newRow}-${newCol}`).className = 'node node-end';
        }

        // --- ALGORITHM VISUALIZATION ---
        function visualize() {
            initAudio();
            if (isVisualizing) return;
            if (audioReady) startSynth.triggerAttackRelease("C3", "8n");
            isVisualizing = true; isPaused = false; currentStep = 0;
            setControlsEnabled(false);
            clearPath(); hideMessage();
            
            if (isCompareMode) visualizeComparison();
            else visualizeSingle();
        }

        function visualizeSingle() {
            const algo = algorithmSelect.value;
            const startNode = grid[START_NODE_ROW][START_NODE_COL];
            const endNode = grid[END_NODE_ROW][END_NODE_COL];
            
            // Generate detailed steps for the algorithm
            visualizationSteps = generateAlgorithmSteps(algo, startNode, endNode);
            currentStepIndex = 0;
            
            const finalStep = visualizationSteps[visualizationSteps.length - 1];
            updateStatsUI(1, { 
                visited: finalStep.visitedCount, 
                length: finalStep.pathLength 
            });
            
            // Initialize step counter
            updateStepCounter();
            
            animateAlgorithmSteps();
        }

        function visualizeComparison() {
            const algo1 = algorithmSelect.value;
            const algo2 = algorithmSelect2.value;
            const startNode = grid[START_NODE_ROW][START_NODE_COL];
            const endNode = grid[END_NODE_ROW][END_NODE_COL];

            const { visitedNodes: visited1, path: path1 } = runAlgorithm(algo1, startNode, endNode, 1);
            const { visitedNodes: visited2, path: path2 } = runAlgorithm(algo2, startNode, endNode, 2);

            updateStatsUI(1, { visited: visited1.length, length: path1.length });
            updateStatsUI(2, { visited: visited2.length, length: path2.length });

            animateComparison(visited1, path1, visited2, path2);
        }

        function runAlgorithm(algo, startNode, endNode, algoNumber) {
            let visitedNodes;
            switch (algo) {
                case 'astar': visitedNodes = astar(startNode, endNode, algoNumber); break;
                case 'dijkstra': visitedNodes = dijkstra(startNode, endNode, algoNumber); break;
                case 'bfs': visitedNodes = bfs(startNode, endNode, algoNumber); break;
                case 'dfs': visitedNodes = dfs(startNode, endNode, algoNumber); break;
                case 'greedy-bfs': visitedNodes = greedyBFS(startNode, endNode, algoNumber); break;
            }
            const path = getNodesInShortestPathOrder(endNode, algoNumber);
            return { visitedNodes, path };
        }
        
        function animate(visitedNodes, path) {
            // For comparison mode, use the old animation system
            if (isCompareMode) {
                animateOldSystem(visitedNodes, path);
                return;
            }
            
            // For single algorithm, use the new step-by-step system
            stepControls.classList.remove('hidden');
            startBtn.classList.add('hidden');
            animateAlgorithmSteps();
        }

        function animateOldSystem(visitedNodes, path) {
            const loop = (i) => {
                if (i >= visitedNodes.length + path.length) {
                    finishVisualization(path.length > 0);
                    return;
                }
                if (isPaused) { currentStep = i; return; }
                
                if (i < visitedNodes.length) {
                    const node = visitedNodes[i];
                    if (!node.isStart && !node.isEnd) document.getElementById(`node-${node.row}-${node.col}`).classList.add('node-visited');
                } else {
                    const node = path[i - visitedNodes.length];
                    if (!node.isStart && !node.isEnd) document.getElementById(`node-${node.row}-${node.col}`).classList.add('node-shortest-path');
                }
                
                visualizationTimeout = setTimeout(() => loop(i + 1), Math.max(1, 40 - animationSpeed * 0.35));
            };
            stepControls.classList.remove('hidden');
            startBtn.classList.add('hidden');
            loop(0);
        }

        function animateComparison(visited1, path1, visited2, path2) {
            let i = 0;
            const loop = () => {
                let finished1 = i >= visited1.length;
                let finished2 = i >= visited2.length;
                if (finished1 && finished2) {
                    animateComparisonPaths(path1, path2);
                    return;
                }

                if (!finished1) {
                    const node = visited1[i];
                    if (!node.isStart && !node.isEnd) {
                        const el = document.getElementById(`node-${node.row}-${node.col}`);
                        el.classList.add('node-visited');
                        if(node.isVisited2) el.classList.add('node-visited-overlap');
                    }
                }
                if (!finished2) {
                    const node = visited2[i];
                    if (!node.isStart && !node.isEnd) {
                        const el = document.getElementById(`node-${node.row}-${node.col}`);
                        el.classList.add('node-visited-2');
                        if(node.isVisited) el.classList.add('node-visited-overlap');
                    }
                }
                
                i++;
                visualizationTimeout = setTimeout(loop, Math.max(1, 40 - animationSpeed * 0.35));
            };
            loop();
        }

        function animateComparisonPaths(path1, path2) {
            for (let i = 0; i < Math.max(path1.length, path2.length); i++) {
                setTimeout(() => {
                    if (path1[i] && !path1[i].isStart && !path1[i].isEnd) {
                        document.getElementById(`node-${path1[i].row}-${path1[i].col}`).classList.add('node-shortest-path');
                    }
                    if (path2[i] && !path2[i].isStart && !path2[i].isEnd) {
                        document.getElementById(`node-${path2[i].row}-${path2[i].col}`).classList.add('node-shortest-path-2');
                    }
                }, 50 * i);
            }
            setTimeout(() => finishVisualization(path1.length > 0 || path2.length > 0), 50 * Math.max(path1.length, path2.length));
        }

        function finishVisualization(success) {
            isVisualizing = false; isPaused = false;
            
            // Reset button states
            pauseBtn.classList.remove('hidden');
            resumeBtn.classList.add('hidden');
            
            if (!success) {
                showMessage('No Path Found!', 'bg-red-100', 'border-l-4', 'border-red-500', 'text-red-700');
                if(audioReady) failSynth.triggerAttackRelease("C1", "8n");
                updateAlgorithmStatus('No path found! Algorithm completed without reaching the goal.');
            } else {
                if(audioReady) successSynth.triggerAttackRelease("C6", "4n");
                updateAlgorithmStatus('Path found! Algorithm completed successfully.');
                
                // Ensure final path is highlighted if we have visualization steps
                if (visualizationSteps.length > 0) {
                    const finalStep = visualizationSteps[visualizationSteps.length - 1];
                    if (finalStep.finalPath) {
                        finalStep.finalPath.forEach(node => {
                            if (!node.isStart && !node.isEnd) {
                                const nodeEl = document.getElementById(`node-${node.row}-${node.col}`);
                                nodeEl.classList.remove('node-closed-set', 'node-open-set', 'node-current', 'node-neighbor-exploring');
                                nodeEl.classList.add('node-shortest-path');
                            }
                        });
                    }
                }
            }
            setControlsEnabled(true);
            stepControls.classList.add('hidden');
            startBtn.classList.remove('hidden');
        }

        // --- PATHFINDING ALGORITHMS ---
        function getNodesInShortestPathOrder(endNode, algoNumber = 1) {
            const path = [];
            let currentNode = endNode;
            while (currentNode) {
                path.unshift(currentNode);
                currentNode = algoNumber === 1 ? currentNode.previousNode : currentNode.previousNode2;
            }
            return (path.length > 0 && path[0].isStart) ? path : [];
        }

        function dijkstra(startNode, endNode, algoNumber) {
            const visited = [];
            startNode[algoNumber === 1 ? 'distance' : 'distance2'] = 0;
            const unvisited = getAllNodes();
            while (unvisited.length) {
                unvisited.sort((a, b) => a[algoNumber === 1 ? 'distance' : 'distance2'] - b[algoNumber === 1 ? 'distance' : 'distance2']);
                const closest = unvisited.shift();
                if (closest.isWall) continue;
                if (closest[algoNumber === 1 ? 'distance' : 'distance2'] === Infinity) return visited;
                
                closest[algoNumber === 1 ? 'isVisited' : 'isVisited2'] = true;
                visited.push(closest);
                if (closest === endNode) return visited;

                const neighbors = getNeighbors(closest);
                for (const neighbor of neighbors) {
                    const isVisitedProp = algoNumber === 1 ? 'isVisited' : 'isVisited2';
                    if (neighbor[isVisitedProp]) continue;

                    const isDiagonal = Math.abs(closest.row - neighbor.row) === 1 && Math.abs(closest.col - neighbor.col) === 1;
                    const moveCost = isDiagonal ? Math.SQRT2 : 1;
                    const dist = closest[algoNumber === 1 ? 'distance' : 'distance2'] + moveCost;
                    
                    if (dist < neighbor[algoNumber === 1 ? 'distance' : 'distance2']) {
                        neighbor[algoNumber === 1 ? 'distance' : 'distance2'] = dist;
                        neighbor[algoNumber === 1 ? 'previousNode' : 'previousNode2'] = closest;
                    }
                }
            }
            return visited;
        }
        
        function astar(startNode, endNode, algoNumber) {
            const visited = [];
            const openSet = [startNode];
            startNode[algoNumber === 1 ? 'g' : 'g2'] = 0;
            startNode[algoNumber === 1 ? 'h' : 'h2'] = heuristic(startNode, endNode);
            startNode[algoNumber === 1 ? 'f' : 'f2'] = startNode[algoNumber === 1 ? 'h' : 'h2'];

            while (openSet.length > 0) {
                openSet.sort((a, b) => a[algoNumber === 1 ? 'f' : 'f2'] - b[algoNumber === 1 ? 'f' : 'f2']);
                const current = openSet.shift();
                if (current === endNode) return visited;
                if (current.isWall) continue;
                if (current[algoNumber === 1 ? 'f' : 'f2'] === Infinity) return visited;
                
                current[algoNumber === 1 ? 'isVisited' : 'isVisited2'] = true;
                visited.push(current);

                const neighbors = getNeighbors(current);
                for (const neighbor of neighbors) {
                    if (neighbor[algoNumber === 1 ? 'isVisited' : 'isVisited2']) continue;
                    const isDiagonal = Math.abs(current.row - neighbor.row) === 1 && Math.abs(current.col - neighbor.col) === 1;
                    const moveCost = isDiagonal ? Math.SQRT2 : 1;
                    const tentativeG = current[algoNumber === 1 ? 'g' : 'g2'] + moveCost;

                    if (tentativeG < neighbor[algoNumber === 1 ? 'g' : 'g2']) {
                        neighbor[algoNumber === 1 ? 'previousNode' : 'previousNode2'] = current;
                        neighbor[algoNumber === 1 ? 'g' : 'g2'] = tentativeG;
                        neighbor[algoNumber === 1 ? 'h' : 'h2'] = heuristic(neighbor, endNode);
                        neighbor[algoNumber === 1 ? 'f' : 'f2'] = neighbor[algoNumber === 1 ? 'g' : 'g2'] + neighbor[algoNumber === 1 ? 'h' : 'h2'];
                        if (!openSet.includes(neighbor)) {
                            openSet.push(neighbor);
                        }
                    }
                }
            }
            return visited;
        }
        
        function heuristic(nodeA, nodeB) {
            const dx = Math.abs(nodeA.col - nodeB.col);
            const dy = Math.abs(nodeA.row - nodeB.row);
            return allowDiagonals ? Math.sqrt(dx * dx + dy * dy) : dx + dy;
        }

        function bfs(startNode, endNode, algoNumber) {
            const visited = [];
            const queue = [startNode];
            startNode[algoNumber === 1 ? 'isVisited' : 'isVisited2'] = true;
            startNode[algoNumber === 1 ? 'distance' : 'distance2'] = 0;
            while (queue.length > 0) {
                const current = queue.shift();
                visited.push(current);
                if (current === endNode) return visited;
                const neighbors = getNeighbors(current);
                for (const neighbor of neighbors) {
                    if (!neighbor[algoNumber === 1 ? 'isVisited' : 'isVisited2'] && !neighbor.isWall) {
                        neighbor[algoNumber === 1 ? 'isVisited' : 'isVisited2'] = true;
                        neighbor[algoNumber === 1 ? 'previousNode' : 'previousNode2'] = current;
                        neighbor[algoNumber === 1 ? 'distance' : 'distance2'] = current[algoNumber === 1 ? 'distance' : 'distance2'] + 1;
                        queue.push(neighbor);
                    }
                }
            }
            return visited;
        }
        
        function dfs(startNode, endNode, algoNumber) {
            const visited = [];
            const stack = [startNode];
            while (stack.length > 0) {
                const current = stack.pop();
                if(current[algoNumber === 1 ? 'isVisited' : 'isVisited2'] || current.isWall) continue;
                current[algoNumber === 1 ? 'isVisited' : 'isVisited2'] = true;
                visited.push(current);
                if (current === endNode) return visited;
                const neighbors = getNeighbors(current);
                for (const neighbor of neighbors.reverse()) {
                    if (!neighbor[algoNumber === 1 ? 'isVisited' : 'isVisited2']) {
                        neighbor[algoNumber === 1 ? 'previousNode' : 'previousNode2'] = current;
                        stack.push(neighbor);
                    }
                }
            }
            return visited;
        }

        function greedyBFS(startNode, endNode, algoNumber) {
            const visited = [];
            const openSet = [startNode];
            while(openSet.length > 0) {
                openSet.sort((a,b) => heuristic(a, endNode) - heuristic(b, endNode));
                const current = openSet.shift();
                if(current.isWall || current[algoNumber === 1 ? 'isVisited' : 'isVisited2']) continue;
                current[algoNumber === 1 ? 'isVisited' : 'isVisited2'] = true;
                visited.push(current);
                if(current === endNode) return visited;
                const neighbors = getNeighbors(current);
                for(const neighbor of neighbors) {
                    if(!neighbor[algoNumber === 1 ? 'isVisited' : 'isVisited2']) {
                        neighbor[algoNumber === 1 ? 'previousNode' : 'previousNode2'] = current;
                        openSet.push(neighbor);
                    }
                }
            }
            return visited;
        }

        // --- HELPER FUNCTIONS ---
        function getAllNodes() { return grid.flat(); }
        function getNeighbors(node) {
            const neighbors = [];
            const { col, row } = node;
            const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
            if(allowDiagonals) dirs.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
            for(const [dr, dc] of dirs) {
                const newRow = row + dr;
                const newCol = col + dc;
                if(newRow >= 0 && newRow < GRID_HEIGHT && newCol >= 0 && newCol < GRID_WIDTH) {
                    neighbors.push(grid[newRow][newCol]);
                }
            }
            return neighbors;
        }
        
        // --- ENHANCED ALGORITHM VISUALIZATION ---
        function generateAlgorithmSteps(algo, startNode, endNode) {
            // Reset all nodes
            resetNodesForVisualization();
            
            switch (algo) {
                case 'astar': return generateAStarSteps(startNode, endNode);
                case 'dijkstra': return generateDijkstraSteps(startNode, endNode);
                case 'bfs': return generateBFSSteps(startNode, endNode);
                case 'dfs': return generateDFSSteps(startNode, endNode);
                case 'greedy-bfs': return generateGreedyBFSSteps(startNode, endNode);
                default: return [];
            }
        }

        function resetNodesForVisualization() {
            for (const row of grid) {
                for (const node of row) {
                    node.isVisited = false;
                    node.distance = Infinity;
                    node.previousNode = null;
                    node.g = Infinity;
                    node.h = 0;
                    node.f = Infinity;
                    node.isInOpenSet = false;
                    node.isInClosedSet = false;
                    node.isCurrent = false;
                    node.isNeighborBeingExplored = false;
                }
            }
        }

        function reconstructPath(endNode) {
            const path = [];
            let currentNode = endNode;
            while (currentNode) {
                path.unshift(currentNode);
                currentNode = currentNode.previousNode;
            }
            return path;
        }

        function generateAStarSteps(startNode, endNode) {
            const steps = [];
            const openSet = [startNode];
            const closedSet = new Set();
            
            startNode.g = 0;
            startNode.h = heuristic(startNode, endNode);
            startNode.f = startNode.h;
            startNode.isInOpenSet = true;
            
            steps.push({
                type: 'init',
                description: `A* Search initialized. Start node added to open set with f=${startNode.f.toFixed(1)}, g=${startNode.g}, h=${startNode.h.toFixed(1)}`,
                openSet: [...openSet],
                closedSet: new Set(),
                currentNode: null,
                neighborsBeingExplored: [],
                visitedCount: 0,
                pathLength: 0
            });

            while (openSet.length > 0) {
                // Sort by f value and get the node with lowest f
                openSet.sort((a, b) => a.f - b.f);
                const current = openSet.shift();
                current.isInOpenSet = false;
                
                if (current === endNode) {
                    const path = reconstructPath(endNode);
                    steps.push({
                        type: 'found',
                        description: `Goal reached! Path found with length ${path.length}`,
                        openSet: [...openSet],
                        closedSet: new Set(closedSet),
                        currentNode: current,
                        neighborsBeingExplored: [],
                        visitedCount: closedSet.size + 1,
                        pathLength: path.length,
                        finalPath: path
                    });
                    break;
                }

                if (current.isWall) continue;
                
                closedSet.add(current);
                current.isInClosedSet = true;
                current.isCurrent = true;
                
                steps.push({
                    type: 'processing',
                    description: `Processing node (${current.row},${current.col}) with f=${current.f.toFixed(1)} (g=${current.g.toFixed(1)} + h=${current.h.toFixed(1)})`,
                    openSet: [...openSet],
                    closedSet: new Set(closedSet),
                    currentNode: current,
                    neighborsBeingExplored: [],
                    visitedCount: closedSet.size,
                    pathLength: 0
                });

                const neighbors = getNeighbors(current);
                const neighborsToExplore = [];
                
                for (const neighbor of neighbors) {
                    if (closedSet.has(neighbor) || neighbor.isWall) continue;
                    
                    const isDiagonal = Math.abs(current.row - neighbor.row) === 1 && Math.abs(current.col - neighbor.col) === 1;
                    const moveCost = isDiagonal ? Math.SQRT2 : 1;
                    const tentativeG = current.g + moveCost;
                    
                    if (tentativeG < neighbor.g) {
                        neighbor.previousNode = current;
                        neighbor.g = tentativeG;
                        neighbor.h = heuristic(neighbor, endNode);
                        neighbor.f = neighbor.g + neighbor.h;
                        
                        if (!openSet.includes(neighbor)) {
                            openSet.push(neighbor);
                            neighbor.isInOpenSet = true;
                        }
                        
                        neighbor.isNeighborBeingExplored = true;
                        neighborsToExplore.push(neighbor);
                    }
                }
                
                if (neighborsToExplore.length > 0) {
                    steps.push({
                        type: 'exploring',
                        description: `Exploring ${neighborsToExplore.length} neighbors. Updated f-values: ${neighborsToExplore.map(n => `(${n.row},${n.col}):${n.f.toFixed(1)}`).join(', ')}`,
                        openSet: [...openSet],
                        closedSet: new Set(closedSet),
                        currentNode: current,
                        neighborsBeingExplored: neighborsToExplore,
                        visitedCount: closedSet.size,
                        pathLength: 0
                    });
                }
                
                // Reset current and neighbor states for next iteration
                current.isCurrent = false;
                neighborsToExplore.forEach(n => n.isNeighborBeingExplored = false);
            }

            if (steps.length === 0 || steps[steps.length - 1].type !== 'found') {
                steps.push({
                    type: 'failed',
                    description: 'No path found! Open set is empty.',
                    openSet: [],
                    closedSet: new Set(closedSet),
                    currentNode: null,
                    neighborsBeingExplored: [],
                    visitedCount: closedSet.size,
                    pathLength: 0
                });
            }

            return steps;
        }

        function generateDijkstraSteps(startNode, endNode) {
            const steps = [];
            const unvisited = getAllNodes();
            const visited = [];
            
            startNode.distance = 0;
            
            steps.push({
                type: 'init',
                description: `Dijkstra's Algorithm initialized. Start node distance set to 0`,
                openSet: unvisited.filter(n => n.distance < Infinity),
                closedSet: new Set(),
                currentNode: null,
                neighborsBeingExplored: [],
                visitedCount: 0,
                pathLength: 0
            });

            while (unvisited.length > 0) {
                unvisited.sort((a, b) => a.distance - b.distance);
                const current = unvisited.shift();
                
                if (current.isWall || current.distance === Infinity) continue;
                
                current.isVisited = true;
                visited.push(current);
                
                if (current === endNode) {
                    const path = reconstructPath(endNode);
                    steps.push({
                        type: 'found',
                        description: `Goal reached! Path found with distance ${current.distance.toFixed(1)}`,
                        openSet: unvisited.filter(n => n.distance < Infinity),
                        closedSet: new Set(visited),
                        currentNode: current,
                        neighborsBeingExplored: [],
                        visitedCount: visited.length,
                        pathLength: path.length,
                        finalPath: path
                    });
                    break;
                }
                
                steps.push({
                    type: 'processing',
                    description: `Processing node (${current.row},${current.col}) with distance ${current.distance.toFixed(1)}`,
                    openSet: unvisited.filter(n => n.distance < Infinity),
                    closedSet: new Set(visited),
                    currentNode: current,
                    neighborsBeingExplored: [],
                    visitedCount: visited.length,
                    pathLength: 0
                });

                const neighbors = getNeighbors(current);
                const neighborsToExplore = [];
                
                for (const neighbor of neighbors) {
                    if (neighbor.isVisited || neighbor.isWall) continue;
                    
                    const isDiagonal = Math.abs(current.row - neighbor.row) === 1 && Math.abs(current.col - neighbor.col) === 1;
                    const moveCost = isDiagonal ? Math.SQRT2 : 1;
                    const newDistance = current.distance + moveCost;
                    
                    if (newDistance < neighbor.distance) {
                        neighbor.distance = newDistance;
                        neighbor.previousNode = current;
                        neighbor.isNeighborBeingExplored = true;
                        neighborsToExplore.push(neighbor);
                    }
                }
                
                if (neighborsToExplore.length > 0) {
                    steps.push({
                        type: 'exploring',
                        description: `Updated distances for ${neighborsToExplore.length} neighbors: ${neighborsToExplore.map(n => `(${n.row},${n.col}):${n.distance.toFixed(1)}`).join(', ')}`,
                        openSet: unvisited.filter(n => n.distance < Infinity),
                        closedSet: new Set(visited),
                        currentNode: current,
                        neighborsBeingExplored: neighborsToExplore,
                        visitedCount: visited.length,
                        pathLength: 0
                    });
                    
                    neighborsToExplore.forEach(n => n.isNeighborBeingExplored = false);
                }
            }

            if (steps.length === 0 || steps[steps.length - 1].type !== 'found') {
                steps.push({
                    type: 'failed',
                    description: 'No path found! All reachable nodes explored.',
                    openSet: [],
                    closedSet: new Set(visited),
                    currentNode: null,
                    neighborsBeingExplored: [],
                    visitedCount: visited.length,
                    pathLength: 0
                });
            }

            return steps;
        }

        function generateBFSSteps(startNode, endNode) {
            const steps = [];
            const queue = [startNode];
            const visited = [];
            
            startNode.isVisited = true;
            startNode.distance = 0;
            
            steps.push({
                type: 'init',
                description: `BFS initialized. Start node added to queue`,
                openSet: [...queue],
                closedSet: new Set(),
                currentNode: null,
                neighborsBeingExplored: [],
                visitedCount: 0,
                pathLength: 0
            });

            while (queue.length > 0) {
                const current = queue.shift();
                visited.push(current);
                
                if (current === endNode) {
                    const path = reconstructPath(endNode);
                    steps.push({
                        type: 'found',
                        description: `Goal reached! Path found in ${current.distance} steps`,
                        openSet: [...queue],
                        closedSet: new Set(visited),
                        currentNode: current,
                        neighborsBeingExplored: [],
                        visitedCount: visited.length,
                        pathLength: path.length,
                        finalPath: path
                    });
                    break;
                }
                
                steps.push({
                    type: 'processing',
                    description: `Processing node (${current.row},${current.col}) at distance ${current.distance}`,
                    openSet: [...queue],
                    closedSet: new Set(visited),
                    currentNode: current,
                    neighborsBeingExplored: [],
                    visitedCount: visited.length,
                    pathLength: 0
                });

                const neighbors = getNeighbors(current);
                const neighborsToExplore = [];
                
                for (const neighbor of neighbors) {
                    if (!neighbor.isVisited && !neighbor.isWall && !queue.includes(neighbor)) {
                        neighbor.isVisited = true;
                        neighbor.previousNode = current;
                        neighbor.distance = current.distance + 1;
                        queue.push(neighbor);
                        neighbor.isNeighborBeingExplored = true;
                        neighborsToExplore.push(neighbor);
                    }
                }
                
                if (neighborsToExplore.length > 0) {
                    steps.push({
                        type: 'exploring',
                        description: `Added ${neighborsToExplore.length} neighbors to queue: ${neighborsToExplore.map(n => `(${n.row},${n.col})`).join(', ')}`,
                        openSet: [...queue],
                        closedSet: new Set(visited),
                        currentNode: current,
                        neighborsBeingExplored: neighborsToExplore,
                        visitedCount: visited.length,
                        pathLength: 0
                    });
                    
                    neighborsToExplore.forEach(n => n.isNeighborBeingExplored = false);
                }
            }

            if (steps.length === 0 || steps[steps.length - 1].type !== 'found') {
                steps.push({
                    type: 'failed',
                    description: 'No path found! Queue is empty.',
                    openSet: [],
                    closedSet: new Set(visited),
                    currentNode: null,
                    neighborsBeingExplored: [],
                    visitedCount: visited.length,
                    pathLength: 0
                });
            }

            return steps;
        }

        function generateDFSSteps(startNode, endNode) {
            const steps = [];
            const stack = [startNode];
            const visited = [];
            
            steps.push({
                type: 'init',
                description: `DFS initialized. Start node added to stack`,
                openSet: [...stack],
                closedSet: new Set(),
                currentNode: null,
                neighborsBeingExplored: [],
                visitedCount: 0,
                pathLength: 0
            });

            while (stack.length > 0) {
                const current = stack.pop();
                
                if (current.isVisited || current.isWall) continue;
                
                current.isVisited = true;
                visited.push(current);
                
                if (current === endNode) {
                    const path = reconstructPath(endNode);
                    steps.push({
                        type: 'found',
                        description: `Goal reached! Path found`,
                        openSet: [...stack],
                        closedSet: new Set(visited),
                        currentNode: current,
                        neighborsBeingExplored: [],
                        visitedCount: visited.length,
                        pathLength: path.length,
                        finalPath: path
                    });
                    break;
                }
                
                steps.push({
                    type: 'processing',
                    description: `Processing node (${current.row},${current.col}) from stack`,
                    openSet: [...stack],
                    closedSet: new Set(visited),
                    currentNode: current,
                    neighborsBeingExplored: [],
                    visitedCount: visited.length,
                    pathLength: 0
                });

                const neighbors = getNeighbors(current);
                const neighborsToExplore = [];
                
                for (const neighbor of neighbors.reverse()) {
                    if (!neighbor.isVisited && !neighbor.isWall) {
                        neighbor.previousNode = current;
                        stack.push(neighbor);
                        neighbor.isNeighborBeingExplored = true;
                        neighborsToExplore.push(neighbor);
                    }
                }
                
                if (neighborsToExplore.length > 0) {
                    steps.push({
                        type: 'exploring',
                        description: `Added ${neighborsToExplore.length} neighbors to stack: ${neighborsToExplore.map(n => `(${n.row},${n.col})`).join(', ')}`,
                        openSet: [...stack],
                        closedSet: new Set(visited),
                        currentNode: current,
                        neighborsBeingExplored: neighborsToExplore,
                        visitedCount: visited.length,
                        pathLength: 0
                    });
                    
                    neighborsToExplore.forEach(n => n.isNeighborBeingExplored = false);
                }
            }

            if (steps.length === 0 || steps[steps.length - 1].type !== 'found') {
                steps.push({
                    type: 'failed',
                    description: 'No path found! Stack is empty.',
                    openSet: [],
                    closedSet: new Set(visited),
                    currentNode: null,
                    neighborsBeingExplored: [],
                    visitedCount: visited.length,
                    pathLength: 0
                });
            }

            return steps;
        }

        function generateGreedyBFSSteps(startNode, endNode) {
            const steps = [];
            const openSet = [startNode];
            const closedSet = new Set();
            
            steps.push({
                type: 'init',
                description: `Greedy Best-First Search initialized. Start node added to open set`,
                openSet: [...openSet],
                closedSet: new Set(),
                currentNode: null,
                neighborsBeingExplored: [],
                visitedCount: 0,
                pathLength: 0
            });

            while (openSet.length > 0) {
                openSet.sort((a, b) => heuristic(a, endNode) - heuristic(b, endNode));
                const current = openSet.shift();
                
                if (current.isWall || closedSet.has(current)) continue;
                
                closedSet.add(current);
                current.isVisited = true;
                
                if (current === endNode) {
                    const path = reconstructPath(endNode);
                    steps.push({
                        type: 'found',
                        description: `Goal reached! Path found`,
                        openSet: [...openSet],
                        closedSet: new Set(closedSet),
                        currentNode: current,
                        neighborsBeingExplored: [],
                        visitedCount: closedSet.size,
                        pathLength: path.length,
                        finalPath: path
                    });
                    break;
                }
                
                const hValue = heuristic(current, endNode);
                steps.push({
                    type: 'processing',
                    description: `Processing node (${current.row},${current.col}) with heuristic ${hValue.toFixed(1)}`,
                    openSet: [...openSet],
                    closedSet: new Set(closedSet),
                    currentNode: current,
                    neighborsBeingExplored: [],
                    visitedCount: closedSet.size,
                    pathLength: 0
                });

                const neighbors = getNeighbors(current);
                const neighborsToExplore = [];
                
                for (const neighbor of neighbors) {
                    if (!closedSet.has(neighbor) && !neighbor.isWall && !openSet.includes(neighbor)) {
                        neighbor.previousNode = current;
                        openSet.push(neighbor);
                        neighbor.isNeighborBeingExplored = true;
                        neighborsToExplore.push(neighbor);
                    }
                }
                
                if (neighborsToExplore.length > 0) {
                    steps.push({
                        type: 'exploring',
                        description: `Added ${neighborsToExplore.length} neighbors. Heuristics: ${neighborsToExplore.map(n => `(${n.row},${n.col}):${heuristic(n, endNode).toFixed(1)}`).join(', ')}`,
                        openSet: [...openSet],
                        closedSet: new Set(closedSet),
                        currentNode: current,
                        neighborsBeingExplored: neighborsToExplore,
                        visitedCount: closedSet.size,
                        pathLength: 0
                    });
                    
                    neighborsToExplore.forEach(n => n.isNeighborBeingExplored = false);
                }
            }

            if (steps.length === 0 || steps[steps.length - 1].type !== 'found') {
                steps.push({
                    type: 'failed',
                    description: 'No path found! Open set is empty.',
                    openSet: [],
                    closedSet: new Set(closedSet),
                    currentNode: null,
                    neighborsBeingExplored: [],
                    visitedCount: closedSet.size,
                    pathLength: 0
                });
            }

            return steps;
        }

        function animateAlgorithmSteps() {
            if (currentStepIndex >= visualizationSteps.length) {
                finishVisualization(visualizationSteps.length > 0 && visualizationSteps[visualizationSteps.length - 1].type === 'found');
                return;
            }
            
            if (isPaused) return;
            
            const step = visualizationSteps[currentStepIndex];
            visualizeStep(step);
            
            // Update the algorithm status display
            updateAlgorithmStatus(step.description);
            
            // Update step counter
            updateStepCounter();
            
            currentStepIndex++;
            visualizationTimeout = setTimeout(() => animateAlgorithmSteps(), Math.max(50, 200 - animationSpeed * 1.5));
        }

        function updateStepCounter() {
            if (stepCounter) {
                stepCounter.textContent = `Step ${currentStepIndex + 1} of ${visualizationSteps.length}`;
            }
        }

        function visualizeStep(step) {
            // Clear previous visual states
            clearVisualStates();
            
            // Show closed set nodes first (visited/explored nodes)
            step.closedSet.forEach(node => {
                if (!node.isStart && !node.isEnd) {
                    const nodeEl = document.getElementById(`node-${node.row}-${node.col}`);
                    nodeEl.classList.add('node-closed-set');
                }
            });
            
            // Show open set nodes (frontier/to be explored)
            step.openSet.forEach(node => {
                if (!node.isStart && !node.isEnd) {
                    const nodeEl = document.getElementById(`node-${node.row}-${node.col}`);
                    nodeEl.classList.add('node-open-set');
                    if (showAlgorithmDetails) {
                        nodeEl.title = `f=${node.f.toFixed(1)} g=${node.g.toFixed(1)} h=${node.h.toFixed(1)}`;
                    }
                }
            });
            
            // Show current node being processed
            if (step.currentNode && !step.currentNode.isStart && !step.currentNode.isEnd) {
                const nodeEl = document.getElementById(`node-${step.currentNode.row}-${step.currentNode.col}`);
                nodeEl.classList.add('node-current');
            }
            
            // Show neighbors being explored
            step.neighborsBeingExplored.forEach(node => {
                if (!node.isStart && !node.isEnd) {
                    const nodeEl = document.getElementById(`node-${node.row}-${node.col}`);
                    nodeEl.classList.add('node-neighbor-exploring');
                }
            });
            
            // Show final path if found (this is the most important part)
            if (step.finalPath && step.finalPath.length > 0) {
                step.finalPath.forEach((node, index) => {
                    if (!node.isStart && !node.isEnd) {
                        setTimeout(() => {
                            const nodeEl = document.getElementById(`node-${node.row}-${node.col}`);
                            nodeEl.classList.remove('node-closed-set', 'node-open-set', 'node-current', 'node-neighbor-exploring');
                            nodeEl.classList.add('node-shortest-path');
                        }, index * 50); // Animate path drawing
                    }
                });
            }
        }

        function clearVisualStates() {
            for (const row of grid) {
                for (const node of row) {
                    const nodeEl = document.getElementById(`node-${node.row}-${node.col}`);
                    nodeEl.classList.remove('node-open-set', 'node-closed-set', 'node-current', 'node-neighbor-exploring');
                    nodeEl.title = '';
                }
            }
        }

        function updateAlgorithmStatus(description) {
            const statusEl = document.getElementById('algorithm-status');
            if (statusEl) {
                statusEl.textContent = description;
            }
        }
        
        // --- UI CONTROL FUNCTIONS ---
        function clearBoard() {
             if (isVisualizing) return;
             hideMessage();
            for (const row of grid) {
                for (const node of row) {
                    node.isWall = false;
                    const nodeEl = document.getElementById(`node-${node.row}-${node.col}`);
                    if (!node.isStart && !node.isEnd) nodeEl.className = 'node';
                }
            }
            clearPath();
        }
        function clearPath(clearUserPath = true) {
             if (isVisualizing) return;
             hideMessage();
             if (clearUserPath) {
                userPath.forEach(node => document.getElementById(`node-${node.row}-${node.col}`).classList.remove('node-user-path'));
                userPath = [];
             }
            for (const row of grid) {
                for (const node of row) {
                    node.isVisited = false; node.isVisited2 = false;
                    node.distance = Infinity; node.distance2 = Infinity;
                    node.previousNode = null; node.previousNode2 = null;
                    node.g = Infinity; node.h = 0; node.f = Infinity;
                    node.g2 = Infinity; node.h2 = 0; node.f2 = Infinity;
                    // Clear enhanced visualization states
                    node.isInOpenSet = false;
                    node.isInClosedSet = false;
                    node.isCurrent = false;
                    node.isNeighborBeingExplored = false;
                    
                    const nodeEl = document.getElementById(`node-${node.row}-${node.col}`);
                    const classList = ['node'];
                    if (node.isStart) classList.push('node-start');
                    if (node.isEnd) classList.push('node-end');
                    if (node.isWall) classList.push('node-wall');
                    if (userPath.includes(node)) classList.push('node-user-path');
                    nodeEl.className = classList.join(' ');
                    nodeEl.title = '';
                }
            }
            updateStatsUI();
            // Reset algorithm status
            updateAlgorithmStatus('Ready to start visualization...');
            // Reset step counter
            if (stepCounter) {
                stepCounter.textContent = 'Step 0 of 0';
            }
        }
        function setControlsEnabled(enabled) {
            const elements = [startBtn, clearBoardBtn, clearPathBtn, algorithmSelect, diagonalCheckbox, speedSlider, mazeBtn, compareCheckbox, beatAlgoCheckbox, algorithmSelect2];
            elements.forEach(el => {
                el.disabled = !enabled;
                el.classList.toggle('opacity-50', !enabled);
                el.classList.toggle('cursor-not-allowed', !enabled);
            });
        }
        function showMessage(text, ...classes) {
            messageBar.textContent = text;
            messageBar.className = 'w-full max-w-7xl mb-4 p-3 rounded-md';
            messageBar.classList.add(...classes);
            messageBar.classList.remove('hidden');
        }
        function hideMessage() { messageBar.classList.add('hidden'); }
        function updateStatsUI(algoNum, stats) {
            if (isCompareMode) {
                if (!document.getElementById('stats-1')) {
                    statsContainer.innerHTML = `
                        <div id="stats-1" class="border-r border-gray-200 pr-4 text-center">
                            <div id="stats-algo-1-name" class="font-bold text-sm text-cyan-600">Algo 1</div>
                            <div><strong id="stats-visited-1">0</strong> Visited</div>
                            <div><strong id="stats-length-1">0</strong> Length</div>
                        </div>
                        <div id="stats-2" class="pl-4 text-center">
                            <div id="stats-algo-2-name" class="font-bold text-sm text-purple-600">Algo 2</div>
                            <div><strong id="stats-visited-2">0</strong> Visited</div>
                            <div><strong id="stats-length-2">0</strong> Length</div>
                        </div>`;
                }
                if (algoNum && stats) {
                    document.getElementById(`stats-visited-${algoNum}`).textContent = stats.visited;
                    document.getElementById(`stats-length-${algoNum}`).textContent = stats.length;
                    if(algoNum === 1) document.getElementById('stats-algo-1-name').textContent = algorithmSelect.options[algorithmSelect.selectedIndex].text;
                    if(algoNum === 2) document.getElementById('stats-algo-2-name').textContent = algorithmSelect2.options[algorithmSelect2.selectedIndex].text;
                }
            } else {
                 statsContainer.innerHTML = `
                    <div id="stats-visited" class="text-center"><strong>0</strong> Visited</div>
                    <div id="stats-path-length" class="text-center"><strong>0</strong> Path Length</div>`;
                if (algoNum && stats) {
                    document.getElementById('stats-visited').innerHTML = `<strong>${stats.visited}</strong> Visited`;
                    document.getElementById('stats-path-length').innerHTML = `<strong>${stats.length}</strong> Path Length`;
                }
            }
        }

        // --- MAZE & PUZZLE GENERATION ---
        function handleGenerateMaze() {
            if (isVisualizing) return;
            const type = Math.random() > 0.5 ? 'recursive' : 'prims';
            isVisualizing = true; setControlsEnabled(false); clearBoard();
            const walls = [];
            if (type === 'recursive') {
                addOuterWalls(walls);
                addInnerWalls(true, 1, GRID_WIDTH - 2, 1, GRID_HEIGHT - 2, walls);
            } else {
                generatePrimsMaze(walls);
            }
            animateMaze(walls);
        }
        function generatePrimsMaze(wallsToAnimate) {
            for (let r = 0; r < GRID_HEIGHT; r++) for (let c = 0; c < GRID_WIDTH; c++) if (!grid[r][c].isStart && !grid[r][c].isEnd) grid[r][c].isWall = true;
            const startR = 2 * Math.floor(Math.random() * Math.floor((GRID_HEIGHT-1)/2)) + 1;
            const startC = 2 * Math.floor(Math.random() * Math.floor((GRID_WIDTH-1)/2)) + 1;
            grid[startR][startC].isWall = false;
            const frontier = [];
            const dirs = [[0, 2], [0, -2], [2, 0], [-2, 0]];
            for (const [dr, dc] of dirs) {
                const nr = startR + dr, nc = startC + dc;
                if (nr > 0 && nr < GRID_HEIGHT - 1 && nc > 0 && nc < GRID_WIDTH - 1) frontier.push(grid[nr][nc]);
            }
            while (frontier.length > 0) {
                const randIndex = Math.floor(Math.random() * frontier.length);
                const current = frontier.splice(randIndex, 1)[0];
                const neighbors = [];
                for (const [dr, dc] of dirs) {
                    const nr = current.row + dr, nc = current.col + dc;
                    if (nr > 0 && nr < GRID_HEIGHT - 1 && nc > 0 && nc < GRID_WIDTH - 1 && !grid[nr][nc].isWall) neighbors.push(grid[nr][nc]);
                }
                if(neighbors.length > 0) {
                    const neighbor = neighbors[Math.floor(Math.random() * neighbors.length)];
                    const passageR = (current.row + neighbor.row) / 2;
                    const passageC = (current.col + neighbor.col) / 2;
                    grid[current.row][current.col].isWall = false;
                    grid[passageR][passageC].isWall = false;
                    for (const [dr, dc] of dirs) {
                        const nr = current.row + dr, nc = current.col + dc;
                        if (nr > 0 && nr < GRID_HEIGHT - 1 && nc > 0 && nc < GRID_WIDTH - 1 && grid[nr][nc].isWall) if(!frontier.includes(grid[nr][nc])) frontier.push(grid[nr][nc]);
                    }
                }
            }
             for (let r = 0; r < GRID_HEIGHT; r++) for (let c = 0; c < GRID_WIDTH; c++) if (grid[r][c].isWall) wallsToAnimate.push([r, c]);
        }
        function animateMaze(walls) {
            for (let i = 0; i < walls.length; i++) {
                setTimeout(() => {
                    const [row, col] = walls[i];
                    if (grid[row] && grid[row][col] && !grid[row][col].isStart && !grid[row][col].isEnd) {
                       document.getElementById(`node-${row}-${col}`).classList.add('node-wall');
                       grid[row][col].isWall = true;
                    }
                    if (i === walls.length - 1) {
                        isVisualizing = false;
                        setControlsEnabled(true);
                    }
                }, 5 * i);
            }
        }
        function addOuterWalls(walls) { for (let i = 0; i < GRID_HEIGHT; i++) for (let j = 0; j < GRID_WIDTH; j++) if (i === 0 || i === GRID_HEIGHT - 1 || j === 0 || j === GRID_WIDTH - 1) walls.push([i, j]); }
        function addInnerWalls(h, minX, maxX, minY, maxY, walls) {
            if (h) {
                if (maxX - minX < 2) return;
                const y = Math.floor(randomNumber(minY, maxY) / 2) * 2;
                addHWall(minX, maxX, y, walls);
                addInnerWalls(!h, minX, maxX, minY, y - 1, walls);
                addInnerWalls(!h, minX, maxX, y + 1, maxY, walls);
            } else {
                if (maxY - minY < 2) return;
                const x = Math.floor(randomNumber(minX, maxX) / 2) * 2;
                addVWall(minY, maxY, x, walls);
                addInnerWalls(!h, minX, x - 1, minY, maxY, walls);
                addInnerWalls(!h, x + 1, maxX, minY, maxY, walls);
            }
        }
        function addHWall(minX, maxX, y, walls) { const hole = Math.floor(randomNumber(minX, maxX) / 2) * 2 + 1; for (let i = minX; i <= maxX; i++) if (i !== hole) walls.push([y, i]); }
        function addVWall(minY, maxY, x, walls) { const hole = Math.floor(randomNumber(minY, maxY) / 2) * 2 + 1; for (let i = minY; i <= maxY; i++) if (i !== hole) walls.push([i, x]); }
        function randomNumber(min, max) { return Math.floor(Math.random() * (max - min + 1) + min); }

        // --- MODAL LOGIC ---
        const algoInfo = { astar: { title: "A* Search", desc: "A* is one of the most popular pathfinding algorithms. It's an extension of Dijkstra's Algorithm but uses a 'heuristic'—an educated guess—to guide its search towards the end node. This makes it much faster in many cases.", perf: "Guarantees the shortest path. It is generally more performant than Dijkstra's because it explores fewer nodes." }, dijkstra: { title: "Dijkstra's Algorithm", desc: "Dijkstra's explores outwards from the start node, visiting the closest unvisited node at each step. It's like ripples expanding in a pond.", perf: "Guarantees the shortest path. However, it can be inefficient as it explores in all directions, even those leading away from the goal." }, bfs: { title: "Breadth-First Search (BFS)", desc: "BFS explores all neighbors at the present depth prior to moving on to the nodes at the next depth level. It does not consider node weights.", perf: "Guarantees the shortest path in terms of number of nodes (not cost). In unweighted grids, this is the true shortest path." }, dfs: { title: "Depth-First Search (DFS)", desc: "DFS explores as far as possible down one branch before backtracking. It does not consider node weights.", perf: "Does not guarantee the shortest path. It can be very fast but often finds a suboptimal, meandering path." }, 'greedy-bfs': { title: "Greedy Best-First Search", desc: "Greedy BFS is 'greedy' because it always chooses the path that appears best at the moment. It only uses the heuristic to estimate how close it is to the end, ignoring the cost of the path so far.", perf: "Does NOT guarantee the shortest path. It's often very fast but can be easily fooled into taking a suboptimal route." } };
        function showInfoModal() { const key = algorithmSelect.value; document.getElementById('info-title').textContent = algoInfo[key].title; document.getElementById('info-desc').textContent = algoInfo[key].desc; document.getElementById('info-perf').textContent = algoInfo[key].perf; infoModal.style.display = 'flex'; }

        // --- NEW FEATURE IMPLEMENTATIONS ---
        function handleDrawUserPath(row, col) {
            const node = grid[row][col];
            if (node.isWall || userPath.includes(node)) return;
            if (userPath.length > 0) {
                const lastNode = userPath[userPath.length - 1];
                const dx = Math.abs(lastNode.col - node.col);
                const dy = Math.abs(lastNode.row - node.row);
                if (dx > 1 || dy > 1) return;
            } else { if (!node.isStart) return; }
            userPath.push(node);
            document.getElementById(`node-${row}-${col}`).classList.add('node-user-path');
            if (node.isEnd) finishUserPath();
        }
        function finishUserPath() {
            const userLength = userPath.length;
            const algo = algorithmSelect.value;
            const startNode = grid[START_NODE_ROW][START_NODE_COL];
            const endNode = grid[END_NODE_ROW][END_NODE_COL];
            clearPath(false);
            const { path: algoPath } = runAlgorithm(algo, startNode, endNode, 1);
            const algoLength = algoPath.length;
            algoPath.forEach(node => { if(!node.isStart && !node.isEnd) document.getElementById(`node-${node.row}-${node.col}`).classList.add('node-shortest-path'); });
            showMessage(`Your Path Length: ${userLength}. Optimal Path Length: ${algoLength}`, 'bg-blue-100', 'border-l-4', 'border-blue-500', 'text-blue-700');
            beatAlgoCheckbox.checked = false;
            isBeatTheAlgoMode = false;
        }

        // --- INITIAL SETUP & EVENT LISTENERS ---
        initializeGrid();
        startBtn.addEventListener('click', visualize);
        clearPathBtn.addEventListener('click', () => clearPath(true));
        clearBoardBtn.addEventListener('click', () => initializeGrid());
        diagonalCheckbox.addEventListener('change', (e) => { allowDiagonals = e.target.checked; });
        speedSlider.addEventListener('input', (e) => { animationSpeed = parseInt(e.target.value); });
        learnMoreBtn.addEventListener('click', showInfoModal);
        closeInfoModalBtn.addEventListener('click', () => infoModal.style.display = 'none');
        mazeBtn.addEventListener('click', handleGenerateMaze);
        pauseBtn.addEventListener('click', () => { 
            isPaused = true; 
            clearTimeout(visualizationTimeout); 
            pauseBtn.classList.add('hidden');
            resumeBtn.classList.remove('hidden');
        });
        
        resumeBtn.addEventListener('click', () => { 
            isPaused = false; 
            pauseBtn.classList.remove('hidden');
            resumeBtn.classList.add('hidden');
            if (isCompareMode) {
                animate([], []); // Resume old system
            } else {
                animateAlgorithmSteps(); // Resume new system
            }
        });
        
        nextStepBtn.addEventListener('click', () => {
            if (!isPaused) return;
            if (isCompareMode) {
                // For comparison mode, manually step through the old system
                // This would need more complex implementation
            } else {
                // Step through one algorithm step
                if (currentStepIndex < visualizationSteps.length) {
                    const step = visualizationSteps[currentStepIndex];
                    visualizeStep(step);
                    updateAlgorithmStatus(step.description);
                    currentStepIndex++;
                    updateStepCounter();
                }
                if (currentStepIndex >= visualizationSteps.length) {
                    finishVisualization(visualizationSteps.length > 0 && visualizationSteps[visualizationSteps.length - 1].type === 'found');
                }
            }
        });
        
        prevStepBtn.addEventListener('click', () => {
            if (!isPaused) return;
            if (isCompareMode) {
                // For comparison mode, would need more complex implementation
            } else {
                // Step back one algorithm step
                if (currentStepIndex > 0) {
                    currentStepIndex--;
                    if (currentStepIndex >= 0 && currentStepIndex < visualizationSteps.length) {
                        const step = visualizationSteps[currentStepIndex];
                        visualizeStep(step);
                        updateAlgorithmStatus(step.description);
                        updateStepCounter();
                    }
                }
            }
        });
        
        compareCheckbox.addEventListener('change', (e) => {
            isCompareMode = e.target.checked;
            algorithmSelect2.classList.toggle('hidden', !isCompareMode);
            updateStatsUI();
            if (isCompareMode) {
                algorithmSelect2.innerHTML = algorithmSelect.innerHTML;
                algorithmSelect2.value = 'dijkstra';
            }
        });

        beatAlgoCheckbox.addEventListener('change', (e) => {
            isBeatTheAlgoMode = e.target.checked;
            clearPath();
            if (isBeatTheAlgoMode) {
                showMessage('Draw your path from the start to the end node!', 'bg-green-100', 'border-l-4', 'border-green-500', 'text-green-700');
            } else {
                hideMessage();
            }
        });
        
        window.addEventListener('resize', () => { if (!isVisualizing) setTimeout(initializeGrid, 250); });
    });