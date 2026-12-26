// Words for the free tools in English, Hindi and Marathi. Every language must have every line (tests/tools.test.ts).
import type { LoanError, SignId } from './money-check';
import type { PlanProblem, PlanStep } from './growth-plan';

export const TOOL_LANGS = { en: 'English', hi: 'हिन्दी', mr: 'मराठी' } as const;
export type ToolLang = keyof typeof TOOL_LANGS;

export interface ToolText {
  country: string; india: string; us: string; join: string; joinWhy: string; share: string; private: string; clear: string;
  year: (n: number) => string; month: (n: number) => string; now: string;
  loan: {
    title: string; lede: string; amount: string; pay: string; months: string; fees: string; told: string; example: string;
    result: string; aYear: string; over: string; toldWas: (told: string, real: string) => string; toldSame: string; per100: (n: number) => string;
    hand: string; back: string; extra: string; ask: { IN: string; US: string }; how: string; errors: Record<LoanError, string>; shareText: (r: string) => string;
  };
  message: {
    title: string; lede: string; box: string; hint: string; check: string; none: string; noneMore: string; found: (n: number) => string; foundMore: string; saw: string;
    next: { IN: string[]; US: string[] }; signs: Record<SignId, [string, string]>; shareText: string;
  };
  plan: {
    title: string; lede: string; income: string; costs: string; saved: string; debt: string; rate: string;
    left: string; steps: Record<PlanStep, [string, string]>; done: string; growWith: (m: string) => string; sooner: (extra: string, t: string) => string; order: string; problems: Record<PlanProblem, string>; shareText: string;
  };
}

const en: ToolText = {
  country: 'Country', india: 'India', us: 'United States', join: 'Join free', joinWhy: 'Get a 90-day plan and a coach that checks in every month.', share: 'Share on WhatsApp', private: 'Nothing you type here leaves this page.', clear: 'Clear',
  year: (n) => `${n} year${n === 1 ? '' : 's'}`, month: (n) => `${n} month${n === 1 ? '' : 's'}`, now: 'Done already',
  loan: {
    title: 'What does your loan really cost?', lede: 'Lenders quote interest. Fees sit somewhere else. Put both in and see one honest number.',
    amount: 'Loan amount', pay: 'Monthly payment', months: 'Number of months', fees: 'Fees taken at the start', told: 'Rate you were told (%)', example: 'These are example numbers. Put in your own.',
    result: 'Real cost with fees', aYear: 'a year', over: 'more than 1,000%', toldWas: (t, r) => `You were told ${t}. With fees, and the way it is charged, it is ${r}.`, toldSame: 'This is close to the rate you were told.',
    per100: (n) => `Of every 100 you pay back, ${n} is the cost of the loan.`, hand: 'You get in hand', back: 'You pay back', extra: 'The loan costs you',
    ask: { IN: 'Before you sign, ask for the Key Facts Statement. Its APR should be close to this number. If it isn’t, ask why.', US: 'Before you sign, read the Truth in Lending disclosure. Its APR should be close to this number. If it isn’t, ask why.' },
    how: 'This is the yearly rate at which your payments repay the money you actually received. Late fees are not counted.',
    errors: { amount: 'Enter the loan amount.', pay: 'Enter the monthly payment.', months: 'Enter whole months, from 1 to 480.', fees: 'Fees must be less than the loan.', less: 'These payments add up to less than you received. Check the numbers.' },
    shareText: (r) => `I checked what my loan really costs: ${r} a year with fees. Check yours free:`,
  },
  message: {
    title: 'Is this money message a trick?', lede: 'Paste a loan, bank or insurance message. We look for the signs that scams share.',
    box: 'Paste the message', hint: 'Your loan is approved. Pay the processing fee now…', check: 'Check this message',
    none: 'We found none of the usual warning signs', noneMore: 'That does not mean it is safe. New tricks appear every week. Call the company on the number printed on your card or its own website before you act.',
    found: (n) => `${n} warning sign${n === 1 ? '' : 's'}`, foundMore: 'Don’t reply, open a link or pay yet.', saw: 'It says',
    next: {
      IN: ['Call the bank on the number on your card or its own website, not the one in the message.', 'Report the message at sancharsaathi.gov.in.', 'Already paid or shared an OTP? Call 1930 now, then your bank.'],
      US: ['Call the bank on the number on your card or its own website, not the one in the message.', 'Report the message at reportfraud.ftc.gov.', 'Already paid? Call your bank now, then file at ic3.gov.'],
    },
    signs: {
      secret: ['Asks for a code, PIN or ID', 'No bank or lender needs your OTP, PIN or password. Ever.'],
      upfront: ['Wants money before giving money', 'A real lender takes its fee from the loan. It doesn’t ask you to send it first.'],
      receive: ['Says scan or enter a PIN to receive', 'You never need a PIN or a QR scan to get money. That sends money out.'],
      private: ['Payment to a personal account or ID', 'Companies collect in their own name, with a receipt.'],
      remote: ['Wants to see or control your phone', 'Screen-sharing apps show your OTPs and passwords to the caller.'],
      link: ['Risky link or app file', 'Short links and APK files hide where they lead. Type the bank’s address yourself.'],
      block: ['Threatens to block your account', 'Scare first, steal next. Check inside the bank’s own app.'],
      threat: ['Uses police or court to frighten you', 'Police don’t arrest or collect money by phone or video call.'],
      prize: ['A prize or bonus you didn’t expect', 'If you didn’t enter, you didn’t win.'],
      promise: ['Promises approval or profit', 'Nobody can promise a loan without checks, or a return without risk.'],
      hide: ['Tells you to keep it secret', 'Honest companies don’t mind if you ask your family.'],
      rush: ['Rushes you', 'Pressure stops you from checking. A real offer is still there tomorrow.'],
    },
    shareText: 'Got a strange loan or bank message? Check it free before you reply:',
  },
  plan: {
    title: 'Where should your next pay go?', lede: 'Five numbers. Four steps. See when you can start growing your money.',
    income: 'Monthly pay in hand', costs: 'Monthly must-pay costs', saved: 'Savings today', debt: 'Card and personal loan debt', rate: 'Interest on that debt (%)',
    left: 'Left each month',
    steps: { starter: ['One month safe', 'Keep one month of costs aside'], debt: ['Costly debt gone', 'Clear cards and personal loans'], cushion: ['Six months safe', 'Build six months of costs'], grow: ['Grow', 'Goals and investing'] },
    done: 'done', growWith: (m) => `From then on, ${m} a month is free to grow.`, sooner: (e, t) => `Find ${e} more a month and you start growing ${t} sooner.`,
    order: 'Keep paying the minimum on every debt throughout. Savings above one month of costs go to the debt first. No investment returns are assumed. This teaches an order; it isn’t personal advice.',
    problems: { income: 'Enter your monthly pay.', costs: 'Enter your monthly costs.', debt: 'Check your savings, debt and interest.', short: 'Your costs are higher than your pay by', stuck: 'At this rate the interest grows faster than you can pay. Talk to the lender about a lower rate, and stop new borrowing first.' },
    shareText: 'I made a free plan for where my next pay should go. Make yours:',
  },
};

const hi: ToolText = {
  country: 'देश', india: 'भारत', us: 'अमेरिका', join: 'मुफ़्त जुड़ें', joinWhy: '90 दिन की योजना पाएँ, और एक कोच जो हर महीने हाल पूछे।', share: 'WhatsApp पर भेजें', private: 'आप यहाँ जो लिखते हैं, वह इस पेज से बाहर नहीं जाता।', clear: 'मिटाएँ',
  year: (n) => `${n} साल`, month: (n) => `${n} महीने`, now: 'पहले ही पूरा',
  loan: {
    title: 'आपका लोन असल में कितने का पड़ रहा है?', lede: 'ब्याज एक जगह बताते हैं, फ़ीस दूसरी जगह। दोनों डालें और एक सही संख्या देखें।',
    amount: 'लोन की रकम', pay: 'हर महीने की किस्त', months: 'कितने महीने', fees: 'शुरू में कटी फ़ीस', told: 'आपको बताई गई दर (%)', example: 'ये उदाहरण की संख्याएँ हैं। अपनी डालें।',
    result: 'फ़ीस मिलाकर असली खर्च', aYear: 'सालाना', over: '1,000% से ज़्यादा', toldWas: (t, r) => `आपको ${t} बताया गया। फ़ीस और हिसाब का तरीका मिलाकर यह ${r} है।`, toldSame: 'यह बताई गई दर के करीब है।',
    per100: (n) => `आप जो हर 100 चुकाते हैं, उसमें ${n} लोन का खर्च है।`, hand: 'हाथ में मिलेगा', back: 'कुल चुकाएँगे', extra: 'लोन का खर्च',
    ask: { IN: 'साइन करने से पहले मुख्य तथ्य पत्र (KFS) माँगें। उसका APR इस संख्या के करीब होना चाहिए। न हो तो वजह पूछें।', US: 'साइन करने से पहले Truth in Lending disclosure पढ़ें। उसका APR इस संख्या के करीब होना चाहिए। न हो तो वजह पूछें।' },
    how: 'यह वह सालाना दर है जिस पर आपकी किस्तें असल में मिले पैसे को चुकाती हैं। देरी का जुर्माना इसमें नहीं है।',
    errors: { amount: 'लोन की रकम लिखें।', pay: 'हर महीने की किस्त लिखें।', months: '1 से 480 तक पूरे महीने लिखें।', fees: 'फ़ीस लोन से कम होनी चाहिए।', less: 'ये किस्तें मिली रकम से कम हैं। संख्याएँ जाँचें।' },
    shareText: (r) => `मैंने देखा कि मेरा लोन असल में कितने का है: फ़ीस मिलाकर ${r} सालाना। अपना मुफ़्त जाँचें:`,
  },
  message: {
    title: 'यह पैसों वाला मैसेज धोखा तो नहीं?', lede: 'लोन, बैंक या बीमा का मैसेज यहाँ डालें। हम धोखे के आम संकेत ढूँढते हैं।',
    box: 'मैसेज यहाँ डालें', hint: 'आपका लोन पास हो गया है। अभी फ़ीस जमा करें…', check: 'मैसेज जाँचें',
    none: 'हमें कोई आम चेतावनी संकेत नहीं मिला', noneMore: 'इसका मतलब यह नहीं कि मैसेज सुरक्षित है। नए तरीके हर हफ़्ते आते हैं। कुछ करने से पहले अपने कार्ड या कंपनी की अपनी वेबसाइट पर लिखे नंबर पर फ़ोन करें।',
    found: (n) => `${n} चेतावनी संकेत`, foundMore: 'अभी जवाब न दें, लिंक न खोलें, पैसे न दें।', saw: 'इसमें लिखा है',
    next: {
      IN: ['बैंक को अपने कार्ड या उसकी अपनी वेबसाइट पर लिखे नंबर पर फ़ोन करें, मैसेज वाले नंबर पर नहीं।', 'मैसेज की शिकायत sancharsaathi.gov.in पर करें।', 'पैसे दे दिए या OTP बता दिया? अभी 1930 पर फ़ोन करें, फिर अपने बैंक को।'],
      US: ['बैंक को अपने कार्ड या उसकी अपनी वेबसाइट पर लिखे नंबर पर फ़ोन करें, मैसेज वाले नंबर पर नहीं।', 'मैसेज की शिकायत reportfraud.ftc.gov पर करें।', 'पैसे दे दिए? अभी अपने बैंक को फ़ोन करें, फिर ic3.gov पर शिकायत करें।'],
    },
    signs: {
      secret: ['कोड, PIN या पहचान पत्र माँगता है', 'किसी बैंक को आपका OTP, PIN या पासवर्ड नहीं चाहिए। कभी नहीं।'],
      upfront: ['पैसे देने से पहले पैसे माँगता है', 'असली बैंक फ़ीस लोन में से काटता है, पहले भेजने को नहीं कहता।'],
      receive: ['पैसे पाने के लिए स्कैन या PIN माँगता है', 'पैसे पाने के लिए PIN या QR नहीं लगता। इससे पैसे चले जाते हैं।'],
      private: ['किसी के निजी खाते में पैसे', 'कंपनी अपने नाम पर पैसे लेती है और रसीद देती है।'],
      remote: ['आपका फ़ोन देखना या चलाना चाहता है', 'स्क्रीन दिखाने वाले ऐप से सामने वाला आपका OTP देख लेता है।'],
      link: ['जोखिम वाला लिंक या ऐप फ़ाइल', 'छोटे लिंक और APK असली पता छिपाते हैं। बैंक का पता खुद लिखें।'],
      block: ['खाता बंद करने की धमकी', 'पहले डराते हैं, फिर ठगते हैं। बैंक के अपने ऐप में देखें।'],
      threat: ['पुलिस या अदालत का डर', 'पुलिस फ़ोन या वीडियो कॉल पर न गिरफ़्तार करती है, न पैसे लेती है।'],
      prize: ['अचानक इनाम या बोनस', 'आपने हिस्सा नहीं लिया, तो जीते भी नहीं।'],
      promise: ['पक्की मंज़ूरी या मुनाफ़े का वादा', 'बिना जाँच लोन या बिना जोखिम मुनाफ़े का वादा कोई नहीं कर सकता।'],
      hide: ['किसी को न बताने को कहता है', 'सच्ची कंपनी को आपके घरवालों से पूछने पर एतराज़ नहीं होता।'],
      rush: ['जल्दी मचाता है', 'जल्दी में आप जाँच नहीं पाते। असली ऑफ़र कल भी रहेगा।'],
    },
    shareText: 'लोन या बैंक का अजीब मैसेज आया? जवाब देने से पहले मुफ़्त जाँचें:',
  },
  plan: {
    title: 'अगली तनख़्वाह कहाँ जाए?', lede: 'पाँच संख्याएँ। चार कदम। देखें कि पैसा बढ़ाना कब शुरू हो सकता है।',
    income: 'हाथ में महीने की कमाई', costs: 'महीने का ज़रूरी खर्च', saved: 'आज की बचत', debt: 'कार्ड और पर्सनल लोन का कर्ज़', rate: 'उस कर्ज़ पर ब्याज (%)',
    left: 'हर महीने बचता है',
    steps: { starter: ['एक महीना सुरक्षित', 'एक महीने का खर्च अलग रखें'], debt: ['महँगा कर्ज़ खत्म', 'कार्ड और पर्सनल लोन चुकाएँ'], cushion: ['छह महीने सुरक्षित', 'छह महीने का खर्च जोड़ें'], grow: ['बढ़ाएँ', 'लक्ष्य और निवेश'] },
    done: 'पूरा', growWith: (m) => `उसके बाद हर महीने ${m} बढ़ाने के लिए खाली हैं।`, sooner: (e, t) => `हर महीने ${e} और बचाएँ, तो ${t} पहले शुरू कर सकते हैं।`,
    order: 'पूरे समय हर कर्ज़ की न्यूनतम किस्त देते रहें। एक महीने से ज़्यादा की बचत पहले कर्ज़ में जाती है। निवेश पर कोई मुनाफ़ा नहीं माना गया है। यह क्रम सिखाता है, निजी सलाह नहीं है।',
    problems: { income: 'महीने की कमाई लिखें।', costs: 'महीने का खर्च लिखें।', debt: 'बचत, कर्ज़ और ब्याज जाँचें।', short: 'खर्च कमाई से इतना ज़्यादा है:', stuck: 'इस दर पर ब्याज आपकी किस्त से तेज़ बढ़ता है। पहले नया कर्ज़ रोकें और बैंक से कम दर की बात करें।' },
    shareText: 'मैंने मुफ़्त योजना बनाई कि अगली तनख़्वाह कहाँ जाए। आप भी बनाएँ:',
  },
};

const mr: ToolText = {
  country: 'देश', india: 'भारत', us: 'अमेरिका', join: 'मोफत सामील व्हा', joinWhy: '90 दिवसांची योजना मिळवा, आणि दर महिन्याला विचारपूस करणारा कोच.', share: 'WhatsApp वर पाठवा', private: 'तुम्ही इथे जे लिहिता ते या पानाबाहेर जात नाही.', clear: 'पुसा',
  year: (n) => `${n} वर्ष${n === 1 ? '' : 'े'}`, month: (n) => `${n} महिन${n === 1 ? 'ा' : 'े'}`, now: 'आधीच पूर्ण',
  loan: {
    title: 'तुमचे कर्ज खरोखर किती महाग आहे?', lede: 'व्याज एकीकडे सांगतात, शुल्क दुसरीकडे. दोन्ही भरा आणि एक खरा आकडा पाहा.',
    amount: 'कर्जाची रक्कम', pay: 'दर महिन्याचा हप्ता', months: 'किती महिने', fees: 'सुरुवातीला कापलेले शुल्क', told: 'तुम्हाला सांगितलेला दर (%)', example: 'हे उदाहरणाचे आकडे आहेत. तुमचे भरा.',
    result: 'शुल्कासह खरा खर्च', aYear: 'वर्षाला', over: '1,000% पेक्षा जास्त', toldWas: (t, r) => `तुम्हाला ${t} सांगितले. शुल्क आणि हिशोबाची पद्धत धरून ते ${r} आहे.`, toldSame: 'हा सांगितलेल्या दराच्या जवळ आहे.',
    per100: (n) => `तुम्ही फेडता त्या दर 100 मध्ये ${n} हा कर्जाचा खर्च आहे.`, hand: 'हातात मिळतील', back: 'एकूण फेडाल', extra: 'कर्जाचा खर्च',
    ask: { IN: 'सही करण्यापूर्वी मुख्य तथ्य पत्रक (KFS) मागा. त्यातील APR या आकड्याच्या जवळ असावा. नसेल तर कारण विचारा.', US: 'सही करण्यापूर्वी Truth in Lending disclosure वाचा. त्यातील APR या आकड्याच्या जवळ असावा. नसेल तर कारण विचारा.' },
    how: 'ज्या वार्षिक दराने तुमचे हप्ते प्रत्यक्ष मिळालेली रक्कम फेडतात तो हा दर. उशिराचा दंड यात नाही.',
    errors: { amount: 'कर्जाची रक्कम लिहा.', pay: 'दर महिन्याचा हप्ता लिहा.', months: '1 ते 480 पूर्ण महिने लिहा.', fees: 'शुल्क कर्जापेक्षा कमी असावे.', less: 'हे हप्ते मिळालेल्या रकमेपेक्षा कमी आहेत. आकडे तपासा.' },
    shareText: (r) => `माझे कर्ज खरोखर किती महाग आहे ते पाहिले: शुल्कासह ${r} वर्षाला. तुमचे मोफत तपासा:`,
  },
  message: {
    title: 'हा पैशांचा मेसेज फसवा तर नाही?', lede: 'कर्ज, बँक किंवा विम्याचा मेसेज इथे टाका. फसवणुकीच्या नेहमीच्या खुणा आम्ही शोधतो.',
    box: 'मेसेज इथे टाका', hint: 'तुमचे कर्ज मंजूर झाले आहे. आत्ता शुल्क भरा…', check: 'मेसेज तपासा',
    none: 'नेहमीची एकही धोक्याची खूण सापडली नाही', noneMore: 'याचा अर्थ मेसेज सुरक्षित आहे असा नाही. नवीन युक्त्या दर आठवड्याला येतात. काही करण्यापूर्वी कार्डवर किंवा कंपनीच्या स्वतःच्या वेबसाइटवर असलेल्या नंबरवर फोन करा.',
    found: (n) => `धोक्याच्या ${n} खुणा`, foundMore: 'आत्ता उत्तर देऊ नका, लिंक उघडू नका, पैसे देऊ नका.', saw: 'यात लिहिले आहे',
    next: {
      IN: ['बँकेला तुमच्या कार्डवरील किंवा तिच्या स्वतःच्या वेबसाइटवरील नंबरवर फोन करा, मेसेजमधल्या नाही.', 'मेसेजची तक्रार sancharsaathi.gov.in वर करा.', 'पैसे दिले किंवा OTP सांगितला? आत्ताच 1930 वर फोन करा, मग तुमच्या बँकेला.'],
      US: ['बँकेला तुमच्या कार्डवरील किंवा तिच्या स्वतःच्या वेबसाइटवरील नंबरवर फोन करा, मेसेजमधल्या नाही.', 'मेसेजची तक्रार reportfraud.ftc.gov वर करा.', 'पैसे दिले? आत्ताच बँकेला फोन करा, मग ic3.gov वर तक्रार करा.'],
    },
    signs: {
      secret: ['कोड, PIN किंवा ओळखपत्र मागतो', 'कोणत्याही बँकेला तुमचा OTP, PIN किंवा पासवर्ड लागत नाही. कधीच नाही.'],
      upfront: ['पैसे देण्याआधी पैसे मागतो', 'खरी बँक शुल्क कर्जातून कापते, आधी पाठवायला सांगत नाही.'],
      receive: ['पैसे मिळवण्यासाठी स्कॅन किंवा PIN मागतो', 'पैसे मिळवायला PIN किंवा QR लागत नाही. त्याने पैसे जातात.'],
      private: ['कोणाच्या तरी खासगी खात्यात पैसे', 'कंपनी स्वतःच्या नावाने पैसे घेते आणि पावती देते.'],
      remote: ['तुमचा फोन पाहायचा किंवा चालवायचा आहे', 'स्क्रीन दाखवणाऱ्या ॲपमुळे समोरच्याला तुमचा OTP दिसतो.'],
      link: ['धोकादायक लिंक किंवा ॲप फाइल', 'छोट्या लिंक आणि APK खरा पत्ता लपवतात. बँकेचा पत्ता स्वतः लिहा.'],
      block: ['खाते बंद करण्याची धमकी', 'आधी घाबरवतात, मग लुटतात. बँकेच्या स्वतःच्या ॲपमध्ये पाहा.'],
      threat: ['पोलीस किंवा कोर्टाची भीती', 'पोलीस फोन किंवा व्हिडिओ कॉलवर अटक करत नाहीत, पैसेही घेत नाहीत.'],
      prize: ['अचानक बक्षीस किंवा बोनस', 'भाग घेतला नाही, तर जिंकलाही नाहीत.'],
      promise: ['हमखास मंजुरी किंवा नफ्याचे वचन', 'तपासणीशिवाय कर्ज किंवा जोखमीशिवाय नफा, याचे वचन कोणी देऊ शकत नाही.'],
      hide: ['कोणाला सांगू नका म्हणतो', 'खऱ्या कंपनीला तुम्ही घरच्यांना विचारले तर हरकत नसते.'],
      rush: ['घाई करतो', 'घाईत तपासायचे राहून जाते. खरी ऑफर उद्याही असेल.'],
    },
    shareText: 'कर्ज किंवा बँकेचा विचित्र मेसेज आला? उत्तर देण्यापूर्वी मोफत तपासा:',
  },
  plan: {
    title: 'पुढचा पगार कुठे जावा?', lede: 'पाच आकडे. चार पायऱ्या. पैसे वाढवायला कधी सुरुवात होईल ते पाहा.',
    income: 'हातात येणारा महिन्याचा पगार', costs: 'महिन्याचा आवश्यक खर्च', saved: 'आजची बचत', debt: 'कार्ड आणि वैयक्तिक कर्ज', rate: 'त्या कर्जावरील व्याज (%)',
    left: 'दर महिन्याला उरतात',
    steps: { starter: ['एक महिना सुरक्षित', 'एका महिन्याचा खर्च बाजूला ठेवा'], debt: ['महाग कर्ज संपले', 'कार्ड आणि वैयक्तिक कर्ज फेडा'], cushion: ['सहा महिने सुरक्षित', 'सहा महिन्यांचा खर्च साठवा'], grow: ['वाढवा', 'ध्येये आणि गुंतवणूक'] },
    done: 'पूर्ण', growWith: (m) => `त्यानंतर दर महिन्याला ${m} वाढवण्यासाठी मोकळे आहेत.`, sooner: (e, t) => `दर महिन्याला आणखी ${e} वाचवा, म्हणजे ${t} आधी सुरुवात होईल.`,
    order: 'पूर्ण काळ प्रत्येक कर्जाचा किमान हप्ता देत राहा. एका महिन्यापेक्षा जास्त बचत आधी कर्जात जाते. गुंतवणुकीवर कोणताही नफा धरलेला नाही. हे क्रम शिकवते, वैयक्तिक सल्ला नाही.',
    problems: { income: 'महिन्याचा पगार लिहा.', costs: 'महिन्याचा खर्च लिहा.', debt: 'बचत, कर्ज आणि व्याज तपासा.', short: 'खर्च पगारापेक्षा इतका जास्त आहे:', stuck: 'या दराने व्याज तुमच्या हप्त्यापेक्षा वेगाने वाढते. आधी नवीन कर्ज थांबवा आणि बँकेशी कमी दराबद्दल बोला.' },
    shareText: 'पुढचा पगार कुठे जावा याची मोफत योजना मी बनवली. तुम्हीही बनवा:',
  },
};

export const TOOL_TEXT: Record<ToolLang, ToolText> = { en, hi, mr };
