import { LinkShape } from "./types/GraphTypes";

type DebouncedFunction<T extends (...args: any[]) => any> = (...args: Parameters<T>) => void;

function debounce<T extends (...args: any[]) => any>(func: T, delay: number): DebouncedFunction<T> {
  let timeoutId: number;

  return function (...args: Parameters<T>) {
    const context = this;
    
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func.apply(context, args);
    }, delay);
  };
}

function findAncestors(links: LinkShape[], startNodeId: string) {
  // Create a dictionary to store visited nodes
  const visited: { [nodeId: string]: boolean } = {};

  // Create a dictionary to store parent information
  const parents: { [nodeId: string]: string } = {};

  // Function to perform depth-first search
  function dfs(nodeId: string) {
    // Mark the current node as visited
    visited[nodeId] = true;

    // Iterate through the neighbors of the current node
    links.forEach((edge) => {
      if (edge.target.id === nodeId && !visited[edge.source.id]) {
        // Update parent information
        parents[edge.source.id] = nodeId;

        // Recursively call DFS on the parent node
        dfs(edge.source.id);
      }
    });
  }

  // Start DFS from the given node
  dfs(startNodeId);

  // Return the parents dictionary
  return parents;
}

function randomPointOnCircle(x: number, y: number, r: number) {
  // Generate a random angle in radians
  const theta = Math.random() * 2 * Math.PI;

  // Calculate the coordinates in polar form
  const polarX = r * Math.cos(theta);
  const polarY = r * Math.sin(theta);

  // Translate the polar coordinates to the desired center
  const randomPointX = x + polarX;
  const randomPointY = y + polarY;

  return [randomPointX, randomPointY];
}

export { debounce, findAncestors, randomPointOnCircle }