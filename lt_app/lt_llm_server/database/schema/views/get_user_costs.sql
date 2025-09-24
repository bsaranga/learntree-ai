CREATE VIEW get_user_costs AS
    SELECT 
        al."fk_user_id",
        SUM(al."input_tokens" * mp."price_per_million_input_tokens" / 1000000) AS total_input_cost,
        SUM(al."output_tokens" * mp."price_per_million_output_tokens" / 1000000) AS total_output_cost,
        SUM(al."input_tokens" * mp."price_per_million_input_tokens" / 1000000 + al."output_tokens" * mp."price_per_million_output_tokens" / 1000000) AS total_cost
    FROM 
        "audit_log" al
    JOIN 
        "model_pricing" mp ON al."model" = mp."model"
    GROUP BY 
        al."fk_user_id";