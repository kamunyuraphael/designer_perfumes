import type { Gender, Occasion, ScentFamily } from '../constants/perfume';
import type { IPerfume } from '../models/Perfume';

export interface QuizAnswers {
  family: ScentFamily;
  gender: Gender;
  occasion: Occasion;
}

type Matchable = Pick<IPerfume, 'family' | 'gender' | 'occasion' | 'featured' | 'inStock'>;

export const MAX_RECOMMENDATIONS = 3;

// Returns null when the perfume is not eligible for these answers.
// Scoring: family (3) + occasion (2) + gender (2 exact, 1 unisex) + featured tie-break (0.5)
export const scorePerfume = (perfume: Matchable, answers: QuizAnswers): number | null => {
  if (!perfume.inStock) return null;

  let score = 0;

  if (answers.gender === 'Unisex') {
    // "No preference": everything is eligible, unisex scents fit best
    score += perfume.gender === 'Unisex' ? 2 : 1;
  } else if (perfume.gender === answers.gender) {
    score += 2;
  } else if (perfume.gender === 'Unisex') {
    score += 1;
  } else {
    return null;
  }

  if (perfume.family === answers.family) score += 3;
  if (perfume.occasion.includes(answers.occasion)) score += 2;
  if (perfume.featured) score += 0.5;

  return score;
};

export const rankPerfumes = <T extends Matchable>(perfumes: T[], answers: QuizAnswers): T[] =>
  perfumes
    .map((perfume) => ({ perfume, score: scorePerfume(perfume, answers) }))
    .filter((entry): entry is { perfume: T; score: number } => entry.score !== null)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_RECOMMENDATIONS)
    .map((entry) => entry.perfume);
