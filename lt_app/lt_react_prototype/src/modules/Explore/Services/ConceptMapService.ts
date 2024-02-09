async function MarkConceptMapAsExplored(conceptMapId: string): Promise<boolean> {
    const response = await fetch(`/api/conceptmap/mark-as-explored?conceptMapId=${conceptMapId}`);
    return response.json();
}

async function GetGraphData(conceptMapId: string) {
    const response = await fetch(`/api/conceptmap/graph-data?conceptMapId=${conceptMapId}`);
    return await response.json();
}

export { MarkConceptMapAsExplored, GetGraphData }