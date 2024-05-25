function getRandomLocationAtRadius(radius) {
  const angle = Math.random() * 2 * Math.PI
  const x = Math.cos(angle) * radius
  const y = Math.sin(angle) * radius
  return { x, y }
}

export {
    getRandomLocationAtRadius
}