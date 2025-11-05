import * as d3 from 'd3';

export function createConceptMap(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  // Clear any existing content
  container.innerHTML = '';

  // Get container dimensions
  const width = container.clientWidth;
  const height = container.clientHeight || 500;

  // Define nodes in stages (which generation they appear in)
  const allNodes = [
    // Stage 0: Root node
    { id: 'ai', label: 'Artificial Intelligence', group: 1, size: 20, stage: 0 },

    // Stage 1: First expansion (5 nodes)
    { id: 'ml', label: 'Machine Learning', group: 2, size: 18, stage: 1 },
    { id: 'dl', label: 'Deep Learning', group: 2, size: 16, stage: 1 },
    { id: 'robotics', label: 'Robotics', group: 2, size: 14, stage: 1 },
    { id: 'expert', label: 'Expert Systems', group: 2, size: 14, stage: 1 },
    { id: 'reasoning', label: 'Reasoning', group: 2, size: 14, stage: 1 },

    // Stage 2: Second expansion
    { id: 'nn', label: 'Neural Networks', group: 3, size: 14, stage: 2 },
    { id: 'nlp', label: 'Natural Language Processing', group: 3, size: 14, stage: 2 },
    { id: 'cv', label: 'Computer Vision', group: 3, size: 14, stage: 2 },
    { id: 'rl', label: 'Reinforcement Learning', group: 3, size: 12, stage: 2 },
    { id: 'supervised', label: 'Supervised Learning', group: 4, size: 12, stage: 2 },
    { id: 'unsupervised', label: 'Unsupervised Learning', group: 4, size: 12, stage: 2 },

    // Stage 3: Third expansion
    { id: 'cnn', label: 'CNN', group: 5, size: 10, stage: 3 },
    { id: 'rnn', label: 'RNN', group: 5, size: 10, stage: 3 },
    { id: 'transformer', label: 'Transformers', group: 5, size: 10, stage: 3 },
    { id: 'gan', label: 'GANs', group: 5, size: 10, stage: 3 },
  ];

  const allLinks = [
    // Stage 1 links (from root)
    { source: 'ai', target: 'ml', strength: 2, stage: 1 },
    { source: 'ai', target: 'dl', strength: 2, stage: 1 },
    { source: 'ai', target: 'robotics', strength: 1.5, stage: 1 },
    { source: 'ai', target: 'expert', strength: 1.5, stage: 1 },
    { source: 'ai', target: 'reasoning', strength: 1.5, stage: 1 },

    // Stage 2 links
    { source: 'ml', target: 'supervised', strength: 1.5, stage: 2 },
    { source: 'ml', target: 'unsupervised', strength: 1.5, stage: 2 },
    { source: 'ml', target: 'rl', strength: 1.5, stage: 2 },
    { source: 'ml', target: 'nn', strength: 2, stage: 2 },
    { source: 'dl', target: 'nn', strength: 2, stage: 2 },
    { source: 'dl', target: 'nlp', strength: 1.5, stage: 2 },
    { source: 'dl', target: 'cv', strength: 1.5, stage: 2 },
    { source: 'reasoning', target: 'expert', strength: 1, stage: 2 },

    // Stage 3 links
    { source: 'nn', target: 'cnn', strength: 1.5, stage: 3 },
    { source: 'nn', target: 'rnn', strength: 1.5, stage: 3 },
    { source: 'nlp', target: 'transformer', strength: 1.5, stage: 3 },
    { source: 'nlp', target: 'rnn', strength: 1.2, stage: 3 },
    { source: 'cv', target: 'cnn', strength: 1.5, stage: 3 },
    { source: 'unsupervised', target: 'gan', strength: 1.5, stage: 3 },
    { source: 'cv', target: 'gan', strength: 1.2, stage: 3 },
  ];

  // Color scale for different groups
  const color = d3.scaleOrdinal()
    .domain([1, 2, 3, 4, 5])
    .range(['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981']);

  // Create SVG
  const svg = d3.select(`#${containerId}`)
    .append('svg')
    .attr('width', width)
    .attr('height', height)
    .attr('viewBox', [0, 0, width, height])
    .attr('style', 'max-width: 100%; height: auto;');

  // Initialize with empty data
  let nodes = [];
  let links = [];

  // Create a force simulation
  const simulation = d3.forceSimulation(nodes)
    .force('link', d3.forceLink(links)
      .id(d => d.id)
      .distance(d => 100 / d.strength)
    )
    .force('charge', d3.forceManyBody().strength(-400))
    .force('center', d3.forceCenter(width / 2, height / 2))
    .force('collision', d3.forceCollide().radius(d => d.size + 10));

  // Create groups for links and nodes
  const linkGroup = svg.append('g')
    .attr('stroke', '#cbd5e1')
    .attr('stroke-opacity', 0.6);

  const nodeGroup = svg.append('g');

  // Update function to add nodes and links
  function update() {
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
      .attr('opacity', 0)
      .call(drag(simulation));

    // Add circles to new nodes
    nodeEnter.append('circle')
      .attr('r', 0)
      .attr('fill', d => color(d.group))
      .attr('stroke', '#fff')
      .attr('stroke-width', 2)
      .style('cursor', 'pointer');

    // Add labels to new nodes
    nodeEnter.append('text')
      .text(d => d.label)
      .attr('x', 0)
      .attr('y', d => d.size + 18)
      .attr('text-anchor', 'middle')
      .attr('font-size', '12px')
      .attr('font-weight', '500')
      .attr('fill', '#1e293b')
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

    // Add hover effects to all nodes (including new ones)
    nodeGroup.selectAll('g')
      .on('mouseenter', function(event, d) {
        d3.select(this).select('circle')
          .transition()
          .duration(200)
          .attr('r', d.size * 1.2)
          .attr('stroke-width', 3);
      })
      .on('mouseleave', function(event, d) {
        d3.select(this).select('circle')
          .transition()
          .duration(200)
          .attr('r', d.size)
          .attr('stroke-width', 2);
      });

    // Update simulation
    simulation.nodes(nodes);
    simulation.force('link').links(links);
    simulation.alpha(0.5).restart();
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

  // Drag functions
  function drag(simulation) {
    function dragstarted(event) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }

    function dragged(event) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragended(event) {
      if (!event.active) simulation.alphaTarget(0);
      event.subject.fx = null;
      event.subject.fy = null;
    }

    return d3.drag()
      .on('start', dragstarted)
      .on('drag', dragged)
      .on('end', dragended);
  }

  // Animate growth by stages
  function growGraph() {
    const maxStage = d3.max(allNodes, d => d.stage);
    let currentStage = 0;

    function addStage() {
      if (currentStage > maxStage) {
        // Animation complete, restart after delay
        setTimeout(() => {
          nodes = [];
          links = [];
          currentStage = 0;
          update();
          setTimeout(addStage, 1000);
        }, 5000);
        return;
      }

      // Add nodes from current stage
      const newNodes = allNodes.filter(n => n.stage === currentStage);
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
    simulation.alpha(0.3).restart();
  }

  window.addEventListener('resize', handleResize);
}
