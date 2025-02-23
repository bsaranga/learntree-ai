CREATE TABLE IF NOT EXISTS nodes (
    id INT GENERATED ALWAYS AS IDENTITY,
    node_id VARCHAR(25) NOT NULL UNIQUE,
    node_data JSONB NOT NULL,
    fk_cmap_id VARCHAR(25) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id, node_id),
    FOREIGN KEY (fk_cmap_id) REFERENCES concept_map_metadata(concept_map_id) ON DELETE CASCADE
);

CREATE INDEX idx_nodes_fk_cmap_id ON nodes (fk_cmap_id);
CREATE INDEX idx_nodes_node_data ON nodes USING GIN (node_data);
