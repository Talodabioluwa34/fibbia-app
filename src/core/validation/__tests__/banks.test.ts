import { describe, expect, it } from '@jest/globals';
import {
  BankRecord,
  calculateCardExpiryStatus,
  calculateNextDueDate,
  filterAndSortBanks,
  formatCardNumberDisplay,
  getBankInitials,
  matchBankBrand,
  parseDueDay,
  trailingDigits,
  validateBankDraft,
} from '../banks';

const SAMPLE_BANKS: BankRecord[] = [
  {
    id: 'b1',
    bankName: 'GTBank',
    label: 'Daily spend',
    currency: 'NGN',
    accountNumber: '0123456789',
    accountHolder: 'Jordan Okafor',
    transferPin: '4820',
    cardNumber: '5399831249109132',
    cardExpiry: '09/28',
    cvv: '412',
    cardPin: '8841',
    dueDay: 12,
    bvn: '',
    notes: '',
    tint: 'orange',
    pinned: true,
    updatedAt: 1000,
  },
  {
    id: 'b2',
    bankName: 'Access Bank',
    label: 'Domiciliary',
    currency: 'USD',
    accountNumber: '0098765432',
    accountHolder: 'Jordan Okafor',
    transferPin: '',
    cardNumber: '',
    cardExpiry: '',
    cvv: '',
    cardPin: '',
    dueDay: null,
    bvn: '',
    notes: '',
    tint: 'cobalt',
    pinned: false,
    updatedAt: 2000,
  },
];

describe('Fibbia bank domain helpers', () => {
  it('computes clean initials, trailing digits, and card masking', () => {
    expect(getBankInitials('GTBank')).toBe('GT');
    expect(getBankInitials('Access Bank')).toBe('AB');
    expect(getBankInitials('')).toBe('BK');
    expect(trailingDigits('0123456789')).toBe('6789');
    expect(formatCardNumberDisplay('5399831249109132', false)).toBe('•••• •••• •••• 9132');
    expect(formatCardNumberDisplay('5399831249109132', true)).toBe('5399 8312 4910 9132');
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

  it('sorts pinned first and filters by query, currency, or pinned state', () => {
    const allSorted = filterAndSortBanks(SAMPLE_BANKS, '', 'all');
    expect(allSorted.map((b) => b.id)).toEqual(['b1', 'b2']);

    const pinnedOnly = filterAndSortBanks(SAMPLE_BANKS, '', 'pinned');
    expect(pinnedOnly.map((b) => b.id)).toEqual(['b1']);

    const usdSearch = filterAndSortBanks(SAMPLE_BANKS, 'usd', 'all');
    expect(usdSearch.map((b) => b.id)).toEqual(['b2']);
  });

  it('auto-calculates card expiry status and next monthly due date safely', () => {
    const refNow = new Date(2026, 11, 3); // Dec 3, 2026
    const expFuture = calculateCardExpiryStatus('09/28', refNow);
    expect(expFuture?.valid).toBe(true);
    expect(expFuture?.urgent).toBe(false);
    expect(expFuture?.statusText).toBe('1y 9m left');

    const expPast = calculateCardExpiryStatus('10/25', refNow);
    expect(expPast?.valid).toBe(false);
    expect(expPast?.statusText).toBe('Expired');

    const dec12 = calculateNextDueDate(12, refNow);
    expect(dec12?.nextDateText).toBe('Dec 12');
    expect(dec12?.countdownText).toBe('In 9 days');
    expect(dec12?.soon).toBe(false);

    const rollover = calculateNextDueDate(1, refNow);
    expect(rollover?.nextDateText).toBe('Jan 1');

    const febClamp = calculateNextDueDate(31, new Date(2026, 1, 10)); // Feb 2026 (28 days)
    expect(febClamp?.nextDateText).toBe('Feb 28');
    expect(parseDueDay('12')).toBe(12);
    expect(parseDueDay('45')).toBeNull();
  });

  it('auto-detects supported Nigerian bank brands and ignores unrecognized names', () => {
    expect(matchBankBrand('GTBank')?.id).toBe('gtbank');
    expect(matchBankBrand('Guaranty Trust Bank')?.id).toBe('gtbank');
    expect(matchBankBrand('gtb')?.id).toBe('gtbank');
    expect(matchBankBrand('FCMB')?.id).toBe('fcmb');
    expect(matchBankBrand('Fidelity Bank')?.id).toBe('fidelity');
    expect(matchBankBrand('First Bank')?.id).toBe('firstbank');
    expect(matchBankBrand('FirstBank Nigeria')?.id).toBe('firstbank');
    expect(matchBankBrand('Cowrywise')?.id).toBe('cowrywise');
    expect(matchBankBrand('ALAT by Wema')?.id).toBe('alat');
    expect(matchBankBrand('Wema Bank')?.id).toBe('alat');
    expect(matchBankBrand('Access Bank')).toBeNull();
    expect(matchBankBrand('')).toBeNull();
  });
});
