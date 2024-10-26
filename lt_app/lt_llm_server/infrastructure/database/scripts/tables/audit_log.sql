CREATE TABLE IF NOT EXISTS audit_log (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    audit_log_id VARCHAR(25) UNIQUE NOT NULL,
    fk_user_id VARCHAR(25) NOT NULL REFERENCES public."user"(user_id),
    input_tokens INT NOT NULL,
    llm_run_id TEXT NOT NULL,
    model TEXT NOT NULL,
    output_tokens INT NOT NULL,
    system_fingerprint TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT NULL
);