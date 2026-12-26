import { it as test, expect } from 'vitest';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { APR_CAP, SIGN_IDS, loanCost, messageSigns, type LoanCost } from '../src/lib/money-check';
import { growthPlan, type GrowthPlan } from '../src/lib/growth-plan';
import { MENU } from '../src/lib/nav';
import { TOOL_TEXT } from '../src/lib/tools-text';

const cost = (amount: number, pay: number, months: number, fees = 0) => loanCost({ amount, pay, months, fees }) as LoanCost;
const ids = (t: string) => messageSigns(t).map((s) => s.id);
const read = (f: string) => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8');
const emi = (p: number, r: number, n: number) => (p * (r / 1200)) / (1 - (1 + r / 1200) ** -n);

test('a loan with no fees costs its own interest rate', () => {
  for (const [p, r, n] of [[100000, 12, 24], [500000, 9.5, 240], [20000, 36, 6]] as const) {
    assert.ok(Math.abs(cost(p, emi(p, r, n), n).apr - r) < 0.001);
    assert.ok(cost(p, emi(p, r, n), n, p * 0.03).apr > r);
  }
});

test('a "10% flat" loan with a fee really costs more than double', () => {
  const c = cost(100000, 5000, 24, 3000);
  assert.equal(c.inHand, 97000); assert.equal(c.back, 120000); assert.equal(c.extra, 23000);
  assert.ok(c.apr > 21 && c.apr < 23, String(c.apr));
  assert.ok(Math.abs(c.per100 - 19.17) < 0.01);
});

test('odd numbers get a clear answer, never a wrong rate', () => {
  assert.equal(cost(12000, 1000, 12).apr, 0);
  assert.equal(cost(5000, 6000, 1, 1000).apr > 500, true);
  assert.equal(cost(1000, 5000, 3).apr, Infinity, `over ${APR_CAP}%`);
  const bad = (l: object) => (loanCost({ amount: 1000, pay: 100, months: 12, fees: 0, ...l }) as { error: string }).error;
  assert.equal(bad({ amount: 0 }), 'amount'); assert.equal(bad({ amount: NaN }), 'amount'); assert.equal(bad({ pay: -1 }), 'pay');
  assert.equal(bad({ months: 1.5 }), 'months'); assert.equal(bad({ months: 481 }), 'months'); assert.equal(bad({ fees: 1000 }), 'fees'); assert.equal(bad({ fees: NaN }), 'fees'); assert.equal(bad({ pay: 50 }), 'less');
});

test('common tricks are caught in English, Hindi and Marathi', () => {
  const cases: [string, string[]][] = [
    ['Your loan of Rs 5,00,000 is approved. Pay processing fee Rs 2,499 to 98xxxxxx@ybl within 2 hours', ['upfront', 'private', 'rush']],
    ['Loan without CIBIL, 100% approval! Send Aadhaar and PAN card on WhatsApp', ['secret', 'promise']],
    ['Dear customer your KYC has expired, account will be blocked today. Update now http://bit.ly/kyc99', ['block', 'link']],
    ['Scan this QR and enter UPI PIN to receive your refund', ['secret', 'receive']],
    ['Install AnyDesk so our officer can help', ['remote']],
    ['This is CBI. Do not tell anyone about this call or you will be arrested', ['threat', 'hide']],
    ['If you do not share the OTP your card will be blocked', ['secret', 'block']],
    ['आपका लोन पास हो गया है। तुरंत ₹1500 फीस जमा करें', ['upfront', 'rush']],
    ['अपना ओटीपी भेजें नहीं तो खाता बंद हो जाएगा', ['secret', 'block']],
    ['तुमचे कर्ज मंजूर झाले आहे. आगाऊ रक्कम गुगल पे वर पाठवा', ['upfront', 'private']],
    ['ओटीपी सांगा, नाहीतर खाते बंद होईल', ['secret', 'block']],
    ['कागदपत्रांशिवाय हमखास कर्ज', ['promise']],
  ];
  for (const [t, want] of cases) for (const w of want) assert.ok(ids(t).includes(w as never), `${w} in: ${t} (got ${ids(t)})`);
});

test('what a real bank or lender writes is not flagged as a request for secrets or a fee', () => {
  for (const t of [
    '482913 is your OTP for a payment of Rs 500. Do not share your OTP or PIN with anyone.',
    'Never share your OTP, PIN or password. The bank will not ask for them.',
    'कृपया अपना ओटीपी किसी को न बताएं।', 'तुमचा ओटीपी कोणालाही सांगू नका.',
    'Your EMI of Rs 5,000 is due on 5 January. Keep enough balance in your account.',
    'A processing fee of Rs 999 will be deducted from the loan amount.', 'Our branch PIN code is 416416, please share it with your friend.',
  ]) assert.deepEqual(ids(t), [], t);
  assert.deepEqual(messageSigns(''), []); assert.deepEqual(messageSigns(undefined as never), []);
});

test('a very long message is checked quickly', () => {
  const at = Date.now(); messageSigns('pay a '.repeat(2000) + 'a@'.repeat(2000) + 'नहीं '.repeat(1000)); assert.ok(Date.now() - at < 500);
});

const plan = (p: object) => growthPlan({ income: 50000, costs: 35000, saved: 0, debt: 0, rate: 0, ...p }) as GrowthPlan;
const problem = (p: object) => (growthPlan({ income: 50000, costs: 35000, saved: 0, debt: 0, rate: 0, ...p }) as { problem: string }).problem;

test('the plan goes in order: one month, debt, six months, grow', () => {
  const a = plan({});
  assert.deepEqual(a.at, { starter: 3, debt: 0, cushion: 14 }); assert.equal(a.left, 15000);
  const b = plan({ debt: 60000, rate: 36 });
  assert.ok(b.at.starter === 3 && b.at.debt > b.at.starter && b.at.cushion > b.at.debt);
  assert.ok(b.at.cushion > a.at.cushion, 'debt delays growing');
  assert.ok(b.sooner > 0 && b.extra === 1500);
  assert.deepEqual(plan({ saved: 210000 }).at, { starter: 0, debt: 0, cushion: 0 });
  assert.equal(plan({ saved: 95000, debt: 60000, rate: 36 }).at.debt, 0, 'spare savings clear the debt at once');
  assert.ok(plan({ debt: 200000, rate: 0 }).at.debt < plan({ debt: 200000, rate: 36 }).at.debt, 'interest is counted');
});

test('the plan says plainly when it cannot work', () => {
  assert.equal(problem({ income: 30000 }), 'short'); assert.equal(problem({ income: 0 }), 'income'); assert.equal(problem({ costs: 0 }), 'costs');
  assert.equal(problem({ debt: 2000000, rate: 42 }), 'stuck'); assert.equal(problem({ debt: NaN }), 'debt'); assert.equal(problem({ rate: 500 }), 'debt');
});

test('every language has every line, and no message is ever called safe', () => {
  const keys = (o: unknown): string[] => (o && typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => [k, ...keys(v).map((x) => `${k}.${x}`)]) : []);
  for (const l of ['hi', 'mr'] as const) assert.deepEqual(keys(TOOL_TEXT[l]).sort(), keys(TOOL_TEXT.en).sort(), l);
  for (const l of ['en', 'hi', 'mr'] as const) assert.deepEqual(Object.keys(TOOL_TEXT[l].message.signs).sort(), [...SIGN_IDS].sort());
  expect(TOOL_TEXT.en.message.noneMore).toMatch(/does not mean it is safe/);
});

test('the tools keep what people type on the page', () => {
  for (const f of ['LoanCost', 'MessageCheck', 'GrowthPlan', 'ToolParts']) expect(read(`components/tools/${f}.tsx`)).not.toMatch(/fetch\(|localStorage|sendBeacon|supabase/);
});

test('the main menu stays short, and every page it groups still exists', () => {
  const nav = read('lib/nav.ts');
  const hrefs = [...nav.matchAll(/'(\/[a-z-]*)'/g)].map((m) => m[1]!);
  expect(MENU.length).toBeLessThanOrEqual(5);
  for (const h of hrefs) assert.ok(fs.existsSync(path.join(__dirname, '../src/app', h, 'page.tsx')), h);
  for (const h of ['/screener', '/sectors', '/levels', '/sentiment', '/economy', '/liquidity', '/portfolios', '/credit', '/world', '/history', '/maps', '/practice', '/journey', '/learn', '/platform', '/agents']) assert.ok(hrefs.includes(h), `${h} is still in the menu`);
});
