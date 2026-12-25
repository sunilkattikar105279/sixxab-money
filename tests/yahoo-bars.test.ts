import { afterEach, describe, expect, it, vi } from 'vitest';
import { yahooBars } from '../src/lib/providers/yahoo';

// Nifty 50 daily bars as Yahoo returns them: each bar stamped at the 09:15 IST open (03:45 UTC).
const DAY = 86_400;
const MON_OPEN = Date.UTC(2026, 11, 7, 3, 45) / 1000; // Mon Dec 7 2026, 09:15 IST
const FRI_OPEN = MON_OPEN - 3 * DAY;
const THU_OPEN = FRI_OPEN - DAY;

function chart(nowSec: number, sessionStart: number) {
  return {
    chart: { result: [{
      meta: { regularMarketPrice: 25921.2, regularMarketTime: MON_OPEN + 6 * 3600, currentTradingPeriod: { regular: { start: sessionStart, end: sessionStart + 6.25 * 3600 } } },
      timestamp: [THU_OPEN, FRI_OPEN, MON_OPEN],
      indicators: { quote: [{ open: [25700, 25650, 25710], high: [25820, 25750, 25950], low: [25480, 25600, 25677], close: [25648.5, 25698.9, 25921.2], volume: [1, 1, 1] }] },
    }] },
    _now: nowSec,
  };
}

function mockYahoo(nowSec: number, sessionStart: number) {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(nowSec * 1000);
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(chart(nowSec, sessionStart)), { status: 200 })));
}

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('yahooBars daily close handling', () => {
  it('keeps the previous completed session when the run starts before the next session opens', async () => {
    // GitHub started the "India" run late: Tue Dec 8 02:32 UTC (08:02 IST), before Tuesday's open.
    const tueOpen = MON_OPEN + DAY;
    mockYahoo(Date.UTC(2026, 11, 8, 2, 32) / 1000, tueOpen);
    const bars = await yahooBars('NSE_INDEX|Nifty 50', '1d', new Date(Date.UTC(2026, 10, 27)).toISOString());
    expect(bars.at(-1)?.c).toBe(25921.2);
    expect(new Date(bars.at(-1)!.t).toISOString().slice(0, 10)).toBe('2026-12-07');
  });

  it('drops today\'s bar while today\'s session is still open (no mid-session close)', async () => {
    // Mon Dec 7 06:00 UTC (11:30 IST): Monday's session is running.
    mockYahoo(Date.UTC(2026, 11, 7, 6, 0) / 1000, MON_OPEN);
    const bars = await yahooBars('NSE_INDEX|Nifty 50', '1d', new Date(Date.UTC(2026, 10, 27)).toISOString());
    expect(bars.at(-1)?.c).toBe(25698.9);
  });
});
