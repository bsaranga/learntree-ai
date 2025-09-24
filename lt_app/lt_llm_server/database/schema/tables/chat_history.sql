CREATE TABLE IF NOT EXISTS chat_history (
    id SERIAL PRIMARY KEY,
    conversation_id UUID NOT NULL,
    concept_map_id VARCHAR(25) NOT NULL REFERENCES concept_map_metadata(concept_map_id) ON DELETE CASCADE,
    sender chat_type NOT NULL,
    message TEXT NOT NULL,
    timestamp TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB DEFAULT '{}'
);

-- Indexes for performance
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_class WHERE relname = 'idx_chat_history_conversation') THEN
        CREATE INDEX idx_chat_history_conversation ON chat_history(conversation_id);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_class WHERE relname = 'idx_chat_history_concept_map') THEN
        CREATE INDEX idx_chat_history_concept_map ON chat_history(concept_map_id);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_class WHERE relname = 'idx_chat_history_timestamp') THEN
        CREATE INDEX idx_chat_history_timestamp ON chat_history(timestamp);
    END IF;
END $$;