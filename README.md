# SIXXAB Money — release 1

A transparent money-leadership platform: Money portal plus a team of agents that explain markets, the economy and world events, and coach each member through the six SIXXAB money stages from age 11. Release 1 serves consumers and families in the US and India.

Blueprint: [SIXXAB Money Agent Platform — Blueprint v1](https://claude.ai/artifact/EuneEaY8eu1wtK8kkGt6MC) · Design: [Portal prototype](https://claude.ai/artifact/11UG6FVzJnrJYZ6pNnySZL)

## What's in release 1

| Area | Where | What it does |
| --- | --- | --- |
| Portal | `src/app` | Home (US / India / Global), Economy, World & Policy, My Money, Learn, Levels, Ask |
| Orchestrator | `src/lib/agents/orchestrator.ts` | Calm check → route (Haiku) → answer with tools (Sonnet) → guardrail |
| Domain agents | `src/lib/agents/domains.ts` | Markets, Economy, World & Policy, Money Coach, Tutor |
| Calm agent (money emotions) | `src/lib/emotion.ts` | Reads panic, FOMO, shame, anxiety, distress; adapts tone; 24-hour cooling-off before irreversible moves; distress goes to human support with no market content |
| Guardrail | `src/lib/agents/guardrail.ts` | Blocks buy/sell calls (SEC/SEBI), partisan statements, trading topics for minors; adds the disclaimer; SEBI 30-day price-lag rule for India education |
| Handshake protocol | `src/lib/agents/handshake.ts` | Versioned envelope + call matrix: which agent may ask which, for what. Every exchange logged |
| Governed self-learning | `src/lib/learning/gates.ts`, `/api/learning`, `/admin/learning` | Feedback → proposal → eval gate → shadow → canary → human approval (two for minors, advice, politics, emotion) → live → one-step rollback |
| Transparency ledger | `src/lib/ledger.ts` | Every answer stored with question, sources, model, confidence, emotion tone, handshakes |
| Database gates | `supabase/migrations/0001_init.sql` | Age 11+, parent consent for under-18s, 6S stage promotion only after 3 consecutive months of both gates, learning-gate order, editor review for policy briefs, row-level security (mood is private even from parents) |
| Daily job | `n8n/daily-brief.json` | Weekdays 7:30 AM CST: store the market snapshot, write the agent brief |

## Run it

```bash
npm install
cp .env.example .env.local   # fill in the keys
npm run dev                   # http://localhost:3000
npm test                      # 6S gates, guardrail, emotions, handshake, learning gates
```

Without Supabase or Claude keys the portal still runs in demo mode: US cards show the Nov 13, 2026 close as a labelled sample, India and Global show "awaiting feed", My Money shows a sample member, and the agent box says it isn't configured.

## Set up the services

1. **Supabase:** create a project, run `supabase/migrations/0001_init.sql` in the SQL editor, enable email and phone sign-in, copy the URL, anon key and service-role key into `.env.local`.
2. **Claude API:** add `ANTHROPIC_API_KEY`. Models default to `claude-haiku-5-5` (routing) and `claude-sonnet-5-5` (answers).
3. **FRED:** free key at fred.stlouisfed.org for the US economy tiles.
4. **Vercel:** import this repo, add the same env vars, deploy.
5. **n8n:** import `n8n/daily-brief.json`, set `SIXXAB_BASE_URL`, `SIXXAB_CRON_SECRET` and your licensed market-data vendor URL.

## Before public launch

- Securities-law review in the US and India; release 1 stays education-only (no personalised buy/sell).
- Licensed market-data feeds for US and NSE/BSE (live or 15-minute delayed).
- Nifty levels and personalised plans wait for SEBI research-analyst / US adviser registration.
- Parent-consent flow and privacy notice reviewed for COPPA (US) and the DPDP Act (India).

## Screener, scoring and market data (added Nov 13, 2026)

| Market | Free provider | Keys |
| --- | --- | --- |
| US prices, 1m to daily | Alpaca market data (IEX feed) | `ALPACA_KEY_ID`, `ALPACA_SECRET_KEY` |
| India prices, 1m to daily | Upstox API (needs an Upstox account) | `UPSTOX_ACCESS_TOKEN` |
| Global prices | Twelve Data (800 credits/day) | `TWELVEDATA_API_KEY` |
| US company results | SEC EDGAR company facts (no key; SEC asks for a contact string) | `SEC_USER_AGENT` |
| US company news | Finnhub | `FINNHUB_API_KEY` |
| Economy | FRED | `FRED_API_KEY` |

- **Engine** (`src/lib/ta`): trend on yearly/monthly/weekly/daily/4H/1H/15m; break levels on monthly/weekly/daily; supply/demand zones on daily/4H/1H; money flow, A/D line, OBV, relative volume, VWAP; Wyckoff cycle read; Elliott wave check against the three hard rules.
- **Score** (`src/lib/score.ts`): 1–10 per factor (trend, momentum, accumulation, business results, news, industry) and a weighted composite; missing data is left out, never guessed.
- **Screener** (`/screener`): Investment & swing, Day trades, Quick trades. Setups use 1:2 reward:risk with the higher-timeframe trend, 1:1 against it.
- **Nightly job**: `.github/workflows/ingest.yml` runs `npx tsx scripts/ingest.ts US|IN|GLOBAL` after each close and fills the home map, analysis and setups. Add the keys above as GitHub repository secrets, plus `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
- **Compliance**: India entry/stop/target levels stay hidden until `SIXXAB_SEBI_RA=true` (SEBI research-analyst registration). `SIXXAB_PERSONAL_MODE=true` shows them on a private, single-user install. Free data tiers are mostly for personal or development use; a public launch needs paid data licences.
- Run `supabase/migrations/0002_stock_quotes.sql` and `0003_analysis.sql` in Supabase.

## Portal features mapped from the prototype (Nov 14, 2026)
- Home: agent brief, index cards, breadth bars (advancing/declining, 52-week highs/lows, above 50/200-day), industry map, daily-brief reels, stocks table, top movers, world & policy cards, SIXXAB journey with stage illustrations.
- Economy: US / India / Global switch (FRED series incl. USD/INR, Brent, dollar index), calendar (`econ_events`), "what it means for your money", economy reels.
- World & Policy: topic filters, featured brief (facts, both views, money), Nvidia story reel, tracker, country lens.
- My Money: stage gates, tickable 90-day plan (saved), budget split, stage videos, mood check-in, coach, family, linked accounts.
- `/status` checks every connection; `/login` and `/onboarding` create the member profile.
- Run `supabase/migrations/0004_videos.sql` and `0005_econ_events.sql`.


## Founding-member launch (B2C)

- Run `supabase/migrations/0006_rate_limits.sql` and `0007_founding_members.sql` in the Supabase SQL Editor.
- The first 100 members get a founding number (free for good), a referral link and a starter 90-day plan from their goal.
- Agent limits: visitors 5 questions/day, members 40/day, plus a site-wide daily cap (`SIXXAB_AGENT_DAILY_CAP`, default 2000).
- Growth dashboard for admins: `/admin/growth`. Funnel events go to Vercel Web Analytics (enable it in the Vercel project).
- Legal pages: `/legal/disclosures`, `/legal/privacy`, `/legal/terms`. Operator, contact email and jurisdiction come from `NEXT_PUBLIC_OPERATOR`, `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_JURISDICTION` (see `src/lib/site.ts`). Have a lawyer review them.
- Set up custom SMTP in Supabase (Authentication → Emails) before inviting people: the built-in sender only sends a few emails per hour.

## Member area (release 2)

Run `supabase/migrations/0008_manage_grow.sql`. All personal pages live under `/my-money` and need sign-in:

- **Dashboard** `/my-money`: next step, checklist, journey / manage / grow summaries, coach, mood, family.
- **Journey** `/my-money/journey`: stage gates, monthly check-in (habit + net worth), move-up (database-enforced), 90-day plan, history.
- **Manage money** `/my-money/manage`: budget vs 50/25/15/10 split, emergency fund, debts with avalanche payoff, assets and net worth.
- **Grow money** `/my-money/grow` (18+): rules-based auto-trading on a paper account from the nightly signals and levels. The nightly ingest runs every active strategy (`src/lib/autotrade.ts`).
- Owner only: set `SIXXAB_LIVE_TRADING=true` to mirror new orders to your own Alpaca account as bracket orders. It uses `ALPACA_TRADING_URL` (default: Alpaca paper). Public members always trade on paper.

## F&O Trader (owner only, added Dec 25, 2026)

Self-use Nifty and stock options system for two accounts: Groww ₹2,00,000 (orders placed by hand) and Zerodha ₹1,00,000 (automatic through Kite Connect on days the owner arms it). Design: [F&O Trader design](https://claude.ai/artifact/BVbfZFXsh3t8XC1F3RCVxd).

| Piece | Where | What it does |
| --- | --- | --- |
| Rules | `src/lib/fo.ts`, `tests/fo.test.ts` | 1-lot sizing (lot 65), ₹2,000 risk per trade per account, 1/2/5 trades a day/week/month, weekly and monthly loss caps per account and combined, 9:45–14:30 IST window, no buying on expiry day, Grade A only |
| Database | `supabase/migrations/0013_fo_trader.sql` | Accounts, settings, signals, orders, agent runs, proposals, append-only audit log; triggers repeat every cap so no order can bypass them; service role only |
| Admin console | `/admin/fo` | Arm or disarm Zerodha, kill switch, pause, agent health, caps, signals and orders, rule proposals, audit log |
| Trader view | `/my-money/fo` | Live signal card (approve or skip), Groww fill logging, open positions with Exit now, limits, results in R, journal |
| Two-step sign-in | `/my-money/fo/2fa` | Authenticator-app check required to arm, release the kill switch or approve |
| API | `POST /api/fo` | The actions above, admin only, rate limited |

| Agents | `src/lib/fo-agents.ts`, `src/lib/fo-scan.ts`, `tests/fo-agents.test.ts`, `tests/fo-scan.test.ts` | Pivot (monthly/weekly/daily trend, Gate 1), 4H major move (Gate 2), 1H trend (Gate 3), 5m VWAP entry (Gate 4), Sigma (India VIX), Chain (option-chain OI), Delta (10 heavyweights), Global (S&P futures), Event (India calendar), Expiry (nearest weekly with 3+ trading days), Strike (delta 0.50–0.62, spread ≤ ₹1, stop by delta, 2R target), score out of 100, vetoes, caps. Claude: Geo (Haiku, news-shock veto only) and Explainer (Sonnet, the why text) |
| Schedule | `.github/workflows/fo-scan.yml`, `scripts/fo-scan.ts` | 8:30 IST brief, then every 15 minutes 9:45–14:30 IST on weekdays; writes agent runs and signal cards, never orders |

Data: Upstox (`UPSTOX_ACCESS_TOKEN`, refreshed daily) for Nifty candles, India VIX and the option chain; without it candles fall back to Yahoo but no chain means no signal. Flow (FII/DII) has no free feed yet, so it is left out of the score; Mentor, Ledger and Reviewer are not built yet.

Stock options (added Dec 25, 2026): each scan also checks the 10 most-traded of 30 liquid F&O stocks (by the last day's traded value) with the same four gates. Stock options are monthly, use the contract's own lot size from Upstox, allow a bid-ask spread up to 1.5% of premium, score market agreement with Nifty's trend in place of heavyweight breadth, and are vetoed during the NSE F&O ban period. They share the Nifty trade and loss caps; a setup whose single lot risks more than ₹2,000 is logged, not sent. Migration `0014_fo_stocks.sql` adds `underlying` and `lot` to signals and orders. Results dates are not checked yet: each stock card says to check them before approving.

Still to build: the Zerodha order service on the static-IP server that reads approved signals and places Kite orders. Zerodha stays in simulation (`fo_accounts.simulation = true`) until the backtest, walk-forward and paper tests pass.
