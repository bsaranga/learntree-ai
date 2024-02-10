async function MarkConceptMapAsExplored(conceptMapId: string): Promise<boolean> {
    const response = await fetch(`/api/conceptmap/mark-as-explored?conceptMapId=${conceptMapId}`);
    return response.json();
}

async function GetGraphData(conceptMapId: string) {
    const response = await fetch(`/api/conceptmap/graph-data?conceptMapId=${conceptMapId}`);
    if (response.status == 200)
        return await response.json();
    else return null;
}

async function GetConceptMapMetaData(conceptMapId: string) {
    const response = await fetch(`/api/conceptmap/cmap-meta?conceptMapId=${conceptMapId}`);
    if (response.status != 400)
        return await response.json();
    
    return null;
}

export { MarkConceptMapAsExplored, GetGraphData, GetConceptMapMetaData }