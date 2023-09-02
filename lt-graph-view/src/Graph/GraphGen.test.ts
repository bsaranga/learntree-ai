import spawnAtNode, { initializeGraph } from "./GraphGen"

describe("GraphGen", () => {
    test("Spawns 1 new node", () => {
        const graph = initializeGraph();

        const newSet = spawnAtNode(graph.nodes[1], 1);
        expect(newSet.nodes.length).toBe(1);
    });

    test("Spawns 2 new nodes", () => {
        const graph = initializeGraph();

        const newSet = spawnAtNode(graph.nodes[1], 2);
        expect(newSet.nodes.length).toBe(2);
    });

    test("Spawns N new nodes", () => {
        const graph = initializeGraph();

        const newSet = spawnAtNode(graph.nodes[1], 112);
        expect(newSet.nodes.length).toBe(112);
    });


    test("Spawns 1 new link", () => {
        const graph = initializeGraph();

        const newSet = spawnAtNode(graph.nodes[1], 1);
        expect(newSet.links.length).toBe(1);
    });

    test("Spawns 2 new links", () => {
        const graph = initializeGraph();

        const newSet = spawnAtNode(graph.nodes[1], 2);
        expect(newSet.links.length).toBe(2);
    });

    test("Spawns N new links", () => {
        const graph = initializeGraph();

        const newSet = spawnAtNode(graph.nodes[1], 112);
        expect(newSet.links.length).toBe(112);
    });

    test("Graph of 2 nodes and 1 link is initialized", () => {
        const graph = initializeGraph();

        expect(graph.nodes.length).toBe(2);
        expect(graph.links.length).toBe(1);
    })
})