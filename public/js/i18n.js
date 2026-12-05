// English and Hindi text. English is the default until the farmer chooses.
const KEY = 'ccb_lang';

export const STRINGS = {
  en: {
    tagline: 'Check your crop with one photo',
    step1: 'Pick your crop',
    crop_rice: 'Rice', crop_wheat: 'Wheat', crop_maize: 'Maize', crop_potato: 'Potato', crop_mustard: 'Mustard', crop_other: 'Other',
    step2: 'Take a photo',
    takePhoto: 'Take photo',
    uploadPhoto: 'Upload photo',
    changePhoto: 'Change photo',
    photoFail: 'Photo failed. Try again.',
    hint: 'Hold close. Use daylight. Show one sick leaf.',
    step3: 'Then press the button',
    checkBtn: 'Check my crop',
    noNet: 'No internet. Saved advice works.',
    busy: 'Checking your crop...',
    errTitle: 'Something went wrong',
    errText: 'Please try again.',
    tryAgain: 'Try again',
    pastChecks: 'Past checks',
    listen: 'Listen',
    doNow: 'Do this now',
    cheap: 'Cheap and natural',
    medicine: 'Medicine (be safe)',
    nextSeason: 'Next season',
    expert: 'Serious. Show this to your KVK officer.',
    another: 'Check another plant',
    lv_healthy: 'Looks healthy', lv_low: 'Small problem', lv_mid: 'Be careful', lv_high: 'Big problem',
    notCropTitle: 'Not a crop photo',
    notCropText: 'This does not look like a crop photo. Please take a clear photo of a leaf.',
    noLeafTitle: 'No leaf seen',
    noLeafText: 'I cannot see a leaf in this photo. Please take a close photo of a leaf or plant.',
    offTitle: 'No internet',
    offText: 'Your photo will be checked when internet returns. Saved advice for your crop:',
    doLabel: 'Do:',
    aboutTitle: 'About CropCare Bihar',
    about1: 'Many farmers in Bihar lose crops to pests and disease because they cannot tell what is wrong in time. Expert help is far away.',
    about2: 'CropCare Bihar is a free web app. You pick your crop and take one photo of a sick leaf. An AI plant doctor tells you the problem, how serious it is, and what to do.',
    howTitle: 'How it works',
    how1: 'Pick your crop: rice, wheat, maize, potato, mustard or other.',
    how2: 'Take a photo of one sick leaf in daylight.',
    how3: 'Get simple steps, a cheap natural option, a medicine option with a safety tip, and a tip for next season.',
    about3: 'It works on basic phones and weak networks. Photos are made small on the phone. If the internet drops, the photo waits and is sent later. Saved advice for common crop problems works offline.',
    lowConf: 'Not sure. Ask KVK before spraying.',
    disclaimer: 'AI guidance only. Check with KVK before spraying.',
    altCrop: 'Your crop',
    altPreview: 'Photo of your crop leaf',
    langTitle: 'Choose your language'
  },
  hi: {
    tagline: 'एक फोटो से अपनी फसल की जांच करें',
    step1: 'अपनी फसल चुनें',
    crop_rice: 'धान', crop_wheat: 'गेहूं', crop_maize: 'मक्का', crop_potato: 'आलू', crop_mustard: 'सरसों', crop_other: 'दूसरी',
    step2: 'फोटो खींचें',
    takePhoto: 'फोटो खींचें',
    uploadPhoto: 'गैलरी से चुनें',
    changePhoto: 'फोटो बदलें',
    photoFail: 'फोटो नहीं चली। फिर कोशिश करें।',
    hint: 'फोन पास रखें। दिन की रोशनी में लें। एक बीमार पत्ता दिखाएं।',
    step3: 'फिर बटन दबाएं',
    checkBtn: 'मेरी फसल जांचें',
    noNet: 'इंटरनेट नहीं है। सेव की हुई सलाह चलेगी।',
    busy: 'आपकी फसल जांच रहे हैं...',
    errTitle: 'कुछ गड़बड़ हो गई',
    errText: 'कृपया फिर से कोशिश करें।',
    tryAgain: 'फिर कोशिश करें',
    pastChecks: 'पुरानी जांच',
    listen: 'सुनें',
    doNow: 'अभी यह करें',
    cheap: 'सस्ता और देसी उपाय',
    medicine: 'दवा (सावधानी रखें)',
    nextSeason: 'अगले मौसम के लिए',
    expert: 'यह गंभीर है। अपने KVK अधिकारी को दिखाएं।',
    another: 'दूसरा पौधा जांचें',
    lv_healthy: 'सेहतमंद दिख रहा है', lv_low: 'छोटी समस्या', lv_mid: 'सावधान रहें', lv_high: 'बड़ी समस्या',
    notCropTitle: 'फसल की फोटो नहीं है',
    notCropText: 'यह फसल की फोटो नहीं लगती। कृपया पत्ते की साफ फोटो लें।',
    noLeafTitle: 'पत्ता नहीं दिखा',
    noLeafText: 'इस फोटो में पत्ता नहीं दिख रहा। कृपया पत्ते या पौधे की पास से फोटो लें।',
    offTitle: 'इंटरनेट नहीं है',
    offText: 'इंटरनेट आने पर आपकी फोटो जांची जाएगी। आपकी फसल के लिए सेव की हुई सलाह:',
    doLabel: 'करें:',
    aboutTitle: 'CropCare Bihar के बारे में',
    about1: 'बिहार के कई किसान समय पर बीमारी या कीड़े की पहचान न कर पाने से फसल खो देते हैं। विशेषज्ञ की मदद दूर होती है।',
    about2: 'CropCare Bihar एक मुफ्त वेब ऐप है। आप फसल चुनें और बीमार पत्ते की एक फोटो लें। AI पौधा-डॉक्टर बताता है कि समस्या क्या है, कितनी गंभीर है और क्या करना है।',
    howTitle: 'यह कैसे काम करता है',
    how1: 'अपनी फसल चुनें: धान, गेहूं, मक्का, आलू, सरसों या दूसरी।',
    how2: 'दिन की रोशनी में एक बीमार पत्ते की फोटो लें।',
    how3: 'आसान कदम, सस्ता देसी उपाय, सुरक्षित दवा की सलाह और अगले मौसम की सीख पाएं।',
    about3: 'यह साधारण फोन और कमजोर नेटवर्क पर चलता है। फोटो फोन पर ही छोटी हो जाती है। इंटरनेट टूटे तो फोटो बाद में भेजी जाती है। आम फसल समस्याओं की सेव की हुई सलाह बिना इंटरनेट भी चलती है।',
    lowConf: 'पक्का नहीं है। छिड़काव से पहले KVK से पूछें।',
    disclaimer: 'यह केवल AI की सलाह है। छिड़काव से पहले KVK से पूछें।',
    altCrop: 'आपकी फसल',
    altPreview: 'आपके फसल के पत्ते की फोटो',
    langTitle: 'अपनी भाषा चुनें'
  }
};

export const hasChoice = () => ['en', 'hi'].includes(localStorage.getItem(KEY));
export const getLang = () => (localStorage.getItem(KEY) === 'hi' ? 'hi' : 'en');
export const t = (key) => STRINGS[getLang()][key] ?? STRINGS.en[key] ?? key;
export const speechLang = () => (getLang() === 'hi' ? 'hi-IN' : 'en-IN');

export function setLang(lang) {
  localStorage.setItem(KEY, lang);
  document.documentElement.lang = lang;
  applyStatic();
}

// Fills every element marked with data-i18n.
export function applyStatic() {
  document.querySelectorAll('[data-i18n]').forEach((node) => { node.textContent = t(node.dataset.i18n); });
  document.querySelectorAll('[data-i18n-alt]').forEach((node) => { node.alt = t(node.dataset.i18nAlt); });
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === getLang())));
}
