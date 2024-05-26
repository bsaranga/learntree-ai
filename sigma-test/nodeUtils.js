function getRandomLocationAtRadius(radius) {
  const angle = Math.random() * 2 * Math.PI
  const x = Math.cos(angle) * radius
  const y = Math.sin(angle) * radius
  return { x, y }
}

function getRandomPosition(seed) {
  const x = Math.random() * seed
  const y = Math.random() * seed
  return { x, y }
}

function nodeCanvasCustomizer(node, ctx, scale) {

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  // Circle
  const bgCircle = new Path2D();
  const circle = new Path2D();
  const radius = 5;

  node.radius = radius;

  // Node
  circle.arc(node.x, node.y, radius, 0, 2 * Math.PI, false);

  ctx.fillStyle = "#E99886";

  ctx.fill(circle);

  // Text
  const textOpacity = 1 - 0.1 / Math.pow(scale, 6);

  ctx.fillStyle = `rgba(0,0,0,${textOpacity})`;

  const fontSize = 8;
  ctx.font = `500 ${fontSize / (1.2 * Math.sqrt(scale))}px Noto Sans`;
  ctx.textAlign = "center";
  ctx.textBaseline = node.outgoing == 0 ? "ideographic" : 'hanging';
  ctx.fillText(`${node.id}`, node.x, node.y - 2);
}

export {
    getRandomLocationAtRadius,
    getRandomPosition,
    nodeCanvasCustomizer
}