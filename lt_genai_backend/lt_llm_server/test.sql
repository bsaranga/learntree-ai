select exists (
	select 1 as does_exist from public."ModelPricing" where model = 'gpt-4o-mini'
)