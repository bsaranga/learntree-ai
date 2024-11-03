DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name='concept_map_metadata' 
        AND column_name='initialized'
    ) THEN
        ALTER TABLE concept_map_metadata 
        ADD COLUMN initialized BOOLEAN DEFAULT FALSE;
    END IF;
END $$;