// Offline advice for common Bihar crop problems, in English and Hindi. Used when there is no network.
export const ADVICE = [
  { crop: 'rice',
    en: { name: 'Rice blast', signs: 'Grey spots with brown edge on leaves.', action: 'Cut sick plants. Use less urea. Ask KVK for the right spray.' },
    hi: { name: 'धान का ब्लास्ट', signs: 'पत्तों पर भूरे किनारे वाले स्लेटी धब्बे।', action: 'बीमार पौधे काटें। यूरिया कम डालें। सही दवा के लिए KVK से पूछें।' } },
  { crop: 'rice',
    en: { name: 'Brown planthopper', signs: 'Dry brown patches. Small insects at plant base.', action: 'Drain the field. Do not spray random poison. Ask KVK.' },
    hi: { name: 'भूरा फुदका', signs: 'सूखे भूरे धब्बे। पौधे के नीचे छोटे कीड़े।', action: 'खेत का पानी निकालें। कोई भी दवा न छिड़कें। KVK से पूछें।' } },
  { crop: 'wheat',
    en: { name: 'Yellow rust', signs: 'Yellow powder in stripes on leaves.', action: 'Spray as per KVK advice. Pull out very sick plants.' },
    hi: { name: 'गेहूं की पीली रतुआ', signs: 'पत्तों पर पीले पाउडर की धारियां।', action: 'KVK की सलाह से दवा छिड़कें। बहुत बीमार पौधे उखाड़ दें।' } },
  { crop: 'potato',
    en: { name: 'Late blight', signs: 'Black wet patches on leaves. White mould below.', action: 'Spray as per KVK advice. Burn sick plants. Earth up the soil.' },
    hi: { name: 'आलू का झुलसा', signs: 'पत्तों पर काले गीले धब्बे। नीचे सफेद फफूंद।', action: 'KVK की सलाह से दवा छिड़कें। बीमार पौधे जला दें। मिट्टी चढ़ाएं।' } },
  { crop: 'mustard',
    en: { name: 'Mustard aphid', signs: 'Tiny green insects on new shoots. Leaves curl.', action: 'Spray neem oil. Use yellow sticky traps.' },
    hi: { name: 'सरसों का माहू', signs: 'नई कलियों पर छोटे हरे कीड़े। पत्ते मुड़ते हैं।', action: 'नीम का तेल छिड़कें। पीले चिपचिपे जाल लगाएं।' } },
  { crop: 'maize',
    en: { name: 'Maize stem borer', signs: 'Small holes in young leaves. Centre leaf dries.', action: 'Pull out dry plants. Ask KVK for the right granules.' },
    hi: { name: 'मक्का का तना छेदक', signs: 'नई पत्तियों में छोटे छेद। बीच का पत्ता सूखता है।', action: 'सूखे पौधे उखाड़ें। सही दवा के लिए KVK से पूछें।' } },
  { crop: 'other',
    en: { name: 'Leaf spot', signs: 'Brown round spots on leaves.', action: 'Remove spotted leaves. Do not water from above. Ask KVK.' },
    hi: { name: 'पत्ती के धब्बे', signs: 'पत्तों पर भूरे गोल धब्बे।', action: 'धब्बेदार पत्ते हटाएं। ऊपर से पानी न दें। KVK से पूछें।' } },
  { crop: 'other',
    en: { name: 'Not enough nitrogen', signs: 'Old leaves turn pale yellow.', action: 'Add urea as per soil test. Add compost next season.' },
    hi: { name: 'नाइट्रोजन की कमी', signs: 'पुराने पत्ते हल्के पीले होते हैं।', action: 'मिट्टी जांच के हिसाब से यूरिया दें। अगले मौसम खाद डालें।' } }
];

export function adviceFor(crop, lang) {
  const hits = ADVICE.filter((a) => a.crop === crop);
  return (hits.length ? hits : ADVICE.filter((a) => a.crop === 'other')).map((a) => a[lang] || a.en);
}
