async function MarkConceptMapAsExplored(conceptMapId: string): Promise<boolean> {
    const response = await fetch(`/api/conceptmap/mark-as-explored?conceptMapId=${conceptMapId}`);
    return response.json();
}

export { MarkConceptMapAsExplored }