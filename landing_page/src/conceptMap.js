import * as d3 from 'd3';

export function createConceptMap(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  // Clear any existing content
  container.innerHTML = '';

  // Get container dimensions
  const width = container.clientWidth;
  const height = container.clientHeight || 500;

  // Get caption element
  const captionElement = document.getElementById('concept-map-caption');

  // Define all concept maps
  const conceptMaps = [
    // 1. Momentum in Classical Mechanics
    {
      name: 'Momentum',
      caption: 'Explore the ins and outs of momentum',
      nodes: [
        { id: 'momentum', label: 'Momentum', group: 1, size: 20, stage: 0 },
        { id: 'linear', label: 'Linear Momentum', group: 2, size: 18, stage: 1 },
        { id: 'angular', label: 'Angular Momentum', group: 2, size: 18, stage: 1 },
        { id: 'conservation', label: 'Conservation Laws', group: 2, size: 16, stage: 1 },
        { id: 'impulse', label: 'Impulse', group: 2, size: 16, stage: 1 },
        { id: 'com', label: 'Center of Mass', group: 2, size: 14, stage: 1 },
        { id: 'collisions', label: 'Collisions', group: 3, size: 14, stage: 2 },
        { id: 'force', label: 'Force & Momentum', group: 3, size: 14, stage: 2 },
        { id: 'inertia', label: 'Rotational Inertia', group: 3, size: 14, stage: 2 },
        { id: 'torque', label: 'Torque', group: 3, size: 12, stage: 2 },
        { id: 'systems', label: 'System of Particles', group: 4, size: 12, stage: 2 },
        { id: 'vectors', label: 'Vector Analysis', group: 4, size: 12, stage: 2 },
        { id: 'elastic', label: 'Elastic Collisions', group: 5, size: 11, stage: 3 },
        { id: 'inelastic', label: 'Inelastic Collisions', group: 5, size: 11, stage: 3 },
        { id: 'transfer', label: 'Momentum Transfer', group: 5, size: 10, stage: 3 },
        { id: 'rocket', label: 'Rocket Propulsion', group: 5, size: 10, stage: 3 },
      ],
      links: [
        { source: 'momentum', target: 'linear', strength: 2, stage: 1 },
        { source: 'momentum', target: 'angular', strength: 2, stage: 1 },
        { source: 'momentum', target: 'conservation', strength: 2, stage: 1 },
        { source: 'momentum', target: 'impulse', strength: 1.8, stage: 1 },
        { source: 'momentum', target: 'com', strength: 1.5, stage: 1 },
        { source: 'linear', target: 'collisions', strength: 2, stage: 2 },
        { source: 'linear', target: 'force', strength: 1.8, stage: 2 },
        { source: 'linear', target: 'vectors', strength: 1.5, stage: 2 },
        { source: 'angular', target: 'inertia', strength: 2, stage: 2 },
        { source: 'angular', target: 'torque', strength: 2, stage: 2 },
        { source: 'conservation', target: 'collisions', strength: 1.8, stage: 2 },
        { source: 'conservation', target: 'systems', strength: 1.5, stage: 2 },
        { source: 'impulse', target: 'force', strength: 2, stage: 2 },
        { source: 'com', target: 'systems', strength: 1.8, stage: 2 },
        { source: 'torque', target: 'inertia', strength: 1.5, stage: 2 },
        { source: 'collisions', target: 'elastic', strength: 1.8, stage: 3 },
        { source: 'collisions', target: 'inelastic', strength: 1.8, stage: 3 },
        { source: 'collisions', target: 'transfer', strength: 1.5, stage: 3 },
        { source: 'conservation', target: 'elastic', strength: 1.5, stage: 3 },
        { source: 'conservation', target: 'rocket', strength: 1.3, stage: 3 },
        { source: 'systems', target: 'rocket', strength: 1.5, stage: 3 },
        { source: 'force', target: 'transfer', strength: 1.3, stage: 3 },
      ]
    },

    // 2. World War II
    {
      name: 'WW2',
      caption: 'Uncover the complex events that shaped World War II',
      nodes: [
        { id: 'ww2', label: 'World War II', group: 1, size: 20, stage: 0 },
        { id: 'causes', label: 'Causes', group: 2, size: 18, stage: 1 },
        { id: 'european', label: 'European Theater', group: 2, size: 18, stage: 1 },
        { id: 'pacific', label: 'Pacific Theater', group: 2, size: 18, stage: 1 },
        { id: 'holocaust', label: 'Holocaust', group: 2, size: 16, stage: 1 },
        { id: 'homefront', label: 'Home Front', group: 2, size: 14, stage: 1 },
        { id: 'treaty', label: 'Treaty of Versailles', group: 3, size: 14, stage: 2 },
        { id: 'axis', label: 'Axis Powers', group: 3, size: 14, stage: 2 },
        { id: 'allies', label: 'Allied Powers', group: 3, size: 14, stage: 2 },
        { id: 'dday', label: 'D-Day', group: 4, size: 12, stage: 2 },
        { id: 'stalingrad', label: 'Battle of Stalingrad', group: 4, size: 12, stage: 2 },
        { id: 'pearlharbor', label: 'Pearl Harbor', group: 4, size: 12, stage: 2 },
        { id: 'midway', label: 'Battle of Midway', group: 5, size: 11, stage: 3 },
        { id: 'hiroshima', label: 'Atomic Bombs', group: 5, size: 11, stage: 3 },
        { id: 'resistance', label: 'Resistance Movements', group: 5, size: 10, stage: 3 },
        { id: 'postwar', label: 'Post-War Order', group: 5, size: 10, stage: 3 },
      ],
      links: [
        { source: 'ww2', target: 'causes', strength: 2, stage: 1 },
        { source: 'ww2', target: 'european', strength: 2, stage: 1 },
        { source: 'ww2', target: 'pacific', strength: 2, stage: 1 },
        { source: 'ww2', target: 'holocaust', strength: 1.8, stage: 1 },
        { source: 'ww2', target: 'homefront', strength: 1.5, stage: 1 },
        { source: 'causes', target: 'treaty', strength: 2, stage: 2 },
        { source: 'causes', target: 'axis', strength: 1.8, stage: 2 },
        { source: 'european', target: 'axis', strength: 1.8, stage: 2 },
        { source: 'european', target: 'allies', strength: 1.8, stage: 2 },
        { source: 'european', target: 'dday', strength: 2, stage: 2 },
        { source: 'european', target: 'stalingrad', strength: 1.8, stage: 2 },
        { source: 'pacific', target: 'allies', strength: 1.8, stage: 2 },
        { source: 'pacific', target: 'pearlharbor', strength: 2, stage: 2 },
        { source: 'holocaust', target: 'axis', strength: 1.5, stage: 2 },
        { source: 'pacific', target: 'midway', strength: 1.8, stage: 3 },
        { source: 'pacific', target: 'hiroshima', strength: 1.8, stage: 3 },
        { source: 'european', target: 'resistance', strength: 1.5, stage: 3 },
        { source: 'allies', target: 'postwar', strength: 1.8, stage: 3 },
        { source: 'axis', target: 'postwar', strength: 1.3, stage: 3 },
      ]
    },

    // 3. Photosynthesis
    {
      name: 'Photosynthesis',
      caption: 'Discover how plants convert light into life',
      nodes: [
        { id: 'photo', label: 'Photosynthesis', group: 1, size: 20, stage: 0 },
        { id: 'light', label: 'Light Reactions', group: 2, size: 18, stage: 1 },
        { id: 'calvin', label: 'Calvin Cycle', group: 2, size: 18, stage: 1 },
        { id: 'chloroplast', label: 'Chloroplasts', group: 2, size: 16, stage: 1 },
        { id: 'pigments', label: 'Pigments', group: 2, size: 16, stage: 1 },
        { id: 'products', label: 'Products', group: 2, size: 14, stage: 1 },
        { id: 'psii', label: 'Photosystem II', group: 3, size: 14, stage: 2 },
        { id: 'psi', label: 'Photosystem I', group: 3, size: 14, stage: 2 },
        { id: 'etc', label: 'Electron Transport', group: 3, size: 14, stage: 2 },
        { id: 'atp', label: 'ATP Synthesis', group: 4, size: 12, stage: 2 },
        { id: 'nadph', label: 'NADPH Production', group: 4, size: 12, stage: 2 },
        { id: 'co2', label: 'CO₂ Fixation', group: 4, size: 12, stage: 2 },
        { id: 'rubisco', label: 'RuBisCO', group: 5, size: 11, stage: 3 },
        { id: 'glucose', label: 'Glucose', group: 5, size: 11, stage: 3 },
        { id: 'oxygen', label: 'Oxygen Release', group: 5, size: 10, stage: 3 },
        { id: 'c4', label: 'C4 Pathway', group: 5, size: 10, stage: 3 },
      ],
      links: [
        { source: 'photo', target: 'light', strength: 2, stage: 1 },
        { source: 'photo', target: 'calvin', strength: 2, stage: 1 },
        { source: 'photo', target: 'chloroplast', strength: 2, stage: 1 },
        { source: 'photo', target: 'pigments', strength: 1.8, stage: 1 },
        { source: 'photo', target: 'products', strength: 1.5, stage: 1 },
        { source: 'light', target: 'psii', strength: 2, stage: 2 },
        { source: 'light', target: 'psi', strength: 2, stage: 2 },
        { source: 'light', target: 'etc', strength: 1.8, stage: 2 },
        { source: 'psii', target: 'etc', strength: 1.8, stage: 2 },
        { source: 'psi', target: 'etc', strength: 1.8, stage: 2 },
        { source: 'etc', target: 'atp', strength: 2, stage: 2 },
        { source: 'etc', target: 'nadph', strength: 2, stage: 2 },
        { source: 'calvin', target: 'co2', strength: 2, stage: 2 },
        { source: 'calvin', target: 'atp', strength: 1.5, stage: 2 },
        { source: 'calvin', target: 'nadph', strength: 1.5, stage: 2 },
        { source: 'co2', target: 'rubisco', strength: 2, stage: 3 },
        { source: 'calvin', target: 'glucose', strength: 1.8, stage: 3 },
        { source: 'psii', target: 'oxygen', strength: 1.8, stage: 3 },
        { source: 'calvin', target: 'c4', strength: 1.5, stage: 3 },
      ]
    },

    // 4. Algorithms
    {
      name: 'Algorithms',
      caption: 'Master the fundamental algorithms that power computing',
      nodes: [
        { id: 'algo', label: 'Algorithms', group: 1, size: 20, stage: 0 },
        { id: 'sorting', label: 'Sorting', group: 2, size: 18, stage: 1 },
        { id: 'searching', label: 'Searching', group: 2, size: 18, stage: 1 },
        { id: 'graphs', label: 'Graph Algorithms', group: 2, size: 18, stage: 1 },
        { id: 'dp', label: 'Dynamic Programming', group: 2, size: 16, stage: 1 },
        { id: 'greedy', label: 'Greedy Algorithms', group: 2, size: 14, stage: 1 },
        { id: 'quicksort', label: 'QuickSort', group: 3, size: 14, stage: 2 },
        { id: 'mergesort', label: 'MergeSort', group: 3, size: 14, stage: 2 },
        { id: 'binary', label: 'Binary Search', group: 3, size: 14, stage: 2 },
        { id: 'bfs', label: 'BFS', group: 4, size: 12, stage: 2 },
        { id: 'dfs', label: 'DFS', group: 4, size: 12, stage: 2 },
        { id: 'dijkstra', label: 'Dijkstra', group: 4, size: 12, stage: 2 },
        { id: 'astar', label: 'A* Search', group: 5, size: 11, stage: 3 },
        { id: 'mst', label: 'MST', group: 5, size: 11, stage: 3 },
        { id: 'knapsack', label: 'Knapsack Problem', group: 5, size: 10, stage: 3 },
        { id: 'lcs', label: 'LCS', group: 5, size: 10, stage: 3 },
      ],
      links: [
        { source: 'algo', target: 'sorting', strength: 2, stage: 1 },
        { source: 'algo', target: 'searching', strength: 2, stage: 1 },
        { source: 'algo', target: 'graphs', strength: 2, stage: 1 },
        { source: 'algo', target: 'dp', strength: 1.8, stage: 1 },
        { source: 'algo', target: 'greedy', strength: 1.5, stage: 1 },
        { source: 'sorting', target: 'quicksort', strength: 2, stage: 2 },
        { source: 'sorting', target: 'mergesort', strength: 2, stage: 2 },
        { source: 'searching', target: 'binary', strength: 2, stage: 2 },
        { source: 'graphs', target: 'bfs', strength: 2, stage: 2 },
        { source: 'graphs', target: 'dfs', strength: 2, stage: 2 },
        { source: 'graphs', target: 'dijkstra', strength: 1.8, stage: 2 },
        { source: 'greedy', target: 'dijkstra', strength: 1.5, stage: 2 },
        { source: 'searching', target: 'bfs', strength: 1.5, stage: 2 },
        { source: 'searching', target: 'dfs', strength: 1.5, stage: 2 },
        { source: 'dijkstra', target: 'astar', strength: 1.8, stage: 3 },
        { source: 'graphs', target: 'mst', strength: 1.8, stage: 3 },
        { source: 'greedy', target: 'mst', strength: 1.5, stage: 3 },
        { source: 'dp', target: 'knapsack', strength: 2, stage: 3 },
        { source: 'dp', target: 'lcs', strength: 2, stage: 3 },
      ]
    },

    // 5. Art History
    {
      name: 'Art History',
      caption: 'Journey through centuries of artistic movements and masterpieces',
      nodes: [
        { id: 'art', label: 'Art History', group: 1, size: 20, stage: 0 },
        { id: 'renaissance', label: 'Renaissance', group: 2, size: 18, stage: 1 },
        { id: 'baroque', label: 'Baroque', group: 2, size: 18, stage: 1 },
        { id: 'impressionism', label: 'Impressionism', group: 2, size: 18, stage: 1 },
        { id: 'modern', label: 'Modern Art', group: 2, size: 16, stage: 1 },
        { id: 'contemporary', label: 'Contemporary', group: 2, size: 14, stage: 1 },
        { id: 'davinci', label: 'Leonardo da Vinci', group: 3, size: 14, stage: 2 },
        { id: 'michelangelo', label: 'Michelangelo', group: 3, size: 14, stage: 2 },
        { id: 'rembrandt', label: 'Rembrandt', group: 3, size: 14, stage: 2 },
        { id: 'monet', label: 'Monet', group: 4, size: 12, stage: 2 },
        { id: 'vangogh', label: 'Van Gogh', group: 4, size: 12, stage: 2 },
        { id: 'picasso', label: 'Picasso', group: 4, size: 12, stage: 2 },
        { id: 'cubism', label: 'Cubism', group: 5, size: 11, stage: 3 },
        { id: 'surrealism', label: 'Surrealism', group: 5, size: 11, stage: 3 },
        { id: 'abstract', label: 'Abstract', group: 5, size: 10, stage: 3 },
        { id: 'pop', label: 'Pop Art', group: 5, size: 10, stage: 3 },
      ],
      links: [
        { source: 'art', target: 'renaissance', strength: 2, stage: 1 },
        { source: 'art', target: 'baroque', strength: 2, stage: 1 },
        { source: 'art', target: 'impressionism', strength: 2, stage: 1 },
        { source: 'art', target: 'modern', strength: 1.8, stage: 1 },
        { source: 'art', target: 'contemporary', strength: 1.5, stage: 1 },
        { source: 'renaissance', target: 'davinci', strength: 2, stage: 2 },
        { source: 'renaissance', target: 'michelangelo', strength: 2, stage: 2 },
        { source: 'baroque', target: 'rembrandt', strength: 2, stage: 2 },
        { source: 'baroque', target: 'renaissance', strength: 1.5, stage: 2 },
        { source: 'impressionism', target: 'monet', strength: 2, stage: 2 },
        { source: 'impressionism', target: 'vangogh', strength: 1.8, stage: 2 },
        { source: 'modern', target: 'picasso', strength: 2, stage: 2 },
        { source: 'modern', target: 'vangogh', strength: 1.5, stage: 2 },
        { source: 'picasso', target: 'cubism', strength: 2, stage: 3 },
        { source: 'modern', target: 'surrealism', strength: 1.8, stage: 3 },
        { source: 'modern', target: 'abstract', strength: 1.8, stage: 3 },
        { source: 'contemporary', target: 'pop', strength: 2, stage: 3 },
        { source: 'contemporary', target: 'abstract', strength: 1.5, stage: 3 },
      ]
    },
  ];

  // Calculate node degrees (number of connections) to determine hubs vs leafs
  function calculateNodeDegrees(nodes, links) {
    const degrees = {};
    nodes.forEach(n => degrees[n.id] = 0);

    links.forEach(link => {
      const sourceId = typeof link.source === 'object' ? link.source.id : link.source;
      const targetId = typeof link.target === 'object' ? link.target.id : link.target;
      degrees[sourceId] = (degrees[sourceId] || 0) + 1;
      degrees[targetId] = (degrees[targetId] || 0) + 1;
    });

    return degrees;
  }

  // Color function: hubs vs leafs
  function getNodeColor(node, degrees) {
    const degree = degrees[node.id] || 0;
    // Hub nodes (3+ connections) = indigo, Leaf nodes (1-2 connections) = emerald
    return degree >= 3 ? '#f35c89ff' : '#245dacff';
  }

  // Create SVG
  const svg = d3.select(`#${containerId}`)
    .append('svg')
    .attr('width', width)
    .attr('height', height)
    .attr('viewBox', [0, 0, width, height])
    .attr('style', 'max-width: 100%; height: auto;');

  // Add dotted background pattern
  const defs = svg.append('defs');
  const pattern = defs.append('pattern')
    .attr('id', 'dotted-pattern')
    .attr('x', 0)
    .attr('y', 0)
    .attr('width', 20)
    .attr('height', 20)
    .attr('patternUnits', 'userSpaceOnUse');

  pattern.append('circle')
    .attr('cx', 10)
    .attr('cy', 10)
    .attr('r', 0.8)
    .attr('fill', '#cbd5e1')
    .attr('opacity', 0.4);

  // Add background rectangle with pattern
  svg.append('rect')
    .attr('width', width)
    .attr('height', height)
    .attr('fill', 'url(#dotted-pattern)');

  // Current concept map index
  let currentMapIndex = 0;
  let currentMap = conceptMaps[currentMapIndex];

  // Initialize with empty data
  let nodes = [];
  let links = [];

  // Create a force simulation
  const simulation = d3.forceSimulation(nodes)
    .force('link', d3.forceLink(links)
      .id(d => d.id)
      .distance(d => 150 / d.strength)
      .strength(0.5)
    )
    .force('charge', d3.forceManyBody().strength(-400))
    .force('center', d3.forceCenter(width / 2, height / 2))
    .force('collision', d3.forceCollide().radius(d => d.size + 35).strength(0.9))
    .alphaDecay(0.02)
    .velocityDecay(0.5);

  // Create groups for links and nodes
  const linkGroup = svg.append('g')
    .attr('stroke', '#cbd5e1')
    .attr('stroke-opacity', 0.6);

  const nodeGroup = svg.append('g');

  // Update function to add nodes and links
  function update() {
    // Calculate degrees based on CURRENT nodes and links (not all)
    const degrees = calculateNodeDegrees(nodes, links);

    // Update links
    const link = linkGroup
      .selectAll('line')
      .data(links, d => `${d.source.id}-${d.target.id}`);

    link.exit().remove();

    const linkEnter = link.enter()
      .append('line')
      .attr('stroke-width', d => d.strength)
      .attr('opacity', 0);

    linkEnter.transition()
      .duration(800)
      .attr('opacity', 1);

    // Update nodes
    const node = nodeGroup
      .selectAll('g')
      .data(nodes, d => d.id);

    node.exit()
      .transition()
      .duration(300)
      .attr('opacity', 0)
      .remove();

    const nodeEnter = node.enter()
      .append('g')
      .attr('opacity', 0);

    // Add circles to new nodes
    nodeEnter.append('circle')
      .attr('r', 0)
      .attr('fill', d => getNodeColor(d, degrees))
      .attr('stroke', '#fff')
      .attr('stroke-width', 2);

    // Update colors of existing nodes based on new degree calculations
    nodeGroup.selectAll('g')
      .select('circle')
      .transition()
      .duration(500)
      .attr('fill', d => getNodeColor(d, degrees));

    // Add labels to new nodes
    nodeEnter.append('text')
      .text(d => d.label)
      .attr('x', 0)
      .attr('y', d => d.size + 18)
      .attr('text-anchor', 'middle')
      .attr('font-size', '12px')
      .attr('font-weight', '500')
      .attr('fill', '#ffffff')
      .style('pointer-events', 'none')
      .style('user-select', 'none')
      .attr('opacity', 0);

    // Animate new nodes
    nodeEnter.transition()
      .duration(600)
      .attr('opacity', 1);

    nodeEnter.select('circle')
      .transition()
      .duration(600)
      .delay(200)
      .attr('r', d => d.size);

    nodeEnter.select('text')
      .transition()
      .duration(600)
      .delay(400)
      .attr('opacity', 1);

    // Update simulation
    simulation.nodes(nodes);
    simulation.force('link').links(links);
    simulation.alpha(0.2).restart();
  }

  // Update positions on each tick
  simulation.on('tick', () => {
    linkGroup.selectAll('line')
      .attr('x1', d => d.source.x)
      .attr('y1', d => d.source.y)
      .attr('x2', d => d.target.x)
      .attr('y2', d => d.target.y);

    nodeGroup.selectAll('g')
      .attr('transform', d => `translate(${d.x},${d.y})`);
  });

  // Animate growth by stages
  function growGraph() {
    const allNodes = currentMap.nodes;
    const allLinks = currentMap.links;
    const maxStage = d3.max(allNodes, d => d.stage);
    let currentStage = 0;

    function addStage() {
      if (currentStage > maxStage) {
        // Animation complete, wait then move to next map
        setTimeout(() => {
          // Fade out current graph
          nodeGroup.selectAll('g')
            .transition()
            .duration(500)
            .attr('opacity', 0)
            .remove();

          linkGroup.selectAll('line')
            .transition()
            .duration(500)
            .attr('opacity', 0)
            .remove();

          // Switch to next concept map
          setTimeout(() => {
            currentMapIndex = (currentMapIndex + 1) % conceptMaps.length;
            currentMap = conceptMaps[currentMapIndex];
            nodes = [];
            links = [];
            currentStage = 0;

            // Update caption
            if (captionElement) {
              captionElement.style.opacity = '0';
              setTimeout(() => {
                captionElement.textContent = `✨ ${currentMap.caption}`;
                captionElement.style.transition = 'opacity 0.5s';
                captionElement.style.opacity = '1';
              }, 300);
            }

            growGraph();
          }, 600);
        }, 3000);
        return;
      }

      // Add nodes from current stage
      const newNodes = allNodes.filter(n => n.stage === currentStage);

      // Position new nodes near their parent or at center
      newNodes.forEach(newNode => {
        // Find all parent links for this node in current stage
        const parentLinks = allLinks.filter(l =>
          l.target === newNode.id && l.stage === currentStage
        );

        if (parentLinks.length > 0 && nodes.length > 0) {
          // Get all parent nodes
          const parents = parentLinks
            .map(link => nodes.find(n => n.id === link.source))
            .filter(p => p && p.x !== undefined && p.y !== undefined);

          if (parents.length > 0) {
            // Position at average of parent positions with small offset
            const avgX = parents.reduce((sum, p) => sum + p.x, 0) / parents.length;
            const avgY = parents.reduce((sum, p) => sum + p.y, 0) / parents.length;
            const angle = Math.random() * Math.PI * 2;
            const distance = 40;
            newNode.x = avgX + Math.cos(angle) * distance;
            newNode.y = avgY + Math.sin(angle) * distance;
          } else {
            // Center if parent not found yet
            newNode.x = width / 2 + (Math.random() - 0.5) * 50;
            newNode.y = height / 2 + (Math.random() - 0.5) * 50;
          }
        } else {
          // First node or no parent - place at center
          newNode.x = width / 2 + (Math.random() - 0.5) * 50;
          newNode.y = height / 2 + (Math.random() - 0.5) * 50;
        }
      });

      nodes = [...nodes, ...newNodes];

      // Add links up to current stage
      const newLinks = allLinks.filter(l => l.stage === currentStage);
      links = [...links, ...newLinks];

      update();

      currentStage++;
      setTimeout(addStage, currentStage === 1 ? 1500 : 2000);
    }

    addStage();
  }

  // Start the animation
  growGraph();

  // Handle window resize
  function handleResize() {
    const newWidth = container.clientWidth;
    const newHeight = container.clientHeight || 500;

    svg.attr('width', newWidth).attr('height', newHeight);
    svg.attr('viewBox', [0, 0, newWidth, newHeight]);

    simulation.force('center', d3.forceCenter(newWidth / 2, newHeight / 2));
    simulation.alpha(0.1).restart();
  }

  window.addEventListener('resize', handleResize);
}
