import { describe, expect, it } from 'vitest';

import { displayValue } from './display-value';

describe('displayValue', () => {
  it('shows a value as it is', () => {
    expect(displayValue('E-100', '—')).toBe('E-100');
  });

  it('shows the empty mark for a missing, null or blank value', () => {
    expect(displayValue(undefined, '—')).toBe('—');
    expect(displayValue(null, '—')).toBe('—');
    expect(displayValue('   ', '—')).toBe('—');
  });
});
