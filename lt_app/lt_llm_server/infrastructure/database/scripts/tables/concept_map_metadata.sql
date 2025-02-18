CREATE TABLE IF NOT EXISTS concept_map_metadata (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    concept_map_id VARCHAR(25) UNIQUE NOT NULL,
    name TEXT NOT NULL,
    field TEXT NOT NULL,
    description TEXT NOT NULL,
    fk_user_id VARCHAR(25) NOT NULL REFERENCES public."user"(user_id),
    prompt TEXT NOT NULL,
    initialized BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT NULL
);