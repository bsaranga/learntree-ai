ALTER TABLE public."user"
    DROP COLUMN IF EXISTS password_hash,
    RENAME COLUMN image TO picture;