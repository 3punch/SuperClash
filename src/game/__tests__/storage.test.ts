import { describe, expect, it } from 'vitest';
import { DEFAULT_STATS, recordHeroPlays, recordMatch } from '../storage';

const outcome = {
  result: 'win' as const,
  mode: 'ai' as const,
  rounds: 5,
  damage: 17,
  bestHit: 6,
  p1Deck: ['kairo', 'echo', 'voltrex', 'ravager', 'ironclad', 'sentinel', 'pyroclast', 'prism'],
};

describe('match statistics', () => {
  it('records a win, streak and damage totals', () => {
    const next = recordMatch(DEFAULT_STATS, outcome);
    expect(next.matches).toBe(1);
    expect(next.wins).toBe(1);
    expect(next.losses).toBe(0);
    expect(next.draws).toBe(0);
    expect(next.roundsPlayed).toBe(5);
    expect(next.totalDamage).toBe(17);
    expect(next.bestHit).toBe(6);
    expect(next.streak).toBe(1);
    expect(next.bestStreak).toBe(1);
  });

  it('resets the streak on a loss but keeps the best streak', () => {
    const first = recordMatch(DEFAULT_STATS, outcome);
    const second = recordMatch(first, { ...outcome, result: 'loss', damage: 4, bestHit: 2 });
    expect(second.streak).toBe(0);
    expect(second.bestStreak).toBe(1);
    expect(second.bestHit).toBe(6);
    expect(second.losses).toBe(1);
  });

  it('counts a draw without changing the streak in solo play', () => {
    const next = recordMatch(DEFAULT_STATS, { ...outcome, result: 'draw' });
    expect(next.draws).toBe(1);
    expect(next.wins).toBe(0);
    expect(next.streak).toBe(0);
  });

  it('does not track streaks in a local duel', () => {
    const next = recordMatch(DEFAULT_STATS, { ...outcome, mode: 'local' });
    expect(next.matches).toBe(1);
    expect(next.streak).toBe(0);
    expect(next.bestStreak).toBe(0);
  });
});

describe('per-hero records', () => {
  it('counts the cards actually fielded', () => {
    const next = recordHeroPlays(DEFAULT_STATS, ['kairo', 'echo'], true);
    expect(next.perHero.kairo).toEqual({ plays: 1, wins: 1 });
    expect(next.perHero.echo).toEqual({ plays: 1, wins: 1 });
  });

  it('increments plays without a win on a loss', () => {
    const first = recordHeroPlays(DEFAULT_STATS, ['kairo'], true);
    const second = recordHeroPlays(first, ['kairo'], false);
    expect(second.perHero.kairo).toEqual({ plays: 2, wins: 1 });
  });

  it('ignores unknown ids and keeps other records', () => {
    const first = recordHeroPlays(DEFAULT_STATS, ['kairo'], true);
    const second = recordHeroPlays(first, ['not-a-hero'], true);
    expect(second.perHero['not-a-hero']).toBeUndefined();
    expect(second.perHero.kairo).toEqual({ plays: 1, wins: 1 });
    expect(first.perHero.kairo).toEqual({ plays: 1, wins: 1 });
  });
});
