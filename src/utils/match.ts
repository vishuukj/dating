import {
  DatingProfile,
  ImportanceLevel,
  MatchBreakdownItem,
  MatchQuestion,
  MatchScore,
  UserAnswer,
} from '../types';

export const IMPORTANCE_LABELS: Record<ImportanceLevel, string> = {
  0: 'Skip weight',
  1: 'A little',
  10: 'Somewhat',
  50: 'Very',
};

/**
 * Inspired by OkCupid's classic mutual compatibility algorithm:
 * Weighted geometric mean of how well B satisfies A's preferences
 * and how well A satisfies B's preferences, minus a small margin-of-error
 * adjustment for low shared-question counts.
 */
export function calculateMatchScore(
  myAnswers: Record<string, UserAnswer>,
  profile: DatingProfile,
  questions: MatchQuestion[]
): MatchScore {
  const breakdown: MatchBreakdownItem[] = [];
  let myEarned = 0;
  let myPossible = 0;
  let theirEarned = 0;
  let theirPossible = 0;
  let agreeCount = 0;
  let clashCount = 0;

  for (const q of questions) {
    const mine = myAnswers[q.id];
    const theirs = profile.answers[q.id];
    if (!mine || !theirs) continue;

    const myWeight = mine.importance === 0 ? 0.5 : mine.importance;
    const theirWeight = theirs.importance === 0 ? 0.5 : theirs.importance;

    const mySatisfied =
      mine.acceptableOptionIds.length === 0 || mine.acceptableOptionIds.includes(theirs.optionId);
    const theirSatisfied =
      theirs.acceptableOptionIds.length === 0 || theirs.acceptableOptionIds.includes(mine.optionId);

    myPossible += myWeight;
    theirPossible += theirWeight;
    if (mySatisfied) myEarned += myWeight;
    if (theirSatisfied) theirEarned += theirWeight;

    let status: 'aligned' | 'mixed' | 'clash' = 'mixed';
    if (mySatisfied && theirSatisfied) {
      status = 'aligned';
      agreeCount += 1;
    } else if (!mySatisfied && !theirSatisfied) {
      status = 'clash';
      clashCount += 1;
    }

    const myOpt = q.options.find((o) => o.id === mine.optionId)?.label ?? mine.optionId;
    const theirOpt = q.options.find((o) => o.id === theirs.optionId)?.label ?? theirs.optionId;

    breakdown.push({
      question: q,
      myOptionLabel: myOpt,
      theirOptionLabel: theirOpt,
      theirNote: theirs.note,
      myNote: mine.note,
      status,
      myAcceptable: mySatisfied,
      theirAcceptable: theirSatisfied,
      importanceLabel: IMPORTANCE_LABELS[mine.importance],
    });
  }

  const sharedCount = breakdown.length;
  if (sharedCount === 0 || myPossible === 0 || theirPossible === 0) {
    return {
      percent: 72,
      agreeCount: 0,
      clashCount: 0,
      sharedCount: 0,
      enemyPercent: 8,
      breakdown: [],
    };
  }

  const a = myEarned / myPossible;
  const b = theirEarned / theirPossible;
  const raw = Math.sqrt(Math.max(a, 0.04) * Math.max(b, 0.04));
  const confidenceAdjustment = 1 / (sharedCount + 6);
  const adjusted = Math.max(0.32, Math.min(0.99, raw - confidenceAdjustment * 0.45));
  const percent = Math.round(adjusted * 100);
  const enemyPercent = Math.max(
    1,
    Math.min(48, Math.round((clashCount / Math.max(sharedCount, 1)) * 68))
  );

  // Order breakdown: aligned highlights first, then clashes, then mixed
  const order = { aligned: 0, clash: 1, mixed: 2 };
  breakdown.sort((x, y) => order[x.status] - order[y.status]);

  return {
    percent,
    agreeCount,
    clashCount,
    sharedCount,
    enemyPercent,
    breakdown,
  };
}
