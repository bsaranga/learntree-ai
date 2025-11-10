CREATE TABLE IF NOT EXISTS edges (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    edge_id VARCHAR(128) NOT NULL,
    edge_data JSONB NOT NULL,
    fk_source_node_id VARCHAR(128) NOT NULL,
    fk_target_node_id VARCHAR(128) NOT NULL,
    fk_cmap_id VARCHAR(25) NOT NULL,
    FOREIGN KEY (fk_source_node_id) REFERENCES nodes(node_id) ON DELETE CASCADE,
    FOREIGN KEY (fk_target_node_id) REFERENCES nodes(node_id) ON DELETE CASCADE,
    FOREIGN KEY (fk_cmap_id) REFERENCES concept_map_metadata(concept_map_id) ON DELETE CASCADE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP
);