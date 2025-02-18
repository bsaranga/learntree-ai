CREATE TABLE IF NOT EXISTS graph (
    graph_data JSONB NOT NULL,
    fk_cmap_id VARCHAR(25) NOT NULL,
    FOREIGN KEY (fk_cmap_id) REFERENCES concept_map_metadata(concept_map_id) ON DELETE CASCADE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
)