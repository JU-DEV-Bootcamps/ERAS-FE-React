import { describe, expect, it } from 'vitest';

import {
  professionalFormValues,
  toProfessionalBody,
} from './professional-form';

describe('professional form (design D4)', () => {
  it('splits subjects on commas and courses on lines, dropping blanks', () => {
    const body = toProfessionalBody({
      position: ' Lead ',
      faculty: ' Science ',
      officeHours: '',
      subjectsTaught: 'Algorithms, , Networks ,',
      courses: 'CS101 - Intro to Programming\n\n  CS202 - Data - Advanced  \n',
    });

    expect(body).toEqual({
      position: 'Lead',
      faculty: 'Science',
      officeHours: '',
      subjectsTaught: ['Algorithms', 'Networks'],
      courses: [
        { code: 'CS101', name: 'Intro to Programming' },
        { code: 'CS202', name: 'Data - Advanced' },
      ],
    });
  });

  it('keeps a course line without " - " as a code with an empty name, as v2', () => {
    const body = toProfessionalBody({
      position: '',
      faculty: 'Science',
      officeHours: '',
      subjectsTaught: '',
      courses: 'CS101',
    });

    expect(body.courses).toEqual([{ code: 'CS101', name: '' }]);
  });

  it('writes the saved lists back as text', () => {
    expect(
      professionalFormValues({
        position: null,
        subjectsTaught: ['Algorithms', 'Databases'],
        courses: [
          { code: 'CS101', name: 'Intro to Programming' },
          { code: 'CS202', name: 'Networks' },
        ],
      })
    ).toEqual({
      position: '',
      faculty: '',
      officeHours: '',
      subjectsTaught: 'Algorithms, Databases',
      courses: 'CS101 - Intro to Programming\nCS202 - Networks',
    });
  });
});
