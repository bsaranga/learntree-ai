import { levenshteinDistance, levenshteinSimilarity } from "@/helpers/graphUtils"

describe('levenshteinSimilarity tests', () => {
    it('Similarity Case 1', () => {
        const similarity = levenshteinSimilarity('Newtons Laws Of Motion', 'Newtons Law Of Motion');
        expect(similarity).toBeGreaterThan(0.8333);
    });
});