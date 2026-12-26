// Two free tools: what a loan really costs, and the warning signs in a money message (/tools/loan-cost, /tools/message-check).
// Everything runs in the visitor's browser. Nothing here names a lender, ranks an offer or stores anything.

export interface Loan { amount: number; pay: number; months: number; fees: number; told?: number }
export interface LoanCost { apr: number; inHand: number; back: number; extra: number; per100: number }
export type LoanError = 'amount' | 'pay' | 'months' | 'fees' | 'less';

export const MAX_MONTHS = 480;
/** Monthly rates above this are shown as "more than 1,000% a year". */
export const APR_CAP = 1000;

/** Yearly cost: the monthly rate at which the payments repay the money actually received, times 12. */
export function loanCost(l: Loan): LoanCost | { error: LoanError } {
  if (!(l.amount > 0)) return { error: 'amount' };
  if (!(l.pay > 0)) return { error: 'pay' };
  if (!Number.isInteger(l.months) || l.months < 1 || l.months > MAX_MONTHS) return { error: 'months' };
  if (!(l.fees >= 0) || l.fees >= l.amount) return { error: 'fees' };
  const inHand = l.amount - l.fees, back = l.pay * l.months, extra = back - inHand;
  if (extra < -0.5) return { error: 'less' };
  const worth = (r: number) => (r === 0 ? back : (l.pay * (1 - (1 + r) ** -l.months)) / r);
  let lo = 0, hi = APR_CAP / 1200;
  if (worth(hi) > inHand) return { apr: Infinity, inHand, back, extra, per100: (extra / back) * 100 };
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (worth(m) > inHand) lo = m; else hi = m; }
  return { apr: extra <= 0 ? 0 : ((lo + hi) / 2) * 1200, inHand, back, extra: Math.max(0, extra), per100: Math.max(0, (extra / back) * 100) };
}

// ---------- Messages ----------
export type SignId = 'secret' | 'upfront' | 'receive' | 'private' | 'remote' | 'link' | 'block' | 'threat' | 'prize' | 'promise' | 'hide' | 'rush';
export interface Sign { id: SignId; words: string }
interface Rule { id: SignId; all: RegExp[]; not?: RegExp }

const SECRET = /\b(?:otp|m-?pin|upi pin|atm pin|pin(?! ?code)|cvv|password|aadhaa?r|pan (?:card|number|no)|card (?:number|no))\b|ओटीपी|ओ\.टी\.पी|पासवर्ड|सीवीवी|आधार|पॅन कार्ड|पैन कार्ड|पिन(?! ?कोड)/i;
// "Do not share your OTP" is what a real bank writes. "If you do not share it, we will block you" is not.
const NO = /\b(?:not|never|don['’]?t|no one|nobody|nahi|mat|naka)\b|(?:^|\s)न(?=\s|$)|नका|नको|मत(?=\s|$)|नहीं|नाही(?!तर)/i;
const UNLESS = /\b(?:unless|if (?:you )?(?:do not|don['’]?t|not))\b|नहीं[^।]*\sतो(?=\s|$)|नाही[^।]*\sतर(?=\s|$)/i;
const GIVE = /\b(?:send|share|give|tell|provide|submit|upload|enter|reply|update|whats ?app|verify|bhej\w*|bata\w*|pathv\w*|sang\w*)\b|भेज|बता|शेयर|शेअर|पाठव|सांग|द्या|दीजिए|अपलोड|डालें|टाका/i;
const PAY = /\b(?:pay|send|deposit|transfer|remit|bhej\w*|jama|bhar\w*)\b|जमा|भरें|भरा|भेज|पाठव|ट्रांसफर|ट्रान्सफर|भुगतान/i;

const RULES: Rule[] = [
  { id: 'secret', all: [SECRET, GIVE], not: NO },
  { id: 'upfront', all: [/\b(?:processing|file|registration|insurance|gst|advance|security|clearance|release|refundable|agreement|approval)\s+(?:fees?|charges?|deposit|amount|payment|tax)\b|\badvance\b|फीस|फ़ीस|शुल्क|चार्ज|एडवांस|अग्रिम|आगाऊ|डिपॉज़?िट|(?:^|\s)फी(?=\s|$)/i, PAY], not: NO },
  { id: 'receive', all: [/\b(?:scan|qr|upi pin|collect request)\b|स्कैन|स्कॅन|क्यूआर/i, /\b(?:receive|refund|get|claim|credited|cash ?back)\b|पाने|प्राप्त|मिळव|रिफंड|परतावा/i], not: NO },
  { id: 'private', all: [/\b(?:google ?pay|g ?pay|phone ?pe|paytm|upi id|personal account)\b|[\w.-]{2,}@(?:ok\w+|ybl|ibl|axl|paytm|upi|apl)\b|गूगल पे|गुगल पे|फोन ?पे|यूपीआय|यूपीआई/i, PAY], not: NO },
  { id: 'remote', all: [/\b(?:any ?desk|team ?viewer|quick ?support|rust ?desk|screen ?shar\w*)\b|एनीडेस्क|स्क्रीन शेअर|स्क्रीन शेयर/i], not: NO },
  { id: 'link', all: [/\b(?:bit\.ly|tinyurl\.com|cutt\.ly|rb\.gy|t\.ly|is\.gd|shorturl\.at|goo\.gl|wa\.me|t\.me)\/\S*|https?:\/\/\d{1,3}(?:\.\d{1,3}){3}\S*|\S+\.apk\b|\bapk\b|\b[\w-]+\.(?:xyz|top|click|site|online|live|icu|buzz|shop|info)\b\S*/i] },
  { id: 'block', all: [/\b(?:kyc|account|a\/c|card|sim|number|electricity|connection|khata)\b|खाता|खाते|कार्ड|सिम|केवाईसी|केवायसी|बिजली|वीज/i, /\b(?:block\w*|suspend\w*|expir\w*|deactivat\w*|frozen|freeze|disconnect\w*|band)\b|ब्लॉक|बंद|निलंबित|कट जाएगा|कापल/i], not: /\b(?:never|will not)\b/i },
  { id: 'threat', all: [/\b(?:arrest\w*|warrant|police|cbi|narcotics|customs|court (?:case|notice)|legal action|f\.?i\.?r\.?)\b|गिरफ्तार|गिरफ़्तार|अटक|पुलिस|पोलीस|पोलिस|वारंट|कानूनी कार्रवाई|कायदेशीर कारवाई/i] },
  { id: 'prize', all: [/\b(?:lottery|lucky draw|you (?:have |'ve )?won|winner|kbc|prize|unclaimed|policy bonus|bonus (?:amount|release\w*))\b|लॉटरी|इनाम|बक्षीस|लकी ड्रॉ|पॉलिसी बोनस/i] },
  { id: 'promise', all: [/\b(?:guaranteed? (?:approval|loan|returns?|sanction)|100 ?% (?:approval|loan|sanction|guarantee\w*)|(?:no|without|bina) (?:cibil|credit check|documents?|kyc|income proof)|bad credit ok|instant approval|double your money|assured returns?)\b|गारंटी|हमखास|खात्रीशीर|बिना (?:सिबिल|दस्तावेज|दस्तावेज़|कागज)|(?:सिबिल|कागदपत्र)\S*\s?शिवाय/i] },
  { id: 'hide', all: [/\b(?:(?:don['’]?t|do not|never) (?:tell|inform)|keep (?:this|it) (?:a )?secret|confidential)\b|किसी को (?:मत|न|नहीं) बता|(?:कोणाला|कुणाला)(?:ही)? (?:सांगू नका|सांगू नको)/i], not: SECRET },
  { id: 'rush', all: [/\b(?:within \d+ ?(?:hours?|hrs?|minutes?|mins?)|urgent\w*|immediately|last chance|final (?:notice|warning)|today only|expires? today|act now|hurry|turant|abhi)\b|तुरंत|तुरन्त|आज ही|आजच|ताबडतोब|लगेच|जल्दी करें|घाई करा/i] },
];

/** Warning signs found in a message, strongest first. An empty list never means a message is safe. */
export function messageSigns(text: string): Sign[] {
  const parts = String(text ?? '').split(/[!?।]+|\.(?=\s|$)|\n+/).map((s) => s.trim()).filter(Boolean), out: Sign[] = [];
  for (const r of RULES) for (const p of parts) {
    const hits = r.all.map((re) => p.match(re)?.[0]);
    if (hits.some((h) => !h) || (r.not?.test(p) && !(r.not === NO && UNLESS.test(p)))) continue;
    out.push({ id: r.id, words: hits[0]!.trim() });
    break;
  }
  return out;
}
export const SIGN_IDS = RULES.map((r) => r.id);
