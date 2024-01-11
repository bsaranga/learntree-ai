import { levenshteinDistance } from '../src/utilities'
import { test, expect } from 'vitest'

test('Levenshtein distance between `book` and `back`', () => {
    expect(levenshteinDistance('book', 'back')).toBe(2)
})

test('Levenshtein distance between `quantum chromodynamics` and `quantum chromodynamics (qcd)`', () => {
    expect(levenshteinDistance('quantum chromodynamics', 'quantum chromodynamics (qcd)')).toBe(6)
})