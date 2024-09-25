SELECT 
	CREATE VIEW user_costs AS
	SELECT
		al.userId,
		SUM(al.inputTokens * mp.price_per_million_input_tokens / 1000000) AS total_input_cost,
		SUM(al.outputTokens * mp.price_per_million_output_tokens / 1000000) AS total_output_cost,
		SUM(al.inputTokens * mp.price_per_million_input_tokens / 1000000 + al.outputTokens * mp.price_per_million_output_tokens / 1000000) AS total_cost
	FROM 
		AuditLog al
	JOIN 
		ModelPricing mp ON al.model = mp.model
	GROUP BY 
		al.userId;