import { describe, expect, it } from '@jest/globals';
import {
  BankRecord,
  filterAndSortBanks,
  getBankInitials,
  maskTrailingDigits,
  validateBankDraft,
} from '../banks';

const SAMPLE_BANKS: BankRecord[] = [
  {
    id: 'b1',
    bankName: 'GTBank',
    label: 'Daily spend',
    accountNumber: '0123456789',
    accountHolder: 'Talodabi',
    pin: '4820',
    cardLast4: '9132',
    cvv: '',
    bvn: '',
    notes: '',
    tint: 'orange',
    pinned: true,
    updatedAt: 1000,
  },
  {
    id: 'b2',
    bankName: 'Access Bank',
    label: 'Salary',
    accountNumber: '0098765432',
    accountHolder: 'Talodabi',
    pin: '',
    cardLast4: '',
    cvv: '',
    bvn: '',
    notes: '',
    tint: 'cobalt',
    pinned: false,
    updatedAt: 2000,
  },
];

describe('Fibbia bank domain helpers', () => {
  it('computes clean initials and trailing digit masks', () => {
    expect(getBankInitials('GTBank')).toBe('GT');
    expect(getBankInitials('Access Bank')).toBe('AB');
    expect(getBankInitials('')).toBe('BK');
    expect(maskTrailingDigits('0123456789')).toBe('•••• 6789');
  });

  it('validates bank name and minimum account number', () => {
    const empty = validateBankDraft({ bankName: ' ', accountNumber: '12' });
    expect(empty.valid).toBe(false);
    expect(empty.bankNameError).toBe('Enter a bank name.');
    expect(empty.accountNumberError).toBe('Enter at least 4 characters.');

    const ok = validateBankDraft({ bankName: 'Kuda', accountNumber: '2049182736' });
    expect(ok.valid).toBe(true);
    expect(ok.bankNameError).toBeNull();
    expect(ok.accountNumberError).toBeNull();
  });

  it('sorts pinned first and filters by query or pinned filter', () => {
    const allSorted = filterAndSortBanks(SAMPLE_BANKS, '', 'all');
    expect(allSorted.map((b) => b.id)).toEqual(['b1', 'b2']);

    const pinnedOnly = filterAndSortBanks(SAMPLE_BANKS, '', 'pinned');
    expect(pinnedOnly.map((b) => b.id)).toEqual(['b1']);

    const search = filterAndSortBanks(SAMPLE_BANKS, 'salary', 'all');
    expect(search.map((b) => b.id)).toEqual(['b2']);
  });
});
