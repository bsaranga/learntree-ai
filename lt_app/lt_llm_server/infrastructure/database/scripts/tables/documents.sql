CREATE TABLE IF NOT EXISTS documents (
    id INT GENERATED ALWAYS AS IDENTITY,
    document_id VARCHAR(128) NOT NULL UNIQUE,
    document_data JSONB NOT NULL,
    doc_type document_type NOT NULL,
    fk_cmap_id VARCHAR(25) NOT NULL,
    fk_node_id VARCHAR(128) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id, document_id),
    FOREIGN KEY (fk_cmap_id) REFERENCES concept_map_metadata(concept_map_id) ON DELETE CASCADE,
    FOREIGN KEY (fk_node_id) REFERENCES nodes(node_id) ON DELETE CASCADE
);

CREATE INDEX idx_docs_fk_cmap_id ON documents (fk_cmap_id);