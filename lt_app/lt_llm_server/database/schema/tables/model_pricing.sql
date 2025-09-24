CREATE TABLE IF NOT EXISTS model_pricing (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    model_pricing_id VARCHAR(25) UNIQUE NOT NULL,
    model TEXT NOT NULL,
    currency VARCHAR(4) NOT NULL,
    
    price_per_million_input_tokens DOUBLE PRECISION NOT NULL,
    price_per_million_input_batch_tokens DOUBLE PRECISION NOT NULL,
    price_per_million_output_tokens DOUBLE PRECISION NOT NULL,
    price_per_million_output_batch_tokens DOUBLE PRECISION NOT NULL,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT NULL
);