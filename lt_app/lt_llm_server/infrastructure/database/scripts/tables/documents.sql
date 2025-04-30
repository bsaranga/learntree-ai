CREATE TABLE IF NOT EXISTS documents (
    id INT GENERATED ALWAYS AS IDENTITY,
    document_id VARCHAR(128) NOT NULL UNIQUE,
    citations JSONB NOT NULL,
    info_box JSONB NOT NULL,
    explanation JSONB NOT NULL,
    fk_cmap_id VARCHAR(25) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id, document_id),
    FOREIGN KEY (fk_cmap_id) REFERENCES concept_map_metadata(concept_map_id) ON DELETE CASCADE
);

CREATE INDEX idx_docs_fk_cmap_id ON documents (fk_cmap_id);