import Graph from "graphology";
import { BoundingBox, LinkShape, NodeShape, PathObject, Point, SimpleLink } from "./types/GraphTypes";
import { allSimplePaths } from "graphology-library/simple-path";
import dayjs, { Dayjs } from "dayjs";

type DebouncedFunction<T extends (...args: any[]) => any> = (...args: Parameters<T>) => void;

// Graph Container
function graphContainerResizeCallback () {
	const graphContainer = document.getElementsByClassName("__graphContainer")[0];
	const graphContainerDeviceResize = new CustomEvent(
		"graphContainerDeviceResize",
		{
			detail: {
				width: graphContainer.clientWidth,
				height: graphContainer.clientHeight,
			},
		}
	);
	document.dispatchEvent(graphContainerDeviceResize);
}

// Time based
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

// Graph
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
      if ((edge.target as NodeShape).id === nodeId && !visited[(edge.source as NodeShape).id]) {
        // Update parent information
        parents[(edge.source as NodeShape).id] = nodeId;

        // Recursively call DFS on the parent node
        dfs((edge.source as NodeShape).id);
      }
    });
  }

  // Start DFS from the given node
  dfs(startNodeId);

  // Return the parents dictionary
  return parents;
}

function getGraphologyGraph(nodes: NodeShape[], links: LinkShape[]): Graph {

	const graph = new Graph();

	nodes.forEach(n => {
		graph.addNode(n.id, {
			name: n.name,
			sharedNode: n.sharedNode,
			incoming: n.incoming,
			outgoing: n.outgoing
		})
	})

	links.forEach(l => {
		graph.addEdge(l.source?.id ?? l.source, l.target?.id ?? l.target, {
			crossLink: l.crossLink
		})
	})

	return graph;
}

function appendLinksToPaths(pathArrays: string[][]): PathObject {
	const linkArrays: SimpleLink[][] = [];
	pathArrays.forEach(pathArray => {
		const linkArray: SimpleLink[] = []
		for (let i = 0; i < pathArray.length - 1; i++) {
			linkArray.push({ 
				source: pathArray[i], 
				target: pathArray[i + 1]
			});
		}
		linkArrays.push(linkArray)
	});

	return {
		pathNodes: pathArrays,
		links: linkArrays
	};
}

function getAllPathsTo(from: string, to: string, graphInstance: Graph) {
	return appendLinksToPaths(allSimplePaths(graphInstance, to, from));
}

// Numerical
function normalize(value: number, max_value: number): number {
    /**
     * Normalize a value onto a 0 to 1 range.
     *
     * @param {number} value - The input value to be normalized.
     * @param {number} max_value - The maximum value for scaling.
     * @returns {number} - A normalized value between 0 and 1.
     */

    if (max_value === 0) {
        throw new Error("max_value cannot be zero");
    }

    const normalizedValue = value / max_value;
    return Math.max(0, Math.min(1, normalizedValue));
}

// Geometric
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

function isPointInBoundingBox(point: Point, boundingBox: BoundingBox) {
    // Extract coordinates of the point
    const pointX = point.x;
    const pointY = point.y;

    // Extract coordinates of the bounding box
    const boxX1 = boundingBox.x1;
    const boxY1 = boundingBox.y1;
    const boxX2 = boundingBox.x2;
    const boxY2 = boundingBox.y2;

    // Check if the point is within the bounding box
    if (pointX >= boxX1 && pointX <= boxX2 && pointY >= boxY1 && pointY <= boxY2) {
        return true;
    } else {
        return false;
    }
}

function getMidPoint(point1: Point, point2: Point): Point {
	
	return { x: (point1.x + point2.x) / 2, y: (point1.y + point2.y) / 2 }
}

function getLengthBetween(point1: Point, point2: Point): number {
	return Math.sqrt(Math.pow(point2.x - point1.x, 2) + Math.pow(point2.y - point1.y, 2));
}

// Text analysis
function _min(d0: number, d1: number, d2: number, bx: number, ay: number)
{
  //Used by the `levenshteinDistance` function
  return d0 < d1 || d2 < d1
      ? d0 > d2
          ? d2 + 1
          : d0 + 1
      : bx === ay
          ? d1
          : d1 + 1;
}

function levenshteinDistance(a: string, b: string): number {
	if (a === b) {
		return 0;
	}

	if (a.length > b.length) {
		const tmp = a;
		a = b;
		b = tmp;
	}

	let la = a.length;
	let lb = b.length;

	while (la > 0 && a.charCodeAt(la - 1) === b.charCodeAt(lb - 1)) {
		la--;
		lb--;
	}

	let offset = 0;

	while (offset < la && a.charCodeAt(offset) === b.charCodeAt(offset)) {
		offset++;
	}

	la -= offset;
	lb -= offset;

	if (la === 0 || lb < 3) {
		return lb;
	}

	let x = 0;
	let y;
	let d0;
	let d1;
	let d2;
	let d3;
	let dd: number = 0;
	let dy;
	let ay;
	let bx0;
	let bx1;
	let bx2;
	let bx3;

	const vector = [];

	for (y = 0; y < la; y++) {
		vector.push(y + 1);
		vector.push(a.charCodeAt(offset + y));
	}

	const len = vector.length - 1;

	for (; x < lb - 3; ) {
		bx0 = b.charCodeAt(offset + (d0 = x));
		bx1 = b.charCodeAt(offset + (d1 = x + 1));
		bx2 = b.charCodeAt(offset + (d2 = x + 2));
		bx3 = b.charCodeAt(offset + (d3 = x + 3));
		dd = x += 4;
		for (y = 0; y < len; y += 2) {
			dy = vector[y];
			ay = vector[y + 1];
			d0 = _min(dy, d0, d1, bx0, ay);
			d1 = _min(d0, d1, d2, bx1, ay);
			d2 = _min(d1, d2, d3, bx2, ay);
			dd = _min(d2, d3, dd, bx3, ay);
			vector[y] = dd;
			d3 = d2;
			d2 = d1;
			d1 = d0;
			d0 = dy;
		}
	}

	for (; x < lb; ) {
		bx0 = b.charCodeAt(offset + (d0 = x));
		dd = ++x;
		for (y = 0; y < len; y += 2) {
			dy = vector[y];
			vector[y] = dd = _min(dy, d0, dd, bx0, vector[y + 1]);
			d0 = dy;
		}
	}

	return dd;
}

// String manipulation
function autoCapitalizePhrase(input: string): string {
    if (typeof input !== 'string') {
        return 'Error: Input must be a string';
    }

    const smallWords = ['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'if', 'in', 'nor', 'of', 'on', 'or', 'so', 'the', 'to', 'up', 'yet'];

    // Split the input into an array of words
    const words = input.split(' ');

    // Capitalize the first letter of each word, except for small words
    const capitalizedWords = words.map((word, index) => {
        if (index === 0 || !smallWords.includes(word.toLowerCase())) {
            return word.charAt(0).toUpperCase() + word.slice(1);
        } else {
            return word.toLowerCase();
        }
    });

    // Join the capitalized words back into a phrase
    const capitalizedPhrase = capitalizedWords.join(' ');

    return capitalizedPhrase;
}

// DateTime
const timeCategoryKeys = {
	'today': 'Today',
	'yesterday': 'Yesterday',
	'last7days': 'Last 7 days',
	'thisMonth': 'This month',
	'lastFewMonths': 'Last few months',
	'overAYearAgo': 'Over a year ago'
}

const timeCategoryOrder = [ timeCategoryKeys.today, timeCategoryKeys.yesterday, 
	timeCategoryKeys.last7days, timeCategoryKeys.thisMonth, 
	timeCategoryKeys.lastFewMonths, timeCategoryKeys.overAYearAgo ]

function categorizeTimeFromNow(date: Dayjs) {
    const now = dayjs();
    const diffInDays = now.diff(date, 'day');

    if (diffInDays === 0) {
        return timeCategoryKeys.today;
    } else if (diffInDays === 1) {
        return timeCategoryKeys.yesterday;
    } else if (diffInDays <= 7) {
        return timeCategoryKeys.last7days;
    } else if (now.month() === date.month()) {
        return timeCategoryKeys.thisMonth;
    } else if (now.year() === date.year()) {
        return timeCategoryKeys.lastFewMonths;
    } else {
        return timeCategoryKeys.overAYearAgo;
    }
}

export { 
	debounce, 
	findAncestors, 
	getGraphologyGraph, 
	appendLinksToPaths, 
	getAllPathsTo, 
	randomPointOnCircle, 
	levenshteinDistance, 
	autoCapitalizePhrase, 
	isPointInBoundingBox, 
	getMidPoint,
	getLengthBetween,
	normalize,
	graphContainerResizeCallback,
	categorizeTimeFromNow,
	timeCategoryOrder
}