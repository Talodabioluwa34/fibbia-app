import { describe, expect, it } from '@jest/globals';
import {
  filterAndSortIds,
  getIdBadge,
  IdRecord,
  validateIdDraft,
} from '../ids';

const SAMPLE_IDS: IdRecord[] = [
  {
    id: 'id-nin',
    category: 'nin',
    title: 'NIN',
    fullName: 'Talodabi Oluwadamilola Adeyemi',
    idNumber: '48291038472',
    issuer: 'NIMC',
    issueDate: '',
    expiryDate: '',
    extraInfo: '',
    tint: 'emerald',
    pinned: true,
    updatedAt: 1000,
  },
  {
    id: 'id-hmo',
    category: 'health',
    title: 'AXA HMO',
    fullName: 'Talodabi Oluwadamilola Adeyemi',
    idNumber: 'HMO-991820',
    issuer: 'AXA Mansard',
    issueDate: '01/26',
    expiryDate: '01/27',
    extraInfo: 'Blood group: O+',
    tint: 'sand',
    pinned: false,
    updatedAt: 2000,
  },
];

describe('Fibbia personal ID domain helpers', () => {
  it('resolves preset and custom ID folder badges', () => {
    expect(getIdBadge({ category: 'nin', title: 'NIN' })).toBe('NIN');
    expect(getIdBadge({ category: 'drivers_license', title: "Driver's License" })).toBe('DL');
    expect(getIdBadge({ category: 'health', title: 'AXA HMO' })).toBe('HMO');
    expect(getIdBadge({ category: 'other', title: 'Tax Clearance' })).toBe('TC');
  });

  it('validates ID title and number', () => {
    const invalid = validateIdDraft({ title: ' ', idNumber: '12' });
    expect(invalid.valid).toBe(false);
    expect(invalid.titleError).toBe('Enter an ID name.');
    expect(invalid.idNumberError).toBe('Enter at least 3 characters.');

    const ok = validateIdDraft({ title: 'BVN', idNumber: '22291048219' });
    expect(ok.valid).toBe(true);
    expect(ok.titleError).toBeNull();
    expect(ok.idNumberError).toBeNull();
  });

  it('sorts pinned first and filters by query across number, issuer, and notes', () => {
    const allSorted = filterAndSortIds(SAMPLE_IDS, '', 'all');
    expect(allSorted.map((i) => i.id)).toEqual(['id-nin', 'id-hmo']);

    const pinnedOnly = filterAndSortIds(SAMPLE_IDS, '', 'pinned');
    expect(pinnedOnly.map((i) => i.id)).toEqual(['id-nin']);

    const bloodSearch = filterAndSortIds(SAMPLE_IDS, 'blood', 'all');
    expect(bloodSearch.map((i) => i.id)).toEqual(['id-hmo']);
  });
});
