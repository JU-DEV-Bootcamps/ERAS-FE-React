import { describe, expect, it } from 'vitest';

import { avatarColor, initials } from './avatar';

// v2's AVATAR_COLORS (ERAS-FE core/constants/avatarColors.ts), the same list as the theme's profile.avatar.colors.
const colors = [
  '#EF4444',
  '#F97316',
  '#F59E0B',
  '#84CC16',
  '#10B981',
  '#06B6D4',
  '#3B82F6',
  '#6366F1',
  '#A855F7',
  '#EC4899',
];

describe('initials', () => {
  it('takes the first letter of the first and the last name, upper case', () => {
    expect(initials('ana', 'rojas')).toBe('AR');
  });

  it('copes with an empty last name', () => {
    expect(initials('Ana', '')).toBe('A');
  });
});

describe('avatarColor (v2 hash)', () => {
  it('gives Olivia Officer the red v2 gives her', () => {
    expect(avatarColor('Olivia', 'Officer', colors)).toBe('#EF4444');
  });

  it('gives Pablo Professional the indigo v2 gives him', () => {
    expect(avatarColor('Pablo', 'Professional', colors)).toBe('#6366F1');
  });
});
