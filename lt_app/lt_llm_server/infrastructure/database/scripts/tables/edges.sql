CREATE TABLE IF NOT EXISTS edges (
    edge_id VARCHAR(50) PRIMARY KEY,
    fk_cmap_id VARCHAR(25) NOT NULL,
    "from" VARCHAR(50) NOT NULL,
    "to" VARCHAR(50) NOT NULL,
    data JSONB NOT NULL,
    FOREIGN KEY (fk_cmap_id) REFERENCES concept_map_metadata(concept_map_id) ON DELETE CASCADE,
    FOREIGN KEY ("from") REFERENCES nodes(node_id) ON DELETE CASCADE,
    FOREIGN KEY ("to") REFERENCES nodes(node_id) ON DELETE CASCADE
);