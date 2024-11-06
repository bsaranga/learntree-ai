CREATE TABLE IF NOT EXISTS nodes (
    node_id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    data JSONB NOT NULL,
    fk_cmap_id VARCHAR(25) NOT NULL,
    FOREIGN KEY (fk_cmap_id) REFERENCES concept_map_metadata(concept_map_id) ON DELETE CASCADE
);