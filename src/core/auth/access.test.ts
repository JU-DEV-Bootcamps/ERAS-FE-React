import { describe, expect, it } from 'vitest';

import { canAccess, isExcluded, primaryRole } from './access';

const roleNames = {
  administrator: 'ERAS Administrator',
  officer: 'ERAS Student Services Officer',
  professional: 'ERAS Professional',
};

describe('canAccess', () => {
  it('opens a route without roles to any authenticated user, even one with no ERAS role', () => {
    expect(canAccess([], [], roleNames)).toBe(true);
  });

  it('lets in a user who has one of the required roles', () => {
    expect(
      canAccess(['ERAS Professional'], ['officer', 'professional'], roleNames)
    ).toBe(true);
  });

  it('keeps out a user who has none of the required roles', () => {
    expect(canAccess(['ERAS Professional'], ['officer'], roleNames)).toBe(
      false
    );
  });

  it('keeps out a user with no ERAS role (Guest) from a route with roles', () => {
    expect(canAccess([], ['professional'], roleNames)).toBe(false);
  });

  it('lets the Administrator pass every role check', () => {
    expect(canAccess(['ERAS Administrator'], ['officer'], roleNames)).toBe(
      true
    );
  });
});

describe('primaryRole', () => {
  it('takes the Administrator first, as v2 does', () => {
    expect(
      primaryRole(['ERAS Professional', 'ERAS Administrator'], roleNames)
    ).toBe('administrator');
  });

  it('takes the Officer before the Professional', () => {
    expect(
      primaryRole(
        ['ERAS Professional', 'ERAS Student Services Officer'],
        roleNames
      )
    ).toBe('officer');
  });

  it('takes the Professional', () => {
    expect(primaryRole(['ERAS Professional'], roleNames)).toBe('professional');
  });

  it('is Guest for a user with no ERAS role', () => {
    expect(primaryRole(['offline_access'], roleNames)).toBe('guest');
  });
});

describe('isExcluded', () => {
  it('excludes a user whose role is in the list', () => {
    expect(isExcluded(['ERAS Professional'], ['professional'], roleNames)).toBe(
      true
    );
  });

  it('does not exclude an Officer who is also a Professional', () => {
    expect(
      isExcluded(
        ['ERAS Professional', 'ERAS Student Services Officer'],
        ['professional'],
        roleNames
      )
    ).toBe(false);
  });

  it('does not exclude a Guest from a list of ERAS roles', () => {
    expect(isExcluded([], ['professional'], roleNames)).toBe(false);
  });

  it('excludes nobody when the list is empty', () => {
    expect(isExcluded(['ERAS Professional'], [], roleNames)).toBe(false);
  });
});
