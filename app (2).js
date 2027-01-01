
const BACKEND_URL = "https://ai-compare-backend-x063.onrender.com";

// تُستعمل فقط إذا تعذّر جلب القائمة الحية من OpenRouter بالكامل (مشكل شبكة مثلاً).
// نماذج مجانية احتياطية صالحة؛ الخادم عنده fallback إضافي إذا كان أحدها مزدحما.
const FALLBACK_MODELS = [
  { id: "openrouter/free", label: "Auto (Free)" },
  { id: "google/gemma-4-31b-it:free", label: "Gemma 4 31B" },
  { id: "nvidia/nemotron-3.5-lightning:free", label: "Nemotron Lightning" }
];

const MAX_TEXT_CHARS = 12000;   // حد النص المرسل للنموذج (تحرير/تلخيص)
const MAX_DATA_CHARS = 14000;   // حد البيانات المرسلة للتحليل
const MAX_FILE_BYTES = 500 * 1024;
const DEFAULT_SELECTED = 2;     // عدد النماذج المحددة افتراضياً

let MODELS = [];

// ---------- Translations ----------
// حدود الاستعمال (كتتحدث من /api/payment/config)
let LIMITS = { trialDays: 7, freeChat: 10, freeImage: 3, premiumImage: 100 };

const I18N = {
  ar: {
    pageTitle: "QueryMix — قارن إجابات نماذج الذكاء الاصطناعي",
    navHome: "الرئيسية", navTools: "الأدوات", navHow: "كيف تبدأ", navPricing: "الأسعار",
    heroTitle: "محتوى أفضل لمنتجاتك. قارن الذكاء الاصطناعي. طوّر متجرك.",
    heroText: "أنشئ أوصاف المنتجات ومحتوى SEO والإعلانات انطلاقاً من معلوماتك الحقيقية فقط، وقارن نتائج عدة نماذج ذكاء اصطناعي جنباً إلى جنب لتختار الأفضل.",
    heroCta1: "ابدأ الآن", heroCta2: "استكشف الأدوات",
    tEditT: "مقارنة النماذج", tEditD: "اسأل سؤالاً واحداً واحصل على إجابات عدة نماذج جنباً إلى جنب.",
    tImgT: "توليد الصور", tImgD: "حوّل أفكارك إلى صور مذهلة بذكاء اصطناعي وبأساليب متنوعة.",
    tDataT: "تحليل البيانات", tDataD: "حلّل بياناتك واكتشف الأنماط واحصل على رؤى دقيقة تدعم قراراتك.",
    tSumT: "تلخيص المستندات", tSumD: "لخّص المستندات الطويلة واستخرج أهم النقاط بسرعة ودقة.",
    toolsTitle: "الأدوات", toolsSub: "اختر أداة وابدأ العمل.",
    workflowsTitle: "Workflows جاهزة", workflowsSub: "اختار مهمة، عمر المعلومات، وخلي الذكاء الاصطناعي يكمل الباقي.",
    wfProductT: "وصف منتج", wfProductD: "وصف مقنع جاهز للبيع",
    wfAdT: "إعلان تسويقي", wfAdD: "إعلان لـ Facebook أو Instagram",
    wfPdfT: "تلخيص PDF", wfPdfD: "استخراج أهم الأفكار والنقاط",
    wfExcelT: "تحليل البيانات", wfExcelD: "رؤى من CSV أو Excel",
    wfTranslateT: "ترجمة احترافية", wfTranslateD: "ترجمة مع الحفاظ على الأسلوب",
    wfSocialT: "منشور سوشيال", wfSocialD: "منشور جاهز للنشر",
    savedTitle: "نتائجي المحفوظة", savedSub: "رجع للنتائج المهمة أو عاود استعملها.",
    loadSavedBtn: "تحديث", savedEmpty: "مازال ما حفظتي حتى نتيجة.", saveBtn: "حفظ", savedBtn: "تم الحفظ", useSavedBtn: "استعمال", deleteSavedBtn: "حذف", saveError: "تعذّر حفظ النتيجة.",
    welcomeTitle: "مرحبا بك في QueryMix", welcomeText: "شنو بغيتي تنجز اليوم؟ اختار مهمة ونبدأو مباشرة.", welcomeSkip: "تخطي واستكشف الأدوات",
    modelsLabel: "النماذج — اختر نموذجاً أو أكثر وقارن النتائج جنب بعض", compareSelectedLabel: "عدد النماذج المختارة", selectTwo: "اختيار جوج", selectThree: "اختيار ثلاثة", responseWorking: "كيجاوب...", responseReady: "جاهز", responseFailed: "ماخدمش", responseTime: (ms) => `${(ms / 1000).toFixed(1)} ث`, 
    previewTitle: "جرب QueryMix بلا تسجيل", previewSub: "كتب سؤال واحد وشوف الجواب ديال جوج نماذج جنباً إلى جنب.", previewBadge: "تجربة مجانية", previewPh: "مثال: شرح الفرق بين الذكاء الاصطناعي والتعلم الآلي في 3 نقاط.", previewModelsLabel: "اختار النماذج", previewRun: "جرب المقارنة", previewHint: "سؤال واحد بلا تسجيل", previewGateText: "عجباتك المقارنة؟ صاوب حساب باش تسول أسئلة أخرى وتحفظ النتائج.", previewSignup: "سجّل مجاناً", shareBtn: "مشاركة", sharedBtn: "تمت المشاركة",
    copyBtn: "نسخ", copiedBtn: "تم النسخ",
    guestLabel: "سجّل الدخول لبدء التجربة المجانية",
    editPh: "اكتب سؤالك هنا...", editRun: "قارن الإجابات",
    imgPh: "صف الصورة التي تريدها بالتفصيل... (الوصف بالإنجليزية يعطي غالباً نتائج أدق)",
    imgStyle: "الأسلوب", stNone: "بدون", stReal: "واقعي", stDigital: "رسم رقمي", stAnime: "أنمي", st3d: "ثلاثي الأبعاد", stWater: "ألوان مائية",
    imgSize: "الحجم",
    imgRun: "ولّد الصورة", imgOpen: "فتح الصورة", imgLoading: "كنولدو الصورة...",
    imgRemainingLabel: (r, l) => `باقي ${r} من ${l} صور اليوم`,
    imgError: "تعذّر توليد الصورة. جرّب وصفاً آخر أو أعد المحاولة.",
    imgNote: "الصور تُولَّد على السيرفر عبر خدمات توليد الصور المعتمدة، والوصف الذي تكتبه يُرسل إلى الخدمة المختارة. بعض النماذج أبطأ من غيرها.",
    imgModelsLabel: "نماذج توليد الصور — اختر نموذجاً أو أكثر وقارن النتائج",
    imgSave: "تحميل",
    imgNoService: "خدمة توليد الصور غير متاحة الآن. حاول لاحقاً.",
    emptyImgAlert: "كتب وصف للصورة",
    uploadCsv: "رفع ملف CSV", uploadTxt: "رفع ملف نصي",
    dataPh: "الصق بياناتك هنا (CSV أو جدول منسوخ) أو ارفع ملفاً...",
    dataQPh: "ماذا تريد أن تعرف؟ (اختياري)",
    dataRun: "حلّل البيانات",
    dataNote: "التحليل يتم بواسطة نموذج لغوي، فالأرقام تقريبية وتحتاج مراجعتك.",
    emptyDataAlert: "الصق بياناتك أو ارفع ملفاً",
    sumPh: "الصق النص الطويل هنا أو ارفع ملفاً نصياً...",
    sumLen: "الطول", lenShort: "قصير", lenMedium: "متوسط", lenLong: "مفصّل",
    sumFmt: "الشكل", fmtPara: "فقرة", fmtBullets: "نقاط",
    sumRun: "لخّص النص",
    tAgentT: "وكلاء ذكيون", tAgentD: "اختر وكيلاً متخصصاً (مترجم، كاتب، مبرمج...) وقارن إجابات النماذج.",
    agentLabel: "الوكيل", agentPh: "اكتب طلبك للوكيل هنا...", agentRun: "اسأل الوكيل",
    emptyAgentAlert: "اكتب طلبك أولاً",
    emptyTextAlert: "الصق النص أولاً",
    fileTooBig: "الملف كبير جداً (الحد 500 كيلوبايت)",
    fileReadErr: "تعذّرت قراءة الملف", pdfNoText: "هذا الـPDF ما فيهش نص قابل للاستخراج. جرّب ملفاً آخر.",
    truncated: "النص طويل، تمت معالجة الجزء الأول منه فقط.",
    howTitle: "كيف تبدأ",
    s1t: "اكتب طلبك", s1d: "اكتب سؤالك أو املأ حقول الأداة التي اخترتها.",
    s2t: "قارن النماذج", s2d: "اختر نموذجين أو ثلاثة وشاهد إجاباتها جنباً إلى جنب.",
    s3t: "انسخ أو احفظ أو شارك", s3d: "انسخ أفضل إجابة، أو احفظها في حسابك، أو شاركها.",
    pricingTitle: "الأسعار", pricingSub: "ابدأ مجاناً، وترقّى عندما تحتاج.",
    freePlan: "التجربة المجانية", freePer: "/ 7 أيام",
    freeLi1: () => `${LIMITS.trialDays} أيام تجربة مجانية: ${LIMITS.freeChat} محادثات و${LIMITS.freeImage} صور فـ النهار`, freeLi2: "كل الأدوات الست", freeLi3: "بدون بطاقة بنكية",
    freeBtn: "ابدأ مجاناً",
    premPer: "/ الشهر",
    premLi1: () => `استخدام موسّع مع كل النماذج: حتى ${LIMITS.premiumImage} صورة فـ النهار (حد استخدام عادل)`, premLi2: "كل الأدوات الست", premLi3: "الدفع الآمن عبر Gumroad",
    ctaTitle: "جاهز للانطلاق؟", ctaText: "انضم إلى المستخدمين الذين ينجزون أعمالهم بسرعة وذكاء مع QueryMix.",
    ctaBtnText: "ابدأ الآن مجاناً",
    loginTitle: "تسجيل الدخول",
    signupTitle: "صاوب حساب جديد",
    emailPlaceholder: "الإيميل ديالك",
    passwordPlaceholder: "كلمة السر",
    loginBtn: "دخول",
    signupBtn: "تسجيل",
    switchToSignupText: "ما عندكش حساب؟",
    switchToSignupLink: "صاوب واحد",
    switchToLoginText: "عندك حساب من قبل؟",
    switchToLoginLink: "دخول",
    fillFields: "عمر الإيميل وكلمة السر",
    working: "كيخدم...",
    forgotLink: "نسيتي كلمة السر؟",
    forgotTitle: "نسيتي كلمة السر؟",
    forgotHint: "كتب الإيميل ديالك وغنصيفطو ليك رابط باش تبدل كلمة السر.",
    forgotBtn: "صيفط الرابط",
    forgotSent: "إلا كان هاد الإيميل مسجل عندنا، غادي توصلك رسالة فيها الرابط (شوف حتى Spam). الرابط صالح ساعة وحدة.",
    resetTitle: "كلمة سر جديدة",
    resetNewPw: "كلمة السر الجديدة (8 على الأقل)",
    resetBtn: "بدل كلمة السر",
    resetDone: "تبدلات كلمة السر. دابا تقدر تدخل.",
    resetGoLogin: "دخول",
    resetBadLink: "الرابط ماشي صالح ولا سالا. عاود طلب رابط جديد.",
    genericError: "وقع مشكل",
    connError: "خطأ فـ الاتصال بالسيرفر. يمكن السيرفر كيبدا (جرب مرة أخرى بعد 30 ثانية).",
    logoutBtn: "خروج",
    premiumLabel: "مشترك",
    chatUsageLabel: (r, l) => `المحادثات: باقي ${r} من ${l} اليوم`,
    trialLabel: (d) => d === 1 ? "باقي يوم واحد فـ التجربة المجانية" : `باقي ${d} أيام فـ التجربة المجانية`,
    trialEndedLabel: "خلصات التجربة المجانية — اشترك باش تكمل",
    runningBtn: "كيخدم...",
    noModelAlert: "ختار على الأقل نموذج واحد",
    limitReachedShort: "وصلتي للحد اليومي",
    providerLimitShort: "النماذج المجانية مشغولة مؤقتا", fallbackBadge: "نموذج بديل",
    errorPrefix: "خطأ: ",
    connErrorPrefix: "خطأ فـ الاتصال: ",
    loadingModels: "كنحملو النماذج المجانية...",
    subscribeTitle: "الاشتراك الشهري",
    subscribeLinkText: "اشترك الآن",
    checkSubText: "تحققت من الدفع؟ اضغط هنا",
    checkingSub: "كنتحققو من الاشتراك...",
    subSuccess: "تفعل الاشتراك بنجاح! 🎉",
    subNotYet: "مازال ماوصلش تأكيد الدفع، استنى شوية وعاود جرب (ممكن ياخد دقيقة)",
    subCheckError: "خطأ فـ الاتصال بالسيرفر",
    paymentNotReady: "الدفع ماشي معمر مزيان دابا، عاود جرب من بعد"
  },
  fr: {
    pageTitle: "QueryMix — Comparez les réponses des modèles d'IA",
    navHome: "Accueil", navTools: "Outils", navHow: "Comment ça marche", navPricing: "Tarifs",
    heroTitle: "Un meilleur contenu produit. Comparez les IA. Développez votre boutique.",
    heroText: "Générez descriptions produits, contenu SEO et annonces à partir de vos informations réelles, puis comparez plusieurs modèles d'IA côte à côte pour choisir le meilleur.",
    heroCta1: "Commencer", heroCta2: "Explorer les outils",
    tEditT: "Comparer les modèles", tEditD: "Posez une question et comparez les réponses de plusieurs modèles.",
    tImgT: "Génération d'images", tImgD: "Transformez vos idées en images surprenantes, dans divers styles.",
    tDataT: "Analyse de données", tDataD: "Analysez vos tableaux, repérez les tendances et obtenez des pistes utiles.",
    tSumT: "Résumé de documents", tSumD: "Résumez de longs documents et extrayez l'essentiel, rapidement et avec précision.",
    toolsTitle: "Outils", toolsSub: "Choisissez un outil et lancez-vous.",
    workflowsTitle: "Workflows prêts", workflowsSub: "Choisissez une tâche, ajoutez vos informations et laissez l'IA faire le reste.",
    wfProductT: "Description produit", wfProductD: "Une description qui vend",
    wfAdT: "Publicité marketing", wfAdD: "Annonce pour Facebook ou Instagram",
    wfPdfT: "Résumé PDF", wfPdfD: "Les idées et points essentiels",
    wfExcelT: "Analyse de données", wfExcelD: "Des insights depuis CSV ou Excel",
    wfTranslateT: "Traduction pro", wfTranslateD: "Traduire en gardant le style",
    wfSocialT: "Post réseaux sociaux", wfSocialD: "Un post prêt à publier",
    savedTitle: "Mes résultats enregistrés", savedSub: "Retrouvez et réutilisez vos meilleurs résultats.",
    loadSavedBtn: "Actualiser", savedEmpty: "Aucun résultat enregistré.", saveBtn: "Enregistrer", savedBtn: "Enregistré", useSavedBtn: "Utiliser", deleteSavedBtn: "Supprimer", saveError: "Impossible d'enregistrer le résultat.",
    welcomeTitle: "Bienvenue sur QueryMix", welcomeText: "Que voulez-vous accomplir aujourd'hui ? Choisissez une tâche pour commencer.", welcomeSkip: "Passer et explorer les outils",
    modelsLabel: "Modèles — choisissez-en un ou plusieurs et comparez les résultats côte à côte", compareSelectedLabel: "Modèles sélectionnés", selectTwo: "Choisir 2", selectThree: "Choisir 3", responseWorking: "Réponse en cours...", responseReady: "Terminé", responseFailed: "Échec", responseTime: (ms) => `${(ms / 1000).toFixed(1)} s`, 
    previewTitle: "Essayez QueryMix sans inscription", previewSub: "Posez une question et comparez deux modèles côte à côte.", previewBadge: "Essai gratuit", previewPh: "Exemple : expliquez la différence entre IA et apprentissage automatique en 3 points.", previewModelsLabel: "Choisissez les modèles", previewRun: "Essayer la comparaison", previewHint: "Une question sans inscription", previewGateText: "Vous aimez la comparaison ? Créez un compte pour poser d’autres questions et enregistrer vos résultats.", previewSignup: "Créer un compte", shareBtn: "Partager", sharedBtn: "Partagé",
    copyBtn: "Copier", copiedBtn: "Copié",
    guestLabel: "Connectez-vous pour démarrer l'essai gratuit",
    editPh: "Écrivez votre question ici...", editRun: "Comparer les réponses",
    imgPh: "Décrivez l'image souhaitée en détail... (une description en anglais donne souvent de meilleurs résultats)",
    imgStyle: "Style", stNone: "Aucun", stReal: "Réaliste", stDigital: "Illustration numérique", stAnime: "Anime", st3d: "3D", stWater: "Aquarelle",
    imgSize: "Taille",
    imgRun: "Générer l'image", imgOpen: "Ouvrir l'image", imgLoading: "Génération de l'image...",
    imgRemainingLabel: (r, l) => `${r} sur ${l} images restantes aujourd'hui`,
    imgError: "Impossible de générer l'image. Essayez une autre description ou réessayez.",
    imgNote: "Les images sont générées côté serveur via les services de génération configurés ; votre description est envoyée au service choisi. Certains modèles sont plus lents que d'autres.",
    imgModelsLabel: "Modèles d'image — choisissez-en un ou plusieurs et comparez",
    imgSave: "Télécharger",
    imgNoService: "Le service de génération d'images est indisponible pour le moment.",
    emptyImgAlert: "Écrivez une description",
    uploadCsv: "Importer un CSV", uploadTxt: "Importer un fichier texte",
    dataPh: "Collez vos données ici (CSV ou tableau copié) ou importez un fichier...",
    dataQPh: "Que voulez-vous savoir ? (facultatif)",
    dataRun: "Analyser les données",
    dataNote: "L'analyse est faite par un modèle de langage : les chiffres sont approximatifs et à vérifier.",
    emptyDataAlert: "Collez vos données ou importez un fichier",
    sumPh: "Collez le long texte ici ou importez un fichier texte...",
    sumLen: "Longueur", lenShort: "Court", lenMedium: "Moyen", lenLong: "Détaillé",
    sumFmt: "Format", fmtPara: "Paragraphe", fmtBullets: "Puces",
    sumRun: "Résumer le texte",
    tAgentT: "Agents IA", tAgentD: "Choisissez un agent spécialisé (traducteur, rédacteur, développeur...) et comparez les réponses.",
    agentLabel: "Agent", agentPh: "Écrivez votre demande à l'agent ici...", agentRun: "Demander à l'agent",
    emptyAgentAlert: "Écrivez d'abord votre demande",
    emptyTextAlert: "Collez d'abord un texte",
    fileTooBig: "Fichier trop volumineux (limite 500 Ko)",
    fileReadErr: "Impossible de lire le fichier", pdfNoText: "Ce PDF ne contient pas de texte extractible. Essayez un autre fichier.",
    truncated: "Texte long : seule la première partie a été traitée.",
    howTitle: "Comment ça marche",
    s1t: "Écrivez votre demande", s1d: "Saisissez votre question ou remplissez les champs de l'outil choisi.",
    s2t: "Comparez les modèles", s2d: "Choisissez deux ou trois modèles et voyez leurs réponses côte à côte.",
    s3t: "Copiez, enregistrez ou partagez", s3d: "Copiez la meilleure réponse, enregistrez-la dans votre compte ou partagez-la.",
    pricingTitle: "Tarifs", pricingSub: "Commencez gratuitement, passez à Premium quand vous voulez.",
    freePlan: "Essai gratuit", freePer: "/ 7 jours",
    freeLi1: () => `Essai gratuit de ${LIMITS.trialDays} jours : ${LIMITS.freeChat} discussions et ${LIMITS.freeImage} images par jour`, freeLi2: "Les six outils", freeLi3: "Sans carte bancaire",
    freeBtn: "Commencer gratuitement",
    premPer: "/ mois",
    premLi1: () => `Usage étendu avec tous les modèles : jusqu'à ${LIMITS.premiumImage} images par jour (usage équitable)`, premLi2: "Les six outils", premLi3: "Paiement sécurisé via Gumroad",
    ctaTitle: "Prêt à démarrer ?", ctaText: "Rejoignez les utilisateurs qui avancent plus vite avec QueryMix.",
    ctaBtnText: "Commencer gratuitement",
    loginTitle: "Connexion",
    signupTitle: "Créer un compte",
    emailPlaceholder: "Votre email",
    passwordPlaceholder: "Mot de passe",
    loginBtn: "Connexion",
    signupBtn: "S'inscrire",
    switchToSignupText: "Pas de compte ?",
    switchToSignupLink: "Créer un compte",
    switchToLoginText: "Déjà un compte ?",
    switchToLoginLink: "Connexion",
    fillFields: "Remplissez l'email et le mot de passe",
    working: "Chargement...",
    forgotLink: "Mot de passe oublié ?",
    forgotTitle: "Mot de passe oublié ?",
    forgotHint: "Saisissez votre e-mail et nous vous enverrons un lien pour changer votre mot de passe.",
    forgotBtn: "Envoyer le lien",
    forgotSent: "Si cet e-mail est enregistré, vous recevrez un message avec le lien (vérifiez aussi les spams). Le lien est valable 1 heure.",
    resetTitle: "Nouveau mot de passe",
    resetNewPw: "Nouveau mot de passe (8 caractères min.)",
    resetBtn: "Changer le mot de passe",
    resetDone: "Mot de passe modifié. Vous pouvez vous connecter.",
    resetGoLogin: "Connexion",
    resetBadLink: "Lien invalide ou expiré. Demandez un nouveau lien.",
    genericError: "Une erreur est survenue",
    connError: "Erreur de connexion au serveur. Le serveur démarre peut-être (réessayez dans 30 secondes).",
    logoutBtn: "Déconnexion",
    premiumLabel: "Abonné",
    chatUsageLabel: (r, l) => `${r} conversations restantes sur ${l} aujourd'hui`,
    trialLabel: (d) => d === 1 ? "1 jour restant dans l'essai gratuit" : `${d} jours restants dans l'essai gratuit`,
    trialEndedLabel: "Essai gratuit terminé — abonnez-vous pour continuer",
    runningBtn: "Chargement...",
    noModelAlert: "Sélectionnez au moins un modèle",
    limitReachedShort: "Limite quotidienne atteinte",
    providerLimitShort: "Modèles gratuits temporairement saturés", fallbackBadge: "modèle de secours",
    errorPrefix: "Erreur : ",
    connErrorPrefix: "Erreur de connexion : ",
    loadingModels: "Chargement des modèles gratuits...",
    subscribeTitle: "Abonnement mensuel",
    subscribeLinkText: "S'abonner maintenant",
    checkSubText: "Vous avez payé ? Cliquez ici",
    checkingSub: "Vérification de l'abonnement...",
    subSuccess: "Abonnement activé avec succès ! 🎉",
    subNotYet: "La confirmation du paiement n'est pas encore arrivée, réessayez dans une minute",
    subCheckError: "Erreur de connexion au serveur",
    paymentNotReady: "Le paiement n'est pas encore configuré, réessayez plus tard"
  },
  en: {
    pageTitle: "QueryMix — Compare AI model answers",
    navHome: "Home", navTools: "Tools", navHow: "How it works", navPricing: "Pricing",
    heroTitle: "Create Better Product Content. Compare AI. Grow Your Store.",
    heroText: "Generate product descriptions, SEO content and ads from your real product details, then compare several AI models side by side to pick the best.",
    heroCta1: "Get started", heroCta2: "Explore tools",
    tEditT: "Compare models", tEditD: "Ask one question and compare answers from several models side by side.",
    tImgT: "Image generation", tImgD: "Turn your ideas into striking images in a range of styles.",
    tDataT: "Data analysis", tDataD: "Analyze your tables, spot patterns and get useful insights.",
    tSumT: "Document summarizing", tSumD: "Summarize long documents and pull out the key points, fast and accurately.",
    toolsTitle: "Tools", toolsSub: "Pick a tool and get to work.",
    workflowsTitle: "Ready-made workflows", workflowsSub: "Choose a task, add your information, and let AI do the rest.",
    wfProductT: "Product description", wfProductD: "A description that sells",
    wfAdT: "Marketing ad", wfAdD: "An ad for Facebook or Instagram",
    wfPdfT: "Summarize PDF", wfPdfD: "Extract the key ideas and points",
    wfExcelT: "Analyze data", wfExcelD: "Insights from CSV or Excel",
    wfTranslateT: "Professional translation", wfTranslateD: "Translate while keeping the style",
    wfSocialT: "Social media post", wfSocialD: "A post ready to publish",
    savedTitle: "My saved results", savedSub: "Return to important results and reuse them.",
    loadSavedBtn: "Refresh", savedEmpty: "No saved results yet.", saveBtn: "Save", savedBtn: "Saved", useSavedBtn: "Use", deleteSavedBtn: "Delete", saveError: "Couldn't save this result.",
    welcomeTitle: "Welcome to QueryMix", welcomeText: "What would you like to accomplish today? Choose a task to get started.", welcomeSkip: "Skip and explore the tools",
    modelsLabel: "Models — pick one or more and compare results side by side", compareSelectedLabel: "Selected models", selectTwo: "Pick 2", selectThree: "Pick 3", responseWorking: "Responding...", responseReady: "Ready", responseFailed: "Failed", responseTime: (ms) => `${(ms / 1000).toFixed(1)}s`, 
    previewTitle: "Try QueryMix without signing up", previewSub: "Ask one question and compare two models side by side.", previewBadge: "Free preview", previewPh: "Example: explain the difference between AI and machine learning in 3 points.", previewModelsLabel: "Choose models", previewRun: "Try the comparison", previewHint: "One question, no sign-up", previewGateText: "Like the comparison? Create an account to ask more questions and save your results.", previewSignup: "Sign up free", shareBtn: "Share", sharedBtn: "Shared",
    copyBtn: "Copy", copiedBtn: "Copied",
    guestLabel: "Log in to start your free trial",
    editPh: "Type your question here...", editRun: "Compare answers",
    imgPh: "Describe the image you want in detail... (English descriptions often work best)",
    imgStyle: "Style", stNone: "None", stReal: "Realistic", stDigital: "Digital art", stAnime: "Anime", st3d: "3D", stWater: "Watercolor",
    imgSize: "Size",
    imgRun: "Generate image", imgOpen: "Open image", imgLoading: "Generating your image...",
    imgRemainingLabel: (r, l) => `${r} of ${l} images left today`,
    imgError: "Couldn't generate the image. Try a different description or try again.",
    imgNote: "Images are generated on the server through the configured image services; your description is sent to the selected service. Some models are slower than others.",
    imgModelsLabel: "Image models — pick one or more and compare",
    imgSave: "Download",
    imgNoService: "Image generation is unavailable right now.",
    emptyImgAlert: "Write an image description",
    uploadCsv: "Upload CSV", uploadTxt: "Upload text file",
    dataPh: "Paste your data here (CSV or a copied table) or upload a file...",
    dataQPh: "What do you want to know? (optional)",
    dataRun: "Analyze data",
    dataNote: "Analysis is done by a language model, so numbers are approximate and worth double-checking.",
    emptyDataAlert: "Paste your data or upload a file",
    sumPh: "Paste the long text here or upload a text file...",
    sumLen: "Length", lenShort: "Short", lenMedium: "Medium", lenLong: "Detailed",
    sumFmt: "Format", fmtPara: "Paragraph", fmtBullets: "Bullet points",
    sumRun: "Summarize text",
    tAgentT: "AI agents", tAgentD: "Pick a specialist agent (translator, writer, coder...) and compare the models' answers.",
    agentLabel: "Agent", agentPh: "Write your request to the agent here...", agentRun: "Ask the agent",
    emptyAgentAlert: "Write your request first",
    emptyTextAlert: "Paste some text first",
    fileTooBig: "File is too large (500 KB limit)",
    fileReadErr: "Couldn't read the file", pdfNoText: "This PDF has no extractable text. Try another file.",
    truncated: "Long text: only the first part was processed.",
    howTitle: "How it works",
    s1t: "Write your request", s1d: "Type your question or fill in the fields of the tool you chose.",
    s2t: "Compare the models", s2d: "Pick two or three models and see their answers side by side.",
    s3t: "Copy, save or share", s3d: "Copy the best answer, save it to your account, or share it.",
    pricingTitle: "Pricing", pricingSub: "Start free, upgrade when you need to.",
    freePlan: "Free trial", freePer: "/ 7 days",
    freeLi1: () => `${LIMITS.trialDays}-day free trial: ${LIMITS.freeChat} chats and ${LIMITS.freeImage} images per day`, freeLi2: "All six tools", freeLi3: "No credit card needed",
    freeBtn: "Start free",
    premPer: "/ month",
    premLi1: () => `Extended use with every model: up to ${LIMITS.premiumImage} images per day (fair use)`, premLi2: "All six tools", premLi3: "Secure payment via Gumroad",
    ctaTitle: "Ready to start?", ctaText: "Join the users getting more done, faster, with QueryMix.",
    ctaBtnText: "Start free now",
    loginTitle: "Log In",
    signupTitle: "Create Account",
    emailPlaceholder: "Your email",
    passwordPlaceholder: "Password",
    loginBtn: "Log In",
    signupBtn: "Sign Up",
    switchToSignupText: "No account?",
    switchToSignupLink: "Sign up",
    switchToLoginText: "Already have an account?",
    switchToLoginLink: "Log in",
    fillFields: "Fill in email and password",
    working: "Working...",
    forgotLink: "Forgot password?",
    forgotTitle: "Forgot your password?",
    forgotHint: "Enter your email and we'll send you a link to reset your password.",
    forgotBtn: "Send link",
    forgotSent: "If this email is registered, you'll get a message with the link (check spam too). The link is valid for 1 hour.",
    resetTitle: "New password",
    resetNewPw: "New password (min. 8 characters)",
    resetBtn: "Change password",
    resetDone: "Password changed. You can now sign in.",
    resetGoLogin: "Sign in",
    resetBadLink: "Invalid or expired link. Request a new one.",
    genericError: "Something went wrong",
    connError: "Server connection error. The server may be waking up (try again in 30 seconds).",
    logoutBtn: "Log out",
    premiumLabel: "Subscribed",
    chatUsageLabel: (r, l) => `${r} of ${l} chats left today`,
    trialLabel: (d) => d === 1 ? "1 day left in your free trial" : `${d} days left in your free trial`,
    trialEndedLabel: "Free trial ended — subscribe to continue",
    runningBtn: "Working...",
    noModelAlert: "Select at least one model",
    limitReachedShort: "Daily limit reached",
    providerLimitShort: "Free models temporarily at capacity", fallbackBadge: "backup model",
    errorPrefix: "Error: ",
    connErrorPrefix: "Connection error: ",
    loadingModels: "Loading free models...",
    subscribeTitle: "Monthly subscription",
    subscribeLinkText: "Subscribe now",
    checkSubText: "Already paid? Click here",
    checkingSub: "Checking your subscription...",
    subSuccess: "Subscription activated! 🎉",
    subNotYet: "Payment confirmation hasn't arrived yet, try again in a minute",
    subCheckError: "Server connection error",
    paymentNotReady: "Payments aren't set up yet, try again later"
  }
};


// ---------- Product Listing Lab: ترجمات ----------
Object.assign(I18N.ar, {
  productLabTab: "مختبر محتوى المنتجات", plBadge: "جديد: مختبر محتوى المنتجات",
  plChk1: "أوصاف المنتجات", plChk2: "محتوى SEO", plChk3: "إعلانات تسويقية", plChk4: "كل الأنواع في طلب واحد",
  productLabTitle: "أنشئ محتوى احترافياً لمنتجك", productLabSub: "أدخل معلومات المنتج وقارن النتائج بين نماذج الذكاء الاصطناعي.",
  plNameLabel: "اسم المنتج", plNamePh: "مثال: Men’s Winter Jacket",
  plFeaturesLabel: "المميزات والمواصفات", plFeaturesPh: "أدخل المعلومات الحقيقية عن المنتج…",
  plAudienceLabel: "الجمهور المستهدف (اختياري)", plAudiencePh: "من سيشتري هذا المنتج؟",
  plLanguageLabel: "لغة المحتوى", plTaskLabel: "نوع المحتوى",
  plTaskDescription: "وصف المنتج", plTaskSeo: "محتوى SEO", plTaskAd: "إعلان تسويقي", plTaskAll: "جميع الأنواع",
  plExtraLabel: "تعليمات إضافية (اختياري)", plExtraPh: "أسلوب الكتابة أو المنصة المستهدفة…",
  plRun: "إنشاء ومقارنة المحتوى",
  plGuestTitle: "ابدأ تجربتك المجانية لمدة 7 أيام",
  plGuestBody: "الحساب الجديد يحصل على 7 أيام مجاناً: 10 محادثات و3 صور يومياً، وكل الأدوات الستة، دون بطاقة بنكية. بعد ذلك Premium بـ 10 دولارات شهرياً.",
  plGuestSampleLabel: "مثال على المخرجات لكوب سيراميك يدوي",
  plGuestCta: "أنشئ حساباً مجانياً",
  toolPagesTitle: "صفحة لكل أداة", toolPagesSub: "اقرأ كيف تعمل كل أداة، ثم افتحها جاهزة للاستخدام.",
  fallbackModel: "نموذج آخر", fallbackHeader: (label, used) => `${label} — مشغول، هذه الإجابة من ${used}`,
  previewEmpty: "اكتب سؤالاً أولاً، ثم شغّل المقارنة.",
  previewUsedToday: "استعملت مقارنة اليوم المجانية. أنشئ حساباً مجانياً لتحصل على تجربة 7 أيام مع 10 محادثات يومياً.",
  limitBannerTrial: "انتهت تجربتك المجانية. اشترك في Premium لمتابعة استخدام الأدوات.",
  limitBannerDaily: "وصلت إلى حد اليوم. عُد غداً، أو اشترك للحصول على المزيد.",
  providerLimitBanner: "النماذج المجانية مشغولة الآن. أعد المحاولة بعد بضع دقائق.",
  tpPl: "مولّد أوصاف المنتجات بالذكاء الاصطناعي", tpCompare: "مقارنة نماذج الذكاء الاصطناعي", tpCsv: "تحليل CSV وExcel بالذكاء الاصطناعي", tpSum: "تلخيص المستندات بالذكاء الاصطناعي", tpTrans: "مترجم بالذكاء الاصطناعي", tpWriter: "كاتب بالذكاء الاصطناعي",
  plSafetyNote: "لا تضف معلومات غير موجودة في مواصفات المنتج. نستعمل ما تدخله فقط ولا نخترع شيئاً.",
  plCostNote: "كل نموذج تختاره قد يُحتسب كعملية استخدام مستقلة ضمن حصتك.",
  plRequired: "يرجى إدخال اسم المنتج ومواصفاته واختيار نموذج واحد على الأقل.",
  plWhyTitle: "لماذا QueryMix؟",
  plWhy1T: "قارن عدة نماذج", plWhy1D: "نفس الطلب يُرسل لنماذج مختلفة وتختار الأفضل.",
  plWhy2T: "دقة قبل كل شيء", plWhy2D: "الأداة تعتمد على معلوماتك فقط ولا تخترع مواصفات.",
  plWhy3T: "احفظ نتائجك", plWhy3D: "احتفظ بالنتائج المفضلة وارجع لها لاحقاً.",
  plWhy4T: "٣ لغات", plWhy4D: "العربية، Français، English.",
  plPerfect: "مناسب لـ:", plPerf1: "أصحاب المتاجر الإلكترونية", plPerf2: "رواد التجارة الإلكترونية", plPerf3: "المسوّقون الرقميون"
});
Object.assign(I18N.fr, {
  productLabTab: "Product Listing Lab", plBadge: "Nouveau : Product Listing Lab",
  plChk1: "Descriptions produits", plChk2: "Contenu SEO", plChk3: "Annonces marketing", plChk4: "Tout en une seule demande",
  productLabTitle: "Créez du contenu produit professionnel", productLabSub: "Saisissez les informations du produit et comparez les modèles IA.",
  plNameLabel: "Nom du produit", plNamePh: "Exemple : veste d’hiver pour homme",
  plFeaturesLabel: "Caractéristiques et spécifications", plFeaturesPh: "Saisissez les informations réelles du produit…",
  plAudienceLabel: "Public cible (facultatif)", plAudiencePh: "Qui achètera ce produit ?",
  plLanguageLabel: "Langue du contenu", plTaskLabel: "Type de contenu",
  plTaskDescription: "Description produit", plTaskSeo: "Contenu SEO", plTaskAd: "Annonce marketing", plTaskAll: "Tous les contenus",
  plExtraLabel: "Instructions supplémentaires (facultatif)", plExtraPh: "Ton, style ou plateforme…",
  plRun: "Générer et comparer",
  plGuestTitle: "Commencez votre essai gratuit de 7 jours",
  plGuestBody: "Les nouveaux comptes bénéficient de 7 jours gratuits : 10 discussions et 3 images par jour, les six outils, sans carte bancaire. Ensuite, Premium coûte 10 $ par mois.",
  plGuestSampleLabel: "Exemple de résultat pour un mug en céramique fait main",
  plGuestCta: "Créer un compte gratuit",
  toolPagesTitle: "Une page par outil", toolPagesSub: "Lisez comment chaque outil fonctionne, puis ouvrez-le prêt à l'emploi.",
  fallbackModel: "un autre modèle", fallbackHeader: (label, used) => `${label} — occupé, cette réponse vient de ${used}`,
  previewEmpty: "Écrivez d'abord une question, puis lancez la comparaison.",
  previewUsedToday: "Vous avez utilisé la comparaison gratuite du jour. Créez un compte gratuit pour un essai de 7 jours avec 10 discussions par jour.",
  limitBannerTrial: "Votre essai gratuit est terminé. Abonnez-vous à Premium pour continuer à utiliser les outils.",
  limitBannerDaily: "Vous avez atteint la limite du jour. Revenez demain, ou abonnez-vous pour en avoir plus.",
  providerLimitBanner: "Les modèles gratuits sont occupés en ce moment. Réessayez dans quelques minutes.",
  tpPl: "Générateur de descriptions produit", tpCompare: "Comparaison de modèles d'IA", tpCsv: "Analyse CSV et Excel par IA", tpSum: "Résumé de documents par IA", tpTrans: "Traducteur IA", tpWriter: "Rédacteur IA",
  plSafetyNote: "N’inventez aucune caractéristique absente des informations fournies. Nous n’utilisons que ce que vous saisissez.",
  plCostNote: "Chaque modèle choisi peut compter comme une utilisation distincte de votre quota.",
  plRequired: "Veuillez saisir le nom, les caractéristiques et choisir au moins un modèle.",
  plWhyTitle: "Pourquoi QueryMix ?",
  plWhy1T: "Comparez plusieurs modèles", plWhy1D: "La même demande est envoyée à plusieurs modèles, vous choisissez le meilleur.",
  plWhy2T: "La précision d’abord", plWhy2D: "L’outil s’appuie uniquement sur vos informations.",
  plWhy3T: "Sauvegardez vos résultats", plWhy3D: "Gardez vos résultats préférés pour plus tard.",
  plWhy4T: "3 langues", plWhy4D: "English, Français, العربية.",
  plPerfect: "Idéal pour :", plPerf1: "Propriétaires de boutiques en ligne", plPerf2: "Entrepreneurs e-commerce", plPerf3: "Marketeurs digitaux"
});
Object.assign(I18N.en, {
  productLabTab: "Product Listing Lab", plBadge: "New: Product Listing Lab",
  plChk1: "Product descriptions", plChk2: "SEO content", plChk3: "Marketing ads", plChk4: "All-in-one package",
  productLabTitle: "Create professional product content", productLabSub: "Enter product details and compare AI model outputs.",
  plNameLabel: "Product name", plNamePh: "Example: Men’s Winter Jacket",
  plFeaturesLabel: "Features and specifications", plFeaturesPh: "Enter the actual product information…",
  plAudienceLabel: "Target audience (optional)", plAudiencePh: "Who is this product for?",
  plLanguageLabel: "Content language", plTaskLabel: "Content type",
  plTaskDescription: "Product description", plTaskSeo: "SEO content", plTaskAd: "Marketing ad", plTaskAll: "All content",
  plExtraLabel: "Additional instructions (optional)", plExtraPh: "Tone, style or target platform…",
  plRun: "Generate and compare",
  plGuestTitle: "Start your free 7-day trial",
  plGuestBody: "New accounts get 7 days free: 10 chats and 3 images a day, all six tools, no card needed. After that, Premium is $10 a month.",
  plGuestSampleLabel: "Example output for a handmade ceramic mug",
  plGuestCta: "Create free account",
  toolPagesTitle: "One page per tool", toolPagesSub: "Read how each tool works, then open it ready to use.",
  fallbackModel: "another model", fallbackHeader: (label, used) => `${label} — busy, so this answer comes from ${used}`,
  previewEmpty: "Write a question first, then run the comparison.",
  previewUsedToday: "You have used today's free comparison. Create a free account for a 7-day trial with 10 chats a day.",
  limitBannerTrial: "Your free trial has ended. Subscribe to Premium to keep using the tools.",
  limitBannerDaily: "You have reached today's limit. Come back tomorrow, or subscribe for more.",
  providerLimitBanner: "The free models are busy right now. Try again in a few minutes.",
  tpPl: "AI product description generator", tpCompare: "AI model comparison", tpCsv: "AI CSV and Excel analysis", tpSum: "AI document summarizer", tpTrans: "AI translator", tpWriter: "AI writer",
  plSafetyNote: "Never add product claims that are not supported by the supplied information. We only use what you enter.",
  plCostNote: "Each model you select may count as a separate use of your quota.",
  plRequired: "Enter the product name and specifications, then select at least one model.",
  plWhyTitle: "Why choose QueryMix?",
  plWhy1T: "Compare multiple AI models", plWhy1D: "The same request goes to several models, you pick the best.",
  plWhy2T: "Accuracy first", plWhy2D: "The tool relies only on the information you provide.",
  plWhy3T: "Save your results", plWhy3D: "Keep your favorite outputs for later.",
  plWhy4T: "3 languages", plWhy4D: "English, Français, العربية.",
  plPerfect: "Perfect for:", plPerf1: "Online store owners", plPerf2: "E-commerce entrepreneurs", plPerf3: "Digital marketers"
});


// ---------- Image Studio: ترجمات ----------
Object.assign(I18N.ar, {
  isTitle: "QueryMix Image Studio", isSub: "صف الصورة، اختر قالباً ونسبة الأبعاد، وقارن بين 1 إلى 3 نماذج.",
  isTemplates: "القوالب", isTplProduct: "صورة منتج", isTplAd: "إعلان اجتماعي", isTplReal: "واقعي", isTplCreative: "فن إبداعي",
  isPromptLabel: "وصف الصورة",
  isRatio: "نسبة الأبعاد", isRatioSquare: "مربع 1:1", isRatioPortrait: "طولي 9:16", isRatioLandscape: "عرضي 16:9",
  isEstimate: (n) => `التقدير: ${n} ${n === 1 ? "نموذج" : "نماذج"} = ${n} ${n === 1 ? "وحدة صورة" : "وحدات صور"} كحد أقصى (الفشل لا يُحتسب)`,
  isRatioNote: (names) => `قد تستعمل هذه النماذج الأبعاد الافتراضية للمزوّد ولا يُضمن احترام النسبة: ${names}`,
  isRequested: "النموذج المطلوب", isUsed: "النموذج المستعمل", isTime: "الوقت", isFallback: "تم استعمال نموذج بديل",
  isNoRatio: "هذا النموذج لا يضمن احترام النسبة المختارة.",
  isNotEnoughQuota: (r, n) => `اخترت ${n} نماذج لكن الباقي لك اليوم ${r} فقط. اختر عدداً أقل من النماذج أو جرّب بعد تجديد الحصة.`,
  isTooLong: "الوصف مع القالب والأسلوب طويل جداً (الحد 500 حرف). قصّر الوصف أو ألغِ القالب."
});
Object.assign(I18N.fr, {
  isTitle: "QueryMix Image Studio", isSub: "Décrivez l'image, choisissez un modèle visuel et un format, et comparez 1 à 3 modèles.",
  isTemplates: "Modèles visuels", isTplProduct: "Photo produit", isTplAd: "Pub réseaux sociaux", isTplReal: "Réaliste", isTplCreative: "Art créatif",
  isPromptLabel: "Description de l'image",
  isRatio: "Format", isRatioSquare: "Carré 1:1", isRatioPortrait: "Portrait 9:16", isRatioLandscape: "Paysage 16:9",
  isEstimate: (n) => `Estimation : ${n} modèle${n > 1 ? "s" : ""} = ${n} unité${n > 1 ? "s" : ""} d'image au maximum (un échec n'est pas décompté)`,
  isRatioNote: (names) => `Ces modèles peuvent utiliser les dimensions par défaut du fournisseur, le format n'est pas garanti : ${names}`,
  isRequested: "Modèle demandé", isUsed: "Modèle utilisé", isTime: "Durée", isFallback: "Modèle de secours utilisé",
  isNoRatio: "Ce modèle ne garantit pas le format choisi.",
  isNotEnoughQuota: (r, n) => `Vous avez choisi ${n} modèles mais il ne vous reste que ${r} image(s) aujourd'hui. Choisissez moins de modèles ou réessayez après le renouvellement du quota.`,
  isTooLong: "La description avec le modèle visuel et le style est trop longue (500 caractères max). Raccourcissez-la ou retirez le modèle visuel."
});
Object.assign(I18N.en, {
  isTitle: "QueryMix Image Studio", isSub: "Describe your image, pick a template and aspect ratio, and compare 1 to 3 models.",
  isTemplates: "Templates", isTplProduct: "Product photo", isTplAd: "Social ad", isTplReal: "Realistic", isTplCreative: "Creative art",
  isPromptLabel: "Image description",
  isRatio: "Aspect ratio", isRatioSquare: "Square 1:1", isRatioPortrait: "Portrait 9:16", isRatioLandscape: "Landscape 16:9",
  isEstimate: (n) => `Estimate: ${n} model${n === 1 ? "" : "s"} = up to ${n} image unit${n === 1 ? "" : "s"} (failed runs are not counted)`,
  isRatioNote: (names) => `These models may use the provider's default dimensions, so the ratio is not guaranteed: ${names}`,
  isRequested: "Requested model", isUsed: "Model used", isTime: "Time", isFallback: "Fallback model used",
  isNoRatio: "This model does not guarantee the selected ratio.",
  isNotEnoughQuota: (r, n) => `You selected ${n} models but only ${r} image unit(s) remain today. Select fewer models or try again after your quota resets.`,
  isTooLong: "The description plus template and style is too long (500 characters max). Shorten it or clear the template."
});

// ---------- Redesign v11: new interface strings (ar / fr / en) ----------
Object.assign(I18N.ar, {
  pageTitle: "QueryMix — سؤال واحد. إجابات متعددة من الذكاء الاصطناعي",
  metaDesc: "قارن إجابات عدة نماذج ذكاء اصطناعي في مكان واحد، واستكشف وجهات نظر مختلفة لاتخاذ قرارات أفضل.",
  skipLink: "تخطَّ إلى المحتوى", navWorkspace: "مساحة العمل", navFaq: "الأسئلة الشائعة", navDashboard: "لوحة التحكم", navTry: "جرّب QueryMix",
  heroTitle: "سؤال واحد. إجابات متعددة من الذكاء الاصطناعي.",
  heroText: "قارن إجابات عدة نماذج ذكاء اصطناعي في مكان واحد. استكشف وجهات نظر مختلفة واتخذ قرارات أكثر وعياً.",
  heroCta1: "جرّب QueryMix", heroCta2: "اكتشف طريقة العمل",
  demoExample: "مثال", demoYourQ: "سؤالك", demoQ: "ما أفضل طريقة لوصف منتجي؟", demoModelA: "النموذج A", demoModelB: "النموذج B", demoModelC: "النموذج C",
  benTitle: "محتوى أفضل لمنتجاتك. قارن الذكاء الاصطناعي. طوّر متجرك.",
  benSub: "أدوات عملية لأصحاب المتاجر وصنّاع المحتوى.",
  ben1T: "قارن جنباً إلى جنب", ben1D: "اختر نموذجين أو ثلاثة واطرح سؤالاً واحداً لترى الفروق بنفسك.",
  ben2T: "محتوى منتجات جاهز", ben2D: "أوصاف وSEO وإعلانات انطلاقاً من معلومات منتجك الحقيقية فقط.",
  ben3T: "بثلاث لغات", ben3D: "الواجهة بالعربية والفرنسية والإنجليزية، مع دعم كامل للكتابة من اليمين لليسار.",
  dashTitle: "لوحة التحكم", dashOpenWorkspace: "افتح مساحة العمل",
  dashAccount: "الحساب", dashEmail: "البريد الإلكتروني", dashPlan: "الخطة",
  dashSubscription: "الاشتراك", dashStatus: "الحالة", dashTrialLeft: "أيام التجربة المتبقية", dashSeePricing: "عرض الأسعار",
  dashPlanPremium: "Premium", dashPlanTrial: "تجربة مجانية", dashPlanEnded: "انتهت التجربة",
  dashStatusActive: "Premium نشط", dashStatusTrial: "تجربة مجانية نشطة", dashStatusNone: "انتهت التجربة / لا يوجد اشتراك نشط",
  dashUsage: "الاستخدام اليوم", dashChatToday: "المحادثات", dashImgToday: "الصور", dashUnlimited: "غير محدود",
  dashUsageNote: "الأرقام قادمة مباشرة من حسابك على الخادم.",
  dashSaved: "النتائج المحفوظة", dashViewSaved: "عرض النتائج المحفوظة",
  dashSavedCount: (n) => n === 0 ? "لا توجد نتائج محفوظة بعد." : `لديك ${n} نتيجة محفوظة.`,
  dashManage: "إدارة الحساب", dashSendReset: "أرسل رابط إعادة تعيين كلمة السر",
  pwShow: "إظهار كلمة السر", pwHide: "إخفاء كلمة السر",
  faqTitle: "الأسئلة الشائعة", faqSub: "إجابات سريعة عن أكثر ما يُسأل عنه.",
  faq1Q: "ما هو QueryMix؟", faq1A: "منصة تتيح لك طرح سؤال واحد ومقارنة إجابات عدة نماذج ذكاء اصطناعي في مكان واحد، مع أدوات لمحتوى المنتجات وتحرير النصوص وتوليد الصور وتحليل البيانات وتلخيص المستندات.",
  faq2Q: "هل أحتاج إلى حساب؟", faq2A: "يمكنك تجربة المقارنة مجاناً بدون حساب (تجربة محدودة). لاستعمال كل الأدوات تحتاج إلى إنشاء حساب.",
  faq3Q: "هل QueryMix مجاني؟", faq3A: () => `عند إنشاء حساب تحصل على تجربة مجانية مدتها ${LIMITS.trialDays} أيام، بحد ${LIMITS.freeChat} محادثات و${LIMITS.freeImage} صور في اليوم. بعد انتهائها تحتاج إلى اشتراك Premium للمتابعة.`,
  faq4Q: "كم يكلف Premium وكيف أدفع؟", faq4A: () => `اشتراك Premium بـ 10$ شهرياً، والدفع يتم عبر Gumroad (لا نخزّن أرقام بطاقتك). بعد الدفع اضغط على زر «${t("checkSubText")}» لتأكيد التفعيل. يتيح استعمالاً موسعاً حتى ${LIMITS.premiumImage} صورة يومياً (استخدام عادل).`,
  faq5Q: "أي النماذج متاحة؟", faq5A: "تظهر في مساحة العمل قائمة النماذج المجانية المتاحة حالياً لتختار منها. توفّر النماذج قد يتغير من وقت لآخر.",
  faq6Q: "ما اللغات المدعومة؟", faq6A: "الواجهة بالعربية والفرنسية والإنجليزية، ويمكن لمختبر محتوى المنتجات كتابة النتائج بهذه اللغات الثلاث.",
  faq7Q: "ماذا عن خصوصيتي وبياناتي؟", faq7A: "لا نحفظ نتيجة إلا إذا ضغطت زر الحفظ. اطّلع على صفحة الخصوصية والشروط في أسفل الصفحة لمعرفة التفاصيل. يمكنك إعادة تعيين كلمة السر من نافذة الدخول."
});
Object.assign(I18N.fr, {
  pageTitle: "QueryMix — Une question. Plusieurs réponses d'IA.",
  metaDesc: "Comparez les réponses de plusieurs modèles d'IA au même endroit. Explorez différents points de vue et décidez en connaissance de cause.",
  skipLink: "Aller au contenu", navWorkspace: "Espace de travail", navFaq: "FAQ", navDashboard: "Tableau de bord", navTry: "Essayer QueryMix",
  heroTitle: "Une question. Plusieurs réponses d'IA.",
  heroText: "Comparez les réponses de plusieurs modèles d'IA au même endroit. Explorez différents points de vue et prenez des décisions plus éclairées.",
  heroCta1: "Essayer QueryMix", heroCta2: "Découvrir le fonctionnement",
  demoExample: "Exemple", demoYourQ: "Votre question", demoQ: "Quelle est la meilleure façon de décrire mon produit ?", demoModelA: "Modèle A", demoModelB: "Modèle B", demoModelC: "Modèle C",
  benTitle: "Un meilleur contenu produit. Comparez les IA. Développez votre boutique.",
  benSub: "Des outils concrets pour les vendeurs et les créateurs de contenu.",
  ben1T: "Comparez côte à côte", ben1D: "Choisissez deux ou trois modèles, posez une seule question et voyez les différences.",
  ben2T: "Contenu produit prêt à l'emploi", ben2D: "Descriptions, SEO et annonces à partir de vos seules informations réelles.",
  ben3T: "En trois langues", ben3D: "Interface en arabe, français et anglais, avec prise en charge complète de l'écriture de droite à gauche.",
  dashTitle: "Tableau de bord", dashOpenWorkspace: "Ouvrir l'espace de travail",
  dashAccount: "Compte", dashEmail: "E-mail", dashPlan: "Offre",
  dashSubscription: "Abonnement", dashStatus: "Statut", dashTrialLeft: "Jours d'essai restants", dashSeePricing: "Voir les tarifs",
  dashPlanPremium: "Premium", dashPlanTrial: "Essai gratuit", dashPlanEnded: "Essai terminé",
  dashStatusActive: "Premium actif", dashStatusTrial: "Essai gratuit actif", dashStatusNone: "Essai terminé / aucun abonnement actif",
  dashUsage: "Utilisation aujourd'hui", dashChatToday: "Conversations", dashImgToday: "Images", dashUnlimited: "Illimité",
  dashUsageNote: "Ces chiffres proviennent directement de votre compte sur le serveur.",
  dashSaved: "Résultats enregistrés", dashViewSaved: "Voir les résultats enregistrés",
  dashSavedCount: (n) => n === 0 ? "Aucun résultat enregistré pour l'instant." : (n === 1 ? "Vous avez 1 résultat enregistré." : `Vous avez ${n} résultats enregistrés.`),
  dashManage: "Gestion du compte", dashSendReset: "Envoyer un lien de réinitialisation du mot de passe",
  pwShow: "Afficher le mot de passe", pwHide: "Masquer le mot de passe",
  faqTitle: "Questions fréquentes", faqSub: "Réponses rapides aux questions les plus courantes.",
  faq1Q: "Qu'est-ce que QueryMix ?", faq1A: "Une plateforme pour poser une seule question et comparer les réponses de plusieurs modèles d'IA au même endroit, avec des outils pour le contenu produit, la rédaction, les images, l'analyse de données et le résumé de documents.",
  faq2Q: "Ai-je besoin d'un compte ?", faq2A: "Vous pouvez tester la comparaison gratuitement sans compte (essai limité). Pour utiliser tous les outils, il faut créer un compte.",
  faq3Q: "QueryMix est-il gratuit ?", faq3A: () => `À la création du compte, vous bénéficiez d'un essai gratuit de ${LIMITS.trialDays} jours, avec ${LIMITS.freeChat} conversations et ${LIMITS.freeImage} images par jour. Ensuite, un abonnement Premium est nécessaire pour continuer.`,
  faq4Q: "Combien coûte Premium et comment payer ?", faq4A: () => `Premium coûte 10 $ par mois, payé via Gumroad (nous ne stockons pas vos numéros de carte). Après le paiement, cliquez sur « ${t("checkSubText")} » pour confirmer l'activation. Usage étendu : jusqu'à ${LIMITS.premiumImage} images par jour (usage raisonnable).`,
  faq5Q: "Quels modèles sont disponibles ?", faq5A: "L'espace de travail affiche la liste des modèles gratuits actuellement disponibles. Leur disponibilité peut changer.",
  faq6Q: "Quelles langues sont prises en charge ?", faq6A: "L'interface est disponible en arabe, français et anglais ; le Product Listing Lab peut rédiger ses résultats dans ces trois langues.",
  faq7Q: "Et ma vie privée ?", faq7A: "Aucun résultat n'est conservé sans que vous cliquiez sur Enregistrer. Consultez les pages Confidentialité et Conditions en bas de page. Vous pouvez réinitialiser votre mot de passe depuis la fenêtre de connexion."
});
Object.assign(I18N.en, {
  pageTitle: "QueryMix — One Question. Multiple AI Answers.",
  metaDesc: "Compare responses from multiple AI models in one place. Explore different perspectives and make more informed decisions.",
  skipLink: "Skip to content", navWorkspace: "Workspace", navFaq: "FAQ", navDashboard: "Dashboard", navTry: "Try QueryMix",
  heroTitle: "One Question. Multiple AI Answers.",
  heroText: "Compare responses from multiple AI models in one place. Explore different perspectives and make more informed decisions.",
  heroCta1: "Try QueryMix", heroCta2: "Explore How It Works",
  demoExample: "Example", demoYourQ: "Your question", demoQ: "What's the best way to describe my product?", demoModelA: "Model A", demoModelB: "Model B", demoModelC: "Model C",
  benTitle: "Create Better Product Content. Compare AI. Grow Your Store.",
  benSub: "Practical tools for store owners and content creators.",
  ben1T: "Compare side by side", ben1D: "Pick two or three models, ask one question and see the differences yourself.",
  ben2T: "Ready-to-use product content", ben2D: "Descriptions, SEO and ads built only from your real product details.",
  ben3T: "In three languages", ben3D: "Interface in Arabic, French and English, with full right-to-left support.",
  dashTitle: "Dashboard", dashOpenWorkspace: "Open workspace",
  dashAccount: "Account", dashEmail: "Email", dashPlan: "Plan",
  dashSubscription: "Subscription", dashStatus: "Status", dashTrialLeft: "Trial days left", dashSeePricing: "See pricing",
  dashPlanPremium: "Premium", dashPlanTrial: "Free trial", dashPlanEnded: "Trial ended",
  dashStatusActive: "Premium active", dashStatusTrial: "Free trial active", dashStatusNone: "Trial expired / no active subscription",
  dashUsage: "Usage today", dashChatToday: "Chats", dashImgToday: "Images", dashUnlimited: "Unlimited",
  dashUsageNote: "These numbers come directly from your account on the server.",
  dashSaved: "Saved results", dashViewSaved: "View saved results",
  dashSavedCount: (n) => n === 0 ? "No saved results yet." : (n === 1 ? "You have 1 saved result." : `You have ${n} saved results.`),
  dashManage: "Account management", dashSendReset: "Send a password reset link",
  pwShow: "Show password", pwHide: "Hide password",
  faqTitle: "Frequently asked questions", faqSub: "Quick answers to the most common questions.",
  faq1Q: "What is QueryMix?", faq1A: "A platform where you ask one question and compare answers from several AI models in one place, with tools for product content, text editing, image generation, data analysis and document summarizing.",
  faq2Q: "Do I need an account?", faq2A: "You can try the comparison for free without an account (limited preview). To use all the tools you need to create an account.",
  faq3Q: "Is QueryMix free?", faq3A: () => `When you create an account you get a ${LIMITS.trialDays}-day free trial with ${LIMITS.freeChat} chats and ${LIMITS.freeImage} images per day. After that you need a Premium subscription to continue.`,
  faq4Q: "How much is Premium and how do I pay?", faq4A: () => `Premium is $10 per month, paid through Gumroad (we don't store your card number). After paying, press "${t("checkSubText")}" to confirm activation. It gives extended use, up to ${LIMITS.premiumImage} images per day (fair use).`,
  faq5Q: "Which models are available?", faq5A: "The workspace shows the list of free models currently available for you to choose from. Availability can change over time.",
  faq6Q: "Which languages are supported?", faq6A: "The interface is available in Arabic, French and English, and the Product Listing Lab can write its results in all three.",
  faq7Q: "What about my privacy and data?", faq7A: "A result is only stored if you press Save. See the Privacy and Terms pages at the bottom of the page for details. You can reset your password from the login window."
});

const LANG_NAMES = { ar: "Arabic", fr: "French", en: "English" };

let currentLang = "en";
let token = null;
let userEmail = null;
let isSignupMode = false;
let selectedModels = new Set();
let previewSelectedModels = new Set();
const PREVIEW_MODEL_IDS = ["openrouter/free", "google/gemma-4-31b-it:free", "nvidia/nemotron-3.5-lightning:free"];
let lastUsage = null;
let subscribeLinkReady = false;
let running = false;
let activeTool = "edit";

const $ = (id) => document.getElementById(id);

function t(key, ...args) {
  const val = I18N[currentLang][key];
  return typeof val === "function" ? val(...args) : val;
}

// ---------- وكلاء جاهزون: تعليمات مخصصة تتبعت مع كل طلب ----------
const AGENTS = [
  { id: "translator", n: { ar: "مترجم محترف", fr: "Traducteur pro", en: "Pro translator" },
    d: { ar: "يترجم النص مع الحفاظ على المعنى والأسلوب. اذكر اللغة المطلوبة في طلبك.", fr: "Traduit en gardant le sens et le style. Indiquez la langue cible.", en: "Translates while keeping meaning and tone. State the target language." },
    i: "You are a professional translator. Translate the user's text into the language they ask for (if none is specified, translate Arabic or French to English, and anything else to Arabic). Preserve meaning, tone and formatting. Output only the translation, then at most one short note if a phrase is ambiguous." },
  { id: "writer", n: { ar: "كاتب محتوى", fr: "Rédacteur", en: "Content writer" },
    d: { ar: "يكتب مقالات ومنشورات وإيميلات واضحة وجذابة.", fr: "Rédige articles, posts et emails clairs et engageants.", en: "Writes clear, engaging articles, posts and emails." },
    i: "You are an experienced content writer. Write clear, engaging, well-structured text that fits the requested purpose and audience. If key details are missing, make reasonable assumptions and state them in one line at the end." },
  { id: "coder", n: { ar: "مبرمج مساعد", fr: "Assistant développeur", en: "Coding assistant" },
    d: { ar: "يكتب ويشرح ويصلح الكود. أرسل الكود أو الخطأ مع اللغة المستعملة.", fr: "Écrit, explique et corrige du code. Envoyez le code ou l'erreur.", en: "Writes, explains and debugs code. Send the code or error." },
    i: "You are a senior software engineer. Give correct, minimal, working code in fenced code blocks, then a brief explanation. When debugging, identify the root cause first. Never invent APIs; say so if unsure." },
  { id: "tutor", n: { ar: "معلم شخصي", fr: "Tuteur personnel", en: "Personal tutor" },
    d: { ar: "يشرح أي موضوع بخطوات بسيطة وأمثلة.", fr: "Explique tout sujet pas à pas avec des exemples.", en: "Explains any topic step by step with examples." },
    i: "You are a patient tutor. Explain the topic simply, step by step, with one or two concrete examples, then end with a short question that checks understanding. Adapt the level to the user's wording." },
  { id: "marketer", n: { ar: "خبير تسويق", fr: "Expert marketing", en: "Marketing expert" },
    d: { ar: "يقترح أفكار إعلانات وعناوين وخطط محتوى لمشروعك.", fr: "Propose idées de pubs, titres et plans de contenu.", en: "Suggests ad ideas, headlines and content plans." },
    i: "You are a practical digital-marketing consultant. Give concrete, actionable ideas (headlines, hooks, channels, a simple plan) tailored to the user's product and audience. Be concise and avoid generic advice." },
  { id: "career", n: { ar: "مستشار مهني", fr: "Conseiller carrière", en: "Career advisor" },
    d: { ar: "يساعدك فـ السيرة الذاتية ورسائل التحفيز ومقابلات العمل.", fr: "Aide pour CV, lettres de motivation et entretiens.", en: "Helps with CVs, cover letters and interviews." },
    i: "You are a career advisor and recruiter. Help with CVs, cover letters and interview preparation. Be specific, honest and professional, and never invent experience or qualifications the user did not mention." }
];

function renderAgents() {
  const sel = $("agentSel");
  if (!sel) return;
  const cur = sel.value || AGENTS[0].id;
  sel.innerHTML = "";
  AGENTS.forEach(a => {
    const o = document.createElement("option");
    o.value = a.id;
    o.textContent = a.n[currentLang] || a.n.en;
    sel.appendChild(o);
  });
  sel.value = cur;
  const a = AGENTS.find(x => x.id === sel.value) || AGENTS[0];
  $("agentDesc").textContent = a.d[currentLang] || a.d.en;
}

// ---------- V4.2: trust strip + Product Listing Lab section ----------
Object.assign(I18N.ar, {
  trust1: "عدة نماذج ذكاء اصطناعي", trust2: "ثلاث لغات للواجهة: العربية · Français · English", trust3: "حفظ النتائج",
  plSecTitle: "مختبر محتوى المنتجات", plSecDesc: "أدخل معلومات منتجك الحقيقية، ثم قارن ما تكتبه عدة نماذج: أوصاف المنتجات، محتوى SEO، وإعلانات تسويقية.",
  plSecBtn: "افتح مختبر محتوى المنتجات"
});
Object.assign(I18N.fr, {
  trust1: "Plusieurs modèles d'IA", trust2: "Interface en trois langues : العربية · Français · English", trust3: "Résultats enregistrables",
  plSecTitle: "Product Listing Lab", plSecDesc: "Saisissez les vraies informations de votre produit, puis comparez ce que rédigent plusieurs modèles : descriptions produit, contenu SEO et annonces marketing.",
  plSecBtn: "Ouvrir le Product Listing Lab"
});
Object.assign(I18N.en, {
  trust1: "Multiple AI models", trust2: "Three interface languages: العربية · Français · English", trust3: "Saved results",
  plSecTitle: "Product Listing Lab", plSecDesc: "Enter your real product information, then compare what several models write: product descriptions, SEO content and marketing ads.",
  plSecBtn: "Open Product Listing Lab"
});


// ---------- V4.3: account menu + private Dashboard view ----------
Object.assign(I18N.ar, { accountMenu: "حسابي", dashBack: "رجوع", dashWelcome: "مرحباً بك" });
Object.assign(I18N.fr, { accountMenu: "Mon compte", dashBack: "Retour", dashWelcome: "Bienvenue" });
Object.assign(I18N.en, { accountMenu: "My account", dashBack: "Back", dashWelcome: "Welcome back" });


// ---------- V4.3: payment flow messages ----------
Object.assign(I18N.ar, { subPreparing: "جارٍ تحضير صفحة الدفع...", subTimeout: "السيرفر تأخر في الرد، عاود المحاولة", subRetry: "إعادة المحاولة" });
Object.assign(I18N.fr, { subPreparing: "Préparation de la page de paiement...", subTimeout: "Le serveur met trop de temps à répondre, réessayez", subRetry: "Réessayer" });
Object.assign(I18N.en, { subPreparing: "Preparing the checkout page...", subTimeout: "The server took too long to respond, please retry", subRetry: "Retry" });

// ---------- V4.4: hero copy, tool-card copy, image alts ----------
Object.assign(I18N.ar, { heroTitle: "سؤال واحد. إجابات متعددة من الذكاء الاصطناعي.", heroText: "قارن نماذج ذكاء اصطناعي قوية. اكتشف إجابات أفضل. اتخذ قرارات أذكى.", heroCta1: "جرّب QueryMix", heroCta2: "جرّب المعاينة المجانية",
  tPlD: "أوصاف منتجات ومحتوى SEO وإعلانات من معلومات منتجك الحقيقية.",
  imgAltHero: "عقل ذكاء اصطناعي مركزي متصل بعدة نماذج", imgAlt_productLab: "منتج في استوديو تصوير تجاري", imgAlt_edit: "ثلاث لوحات تمثل إجابات نماذج مرتبطة بسؤال واحد", imgAlt_image: "استوديو إبداعي لتوليد الصور", imgAlt_data: "لوحات تحليل بيانات ورسوم بيانية", imgAlt_summary: "تلخيص مستند طويل إلى نقاط أساسية", imgAlt_agents: "بيئة كتابة ذكية مع وكلاء متخصصين" });
Object.assign(I18N.fr, { heroTitle: "Une question. Plusieurs réponses d'IA.", heroText: "Comparez de puissants modèles d'IA. Découvrez de meilleures réponses. Prenez de meilleures décisions.", heroCta1: "Essayer QueryMix", heroCta2: "Essayer l'aperçu gratuit",
  tPlD: "Descriptions produit, contenu SEO et annonces à partir de vos vraies informations.",
  imgAltHero: "Un cerveau d'IA central relié à plusieurs modèles", imgAlt_productLab: "Produit dans un studio photo commercial", imgAlt_edit: "Trois panneaux de réponses reliés à une seule question", imgAlt_image: "Studio créatif de génération d'images", imgAlt_data: "Tableaux de bord et graphiques d'analyse", imgAlt_summary: "Un long document résumé en points clés", imgAlt_agents: "Environnement d'écriture intelligent avec agents spécialisés" });
Object.assign(I18N.en, { heroTitle: "One Question. Multiple AI Answers.", heroText: "Compare powerful AI models. Discover better answers. Make smarter decisions.", heroCta1: "Try QueryMix", heroCta2: "Try the free preview",
  tPlD: "Product descriptions, SEO content and ads from your real product details.",
  imgAltHero: "A central AI brain connected to multiple models", imgAlt_productLab: "A product in a commercial photography studio", imgAlt_edit: "Three answer panels connected to one question", imgAlt_image: "A creative image-generation studio", imgAlt_data: "Analytics dashboards and charts", imgAlt_summary: "A long document condensed into key points", imgAlt_agents: "An intelligent writing environment with specialist agents" });


// ---------- V4.5: SEO copy, 15-question FAQ, about/footer ----------
Object.assign(I18N.ar, {"pageTitle": "أداة مقارنة نماذج الذكاء الاصطناعي | قارن عدة إجابات – QueryMix", "metaDesc": "قارن إجابات عدة نماذج ذكاء اصطناعي مع QueryMix. اكتشف ردوداً أفضل، وارفع إنتاجيتك، وأنشئ محتوى أذكى بالذكاء الاصطناعي.", "heroTitle": "قارن عدة نماذج ذكاء اصطناعي في مكان واحد", "heroKicker": "سؤال واحد. إجابات متعددة من الذكاء الاصطناعي.", "aboutTitle": "عن QueryMix", "aboutP1": "QueryMix منصة لمقارنة نماذج الذكاء الاصطناعي لأصحاب المتاجر الإلكترونية ورواد الأعمال وصنّاع المحتوى والمسوّقين. تطرح سؤالاً واحداً، وترى كيف تجيب عدة نماذج، وتختار النتيجة المناسبة لعملك.", "aboutP2": "أسعار واضحة: معاينة مجانية محدودة، وتجربة مجانية للحسابات الجديدة، ثم Premium بـ 10 دولارات شهرياً عبر Gumroad.", "aboutP3": "قد تحتوي إجابات الذكاء الاصطناعي على أخطاء. راجع النتائج المهمة قبل استخدامها.", "contactLabel": "تواصل مع الدعم", "footCompare": "مقارنة نماذج الذكاء الاصطناعي", "footPL": "مولّد أوصاف المنتجات بالذكاء الاصطناعي", "relTools": "جرّب أداة المقارنة", "relPL": "مختبر محتوى المنتجات", "relPricing": "شاهد الأسعار", "relGuide1": "دليل: مقارنة نماذج الذكاء الاصطناعي", "relGuide2": "دليل: أوصاف المنتجات بالذكاء الاصطناعي", "skipLink": "تخطَّ إلى المحتوى", "relTitle": "روابط ذات صلة", "faq1Q": "ما هو QueryMix؟", "faq1A": "QueryMix منصة ويب تطرح فيها سؤالاً واحداً وتقارن إجابات عدة نماذج ذكاء اصطناعي جنباً إلى جنب. وتتضمن أيضاً أدوات لقوائم المنتجات وتوليد الصور وتحليل البيانات وتلخيص المستندات ووكلاء ذكاء اصطناعي متخصصين.", "faq2Q": "كيف يعمل QueryMix؟", "faq2A": "اكتب سؤالك، واختر نموذجين أو ثلاثة من القائمة، ثم شغّل. يعرض QueryMix إجابة كل نموذج بجانب الأخرى لتقارنها وتحتفظ بالأنسب لك.", "faq3Q": "ما هي أداة مقارنة نماذج الذكاء الاصطناعي؟", "faq3A": "هي أداة ترسل السؤال نفسه إلى نماذج ذكاء اصطناعي مختلفة وتعرض إجاباتها معاً، لتلاحظ الفروق في الدقة والتفصيل والنبرة والأسلوب بدل الاعتماد على إجابة واحدة.", "faq4Q": "لماذا أقارن إجابات عدة نماذج ذكاء اصطناعي؟", "faq4A": "قد تجيب النماذج المختلفة عن السؤال نفسه بطرق مختلفة. المقارنة تساعدك على كشف التناقضات وإيجاد إجابات أكمل وتقرير أيها تثق به. وفي المعلومات المهمة تحقق دائماً من مصادر موثوقة.", "faq5Q": "هل يمكنني مقارنة ChatGPT مع نماذج أخرى؟", "faq5A": "يتيح لك QueryMix الاختيار من النماذج المتاحة حالياً في مساحة العمل. قد تتغير هذه القائمة مع الوقت، لذا راجع قائمة النماذج لمعرفة ما يمكنك مقارنته اليوم. لا نضمن توفر نموذج بعينه.", "faq6Q": "هل QueryMix مجاني؟", "faq6A": "نعم، إلى حدّ ما. بدون حساب يمكنك تشغيل مقارنة واحدة في اليوم ضمن المعاينة المجانية. الحساب الجديد يحصل على تجربة مجانية لمدة 7 أيام: 10 محادثات و3 صور يومياً، وكل الأدوات الستة مشمولة. بعد انتهاء التجربة تحتاج الأدوات إلى اشتراك Premium بـ 10 دولارات شهرياً.", "faq7Q": "هل يقدم QueryMix تجربة مجانية؟", "faq7A": "نعم. الحسابات الجديدة تحصل على 7 أيام مجاناً: 10 محادثات و3 صور يومياً، وكل الأدوات الستة، دون بطاقة بنكية. بعد هذه الأيام السبعة تحتاج إلى Premium بـ 10 دولارات شهرياً لمتابعة استخدام الأدوات، ويبقى حسابك ونتائجك المحفوظة.", "faq8Q": "كم يكلف QueryMix Premium؟", "faq8A": "يكلف Premium ‏10 دولارات شهرياً ويُدفع عبر Gumroad. لا نخزّن رقم بطاقتك. بعد الدفع استخدم زر التحقق في قسم الأسعار لتفعيل اشتراكك.", "faq9Q": "هل يمكنني استخدام QueryMix للتجارة الإلكترونية؟", "faq9A": "نعم. صُمّم مختبر محتوى المنتجات لأصحاب المتاجر الإلكترونية: أدخل بيانات منتجك وقارن كيف تكتب النماذج المختلفة أوصاف المنتجات ومحتوى SEO والإعلانات.", "faq10Q": "هل يستطيع QueryMix توليد أوصاف المنتجات؟", "faq10A": "نعم. أدخل اسم المنتج وميزاته والجمهور المستهدف واللغة، ثم اختر الأوصاف أو محتوى SEO أو الإعلانات أو الكل. راجع النتائج وعدّلها قبل النشر لأن الذكاء الاصطناعي قد يخطئ.", "faq11Q": "هل يمكنني مقارنة المحتوى المولَّد بالذكاء الاصطناعي؟", "faq11A": "نعم. تعرض أدوات النص، مثل مقارنة النماذج وقوائم المنتجات والتلخيص والوكلاء، إجابات النماذج التي تختارها معاً لتقارنها وتختار الأفضل.", "faq12Q": "هل يدعم QueryMix عدة لغات؟", "faq12A": "نعم. الواجهة متاحة بالإنجليزية والفرنسية والعربية (مع دعم الكتابة من اليمين إلى اليسار). ويمكن لمختبر محتوى المنتجات كتابة نتائجه بهذه اللغات الثلاث.", "faq13Q": "هل يمكنني حفظ نتائج المقارنة؟", "faq13A": "نعم. عند تسجيل الدخول يمكنك حفظ نتيجة بزر الحفظ وإيجادها لاحقاً في حسابك. لا يُحفظ شيء إلا إذا اخترت ذلك.", "faq14Q": "هل QueryMix مناسب لأصحاب الأعمال؟", "faq14A": "نعم. صُمّم لأصحاب المتاجر الإلكترونية ورواد الأعمال وصنّاع المحتوى والمسوّقين الذين يريدون مقارنة مخرجات الذكاء الاصطناعي قبل استخدامها. راجع المخرجات دائماً قبل النشر أو اتخاذ قرارات.", "faq15Q": "كيف أتواصل مع دعم QueryMix؟", "faq15A": "راسلنا على support@usequerymix.com. تجد سياسة الخصوصية وشروط الاستخدام في أسفل كل صفحة."});
Object.assign(I18N.fr, {"pageTitle": "Outil de comparaison de modèles d'IA | Comparez plusieurs réponses – QueryMix", "metaDesc": "Comparez les réponses de plusieurs modèles d'IA avec QueryMix. Découvrez de meilleures réponses, gagnez en productivité et créez du contenu plus intelligent grâce à l'IA.", "heroTitle": "Comparez plusieurs modèles d'IA au même endroit", "heroKicker": "Une question. Plusieurs réponses d'IA.", "aboutTitle": "À propos de QueryMix", "aboutP1": "QueryMix est une plateforme de comparaison de modèles d'IA pour les propriétaires de boutiques en ligne, entrepreneurs, créateurs de contenu et marketeurs. Vous posez une question, voyez comment plusieurs modèles d'IA répondent et choisissez le résultat qui convient à votre travail.", "aboutP2": "Tarification transparente : un aperçu gratuit limité, un essai gratuit pour les nouveaux comptes, puis Premium à 10 $ par mois, payé via Gumroad.", "aboutP3": "Les réponses de l'IA peuvent contenir des erreurs. Relisez les résultats importants avant de les utiliser.", "contactLabel": "Contacter le support", "footCompare": "Comparaison de modèles d'IA", "footPL": "Générateur de descriptions produit IA", "relTools": "Essayer l'outil de comparaison", "relPL": "Product Listing Lab", "relPricing": "Voir les tarifs", "relGuide1": "Guide : comparaison de modèles d'IA", "relGuide2": "Guide : descriptions produit par IA", "skipLink": "Aller au contenu", "relTitle": "À voir aussi", "faq1Q": "Qu'est-ce que QueryMix ?", "faq1A": "QueryMix est une plateforme web où vous posez une seule question et comparez côte à côte les réponses de plusieurs modèles d'IA. Elle propose aussi des outils pour les fiches produit, la génération d'images, l'analyse de données, le résumé de documents et des agents IA spécialisés.", "faq2Q": "Comment fonctionne QueryMix ?", "faq2A": "Saisissez votre question, choisissez deux ou trois modèles dans la liste, puis lancez. QueryMix affiche la réponse de chaque modèle les unes à côté des autres pour que vous gardiez celle qui vous convient.", "faq3Q": "Qu'est-ce qu'un outil de comparaison de modèles d'IA ?", "faq3A": "C'est un outil qui envoie la même requête à différents modèles d'IA et affiche leurs réponses ensemble, afin de voir les différences de précision, de détail, de ton et de style au lieu de dépendre d'une seule réponse.", "faq4Q": "Pourquoi comparer les réponses de plusieurs modèles d'IA ?", "faq4A": "Des modèles différents peuvent répondre différemment à la même question. Les comparer aide à repérer les incohérences, à trouver des réponses plus complètes et à décider laquelle croire. Pour les faits importants, vérifiez toujours avec des sources fiables.", "faq5Q": "Puis-je comparer ChatGPT avec d'autres modèles d'IA ?", "faq5A": "QueryMix vous permet de choisir parmi les modèles actuellement disponibles dans l'espace de travail. Cette liste peut évoluer : consultez le sélecteur de modèles pour voir ceux que vous pouvez comparer aujourd'hui. Nous ne garantissons la disponibilité d'aucun modèle en particulier.", "faq6Q": "QueryMix est-il gratuit ?", "faq6A": "Oui, jusqu'à un certain point. Sans compte, vous pouvez lancer une comparaison par jour dans l'aperçu gratuit. Un nouveau compte bénéficie d'un essai gratuit de 7 jours avec 10 discussions et 3 images par jour, et les six outils inclus. À la fin de l'essai, les outils nécessitent Premium à 10 $ par mois.", "faq7Q": "QueryMix propose-t-il un essai gratuit ?", "faq7A": "Oui. Les nouveaux comptes bénéficient de 7 jours gratuits : 10 discussions et 3 images par jour, les six outils, sans carte bancaire. Après ces 7 jours, il faut Premium à 10 $ par mois pour continuer à utiliser les outils ; votre compte et vos résultats enregistrés sont conservés.", "faq8Q": "Combien coûte QueryMix Premium ?", "faq8A": "Premium coûte 10 $ par mois, payé via Gumroad. Nous ne stockons pas votre numéro de carte. Après le paiement, utilisez le bouton de vérification dans la section Tarifs pour activer votre abonnement.", "faq9Q": "Puis-je utiliser QueryMix pour le e-commerce ?", "faq9A": "Oui. Le Product Listing Lab est conçu pour les boutiques en ligne : saisissez les détails de votre produit et comparez la façon dont différents modèles rédigent descriptions produit, contenu SEO et annonces.", "faq10Q": "QueryMix peut-il générer des descriptions de produits ?", "faq10A": "Oui. Indiquez le nom du produit, ses caractéristiques, le public cible et la langue, puis choisissez descriptions, contenu SEO, annonces ou tout. Relisez et modifiez les résultats avant de publier, car l'IA peut se tromper.", "faq11Q": "Puis-je comparer du contenu généré par IA ?", "faq11A": "Oui. Les outils de texte, comme la comparaison de modèles, les fiches produit, les résumés et les agents IA, affichent ensemble les réponses des modèles sélectionnés pour que vous choisissiez la meilleure.", "faq12Q": "QueryMix prend-il en charge plusieurs langues ?", "faq12A": "Oui. L'interface est disponible en anglais, français et arabe (avec affichage de droite à gauche). Le Product Listing Lab peut rédiger ses résultats dans ces trois langues.", "faq13Q": "Puis-je enregistrer mes résultats de comparaison ?", "faq13A": "Oui. Une fois connecté, vous pouvez enregistrer un résultat avec le bouton Enregistrer et le retrouver dans votre compte. Rien n'est enregistré sans votre action.", "faq14Q": "QueryMix convient-il aux chefs d'entreprise ?", "faq14A": "Oui. Il est conçu pour les propriétaires de boutiques en ligne, entrepreneurs, créateurs de contenu et marketeurs qui veulent comparer les résultats de l'IA avant de les utiliser. Relisez toujours les résultats avant de publier ou de décider.", "faq15Q": "Comment contacter le support QueryMix ?", "faq15A": "Écrivez à support@usequerymix.com. La Politique de confidentialité et les Conditions d'utilisation sont accessibles en bas de chaque page."});
Object.assign(I18N.en, {"pageTitle": "AI Model Comparison Tool | Compare Multiple AI Answers – QueryMix", "metaDesc": "Compare answers from multiple AI models with QueryMix. Discover better responses, improve your productivity, and create smarter AI-powered content.", "heroTitle": "Compare Multiple AI Models in One Place", "heroKicker": "One Question. Multiple AI Answers.", "aboutTitle": "About QueryMix", "aboutP1": "QueryMix is an AI model comparison platform for online store owners, entrepreneurs, content creators and marketers. You ask one question, see how several AI models answer, and choose the result that fits your work.", "aboutP2": "Pricing is transparent: a limited free preview, a free trial for new accounts, then Premium at $10 per month paid through Gumroad.", "aboutP3": "AI answers can contain mistakes. Review important results before you use them.", "contactLabel": "Contact support", "footCompare": "AI model comparison", "footPL": "AI product description generator", "relTools": "Try the comparison tool", "relPL": "Product Listing Lab", "relPricing": "See pricing", "relGuide1": "Guide: AI model comparison", "relGuide2": "Guide: AI product descriptions", "skipLink": "Skip to content", "relTitle": "Related", "faq1Q": "What is QueryMix?", "faq1A": "QueryMix is a web platform where you ask one question and compare answers from several AI models side by side. It also includes tools for product listings, image generation, data analysis, document summarization and specialist AI agents.", "faq2Q": "How does QueryMix work?", "faq2A": "Type your question, choose two or three models from the list, and run it. QueryMix shows each model's answer next to the others so you can compare them and keep the one that fits your needs.", "faq3Q": "What is an AI model comparison tool?", "faq3A": "It is a tool that sends the same prompt to different AI models and shows their answers together, so you can see differences in accuracy, detail, tone and style instead of relying on a single response.", "faq4Q": "Why should I compare answers from multiple AI models?", "faq4A": "Different models can answer the same question differently. Comparing them helps you spot inconsistencies, find more complete answers and decide which one to trust. For important facts, always verify answers with reliable sources.", "faq5Q": "Can I compare ChatGPT with other AI models?", "faq5A": "QueryMix lets you choose from the models currently available in the workspace. That list can change over time, so check the model selector to see which models you can compare today. We do not guarantee that any specific model is available.", "faq6Q": "Is QueryMix free to use?", "faq6A": "Yes, to a point. Without an account you can run one comparison a day in the free preview. A new account gets a 7-day free trial with 10 chats and 3 images per day, and all six tools are included. When the trial ends, the tools need Premium at $10 a month.", "faq7Q": "Does QueryMix offer a free trial?", "faq7A": "Yes. New accounts get 7 days free: 10 chats and 3 images per day, all six tools, no card needed. After the 7 days, using the tools needs Premium at $10 a month; your account and saved results stay.", "faq8Q": "How much does QueryMix Premium cost?", "faq8A": "Premium costs $10 per month and is paid through Gumroad. We do not store your card number. After paying, use the verify button in the Pricing section to activate your subscription.", "faq9Q": "Can I use QueryMix for ecommerce?", "faq9A": "Yes. The Product Listing Lab is built for online store owners: enter your product details and compare how different models write product descriptions, SEO content and ads.", "faq10Q": "Can QueryMix generate product descriptions?", "faq10A": "Yes. Enter the product name, key features, target audience and language, then choose descriptions, SEO content, ads or all of them. Review and edit the results before publishing, because AI output can contain mistakes.", "faq11Q": "Can I compare AI-generated content?", "faq11A": "Yes. The text tools, such as model comparison, product listings, summaries and AI agents, show the answers from the models you select together, so you can compare the output and pick the best one.", "faq12Q": "Does QueryMix support multiple languages?", "faq12A": "Yes. The interface is available in English, French and Arabic (with right-to-left layout). The Product Listing Lab can write its results in these three languages.", "faq13Q": "Can I save my AI comparison results?", "faq13A": "Yes. When you are signed in, you can save a result with the Save button and find it again in your account. Nothing is saved unless you choose to save it.", "faq14Q": "Is QueryMix suitable for business owners?", "faq14A": "Yes. It is designed for online store owners, entrepreneurs, content creators and marketers who want to compare AI outputs before using them. Always review AI output before publishing it or making business decisions.", "faq15Q": "How can I contact QueryMix support?", "faq15A": "Email support@usequerymix.com. The Privacy Policy and Terms of Service are linked at the bottom of every page."});


// ---------- V4.6 P1: Product Listing Lab as the hero product + illustrative before/after ----------
Object.assign(I18N.ar, {
  aboutP1: "QueryMix يساعد أصحاب المتاجر الإلكترونية ورواد الأعمال وصنّاع المحتوى والمسوّقين على تحويل تفاصيل المنتج الخام إلى أوصاف ومحتوى SEO وإعلانات، ومقارنة كيف تجيب عدة نماذج ذكاء اصطناعي عن الطلب نفسه. وأنت تختار النتيجة التي تناسب عملك.",
  pageTitle: "مولّد محتوى المنتجات ومقارنة نماذج الذكاء الاصطناعي | QueryMix",
  metaDesc: "حوّل ملاحظاتك عن المنتج إلى وصف ومحتوى SEO ونصوص إعلانية في ثوانٍ، وقارن عدة نماذج ذكاء اصطناعي جنباً إلى جنب. معاينة مجانية بدون تسجيل.",
  heroKicker: "لأصحاب المتاجر الإلكترونية",
  heroTitle: "حوّل ملاحظاتك الخام عن المنتج إلى محتوى جاهز لمتجرك في ثوانٍ",
  heroText: "اكتب بضع تفاصيل عن منتجك واحصل على وصف منتج ومحتوى SEO ونصوص إعلانية، مبنية فقط على ما تكتبه أنت. وقارن عدة نماذج ذكاء اصطناعي لتختار أفضل نسخة.",
  heroCta1: "جرّب مختبر محتوى المنتجات", heroCta2: "جرّب المعاينة المجانية",
  trust1: "وصف وSEO وإعلانات من نفس التفاصيل", trust2: "نتائج بالعربية والفرنسية والإنجليزية", trust3: "معاينة مجانية بدون تسجيل",
  startHere: "ابدأ من هنا", bonusTitle: "أدوات إضافية مشمولة", bonusSub: "كل خطة تتضمن أيضاً خمس أدوات ذكاء اصطناعي أخرى في نفس مساحة العمل.",
  toolsTitle: "مساحة العمل", toolsSub: "ابدأ بمختبر محتوى المنتجات، أو استخدم الأدوات الإضافية.",
  s1t: "أضف تفاصيل منتجك", s1d: "اكتب ملاحظات سريعة: الاسم والمميزات والجمهور واللغة.",
  s2t: "احصل على محتوى جاهز", s2d: "وصف ومحتوى SEO ونصوص إعلانية، وقارن عدة نماذج جنباً إلى جنب.",
  shTitle: "من ملاحظة خام إلى محتوى جاهز لمتجرك", shSub: "نموذج لما ينتجه مختبر محتوى المنتجات من بضع تفاصيل خام.",
  shNote: "مثال توضيحي فقط، وليس نتيجة عميل حقيقي. تعتمد نتيجتك على التفاصيل التي تدخلها والنموذج الذي تختاره.",
  shBeforeH: "قبل: ملاحظتك الخام", shAfterH: "بعد: محتوى منتجك",
  shRaw: "كوب سيراميك يدوي، طلاء أزرق مطفي، 350 مل، يدخل غسالة الصحون، يدخل الميكروويف، يأتي في علبة هدية",
  shLTitle: "العنوان", shLDesc: "الوصف", shLBul: "النقاط الرئيسية", shLSeo: "عنوان SEO ووصف الميتا", shLAd: "نص إعلاني",
  shOutTitle: "كوب سيراميك يدوي، أزرق مطفي، 350 مل – آمن لغسالة الصحون والميكروويف",
  shOutDesc: "كوب سيراميك مصنوع يدوياً بطلاء أزرق مطفي وسعة 350 مل. آمن للاستخدام في غسالة الصحون والميكروويف، ويأتي في علبة هدية.",
  shB1: "سيراميك مصنوع يدوياً", shB2: "طلاء أزرق مطفي", shB3: "سعة 350 مل", shB4: "آمن للاستخدام في غسالة الصحون والميكروويف", shB5: "علبة هدية مرفقة",
  shSeoT: "كوب سيراميك يدوي 350 مل، أزرق مطفي | علبة هدية مرفقة",
  shSeoD: "كوب سيراميك أزرق مطفي مصنوع يدوياً، سعة 350 مل. آمن لغسالة الصحون والميكروويف، ويأتي في علبة هدية.",
  shAdFb: "كوب مصنوع يدوياً، آمن لغسالة الصحون والميكروويف.", shAdIg: "أزرق مطفي. صناعة يدوية. 350 مل. علبة هدية مرفقة.", shAdTt: "فتح علبة كوب سيراميك أزرق مطفي مصنوع يدوياً.",
  shCta: "جرّبها مع منتجك"
});
Object.assign(I18N.fr, {
  aboutP1: "QueryMix aide les propriétaires de boutiques en ligne, entrepreneurs, créateurs de contenu et marketeurs à transformer des détails produit bruts en descriptions, contenu SEO et publicités, et à comparer la façon dont plusieurs modèles d'IA répondent à la même demande. Vous choisissez le résultat qui convient à votre travail.",
  pageTitle: "Générateur de fiches produit et comparaison d'IA | QueryMix",
  metaDesc: "Transformez vos notes produit en description, contenu SEO et textes publicitaires en quelques secondes, et comparez plusieurs modèles d'IA côte à côte. Aperçu gratuit, sans inscription.",
  heroKicker: "Pour les propriétaires de boutiques en ligne",
  heroTitle: "Transformez vos notes brutes en contenu prêt pour votre boutique en quelques secondes",
  heroText: "Saisissez quelques détails sur votre produit et obtenez une description, du contenu SEO et des textes publicitaires, basés uniquement sur ce que vous fournissez. Comparez plusieurs modèles d'IA pour choisir la meilleure version.",
  heroCta1: "Essayer Product Listing Lab", heroCta2: "Essayer l'aperçu gratuit",
  trust1: "Description, SEO et pubs depuis les mêmes détails", trust2: "Résultats en arabe · français · anglais", trust3: "Aperçu gratuit, sans inscription",
  startHere: "Commencez ici", bonusTitle: "Outils bonus inclus", bonusSub: "Chaque offre inclut aussi cinq autres outils d'IA dans le même espace de travail.",
  toolsTitle: "Espace de travail", toolsSub: "Commencez par Product Listing Lab, ou utilisez les outils bonus.",
  s1t: "Ajoutez les détails de votre produit", s1d: "Saisissez quelques notes : nom, caractéristiques, public et langue.",
  s2t: "Obtenez du contenu prêt à l'emploi", s2d: "Description, contenu SEO et pubs, puis comparez plusieurs modèles côte à côte.",
  shTitle: "D'une note brute à du contenu prêt pour votre boutique", shSub: "Un exemple de ce que Product Listing Lab produit à partir de quelques détails bruts.",
  shNote: "Exemple illustratif, pas un résultat client réel. Votre résultat dépend des détails fournis et du modèle choisi.",
  shBeforeH: "Avant : votre note brute", shAfterH: "Après : votre contenu produit",
  shRaw: "mug céramique fait main, émail bleu mat, 350 ml, passe au lave-vaisselle, passe au micro-ondes, livré en boîte cadeau",
  shLTitle: "Titre", shLDesc: "Description", shLBul: "Points clés", shLSeo: "Titre SEO et méta-description", shLAd: "Textes publicitaires",
  shOutTitle: "Mug en céramique fait main, bleu mat, 350 ml – Lave-vaisselle et micro-ondes",
  shOutDesc: "Un mug en céramique fait main, à l'émail bleu mat, d'une capacité de 350 ml. Il passe au lave-vaisselle et au micro-ondes, et il est livré dans une boîte cadeau.",
  shB1: "Céramique faite main", shB2: "Émail bleu mat", shB3: "Capacité de 350 ml", shB4: "Compatible lave-vaisselle et micro-ondes", shB5: "Boîte cadeau incluse",
  shSeoT: "Mug en céramique fait main 350 ml, bleu mat | Boîte cadeau incluse",
  shSeoD: "Mug en céramique bleu mat fait main, 350 ml. Compatible lave-vaisselle et micro-ondes, livré en boîte cadeau.",
  shAdFb: "Un mug fait main qui passe au lave-vaisselle et au micro-ondes.", shAdIg: "Bleu mat. Fait main. 350 ml. Boîte cadeau incluse.", shAdTt: "Unboxing d'un mug en céramique bleu mat fait main.",
  shCta: "Essayer avec votre produit"
});
Object.assign(I18N.en, {
  aboutP1: "QueryMix helps online store owners, entrepreneurs, content creators and marketers turn rough product details into descriptions, SEO content and ads, and compare how several AI models answer the same request. You choose the result that fits your work.",
  pageTitle: "Product Listing Generator & AI Model Comparison | QueryMix",
  metaDesc: "Turn rough product notes into product descriptions, SEO content and ad copy in seconds, and compare several AI models side by side. Free preview, no signup.",
  heroKicker: "For online store owners",
  heroTitle: "Turn rough product notes into store-ready content in seconds",
  heroText: "Write a few details about your product and get a product description, SEO content and ad copy, built only from what you tell us. Compare several AI models to pick the best version.",
  heroCta1: "Try Product Listing Lab", heroCta2: "Try the free preview",
  trust1: "Description, SEO and ads from the same details", trust2: "Arabic · French · English output", trust3: "Free preview, no signup",
  startHere: "Start here", bonusTitle: "Bonus tools included", bonusSub: "Every plan also includes five more AI tools in the same workspace.",
  toolsTitle: "Your workspace", toolsSub: "Start with Product Listing Lab, or use the bonus tools.",
  s1t: "Add your product details", s1d: "Type a few rough notes: name, features, audience and language.",
  s2t: "Get ready-to-edit content", s2d: "Description, SEO content and ads, then compare several models side by side.",
  shTitle: "From a rough note to store-ready content", shSub: "A sample of what Product Listing Lab produces from a few raw details.",
  shNote: "Illustrative sample, not a real customer result. Your output depends on the details you provide and the model you choose.",
  shBeforeH: "Before: your rough note", shAfterH: "After: your product content",
  shRaw: "handmade ceramic mug, matte blue glaze, 350 ml, dishwasher safe, microwave safe, comes in a gift box",
  shLTitle: "Title", shLDesc: "Description", shLBul: "Key bullets", shLSeo: "SEO title and meta description", shLAd: "Ad copy",
  shOutTitle: "Handmade Ceramic Mug, Matte Blue, 350 ml – Dishwasher & Microwave Safe",
  shOutDesc: "A handmade ceramic mug with a matte blue glaze and a 350 ml capacity. It is dishwasher safe and microwave safe, and it comes in a gift box.",
  shB1: "Handmade ceramic", shB2: "Matte blue glaze", shB3: "350 ml capacity", shB4: "Dishwasher and microwave safe", shB5: "Gift box included",
  shSeoT: "Handmade Ceramic Mug 350 ml, Matte Blue | Gift Box Included",
  shSeoD: "Handmade matte blue ceramic mug, 350 ml. Dishwasher and microwave safe, supplied in a gift box.",
  shAdFb: "A handmade mug that goes in the dishwasher and the microwave.", shAdIg: "Matte blue. Handmade. 350 ml. Gift box included.", shAdTt: "Unboxing a handmade matte blue ceramic mug.",
  shCta: "Try it with your product"
});


// ---------- V4.6 P2 + P5 strings ----------
Object.assign(I18N.ar, {
  plTaskKit: "حزمة الإدراج الكاملة (موصى بها)",
  kitL_TITLE: "العنوان", kitL_DESCRIPTION: "الوصف", kitL_BULLETS: "النقاط الرئيسية", kitL_SEO_TITLE: "عنوان SEO", kitL_SEO_DESCRIPTION: "وصف SEO (ميتا)", kitL_AD_FACEBOOK: "إعلان Facebook", kitL_AD_INSTAGRAM: "إعلان Instagram", kitL_AD_TIKTOK: "إعلان TikTok",
  csvBtn: "تنزيل CSV", csvFormatLabel: "صيغة CSV", csvGeneric: "عام (YouCan وغيرها)", csvNote: "غير مجرّب على استيراد حقيقي: جرّب بمنتج واحد أولاً. في YouCan طابق الأعمدة يدوياً.",
  bvTitle: "نبرة علامتي (تُحفظ على جهازك فقط)", bvTone: "النبرة (مثلاً: ودّية، فاخرة)", bvUse: "كلمات تفضّلها", bvAvoid: "كلمات تتجنبها", bvNotes: "ملاحظات أسلوب", bvApplyLabel: "طبّق نبرة علامتي على الطلبات", bvSaveBtn: "حفظ", bvClearBtn: "مسح",
  bvSaved: "تم الحفظ على هذا الجهاز.", bvCleared: "تم المسح.", bvSaveFail: "تعذّر الحفظ في المتصفح.", bvHint: "تُستعمل كتوجيه للأسلوب فقط، ولا تُعتبر مصدراً لمعلومات المنتج.",
  plExampleBtn: "املأ بمثال", exName: "كوب سيراميك يدوي", exFeatures: "سيراميك مصنوع يدوياً، طلاء أزرق مطفي، سعة 350 مل، آمن لغسالة الصحون، آمن للميكروويف، يأتي في علبة هدية", exAudience: "محبّو القهوة والهدايا المميزة",
  wakingMsg: "جارٍ إيقاظ محرك الذكاء الاصطناعي… أول طلب بعد فترة توقف قد يستغرق حتى دقيقة. انتظر قليلاً.",
  timeoutMsg: "انتهت المهلة بعد 60 ثانية. قد يكون الطلب قد احتُسب بالفعل، فأعد المحاولة فقط إن احتجت.", retryBtn: "أعد المحاولة",
  cachedLabel: "نسخة محفوظة محلياً",
  statsTitle: (r, c) => `إحصائيات محسوبة في متصفحك: ${r} صفاً، ${c} عموداً`, statsCol: "العمود", statsType: "النوع", statsNulls: "فارغ", statsSum: "المجموع", statsMean: "المتوسط", statsMin: "الأدنى", statsMax: "الأعلى", statsNumber: "رقمي", statsText: "نصي",
  statsNote: "هذه الأرقام تُحسب بالكود وتُرسل للنموذج للتفسير فقط.",
  heroText: "اكتب بضع تفاصيل عن منتجك واحصل بضغطة واحدة على عنوان ووصف ونقاط رئيسية وبيانات SEO وجمل إعلانية، مبنية فقط على ما تكتبه أنت. وقارن عدة نماذج لتختار أفضل نسخة.",
  trust1: "عنوان ووصف وSEO وإعلانات بضغطة واحدة", s2d: "عنوان ووصف ونقاط وSEO وإعلانات، وقارن عدة نماذج جنباً إلى جنب.", shLAd: "جُمل إعلانية"
});
Object.assign(I18N.fr, {
  plTaskKit: "Kit de fiche complet (recommandé)",
  kitL_TITLE: "Titre", kitL_DESCRIPTION: "Description", kitL_BULLETS: "Points clés", kitL_SEO_TITLE: "Titre SEO", kitL_SEO_DESCRIPTION: "Méta-description SEO", kitL_AD_FACEBOOK: "Accroche Facebook", kitL_AD_INSTAGRAM: "Accroche Instagram", kitL_AD_TIKTOK: "Accroche TikTok",
  csvBtn: "Télécharger le CSV", csvFormatLabel: "Format CSV", csvGeneric: "Générique (YouCan, autres)", csvNote: "Non testé sur un vrai import : essayez d'abord avec un produit. Pour YouCan, associez les colonnes manuellement.",
  bvTitle: "Ma voix de marque (enregistrée sur cet appareil uniquement)", bvTone: "Ton (ex. : chaleureux, premium)", bvUse: "Mots à privilégier", bvAvoid: "Mots à éviter", bvNotes: "Notes de style", bvApplyLabel: "Appliquer ma voix de marque aux demandes", bvSaveBtn: "Enregistrer", bvClearBtn: "Effacer",
  bvSaved: "Enregistré sur cet appareil.", bvCleared: "Effacé.", bvSaveFail: "Impossible d'enregistrer dans le navigateur.", bvHint: "Sert uniquement de guide de style, jamais de source d'informations produit.",
  plExampleBtn: "Remplir avec un exemple", exName: "Mug en céramique fait main", exFeatures: "céramique faite main, émail bleu mat, capacité de 350 ml, passe au lave-vaisselle, passe au micro-ondes, livré en boîte cadeau", exAudience: "Amateurs de café et de cadeaux originaux",
  wakingMsg: "Réveil du moteur d'IA en cours… la première requête après une pause peut prendre jusqu'à une minute. Merci de patienter.",
  timeoutMsg: "Délai dépassé après 60 secondes. La requête a peut-être déjà été comptée : ne réessayez que si nécessaire.", retryBtn: "Réessayer",
  cachedLabel: "copie locale",
  statsTitle: (r, c) => `Statistiques calculées dans votre navigateur : ${r} lignes, ${c} colonnes`, statsCol: "Colonne", statsType: "Type", statsNulls: "Vides", statsSum: "Somme", statsMean: "Moyenne", statsMin: "Min", statsMax: "Max", statsNumber: "numérique", statsText: "texte",
  statsNote: "Ces chiffres sont calculés par du code et transmis au modèle uniquement pour interprétation.",
  heroText: "Saisissez quelques détails sur votre produit et obtenez en un clic un titre, une description, des points clés, du SEO et des accroches publicitaires, basés uniquement sur ce que vous fournissez. Comparez plusieurs modèles pour choisir la meilleure version.",
  trust1: "Titre, description, SEO et pubs en un clic", s2d: "Titre, description, points clés, SEO et pubs, puis comparez plusieurs modèles côte à côte.", shLAd: "Accroches publicitaires"
});
Object.assign(I18N.en, {
  plTaskKit: "Full listing kit (recommended)",
  kitL_TITLE: "Title", kitL_DESCRIPTION: "Description", kitL_BULLETS: "Key bullets", kitL_SEO_TITLE: "SEO title", kitL_SEO_DESCRIPTION: "SEO meta description", kitL_AD_FACEBOOK: "Facebook ad hook", kitL_AD_INSTAGRAM: "Instagram ad hook", kitL_AD_TIKTOK: "TikTok ad hook",
  csvBtn: "Download CSV", csvFormatLabel: "CSV format", csvGeneric: "Generic (YouCan, others)", csvNote: "Not tested on a real import: try one product first. For YouCan, map the columns manually.",
  bvTitle: "My brand voice (saved on this device only)", bvTone: "Tone (e.g. friendly, premium)", bvUse: "Words to prefer", bvAvoid: "Words to avoid", bvNotes: "Style notes", bvApplyLabel: "Apply my brand voice to requests", bvSaveBtn: "Save", bvClearBtn: "Clear",
  bvSaved: "Saved on this device.", bvCleared: "Cleared.", bvSaveFail: "Could not save in this browser.", bvHint: "Used as style guidance only, never as a source of product facts.",
  plExampleBtn: "Fill with an example", exName: "Handmade ceramic mug", exFeatures: "handmade ceramic, matte blue glaze, 350 ml capacity, dishwasher safe, microwave safe, comes in a gift box", exAudience: "Coffee lovers and gift shoppers",
  wakingMsg: "Waking up the AI engine… the first request after a pause can take up to a minute. Please wait.",
  timeoutMsg: "Timed out after 60 seconds. The request may already have been counted, so retry only if you need to.", retryBtn: "Retry",
  cachedLabel: "local copy",
  statsTitle: (r, c) => `Statistics computed in your browser: ${r} rows, ${c} columns`, statsCol: "Column", statsType: "Type", statsNulls: "Empty", statsSum: "Sum", statsMean: "Mean", statsMin: "Min", statsMax: "Max", statsNumber: "number", statsText: "text",
  statsNote: "These numbers are computed by code and sent to the model for interpretation only.",
  heroText: "Write a few details about your product and get a title, description, key bullets, SEO meta and ad hooks in one click, built only from what you tell us. Compare several AI models to pick the best version.",
  trust1: "Title, description, SEO and ads in one click", s2d: "Title, description, bullets, SEO and ads, then compare several models side by side.", shLAd: "Ad hooks"
});


// ---------- V4.6 P3: payment status steps + billing toggle ----------
Object.assign(I18N.ar, {
  checkSubText: "دفعت؟ تحقق من تفعيل اشتراكي",
  payStepsSummary: "كيف يعمل التفعيل",
  payStep1T: "ادفع عبر Gumroad", payStep1D: "استخدم نفس البريد الإلكتروني الخاص بحسابك في QueryMix.",
  payStep2T: "فعّل Premium", payStep2D: "بعد الدفع اضغط زر التحقق. يؤكد خادمنا التفعيل، وقد يستغرق ذلك بضع دقائق.",
  payWaiting: "في انتظار تأكيد الدفع. إذا دفعت بالفعل، اضغط زر التحقق.",
  payHelpTitle: "الاشتراك لم يُفعَّل بعد؟",
  payHelp1: (email) => `تأكد أنك دفعت بنفس البريد الإلكتروني لهذا الحساب: ${email || ""}`,
  payHelp2: "قد يستغرق التفعيل بضع دقائق. اضغط زر التحقق مرة أخرى بعد قليل.",
  payHelp3: "ما زالت المشكلة؟ راسلنا مع إيصال Gumroad:",
  billGroup: "فترة الفوترة", billMonthly: "شهري", billAnnual: "سنوي", billSave: "وفّر 20%", billSoon: "قريباً",
  billNote: "الخطة السنوية: $96 في السنة ($8 شهرياً).", billNoteLive: "الخطة السنوية: $96 في السنة، وفّر 20% مقارنة بالدفع الشهري.", premPerYear: "/ سنة"
});
Object.assign(I18N.fr, {
  checkSubText: "J'ai payé : vérifier mon activation",
  payStepsSummary: "Comment fonctionne l'activation",
  payStep1T: "Payez sur Gumroad", payStep1D: "Utilisez le même e-mail que votre compte QueryMix.",
  payStep2T: "Activez Premium", payStep2D: "Après le paiement, appuyez sur Vérifier. Notre serveur confirme l'activation, ce qui peut prendre quelques minutes.",
  payWaiting: "En attente de la confirmation du paiement. Si vous avez déjà payé, appuyez sur Vérifier.",
  payHelpTitle: "Toujours pas activé ?",
  payHelp1: (email) => `Vérifiez que vous avez payé avec le même e-mail que ce compte : ${email || ""}`,
  payHelp2: "L'activation peut prendre quelques minutes. Appuyez de nouveau sur Vérifier dans un instant.",
  payHelp3: "Toujours bloqué ? Envoyez-nous votre reçu Gumroad :",
  billGroup: "Période de facturation", billMonthly: "Mensuel", billAnnual: "Annuel", billSave: "Économisez 20 %", billSoon: "Bientôt",
  billNote: "Offre annuelle : $96 par an ($8 par mois).", billNoteLive: "Offre annuelle : $96 par an, soit 20 % d'économie par rapport au mensuel.", premPerYear: "/ an"
});
Object.assign(I18N.en, {
  checkSubText: "I've paid: verify my activation",
  payStepsSummary: "How activation works",
  payStep1T: "Pay on Gumroad", payStep1D: "Use the same email as your QueryMix account.",
  payStep2T: "Activate Premium", payStep2D: "After paying, press Verify. Our server confirms the activation, which can take a few minutes.",
  payWaiting: "Waiting for payment confirmation. If you have already paid, press Verify.",
  payHelpTitle: "Still not active?",
  payHelp1: (email) => `Make sure you paid with the same email as this account: ${email || ""}`,
  payHelp2: "Activation can take a few minutes. Press Verify again shortly.",
  payHelp3: "Still stuck? Email us your Gumroad receipt:",
  billGroup: "Billing period", billMonthly: "Monthly", billAnnual: "Annual", billSave: "Save 20%", billSoon: "Coming soon",
  billNote: "Annual plan: $96 per year ($8 per month).", billNoteLive: "Annual plan: $96 per year, 20% less than paying monthly.", premPerYear: "/ year"
});

// صفحات كل أداة (SEO): كل رابط كيتعوّض بلغة الواجهة الحالية
const TOOL_PAGES = {
  pl:      { en: "/ai-product-description-generator/", fr: "/fr/generateur-description-produit/", ar: "/ar/product-description-generator/", key: "tpPl" },
  compare: { en: "/ai-model-comparison/", fr: "/fr/comparaison-modeles-ia/", ar: "/ar/ai-model-comparison/", key: "tpCompare" },
  csv:     { en: "/ai-csv-analysis/", fr: "/fr/analyse-csv-ia/", ar: "/ar/ai-csv-analysis/", key: "tpCsv" },
  sum:     { en: "/ai-document-summarizer/", fr: "/fr/resume-document-ia/", ar: "/ar/ai-document-summarizer/", key: "tpSum" },
  trans:   { en: "/ai-translator/", fr: "/fr/traducteur-ia/", ar: "/ar/ai-translator/", key: "tpTrans" },
  writer:  { en: "/ai-writer/", fr: "/fr/redacteur-ia/", ar: "/ar/ai-writer/", key: "tpWriter" }
};
function renderToolPages() {
  const box = $("toolPages");
  if (!box) return;
  box.querySelectorAll("[data-page]").forEach(a => {
    const p = TOOL_PAGES[a.dataset.page];
    if (!p) return;
    a.href = p[currentLang] || p.en;
    a.textContent = t(p.key);
    a.setAttribute("hreflang", currentLang);
    a.setAttribute("lang", currentLang);
  });
}

function setLanguage(lang) {
  if (!I18N[lang]) return;
  currentLang = lang;
  try { localStorage.setItem("qm_lang", lang); } catch (e) {}
  const root = $("htmlRoot");
  root.lang = lang;
  root.dir = lang === "ar" ? "rtl" : "ltr";

  $("pageTitle").textContent = t("pageTitle");
  document.title = t("pageTitle");
  updateMetaTags();
  document.querySelectorAll(".pw-toggle").forEach(b => syncPwToggle(b));
  document.querySelectorAll("[data-i18n]").forEach(el => {
    if (el.classList.contains("run") && running) return;
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-ph]").forEach(el => {
    const txt = t(el.dataset.i18nPh);
    el.placeholder = txt;
    el.setAttribute("aria-label", txt);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach(el => el.setAttribute("aria-label", t(el.dataset.i18nAria)));
  renderAgents();
  $("authEmail").placeholder = t("emailPlaceholder");
  $("authEmail").setAttribute("aria-label", t("emailPlaceholder"));
  $("authPassword").placeholder = t("passwordPlaceholder");
  $("authPassword").setAttribute("aria-label", t("passwordPlaceholder"));

  document.querySelectorAll(".lang-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.lang === lang);
    b.setAttribute("aria-pressed", b.dataset.lang === lang ? "true" : "false");
  });

  renderAuthMode();
  renderToolPages();
  updateNav();
  renderUsage();
  renderImgUsage(lastImgUsage);
  if (!MODELS.length) {
    $("modelChips").innerHTML = `<span class="muted">${t("loadingModels")}</span>`;
  }
}

document.querySelectorAll(".lang-btn").forEach(btn => {
  btn.onclick = () => setLanguage(btn.dataset.lang);
});

// ---------- Nav ----------
function setMenu(open) {
  $("links").classList.toggle("open", open);
  $("menuBtn").setAttribute("aria-expanded", open ? "true" : "false");
}
$("menuBtn").onclick = () => setMenu(!$("links").classList.contains("open"));
document.querySelectorAll(".links a").forEach(a => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

function updateNav() {
  $("authBtn").textContent = token ? "👤 " + t("accountMenu") + " ▾" : "👤 " + t("loginTitle");
  $("authBtn").setAttribute("aria-haspopup", token ? "menu" : "dialog");
  $("userEmailLabel").textContent = token ? (userEmail || "") : "";
  if (!token) { closeAcctMenu(); closeDashboard(); clearDashboard(); }
  else renderDashboard();
}

// Account menu (logged-in) — Dashboard + Logout; guests get the login modal
function closeAcctMenu() {
  $("acctMenu").classList.add("hidden");
  $("authBtn").setAttribute("aria-expanded", "false");
}
$("authBtn").onclick = (e) => {
  if (!token) return openAuth(false);
  e.stopPropagation();
  const open = $("acctMenu").classList.contains("hidden");
  $("acctMenu").classList.toggle("hidden", !open);
  $("authBtn").setAttribute("aria-expanded", open ? "true" : "false");
  if (open) $("acctDashboard").focus();
};
document.addEventListener("click", (e) => { if (!e.target.closest(".acct-wrap")) closeAcctMenu(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("acctMenu").classList.contains("hidden")) { closeAcctMenu(); $("authBtn").focus(); } });
$("acctLogout").onclick = () => { closeAcctMenu(); logout(); };
$("acctDashboard").onclick = () => { closeAcctMenu(); openDashboard(); };

// ---------- Tools tabs ----------
function setTool(name) {
  activeTool = name;
  document.querySelectorAll(".tab").forEach(b => b.setAttribute("aria-selected", b.dataset.tool === name));
  document.querySelectorAll("[data-panel]").forEach(p => p.classList.toggle("hidden", p.dataset.panel !== name));
  $("modelsBox").classList.toggle("hidden", name === "image");
}
document.querySelectorAll(".tab").forEach(b => b.onclick = () => setTool(b.dataset.tool));
document.querySelectorAll(".feat").forEach(b => b.onclick = () => {
  setTool(b.dataset.tool);
  $("tools").scrollIntoView();
});

const WORKFLOW_PROMPTS = {
  product: "Act as an ecommerce copywriter. Create a persuasive product description in the user's language. Include: a short headline, 5 benefits, key features, ideal customer, a clear call to action, and SEO keywords. Do not invent facts. Replace the bracketed fields with the real product information:\n\nProduct name: [write here]\nFeatures and specifications: [write here]\nTarget customer: [write here]\nPrice or offer: [optional]",
  ad: "Create 3 marketing ad variations in the user's language for the product or service below. For each variation include: primary text, headline, short description, call to action, and a suggested audience. Keep the tone clear and persuasive without making unsupported claims.\n\nProduct/service: [write here]\nMain benefit: [write here]\nPlatform: Facebook / Instagram / TikTok\nTarget audience: [write here]",
  translate: "Translate the text below from [source language] to [target language]. Preserve the meaning, tone, names, numbers, formatting, and cultural nuance. Return only the polished translation, followed by a short note listing any ambiguous terms.\n\nText:\n[write or paste text here]",
  social: "Write 5 ready-to-publish social media posts in the user's language about the topic below. Give each a different hook, a concise body, a call to action, and 3 relevant hashtags. Avoid clickbait and unsupported claims.\n\nTopic or product: [write here]\nAudience: [write here]\nPlatform: Instagram / Facebook / LinkedIn\nTone: [professional, friendly, educational, etc.]"
};

function applyWorkflow(kind) {
  if (!guard(false)) return;
  $("tools").scrollIntoView({ behavior: "smooth", block: "start" });
  if (kind === "product") {
    setTool("productLab");
    setTimeout(() => $("plName").focus(), 250);
    return;
  }
  if (kind === "pdf") {
    setTool("summary");
    $("sumFmtSel").value = "bullets";
    setTimeout(() => $("sumFile").click(), 250);
    return;
  }
  if (kind === "excel") {
    setTool("data");
    $("dataQ").value = "Give a clear executive summary, key statistics, trends, anomalies, and 3 practical actions based only on the uploaded data.";
    setTimeout(() => $("dataFile").click(), 250);
    return;
  }
  setTool("edit");
  $("editText").value = WORKFLOW_PROMPTS[kind] || "";
  $("editText").focus();
}
document.querySelectorAll("[data-workflow]").forEach(b => {
  b.addEventListener("click", () => applyWorkflow(b.dataset.workflow));
});

const WELCOME_KEY = "querymix_welcome_seen_v1";
function closeWelcome(markSeen = true) {
  if (markSeen) {
    try { localStorage.setItem(WELCOME_KEY, "1"); } catch (e) {}
  }
  $("welcomeModal").classList.remove("open");
}
function maybeShowWelcome() {
  if (!token) return;
  let seen = false;
  try { seen = localStorage.getItem(WELCOME_KEY) === "1"; } catch (e) {}
  if (!seen) $("welcomeModal").classList.add("open");
}
$("welcomeClose").onclick = () => closeWelcome();
$("welcomeSkip").onclick = () => closeWelcome();
$("welcomeModal").onclick = e => { if (e.target.id === "welcomeModal") closeWelcome(); };
document.querySelectorAll("[data-welcome-workflow]").forEach(b => {
  b.addEventListener("click", () => {
    const kind = b.dataset.welcomeWorkflow;
    closeWelcome();
    applyWorkflow(kind);
  });
});

// ---------- Auth modal ----------
const authTitle = $("authTitle");
const authSubmitBtn = $("authSubmitBtn");
const switchText = $("switchText");
const switchLink = $("switchLink");
const authError = $("authError");

function openAuth(signup) {
  isSignupMode = !!signup;
  renderAuthMode();
  $("modal").classList.add("open");
  $("authEmail").focus();
}
function closeAuth() { $("modal").classList.remove("open"); authError.textContent = ""; }
$("mClose").onclick = closeAuth;
$("modal").onclick = (e) => { if (e.target.id === "modal") closeAuth(); };
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAuth(); });
["authEmail", "authPassword"].forEach(id => $(id).addEventListener("keydown", (e) => {
  if (e.key === "Enter") authSubmitBtn.click();
}));

function renderAuthMode() {
  if (isSignupMode) {
    authTitle.textContent = t("signupTitle");
    authSubmitBtn.textContent = t("signupBtn");
    switchText.textContent = t("switchToLoginText");
    switchLink.textContent = t("switchToLoginLink");
    $("authPassword").autocomplete = "new-password";
  } else {
    authTitle.textContent = t("loginTitle");
    authSubmitBtn.textContent = t("loginBtn");
    switchText.textContent = t("switchToSignupText");
    switchLink.textContent = t("switchToSignupLink");
    $("authPassword").autocomplete = "current-password";
  }
  $("forgotLink").hidden = isSignupMode;
  authError.textContent = "";
}

switchLink.onclick = () => { isSignupMode = !isSignupMode; renderAuthMode(); };

authSubmitBtn.onclick = async () => {
  const email = $("authEmail").value.trim();
  const password = $("authPassword").value;
  authError.textContent = "";

  if (!email || !password) { authError.textContent = t("fillFields"); return; }

  authSubmitBtn.disabled = true;
  authSubmitBtn.textContent = t("working");

  try {
    const endpoint = isSignupMode ? "/api/auth/signup" : "/api/auth/login";
    const res = await fetch(BACKEND_URL + endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();

    if (!res.ok) {
      authError.textContent = data.error || t("genericError");
      authSubmitBtn.disabled = false;
      authSubmitBtn.textContent = isSignupMode ? t("signupBtn") : t("loginBtn");
      return;
    }

    token = data.token;
    userEmail = data.email;
    saveSession(token, userEmail);
    showApp();
  } catch (err) {
    authError.textContent = t("connError");
  }

  authSubmitBtn.disabled = false;
  authSubmitBtn.textContent = isSignupMode ? t("signupBtn") : t("loginBtn");
};


// ---------- نسيت كلمة السر ----------
let resetToken = null;
function openReset(mode) {            // mode: "forgot" | "reset"
  $("forgotBox").hidden = mode !== "forgot";
  $("resetBox").hidden = mode !== "reset";
  $("rMsg").textContent = ""; $("rMsg").className = "err";
  $("rEmail").value = ""; $("rPassword").value = "";
  $("rGoLogin").hidden = true;
  $("rForgotBtn").disabled = false; $("rResetBtn").disabled = false;
  closeAuth();
  $("resetModal").classList.add("open");
  (mode === "forgot" ? $("rEmail") : $("rPassword")).focus();
}
function closeReset() { $("resetModal").classList.remove("open"); }
$("rClose").onclick = closeReset;
$("resetModal").onclick = (e) => { if (e.target.id === "resetModal") closeReset(); };
$("forgotLink").onclick = () => {
  openReset("forgot");
  $("rEmail").value = $("authEmail").value.trim();
};
$("rGoLogin").onclick = () => { closeReset(); openAuth(false); };

$("rForgotBtn").onclick = async () => {
  const email = $("rEmail").value.trim();
  const msg = $("rMsg");
  msg.className = "err"; msg.textContent = "";
  if (!email) { msg.textContent = t("fillFields"); return; }
  $("rForgotBtn").disabled = true;
  try {
    const res = await fetch(BACKEND_URL + "/api/auth/forgot", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, lang: currentLang })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { msg.textContent = data.error || t("genericError"); $("rForgotBtn").disabled = false; return; }
    msg.className = "ok-msg"; msg.textContent = t("forgotSent");
  } catch (e) { msg.textContent = t("connError"); $("rForgotBtn").disabled = false; }
};

$("rResetBtn").onclick = async () => {
  const password = $("rPassword").value;
  const msg = $("rMsg");
  msg.className = "err"; msg.textContent = "";
  if (!password) { msg.textContent = t("fillFields"); return; }
  $("rResetBtn").disabled = true;
  try {
    const res = await fetch(BACKEND_URL + "/api/auth/reset", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: resetToken, password })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { msg.textContent = data.error || t("resetBadLink"); $("rResetBtn").disabled = false; return; }
    msg.className = "ok-msg"; msg.textContent = t("resetDone");
    $("rGoLogin").hidden = false; resetToken = null;
  } catch (e) { msg.textContent = t("connError"); $("rResetBtn").disabled = false; }
};

(function () {
  const m = /^#reset=([a-f0-9]{64})$/.exec(location.hash || "");
  if (m) {
    resetToken = m[1];
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    openReset("reset");
  }
})();

// حفظ الجلسة فـ localStorage (نفس المفاتيح القديمة)
function saveSession(tok, email) {
  try {
    localStorage.setItem("azizart_token", tok);
    localStorage.setItem("azizart_email", email);
  } catch (e) {}
}
function clearSession() {
  try {
    localStorage.removeItem("azizart_token");
    localStorage.removeItem("azizart_email");
  } catch (e) {}
}
function loadSession() {
  try {
    return { token: localStorage.getItem("azizart_token"), email: localStorage.getItem("azizart_email") };
  } catch (e) {
    return { token: null, email: null };
  }
}

function logout() {
  token = null;
  userEmail = null;
  lastUsage = null;
  subscribeLinkReady = false;
  $("subscribeLink").removeAttribute("href");
  $("subscribeStatus").textContent = "";
  $("subRetryBtn").classList.add("hidden");
  clearPayStarted(); setPayState("idle");
  ["editResults", "dataResults", "sumResults", "imgResults"].forEach(id => $(id).innerHTML = "");
  $("limitBanner").classList.add("hidden");
  clearSession();
  qmCache.del("recent_saved"); qmCache.del("pl_draft");
  updateNav();
  renderUsage();
  renderImgUsage(null);
}

// ---------- Models ----------
const modelChips = $("modelChips");

function renderModelChips() {
  modelChips.innerHTML = "";
  MODELS.forEach(m => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip";
    chip.textContent = m.label;
    chip.setAttribute("aria-pressed", selectedModels.has(m.id));
    chip.onclick = () => {
      if (selectedModels.has(m.id)) selectedModels.delete(m.id);
      else selectedModels.add(m.id);
      chip.setAttribute("aria-pressed", selectedModels.has(m.id));
      updateModelCount();
    };
    modelChips.appendChild(chip);
  });
  updateModelCount();
}
function updateModelCount() {
  const count = $("modelCount");
  if (count) count.textContent = `${selectedModels.size}/3`;
}
function selectModelPreset(amount) {
  selectedModels = new Set(MODELS.slice(0, Math.min(amount, MODELS.length)).map(m => m.id));
  renderModelChips();
}
$("selectTwoBtn").onclick = () => selectModelPreset(2);
$("selectThreeBtn").onclick = () => selectModelPreset(3);

// اكتشاف تلقائي حي: القائمة المختارة يدوياً كتبطل بسرعة حيت OpenRouter كيبدّل
// النماذج المجانية باستمرار (كيحيد قدام وكيزيد جداد). فبدّلنا القائمة الثابتة
// بفحص حي + فلترة للنماذج الغير مخصصة للدردشة (حماية/ترتيب/تضمين...).
const FAMOUS_PREFIXES = [
  "meta-llama/", "google/", "qwen/", "nvidia/", "mistralai/",
  "moonshotai/", "deepseek/", "microsoft/", "openrouter/"
];
const EXCLUDE_KEYWORDS = [
  "lyria", "whisper", "tts", "embed", "moderation", "dall-e", "musicgen",
  "nano-omni", "3-super", "safety", "guard", "rerank", "reward", "classif"
];
// أولوية ترتيب تقريبية: أول من يطابق بادئة فهاد اللائحة كيطلع فالقمة
// openrouter/free (الموجه التلقائي) فالقمة حيت كيوجّه تلقائياً لأي نموذج
// خدام فتلك اللحظة، فهو أثبت استقراراً من تثبيت نموذج معين قد يكون مزدحم
const SORT_PRIORITY = ["openrouter/", "deepseek/", "meta-llama/", "qwen/", "google/", "mistralai/"];

async function loadFreeModels() {
  modelChips.innerHTML = `<span class="muted">${t("loadingModels")}</span>`;
  try {
    const res = await fetch("https://openrouter.ai/api/v1/models");
    const data = await res.json();

    const free = (data.data || []).filter(m => {
      const p = m.pricing || {};
      const isFree = parseFloat(p.prompt || "0") === 0 && parseFloat(p.completion || "0") === 0;
      const arch = m.architecture || {};
      const outputs = Array.isArray(arch.output_modalities) ? arch.output_modalities : ["text"];
      const isChatText = outputs.includes("text");
      const isFamous = FAMOUS_PREFIXES.some(pfx => m.id.startsWith(pfx));
      const isExcluded = EXCLUDE_KEYWORDS.some(k => m.id.toLowerCase().includes(k));
      return isFree && isChatText && isFamous && !isExcluded;
    });

    if (free.length === 0) throw new Error("no free models returned");

    MODELS = free
      .map(m => ({ id: m.id, label: (m.name || m.id).replace(/\s*\(free\)\s*$/i, "") }))
      .sort((a, b) => {
        const rank = (id) => { const i = SORT_PRIORITY.findIndex(p => id.startsWith(p)); return i === -1 ? 99 : i; };
        const r = rank(a.id) - rank(b.id);
        if (r !== 0) return r;
        return a.label.localeCompare(b.label);
      })
      .slice(0, 8);
    qmCache.set("models", MODELS);
  } catch (err) {
    MODELS = qmCache.get("models", 7 * 24 * 3600 * 1000) || FALLBACK_MODELS;
  }

  selectedModels = new Set(MODELS.slice(0, DEFAULT_SELECTED).map(m => m.id));
  const autoRouter = MODELS.find(m => m.id === "openrouter/free");
  if (autoRouter) selectedModels.add(autoRouter.id); // الأكثر استقراراً، نضمنو وجوده دائماً
  renderModelChips();
  renderPreviewModelChips();
}

// ---------- Free Playground Preview ----------
function previewLabel(id) {
  const found = MODELS.find(m => m.id === id);
  if (found) return found.label;
  if (id === 'openrouter/free') return 'Auto Free';
  // ما كنعرضوش الـslug الخام: إلا ما عرفناش النموذج كنقولو "نموذج آخر"
  return t('fallbackModel');
}

// ---------- عرض آمن لردود النماذج: Markdown مبسط مع تعقيم HTML ----------
function inlineMd(s) {
  return s
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener nofollow">$1</a>');
}
function renderRichText(src) {
  const text = String(src == null ? "" : src).replace(/\r\n/g, "\n");
  const lines = text.split("\n");
  const out = [];
  let i = 0, list = null;
  const para = [];
  const flushPara = () => { if (para.length) { out.push("<p>" + inlineMd(escHtml(para.join(" "))) + "</p>"); para.length = 0; } };
  const flushList = () => {
    if (list) { out.push("<" + list.tag + ">" + list.items.map(x => "<li>" + inlineMd(escHtml(x)) + "</li>").join("") + "</" + list.tag + ">"); list = null; }
  };
  while (i < lines.length) {
    const line = lines[i];
    if (/^\s*```/.test(line)) {
      flushPara(); flushList();
      const buf = []; i++;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) { buf.push(lines[i]); i++; }
      i++;
      out.push("<pre><code>" + escHtml(buf.join("\n")) + "</code></pre>");
      continue;
    }
    if (/\|/.test(line) && i + 1 < lines.length && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1])) {
      flushPara(); flushList();
      const cells = (r) => r.replace(/^\s*\|/, "").replace(/\|\s*$/, "").split("|").map(c => c.trim());
      const head = cells(line);
      i += 2;
      const rows = [];
      while (i < lines.length && /\|/.test(lines[i]) && lines[i].trim() !== "") { rows.push(cells(lines[i])); i++; }
      out.push("<div class=\"md-table\"><table><thead><tr>" + head.map(h => "<th>" + inlineMd(escHtml(h)) + "</th>").join("") + "</tr></thead><tbody>" +
        rows.map(r => "<tr>" + r.map(c => "<td>" + inlineMd(escHtml(c)) + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>");
      continue;
    }
    const h = line.match(/^\s*(#{1,4})\s+(.*)$/);
    if (h) { flushPara(); flushList(); out.push("<h5>" + inlineMd(escHtml(h[2].trim())) + "</h5>"); i++; continue; }
    if (/^\s*([-*_])\1{2,}\s*$/.test(line)) { flushPara(); flushList(); out.push("<hr>"); i++; continue; }
    const li = line.match(/^\s*(?:[-*+]|\d+[.)])\s+(.*)$/);
    if (li) {
      flushPara();
      const tag = /^\s*\d+[.)]/.test(line) ? "ol" : "ul";
      if (!list || list.tag !== tag) { flushList(); list = { tag, items: [] }; }
      list.items.push(li[1]);
      i++; continue;
    }
    if (line.trim() === "") { flushPara(); flushList(); i++; continue; }
    flushList();
    para.push(line.trim());
    i++;
  }
  flushPara(); flushList();
  return out.join("");
}

// ---------- حد التجربة المجانية: مفتاح واحد بلا لغة ----------
const PREVIEW_KEY = "qm_preview_used";
function previewUsedToday() {
  try { return localStorage.getItem(PREVIEW_KEY) === new Date().toISOString().slice(0, 10); } catch (e) { return false; }
}
function markPreviewUsed() {
  try { localStorage.setItem(PREVIEW_KEY, new Date().toISOString().slice(0, 10)); } catch (e) {}
}
function renderPreviewModelChips() {
  const box = $('previewModelChips');
  if (!box) return;
  box.innerHTML = '';
  const available = PREVIEW_MODEL_IDS.filter(id => MODELS.some(m => m.id === id) || id === 'openrouter/free');
  if (!previewSelectedModels.size) previewSelectedModels = new Set(available.slice(0, 2));
  available.forEach(id => {
    const chip = document.createElement('button');
    chip.type = 'button'; chip.className = 'chip'; chip.textContent = previewLabel(id);
    chip.setAttribute('aria-pressed', previewSelectedModels.has(id));
    chip.onclick = () => {
      if (previewSelectedModels.has(id)) {
        if (previewSelectedModels.size > 1) previewSelectedModels.delete(id);
      } else if (previewSelectedModels.size < 3) previewSelectedModels.add(id);
      chip.setAttribute('aria-pressed', previewSelectedModels.has(id));
    };
    box.appendChild(chip);
  });
}
// السيرفر كيزيد جملة عربية ثابتة ملي يكون النموذج المطلوب مشغول (withFallbackNote فـ chatRoutes.js).
// كنعوضوها بجملة بلغة الواجهة قبل العرض، باش ما تبانش مكسورة فـ الإنجليزية والفرنسية.
// إلا ولا السيرفر كيترجمها بوحدو، المطابقة ما غاديش تلقى شي حاجة وكتسكت.
const FALLBACK_NOTE_RE = /—\s*ملاحظة:\s*النموذج المطلوب\s*([\s\S]*?)\s*كان مشغولا[،,]?\s*وهاد الجواب جاء من نموذج بديل\s*([\s\S]*?)\s*\.?\s*$/;
function localizeFallbackNote(text) {
  if (typeof text !== "string" || text.indexOf("ملاحظة") === -1) return text;
  const m = text.match(FALLBACK_NOTE_RE);
  if (!m) return text;
  const clean = (s) => s.replace(/[\u2066\u2067\u2068\u2069\u200e\u200f]/g, "").replace(/[.\s]+$/, "").trim();
  const nm = (id) => { const l = previewLabel(id); return l === t("fallbackModel") ? "" : ` (${l})`; };
  const wanted = nm(clean(m[1])), used = nm(clean(m[2]));
  const note = currentLang === "fr"
    ? `\n\n— Remarque : le modèle choisi${wanted} était occupé ; cette réponse vient donc d'un modèle de secours${used}.`
    : currentLang === "ar"
    ? `\n\n— ملاحظة: النموذج المطلوب${wanted} كان مشغولا، وهاد الجواب جاء من نموذج بديل${used}.`
    : `\n\n— Note: the model you picked${wanted} was busy, so this answer came from a fallback model${used}.`;
  return text.slice(0, m.index).replace(/[\s—]+$/, "") + note;
}
function fallbackInfo(text) {
  if (typeof text !== "string") return null;
  const m = text.match(FALLBACK_NOTE_RE);
  if (!m) return null;
  const clean = (s) => s.replace(/[\u2066\u2067\u2068\u2069\u200e\u200f]/g, "").replace(/[.\s]+$/, "").trim();
  return { wanted: clean(m[1]), used: clean(m[2]), usedLabel: previewLabel(clean(m[2])) };
}
function addShareButton(button, getText) {
  button.onclick = async () => {
    const text = getText();
    try {
      if (navigator.share) await navigator.share({ title: 'QueryMix', text });
      else { await navigator.clipboard.writeText(text); button.textContent = t('sharedBtn'); setTimeout(() => button.textContent = t('shareBtn'), 1500); }
    } catch (e) {}
  };
}
function renderPreviewResults(results) {
  const box = $('previewResults'); box.innerHTML = '';
  results.forEach(item => {
    const shown = localizeFallbackNote(item.text);
    const fb = fallbackInfo(item.text);
    const card = document.createElement('div'); card.className = 'res';
    const head = document.createElement('div'); head.className = 'res-head';
    const title = document.createElement('h4');
    title.textContent = fb ? t('fallbackHeader', previewLabel(item.model), fb.usedLabel) : previewLabel(item.model);
    if (fb) title.classList.add('res-fallback');
    const actions = document.createElement('div'); actions.style.display = 'flex'; actions.style.gap = '6px';
    const copy = document.createElement('button'); copy.className = 'copy'; copy.type = 'button'; copy.textContent = t('copyBtn');
    copy.onclick = async () => { try { await navigator.clipboard.writeText(shown); copy.textContent = t('copiedBtn'); setTimeout(() => copy.textContent = t('copyBtn'), 1500); } catch (e) {} };
    const share = document.createElement('button'); share.className = 'share'; share.type = 'button'; share.textContent = t('shareBtn');
    addShareButton(share, () => `${previewLabel(item.model)}\n\n${shown}\n\n— QueryMix`);
    actions.append(copy, share); head.append(title, actions);
    const body = document.createElement('div'); body.className = 'body'; body.innerHTML = renderRichText(shown);
    card.append(head, body); box.appendChild(card);
  });
}
$('previewSignupBtn').onclick = () => openAuth(true);
function previewMessage(key) {
  const pr = $('previewResults');
  pr.innerHTML = `<div class="banner" style="grid-column:1/-1">${t(key)}</div>`;
  $('previewGate').classList.remove('hidden');
}
$('previewRun').onclick = async () => {
  const prompt = $('previewPrompt').value.trim();
  if (!prompt) { previewMessage('previewEmpty'); $('previewPrompt').focus(); return; }
  if (previewUsedToday()) { previewMessage('previewUsedToday'); return; }
  const button = $('previewRun'); button.disabled = true; button.textContent = t('working');
  $('previewResults').innerHTML = `<div class="muted" style="grid-column:1/-1">${t('working')}</div>`;
  try {
    const res = await fetchWithRetry(BACKEND_URL + '/api/preview', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ prompt, models:[...previewSelectedModels] }) }, 90000, () => { $('previewResults').innerHTML = `<div class="muted" style="grid-column:1/-1">${t('wakingMsg')}</div>`; });
    const data = await res.json();
    if (res.status === 429 && data.preview_used) { markPreviewUsed(); previewMessage('previewUsedToday'); button.textContent = t('previewRun'); button.disabled = false; return; }
    if (!res.ok) throw new Error(data.error || t('genericError'));
    markPreviewUsed();
    renderPreviewResults(data.results || []);
    $('previewGate').classList.remove('hidden');
    button.textContent = t('previewRun');
    button.disabled = true;
  } catch (err) {
    { const pr = $('previewResults'); pr.textContent = ''; const bn = document.createElement('div'); bn.className = 'banner'; bn.style.gridColumn = '1/-1'; bn.textContent = err.message; pr.appendChild(bn); }
    button.disabled = false; button.textContent = t('previewRun');
  }
};

// ---------- App state ----------
function showApp() {
  closeAuth();
  updateNav();
  refreshUsage();
  refreshImageUsage();
  loadSavedResults();
  setTimeout(maybeShowWelcome, 350);
}

function sessionExpired() {
  logout();
  openAuth(false);
}

var savedCount = null;   // var: updateNav() runs before later lets are initialised
var dashImgUsage = null;
function renderSavedResults(results) {
  savedCount = token ? results.length : null;
  savedItems = token ? results : [];
  renderDashboard();
  const box = $("savedList");
  box.replaceChildren();
  if (!token) {
    const empty = document.createElement("div");
    empty.className = "saved-empty";
    empty.textContent = t("guestLabel");
    box.appendChild(empty);
    return;
  }
  if (!results.length) {
    const empty = document.createElement("div");
    empty.className = "saved-empty";
    empty.textContent = t("savedEmpty");
    box.appendChild(empty);
    return;
  }
  results.forEach(item => {
    const row = document.createElement("div");
    row.className = "saved-item";
    const info = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = item.title || t("savedTitle");
    const meta = document.createElement("small");
    meta.textContent = `${item.model || item.kind || "AI"} · ${new Date(item.created_at).toLocaleDateString()}`;
    info.append(title, meta);
    const actions = document.createElement("div");
    actions.className = "saved-actions";
    const use = document.createElement("button");
    use.type = "button";
    use.textContent = t("useSavedBtn");
    use.onclick = () => {
      setTool("edit");
      $("editText").value = item.content || "";
      $("tools").scrollIntoView({ behavior: "smooth", block: "start" });
      $("editText").focus();
    };
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = t("deleteSavedBtn");
    remove.onclick = async () => {
      remove.disabled = true;
      const res = await fetch(BACKEND_URL + "/api/saved-results/" + encodeURIComponent(item.id), {
        method: "DELETE",
        headers: { "Authorization": "Bearer " + token }
      });
      if (res.status === 401) return sessionExpired();
      if (res.ok) loadSavedResults(); else remove.disabled = false;
    };
    actions.append(use, remove);
    row.append(info, actions);
    box.appendChild(row);
  });
}

async function loadSavedResults() {
  const box = $("savedList");
  if (!token) return renderSavedResults([]);
  try {
    const res = await fetch(BACKEND_URL + "/api/saved-results", {
      headers: { "Authorization": "Bearer " + token }
    });
    if (res.status === 401) return sessionExpired();
    const data = await res.json();
    renderSavedResults(data.results || []);
    qmCache.set("recent_saved", (data.results || []).slice(0, 5).map(r => ({ id: r.id, title: r.title, model: r.model, kind: r.kind, created_at: r.created_at })));
  } catch (err) {
    box.replaceChildren();
    const note = document.createElement("div");
    note.className = "saved-empty";
    note.textContent = t("genericError");
    box.appendChild(note);
    // metadata of the last 5 saved results, kept locally (no content), shown read-only
    (qmCache.get("recent_saved", 30 * 24 * 3600 * 1000) || []).forEach(item => {
      const row = document.createElement("div"); row.className = "saved-item";
      const info = document.createElement("div");
      const title = document.createElement("strong"); title.textContent = item.title || t("savedTitle");
      const meta = document.createElement("small"); meta.textContent = `${item.model || item.kind || "AI"} · ${item.created_at ? new Date(item.created_at).toLocaleDateString() : ""} · ${t("cachedLabel")}`;
      info.append(title, meta); row.appendChild(info); box.appendChild(row);
    });
  }
}

async function saveResultToLibrary(result, button) {
  if (!token) return openAuth(true);
  button.disabled = true;
  try {
    const res = await fetch(BACKEND_URL + "/api/saved-results", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
      body: JSON.stringify(result)
    });
    if (res.status === 401) return sessionExpired();
    if (!res.ok) throw new Error("save failed");
    button.textContent = t("savedBtn");
    button.classList.add("saved-state");
    loadSavedResults();
  } catch (err) {
    button.disabled = false;
    alert(t("saveError"));
  }
}

$("loadSavedBtn").onclick = loadSavedResults;

function isLocked() {
  return !!token && !!lastUsage && !lastUsage.is_premium && !lastUsage.in_trial;
}

function syncButtons() {
  const lock = isLocked();
  document.querySelectorAll(".run").forEach(b => { b.disabled = running || lock; });
}

function renderUsage() {
  const pill = $("usagePill");
  const actions = $("subActions");
  const premOk = $("premiumOk");
  const banner = $("trialBanner");
  banner.classList.add("hidden");

  if (!token) {
    pill.textContent = t("guestLabel");
    actions.classList.remove("hidden");
    premOk.classList.add("hidden");
    syncButtons();
    return;
  }

  const d = lastUsage;
  if (!d) { pill.textContent = "..."; syncButtons(); return; }

  if (d.is_premium) {
    pill.textContent = t("premiumLabel");
    actions.classList.add("hidden");
    premOk.classList.remove("hidden");
  } else if (d.in_trial) {
    pill.textContent = d.chat_limit == null
      ? t("trialLabel", d.trial_days_left)
      : t("chatUsageLabel", d.chat_remaining, d.chat_limit);
    actions.classList.remove("hidden");
    premOk.classList.add("hidden");
  } else {
    pill.textContent = t("trialEndedLabel");
    banner.textContent = t("trialEndedLabel");
    banner.classList.remove("hidden");
    actions.classList.remove("hidden");
    premOk.classList.add("hidden");
  }
  syncButtons();
  renderDashboard();
}

async function refreshUsage() {
  if (!token) return;
  try {
    const res = await fetch(BACKEND_URL + "/api/usage", {
      headers: { "Authorization": "Bearer " + token }
    });
    if (res.status === 401) { sessionExpired(); return; }
    lastUsage = await res.json();
    renderUsage();
    if (lastUsage.is_premium) clearPayStarted();
    else if (payStarted() && payStateCur === "idle") { setPayState("waiting"); setSubStatus("payWaiting", "pending"); }
    if (!lastUsage.is_premium) setupSubscribeLink();
  } catch (err) {
    // silent fail
  }
}

// عند فتح الصفحة: استرجاع الجلسة المحفوظة
(function restoreSession() {
  const saved = loadSession();
  if (saved.token && saved.email) {
    token = saved.token;
    userEmail = saved.email;
    showApp();
  }
})();

// تحديث أرقام الحدود فـ صفحة الأسعار من السيرفر (بلا تسجيل دخول)
(async function loadPublicLimits() {
  try {
    const r = await fetch(BACKEND_URL + "/api/payment/config");
    const d = await r.json();
    const u = d && d.usageLimits;
    if (!u) return;
    LIMITS = {
      trialDays: u.trialDays || LIMITS.trialDays,
      freeChat: u.freeChatDailyLimit || LIMITS.freeChat,
      freeImage: u.freeImageDailyLimit || LIMITS.freeImage,
      premiumImage: u.premiumImageDailyLimit || LIMITS.premiumImage
    };
    setLanguage(currentLang);
  } catch (e) {}
})();

// ---------- Gumroad Subscription (نفس المنطق القديم بلا تغيير) ----------
// V4.3 (bug fix): robust checkout flow. Same endpoint (/api/payment/config) and same field (productUrl); no new URL is invented.
var subBusy = false;      // var: may be touched before later lets initialise
var subCheckBusy = false;
function isValidCheckoutUrl(u) {
  try {
    const x = new URL(u);
    return x.protocol === "https:" && (/(^|\.)gumroad\.com$/.test(x.hostname) || x.hostname === "gum.co");
  } catch (e) { return false; }
}
// ---------- V4.6 P3: payment status (2 steps) ----------
const PAY_KEY = "qm_pay_started";
let payStateCur = "idle", lastAutoVerify = 0;
function payStarted() {
  try { const o = JSON.parse(localStorage.getItem(PAY_KEY) || "null"); return !!o && o.email === userEmail && Date.now() - o.t < 7 * 24 * 3600 * 1000; } catch (e) { return false; }
}
function clearPayStarted() { try { localStorage.removeItem(PAY_KEY); } catch (e) {} }
function markPayStarted() {
  try { localStorage.setItem(PAY_KEY, JSON.stringify({ email: userEmail, t: Date.now() })); } catch (e) {}
  setPayState("waiting"); setSubStatus("payWaiting", "pending");
}
// states: idle | waiting | verifying | notyet | error | active  (presentation only; Premium is only set by the backend)
function setPayState(state) {
  payStateCur = state;
  const done1 = state !== "idle";
  $("payStep1").dataset.s = done1 ? "done" : "current";
  $("payStep2").dataset.s = state === "active" ? "done" : (done1 ? "current" : "pending");
  $("payFlow").setAttribute("aria-busy", state === "verifying" ? "true" : "false");
  $("subscribeStatus").classList.toggle("busy", state === "verifying");
  const showHelp = state === "waiting" || state === "notyet" || state === "error";
  $("payHelp").classList.toggle("hidden", !showHelp);
  if (showHelp) renderPayHelp();
}
function renderPayHelp() {
  const box = $("payHelp"); box.replaceChildren();
  const h = document.createElement("strong"); h.textContent = t("payHelpTitle");
  const ul = document.createElement("ul");
  [t("payHelp1", userEmail), t("payHelp2")].forEach(x => { const li = document.createElement("li"); li.textContent = x; ul.appendChild(li); });
  const p = document.createElement("p"); p.textContent = t("payHelp3") + " ";
  const a = document.createElement("a");
  a.href = "mailto:support@usequerymix.com?subject=" + encodeURIComponent("QueryMix Premium activation") + "&body=" + encodeURIComponent("Account email: " + (userEmail || "") + "\n");
  a.textContent = "support@usequerymix.com";
  p.appendChild(a);
  box.append(h, ul, p);
}

// ---------- V4.6 P3: billing toggle (annual stays disabled until a real Gumroad yearly URL exists) ----------
// To enable: paste the real https Gumroad URL of the yearly product below. Leave empty until then.
// The backend/webhook must also recognise that second product; this file does not touch it.
const ANNUAL_CHECKOUT_URL = "";
let billing = "monthly";
const annualEnabled = () => !!ANNUAL_CHECKOUT_URL && isValidCheckoutUrl(ANNUAL_CHECKOUT_URL);
function applyBilling(mode, silent) {
  billing = (mode === "annual" && annualEnabled()) ? "annual" : "monthly";
  const ann = billing === "annual";
  $("billMonthly").setAttribute("aria-pressed", String(!ann)); $("billMonthly").classList.toggle("on", !ann);
  $("billAnnual").setAttribute("aria-pressed", String(ann)); $("billAnnual").classList.toggle("on", ann);
  $("premAmount").textContent = ann ? "$96" : "$10";
  $("premPerEl").dataset.i18n = ann ? "premPerYear" : "premPer";
  $("premPerEl").textContent = t(ann ? "premPerYear" : "premPer");
  $("billNote").dataset.i18n = annualEnabled() ? "billNoteLive" : "billNote";
  $("billNote").textContent = t($("billNote").dataset.i18n);
  $("billSoon").classList.toggle("hidden", annualEnabled());
  $("billAnnual").disabled = !annualEnabled();
  $("billAnnual").setAttribute("aria-disabled", String(!annualEnabled()));
  subscribeLinkReady = false; $("subscribeLink").removeAttribute("href");   // link depends on the period
  if (token && !silent) setupSubscribeLink();
}
function setSubStatus(key, cls) {
  const el = $("subscribeStatus");
  el.textContent = key ? t(key) : "";
  el.className = "sub-status" + (cls ? " " + cls : "");
}
function setSubLoading(on) {
  const link = $("subscribeLink");
  link.setAttribute("aria-busy", on ? "true" : "false");
  link.classList.toggle("is-loading", on);
}
// Returns the checkout URL (with the buyer's email) or throws "timeout" | "network" | "config" | "invalid".
async function fetchCheckoutUrl() {
  if (billing === "annual") {
    if (!annualEnabled()) throw "invalid";
    return ANNUAL_CHECKOUT_URL + (ANNUAL_CHECKOUT_URL.includes("?") ? "&" : "?") + "email=" + encodeURIComponent(userEmail || "");
  }
  let res;
  try {
    res = await fetchWithTimeout(BACKEND_URL + "/api/payment/config", {}, 15000);
  } catch (err) {
    throw err && err.name === "AbortError" ? "timeout" : "network";
  }
  let config = {};
  try { config = await res.json(); } catch (e) { /* not JSON */ }
  if (!res.ok || !config.productUrl) throw "config";
  if (!isValidCheckoutUrl(config.productUrl)) throw "invalid";
  return config.productUrl + (config.productUrl.includes("?") ? "&" : "?") + "email=" + encodeURIComponent(userEmail || "");
}
// Silent prefetch (no error text: nothing has been attempted yet). Lets the first tap open the link natively.
async function setupSubscribeLink() {
  if (subscribeLinkReady || !token) return;
  try {
    $("subscribeLink").href = await fetchCheckoutUrl();
    subscribeLinkReady = true;
  } catch (err) { /* handled when the user taps */ }
}
async function startCheckout() {
  if (subBusy) return;                       // prevents duplicate requests
  subBusy = true;
  $("subRetryBtn").classList.add("hidden");
  setSubLoading(true);
  setSubStatus("subPreparing");
  try {
    const url = await fetchCheckoutUrl();
    $("subscribeLink").href = url;
    subscribeLinkReady = true;
    setSubStatus("");
    markPayStarted();
    window.location.assign(url);             // same-tab navigation is never blocked as a popup (Android Chrome safe)
  } catch (err) {
    setSubStatus(err === "timeout" ? "subTimeout" : (err === "network" ? "subCheckError" : "paymentNotReady"), "error");
    $("subRetryBtn").classList.remove("hidden");
  } finally {
    subBusy = false;
    setSubLoading(false);
  }
}
$("subscribeLink").addEventListener("click", (e) => {
  if (!token) { e.preventDefault(); openAuth(true); return; }
  // Link already prepared: let the browser open it natively (new tab, direct user gesture => no popup blocking).
  if (subscribeLinkReady && $("subscribeLink").getAttribute("href")) { markPayStarted(); return; }
  e.preventDefault();
  startCheckout();
});
$("subRetryBtn").onclick = startCheckout;
$("billMonthly").onclick = () => applyBilling("monthly");
$("billAnnual").onclick = () => { if (annualEnabled()) applyBilling("annual"); };
applyBilling("monthly", true);
setPayState("idle");
// back on the tab after paying on Gumroad: verify once (read-only), at most every 20 s
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible" || !token || payStateCur !== "waiting") return;
  if (lastUsage && lastUsage.is_premium) return;
  if (Date.now() - lastAutoVerify < 20000) return;
  lastAutoVerify = Date.now();
  $("checkSubBtn").click();
});

// "Already paid?" — read-only check of the account state. Premium is only ever set by the trusted backend (Gumroad webhook).
$("checkSubBtn").onclick = async () => {
  if (!token) { openAuth(true); return; }
  if (subCheckBusy) return;
  subCheckBusy = true;
  $("checkSubBtn").disabled = true;
  setPayState("verifying");
  setSubStatus("checkingSub");
  try {
    const res = await fetchWithTimeout(BACKEND_URL + "/api/usage", {
      headers: { "Authorization": "Bearer " + token }
    }, 15000);
    if (res.status === 401) { sessionExpired(); return; }
    if (!res.ok) throw "server";
    const data = await res.json();
    if (data.is_premium === true) {
      setPayState("active");
      setSubStatus("subSuccess", "success");   // confirmed by the backend
      refreshUsage();
    } else {
      setPayState("notyet");
      setSubStatus("subNotYet", "pending");    // pending: no confirmation yet (not an error)
    }
  } catch (err) {
    setPayState("error");
    setSubStatus(err && err.name === "AbortError" ? "subTimeout" : "subCheckError", "error");   // genuine failure
  } finally {
    subCheckBusy = false;
    $("checkSubBtn").disabled = false;
  }
};

function goStart() {
  if (token) $("tools").scrollIntoView();
  else openAuth(true);
}
$("freeBtn").onclick = goStart;
$("ctaBtn").onclick = goStart;

// ---------- Shared helpers ----------
// يتحقق من الدخول والتجربة قبل أي أداة
function guard(needModels) {
  if (!token) { openAuth(true); return false; }
  if (isLocked()) { $("pricing").scrollIntoView(); return false; }
  if (needModels && selectedModels.size === 0) { alert(t("noModelAlert")); return false; }
  return true;
}

function clip(text, max) {
  return text.length > max ? { text: text.slice(0, max), cut: true } : { text, cut: false };
}

// fetch بمهلة زمنية باش الطلب ما يبقاش معلق للأبد إلا تعطل السيرفر
async function fetchWithTimeout(url, options = {}, ms = 60000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}


// ---------- V4.6 P5: resilient requests (one automatic retry, cold-start message) ----------
// Auto-retry ONLY when the request almost certainly never reached our API:
//   - a connection error (fetch rejected, not a timeout), or
//   - a 502/503 whose body is not JSON from our API (hosting proxy while the service wakes up).
// A timeout is NEVER retried automatically: the server may already have counted the use.
async function fetchWithRetry(url, options = {}, ms = 60000, onWake) {
  const attempt = async () => {
    try { return { res: await fetchWithTimeout(url, options, ms) }; }
    catch (err) {
      if (err && err.name === "AbortError") { err.timeout = true; throw err; }
      return { netErr: err };
    }
  };
  const r = await attempt();
  let retry = !!r.netErr;
  if (r.res && (r.res.status === 502 || r.res.status === 503)) {
    let ourJson = false;
    try { const j = await r.res.clone().json(); ourJson = !!j && typeof j === "object"; } catch (e) {}
    retry = !ourJson;
  }
  if (!retry) { if (r.netErr) throw r.netErr; return r.res; }
  if (onWake) onWake();
  await new Promise(ok => setTimeout(ok, 3000));
  const r2 = await attempt();
  if (r2.netErr) throw r2.netErr;
  return r2.res;
}

// Light localStorage cache with TTL. Never stores tokens or full result texts.
const qmCache = {
  get(key, maxAgeMs) {
    try {
      const o = JSON.parse(localStorage.getItem("qm_c_" + key) || "null");
      if (!o || (maxAgeMs && Date.now() - o.t > maxAgeMs)) return null;
      return o.v;
    } catch (e) { return null; }
  },
  set(key, v) { try { localStorage.setItem("qm_c_" + key, JSON.stringify({ t: Date.now(), v })); } catch (e) {} },
  del(key) { try { localStorage.removeItem("qm_c_" + key); } catch (e) {} }
};

// ---------- V4.6 P2: Listing Kit parsing + CSV export ----------
const KIT_KEYS = ["TITLE", "DESCRIPTION", "BULLETS", "SEO_TITLE", "SEO_DESCRIPTION", "AD_FACEBOOK", "AD_INSTAGRAM", "AD_TIKTOK"];
function parseKit(text) {
  const re = new RegExp("^\\s*(?:#{1,6}\\s*|\\*\\*)?(" + KIT_KEYS.join("|") + ")(?:\\*\\*)?\\s*:?\\s*$", "i");
  const out = {}; let cur = null;
  String(text || "").split(/\r?\n/).forEach(line => {
    const m = line.match(re);
    if (m) { cur = m[1].toUpperCase(); out[cur] = []; return; }
    if (cur) out[cur].push(line);
  });
  const clean = (arr) => arr.join("\n").replace(/\*\*/g, "").trim();
  const kit = {};
  KIT_KEYS.forEach(k => { if (out[k]) kit[k] = clean(out[k]); });
  if (!kit.TITLE || !kit.DESCRIPTION) return null;
  kit.bulletList = (kit.BULLETS || "").split("\n").map(s => s.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "").trim()).filter(Boolean).slice(0, 8);
  return kit;
}
function formatKit(kit) {
  const parts = [];
  KIT_KEYS.forEach(k => {
    if (!kit[k]) return;
    const body = k === "BULLETS" ? kit.bulletList.map(b => "• " + b).join("\n") : kit[k];
    parts.push(t("kitL_" + k) + "\n" + body);
  });
  return parts.join("\n\n");
}
function csvCell(v) {
  let s = String(v == null ? "" : v);
  if (/^[=+@\t\r]/.test(s)) s = " " + s;           // spreadsheet formula-injection guard
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
function kitSlug(name) {
  return String(name || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "product";
}
function escHtml(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function buildKitCsv(kit, fmt, productName) {
  const bl = kit.bulletList || [];
  const ul = bl.length ? "<ul>" + bl.map(b => "<li>" + escHtml(b) + "</li>").join("") + "</ul>" : "";
  let head, row;
  if (fmt === "shopify") {
    head = ["Handle", "Title", "Body (HTML)", "Vendor", "Tags", "Published", "SEO Title", "SEO Description", "Status"];
    row = [kitSlug(productName), kit.TITLE, "<p>" + escHtml(kit.DESCRIPTION) + "</p>" + ul, "", "", "FALSE", kit.SEO_TITLE || "", kit.SEO_DESCRIPTION || "", "draft"];
  } else if (fmt === "woo") {
    head = ["Name", "Published", "Short description", "Description"];
    row = [kit.TITLE, "-1", ul, "<p>" + escHtml(kit.DESCRIPTION) + "</p>"];
  } else {
    head = ["Product name", "Title", "Description", "Bullet 1", "Bullet 2", "Bullet 3", "Bullet 4", "Bullet 5", "SEO title", "SEO description", "Facebook hook", "Instagram hook", "TikTok hook"];
    row = [productName, kit.TITLE, kit.DESCRIPTION, bl[0] || "", bl[1] || "", bl[2] || "", bl[3] || "", bl[4] || "", kit.SEO_TITLE || "", kit.SEO_DESCRIPTION || "", kit.AD_FACEBOOK || "", kit.AD_INSTAGRAM || "", kit.AD_TIKTOK || ""];
  }
  return "\ufeff" + head.map(csvCell).join(",") + "\r\n" + row.map(csvCell).join(",") + "\r\n";
}
function buildKitExport(kit) {
  const wrap = document.createElement("div");
  wrap.className = "kit-export";
  const sel = document.createElement("select");
  sel.className = "sel"; sel.setAttribute("aria-label", t("csvFormatLabel"));
  [["shopify", "Shopify"], ["woo", "WooCommerce"], ["generic", t("csvGeneric")]].forEach(([v, l]) => {
    const o = document.createElement("option"); o.value = v; o.textContent = l; sel.appendChild(o);
  });
  const btn = document.createElement("button");
  btn.type = "button"; btn.className = "btn btn-w btn-sm"; btn.textContent = t("csvBtn");
  btn.onclick = () => {
    const name = ($("plName").value || "").trim();
    const blob = new Blob([buildKitCsv(kit, sel.value, name)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "querymix-" + kitSlug(name) + "-" + sel.value + ".csv";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  const note = document.createElement("small");
  note.textContent = t("csvNote");
  wrap.append(sel, btn, note);
  return wrap;
}

// ---------- V4.6 P2: Brand Voice (localStorage only) ----------
const BV_KEY = "qm_brand_voice";
function loadBrandVoice() { try { return JSON.parse(localStorage.getItem(BV_KEY) || "null"); } catch (e) { return null; } }
function brandVoicePromptLine() {
  const bv = loadBrandVoice();
  if (!bv || !bv.apply) return "";
  const bits = [];
  if (bv.tone) bits.push("tone: " + bv.tone);
  if (bv.use) bits.push("words or phrases to prefer: " + bv.use);
  if (bv.avoid) bits.push("words or phrases to avoid: " + bv.avoid);
  if (bv.notes) bits.push("notes: " + bv.notes);
  if (!bits.length) return "";
  return `\nBrand voice (writing style only; it is NOT a source of product facts): ${bits.join("; ")}.\n`;
}

// ---------- V4.6 P2: pure-JS CSV statistics (computed in the browser, interpreted by the LLM) ----------
function parseDelimited(raw, maxRows) {
  const first = raw.split(/\r?\n/, 1)[0] || "";
  const counts = { ",": 0, ";": 0, "\t": 0, "|": 0 };
  for (const ch of first) if (ch in counts) counts[ch]++;
  const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  const delim = best[1] > 0 ? best[0] : ",";
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < raw.length && rows.length < maxRows; i++) {
    const c = raw[i];
    if (q) {
      if (c === '"') { if (raw[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c;
    } else if (c === '"' && cell === "") q = true;
    else if (c === delim) { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && raw[i + 1] === "\n") i++;
      row.push(cell); cell = ""; rows.push(row); row = [];
    } else cell += c;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(x => String(x).trim() !== ""));
}
const NUM_RE = /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i;
const NULL_RE = /^(|null|na|n\/a|nan|none|-)$/i;
function fmtNum(x) { return Number.isFinite(x) ? String(Number(x.toPrecision(10))) : String(x); }
function computeCsvStats(raw) {
  const all = parseDelimited(raw, 50001);
  if (all.length < 2) return null;
  const truncated = all.length > 50000;
  const rowsAll = truncated ? all.slice(0, 50000) : all;
  const width = Math.max(...rowsAll.slice(0, 200).map(r => r.length));
  if (width < 1 || width > 200) return null;
  const hasHeader = rowsAll[0].every(c => !NUM_RE.test(String(c).trim()));
  const names = hasHeader ? rowsAll[0].map((c, i) => String(c).trim() || "col" + (i + 1)) : Array.from({ length: width }, (_, i) => "col" + (i + 1));
  const body = hasHeader ? rowsAll.slice(1) : rowsAll;
  const cols = [];
  for (let i = 0; i < Math.min(width, 40); i++) {
    const vals = body.map(r => String(r[i] == null ? "" : r[i]).trim());
    const nonNull = vals.filter(v => !NULL_RE.test(v));
    const nulls = vals.length - nonNull.length;
    const nums = nonNull.filter(v => NUM_RE.test(v)).map(Number);
    const col = { name: names[i] || "col" + (i + 1), nulls, count: nonNull.length };
    if (nonNull.length && nums.length / nonNull.length >= 0.9) {
      const s = nums.slice().sort((a, b) => a - b);
      const sum = nums.reduce((a, b) => a + b, 0);
      col.type = "number"; col.sum = sum; col.mean = sum / nums.length; col.min = s[0]; col.max = s[s.length - 1];
      col.median = s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
    } else {
      col.type = "text";
      const freq = new Map();
      nonNull.forEach(v => freq.set(v, (freq.get(v) || 0) + 1));
      col.unique = freq.size;
      col.top = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([v, n]) => v.slice(0, 40) + " (" + n + ")");
    }
    cols.push(col);
  }
  return { rows: body.length, cols, hasHeader, truncated, columnsShown: cols.length, columnsTotal: width };
}
function statsToText(st) {
  const lines = [`Rows (excluding header): ${st.rows}; columns: ${st.columnsTotal}; header detected: ${st.hasHeader ? "yes" : "no"}${st.truncated ? "; only the first 50000 rows were counted" : ""}.`];
  st.cols.forEach(c => {
    if (c.type === "number") lines.push(`- ${c.name} [number]: count=${c.count}, nulls=${c.nulls}, sum=${fmtNum(c.sum)}, mean=${fmtNum(c.mean)}, median=${fmtNum(c.median)}, min=${fmtNum(c.min)}, max=${fmtNum(c.max)}`);
    else lines.push(`- ${c.name} [text]: count=${c.count}, nulls=${c.nulls}, unique=${c.unique}, most frequent: ${c.top.join("; ") || "n/a"}`);
  });
  if (st.columnsTotal > st.columnsShown) lines.push(`(Only the first ${st.columnsShown} columns are summarized.)`);
  return lines.join("\n");
}
function renderStatsBox(st) {
  const box = $("dataStats");
  box.replaceChildren();
  if (!st) { box.classList.add("hidden"); return; }
  const h = document.createElement("strong"); h.textContent = t("statsTitle", st.rows, st.columnsTotal);
  const wrap = document.createElement("div"); wrap.className = "stats-scroll";
  const tb = document.createElement("table");
  const hr = tb.createTHead().insertRow();
  ["statsCol", "statsType", "statsNulls", "statsSum", "statsMean", "statsMin", "statsMax"].forEach(k => { const th = document.createElement("th"); th.textContent = t(k); hr.appendChild(th); });
  const bd = tb.createTBody();
  st.cols.forEach(c => {
    const r = bd.insertRow();
    const vals = c.type === "number" ? [c.name, t("statsNumber"), c.nulls, fmtNum(c.sum), fmtNum(c.mean), fmtNum(c.min), fmtNum(c.max)] : [c.name, t("statsText"), c.nulls, "", "", "", ""];
    vals.forEach(v => { r.insertCell().textContent = v; });
  });
  wrap.appendChild(tb);
  const note = document.createElement("small"); note.textContent = t("statsNote");
  box.append(h, wrap, note);
  box.classList.remove("hidden");
}

let pdfJsPromise = null;
function loadPdfJs() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  if (pdfJsPromise) return pdfJsPromise;
  pdfJsPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
    script.onload = () => window.pdfjsLib ? resolve(window.pdfjsLib) : reject(new Error("PDF.js unavailable"));
    script.onerror = () => reject(new Error("PDF.js failed to load"));
    document.head.appendChild(script);
  });
  return pdfJsPromise;
}

function bindFile(inputId, areaId) {
  $(inputId).addEventListener("change", async () => {
    const f = $(inputId).files[0];
    if (!f) return;
    if (f.size > MAX_FILE_BYTES) { alert(t("fileTooBig")); $(inputId).value = ""; return; }
    const isPdf = inputId === "sumFile" && (f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"));
    if (isPdf) {
      try {
        const pdfLib = await loadPdfJs();
        pdfLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
        const pdf = await pdfLib.getDocument({ data: await f.arrayBuffer() }).promise;
        const pages = [];
        for (let pageNo = 1; pageNo <= pdf.numPages; pageNo++) {
          const page = await pdf.getPage(pageNo);
          const content = await page.getTextContent();
          pages.push(content.items.map(item => item.str).join(" "));
        }
        $(areaId).value = pages.join("\n\n").trim();
        if (!$(areaId).value) alert(t("pdfNoText"));
      } catch (err) {
        alert(t("fileReadErr"));
      } finally {
        $(inputId).value = "";
      }
      return;
    }
    const r = new FileReader();
    r.onload = () => { $(areaId).value = String(r.result); };
    r.onerror = () => alert(t("fileReadErr"));
    r.readAsText(f);
    $(inputId).value = "";
  });
}
bindFile("dataFile", "dataText");
bindFile("sumFile", "sumText");

// يرسل نفس الطلب لكل النماذج المختارة، واحداً تلو الآخر (كما كان سابقاً)
async function runOnModels(prompt, resultsEl, btn, noteText, opts = {}) {
  const limitBanner = $("limitBanner");
  limitBanner.classList.add("hidden");
  resultsEl.innerHTML = "";

  if (noteText) {
    const n = document.createElement("div");
    n.className = "muted";
    n.style.gridColumn = "1 / -1";
    n.textContent = noteText;
    resultsEl.appendChild(n);
  }

  running = true;
  syncButtons();
  btn.textContent = t("runningBtn");

  const activeModels = MODELS.filter(m => selectedModels.has(m.id));
  const cards = new Map();

  activeModels.forEach(m => {
    const card = document.createElement("div");
    card.className = "res";
    const head = document.createElement("div");
    head.className = "res-head";
    const h = document.createElement("h4");
    h.textContent = m.label;
    const copy = document.createElement("button");
    copy.type = "button";
    copy.className = "copy hidden";
    copy.textContent = t("copyBtn");
    const save = document.createElement("button");
    save.type = "button";
    save.className = "copy hidden";
    save.textContent = t("saveBtn");
    const share = document.createElement("button");
    share.type = "button";
    share.className = "share hidden";
    share.textContent = t("shareBtn");
    head.append(h, copy, share, save);
    const meta = document.createElement("div");
    meta.className = "res-meta";
    meta.innerHTML = `<span class="res-dot"></span><span>${t("responseWorking")}</span>`;
    const body = document.createElement("div");
    body.className = "body muted";
    body.textContent = t("working");
    card.classList.add("loading");
    card.append(head, meta, body);
    resultsEl.appendChild(card);
    cards.set(m.id, { card, meta, body, copy, share, save, startedAt: performance.now() });
  });

  // كل نموذج كيخدم بوحدو وفنفس الوقت: فشل واحد ما كيوقفش الباقي، والمقارنة كتسالي أسرع
  let expired = false;
  const runOne = async (m) => {
    const c = cards.get(m.id);
    const { card, meta, body, copy, share, save } = c;
    const startedAt = performance.now();
    // reset the card (also used when the user presses Retry after a timeout)
    card.classList.remove("failed", "done"); card.classList.add("loading");
    body.classList.add("muted"); body.textContent = t("working");
    meta.innerHTML = `<span class="res-dot"></span><span>${t("responseWorking")}</span>`;
    card.querySelectorAll(".retry-btn,.kit-export").forEach(x => x.remove());
    const wakeTimer = setTimeout(() => { body.textContent = t("wakingMsg"); }, 8000);
    try {
      const res = await fetchWithRetry(BACKEND_URL + "/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + token
        },
        body: JSON.stringify({ model: m.id, prompt })
      }, 60000, () => { body.textContent = t("wakingMsg"); });
      const data = await res.json();

      if (res.status === 401) { if (!expired) { expired = true; sessionExpired(); } return; }

      if (res.status === 429) {
        body.textContent = t("limitReachedShort");
        card.classList.remove("loading"); card.classList.add("failed");
        meta.innerHTML = `<span class="res-dot"></span><span>${t("responseFailed")}</span>`;
        limitBanner.textContent = t(data.trial_ended ? "limitBannerTrial" : "limitBannerDaily");
        limitBanner.classList.remove("hidden");
        return;
      }

      if (res.status === 503 && data.provider_limit) {
        // حد المزودين: رسالة قصيرة فـ البطاقة وبانر واحد فوق، بدل تكرار نفس الخطأ فـ كل نموذج
        body.textContent = t("providerLimitShort");
        card.classList.remove("loading"); card.classList.add("failed");
        meta.innerHTML = `<span class="res-dot"></span><span>${t("responseFailed")}</span>`;
        limitBanner.textContent = t("providerLimitBanner");
        limitBanner.classList.remove("hidden");
        return;
      }

      if (data.error) {
        body.textContent = t("errorPrefix") + data.error;
        card.classList.remove("loading"); card.classList.add("failed");
        meta.innerHTML = `<span class="res-dot"></span><span>${t("responseFailed")}</span>`;
      } else {
        let shown = data.text, kitObj = null;
        if (opts.kit) { kitObj = parseKit(data.text); if (kitObj) shown = formatKit(kitObj); }
        shown = localizeFallbackNote(shown);
        body.innerHTML = renderRichText(shown);
        body.classList.remove("muted");
        card.classList.remove("loading"); card.classList.add("done");
        if (data.fallback) {
          const hd = card.querySelector("h4");
          if (hd) { hd.textContent = t("fallbackHeader", m.label, data.model_used || t("fallbackModel")); hd.classList.add("res-fallback"); }
        }
        meta.innerHTML = `<span class="res-dot"></span><span>${t("responseReady")} · ${t("responseTime", performance.now() - startedAt)}${data.fallback ? " · " + t("fallbackBadge") : ""}</span>`;
        copy.classList.remove("hidden");
        share.classList.remove("hidden");
        addShareButton(share, () => `${m.label}\n\n${localizeFallbackNote(data.text)}\n\n— QueryMix`);
        copy.onclick = async () => {
          try {
            await navigator.clipboard.writeText(body.textContent);
            copy.textContent = t("copiedBtn");
            setTimeout(() => { copy.textContent = t("copyBtn"); }, 1500);
          } catch (e) {}
        };
        save.classList.remove("hidden");
        save.onclick = () => saveResultToLibrary({
          kind: "chat",
          title: m.label,
          content: data.text,
          model: m.id
        }, save);
        if (kitObj) card.appendChild(buildKitExport(kitObj));
      }
    } catch (err) {
      if (err && err.timeout) {
        // never auto-retried: the request may already have been counted
        body.textContent = t("timeoutMsg");
        const rb = document.createElement("button");
        rb.type = "button"; rb.className = "btn btn-w btn-sm retry-btn"; rb.textContent = t("retryBtn");
        rb.onclick = async () => { rb.disabled = true; await runOne(m); refreshUsage(); };
        card.appendChild(rb);
      } else {
        body.textContent = t("connErrorPrefix") + err.message;
      }
      card.classList.remove("loading"); card.classList.add("failed");
      meta.innerHTML = `<span class="res-dot"></span><span>${t("responseFailed")}</span>`;
    } finally {
      clearTimeout(wakeTimer);
    }
  };
  await Promise.all(activeModels.map(runOne));

  running = false;
  btn.textContent = t(btn.dataset.i18n);
  syncButtons();
  refreshUsage();
}

// ---------- Tool 1: مقارنة النماذج (سؤال عام، بلا تعليمات تحرير) ----------
$("editRun").onclick = () => {
  if (!guard(true)) return;
  const raw = $("editText").value.trim();
  if (!raw) { alert(t("emptyTextAlert")); return; }
  const { text, cut } = clip(raw, MAX_TEXT_CHARS);
  runOnModels(text, $("editResults"), $("editRun"), cut ? t("truncated") : "");
};

// ---------- Tool 2: تلخيص النصوص ----------
const SUM_LEN = {
  short: "in 2 to 3 sentences",
  medium: "in one short paragraph of about 100 words",
  long: "in a detailed summary of about 250 words"
};

$("sumRun").onclick = () => {
  if (!guard(true)) return;
  const raw = $("sumText").value.trim();
  if (!raw) { alert(t("emptyTextAlert")); return; }
  const { text, cut } = clip(raw, MAX_TEXT_CHARS);
  const len = SUM_LEN[$("sumLenSel").value];
  const fmt = $("sumFmtSel").value === "bullets" ? "as clear bullet points" : "as flowing prose";
  const prompt = `Summarize the following text ${len}, ${fmt}. Reply in the same language as the text. Use only information found in the text; do not add facts or opinions.\n\nText:\n"""\n${text}\n"""`;
  runOnModels(prompt, $("sumResults"), $("sumRun"), cut ? t("truncated") : "");
};

// ---------- الوكلاء ----------
$("agentSel").onchange = renderAgents;
$("agentRun").onclick = () => {
  if (!guard(true)) return;
  const raw = $("agentText").value.trim();
  if (!raw) { alert(t("emptyAgentAlert")); return; }
  const a = AGENTS.find(x => x.id === $("agentSel").value) || AGENTS[0];
  const { text, cut } = clip(raw, MAX_TEXT_CHARS);
  const prompt = `${a.i}\nUnless the user asks otherwise, reply in the same language as the user's request.\n\nUser request:\n"""\n${text}\n"""`;
  runOnModels(prompt, $("agentResults"), $("agentRun"), cut ? t("truncated") : "");
};

// ---------- Tool 3: تحليل البيانات ----------
function describeData(text) {
  const lines = text.split(/\r?\n/).filter(l => l.trim() !== "");
  const first = lines[0] || "";
  const counts = { ",": 0, ";": 0, "\t": 0, "|": 0 };
  for (const ch of first) if (ch in counts) counts[ch]++;
  const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  const cols = best[1] > 0 ? best[1] + 1 : 1;
  return { rows: lines.length, cols };
}

$("dataRun").onclick = () => {
  if (!guard(true)) return;
  const raw = $("dataText").value.trim();
  if (!raw) { alert(t("emptyDataAlert")); return; }
  const info = describeData(raw);
  const { text, cut } = clip(raw, MAX_DATA_CHARS);
  let stats = null;
  try { stats = computeCsvStats(raw); } catch (e) { stats = null; }
  renderStatsBox(stats);
  const question = $("dataQ").value.trim() ||
    "Describe the dataset, give key statistics, point out notable patterns or anomalies, and finish with 3 actionable insights.";
  const prompt =
`You are a careful data analyst. The dataset below has about ${info.rows} lines (including a header if present) and about ${info.cols} columns.${cut ? (stats ? " Only the first part of the raw data is shown below, but the computed statistics cover the whole dataset." : " Only the first part of the data is shown, so say clearly that your findings are based on a partial sample.") : ""}
${stats ? `
Computed statistics (exact values calculated by code in the browser; use them as given, do NOT recalculate them, and focus on interpreting them):
${statsToText(stats)}
` : ""}Task: ${question}
Rules: use only the data provided; ${stats ? "quote the computed statistics for totals, averages, minimums, maximums and null counts, and for any other number show briefly how you got it" : "show briefly how you got each number"}; never invent values; say so if the data is insufficient to answer. Reply in ${LANG_NAMES[currentLang]}.

Data:
"""
${text}
"""`;
  runOnModels(prompt, $("dataResults"), $("dataRun"), cut ? t("truncated") : "");
};

// ---------- Tool 4: توليد الصور (عدة نماذج، عبر السيرفر) ----------
// المفتاح السري لخدمة الصور يبقى فـ السيرفر (Render) ولا يظهر أبداً فـ المتصفح.
// ---------- Tool 4: توليد الصور (عبر السيرفر، نماذج بعدة مزودين مع fallback تلقائي) ----------
const IMG_STYLES = {
  none: "",
  real: "photorealistic, high detail, natural lighting",
  digital: "digital illustration, vibrant colors, detailed",
  anime: "anime style, clean lines, expressive",
  "3d": "3D render, soft lighting, high quality",
  water: "watercolor painting, soft textures"
};
const MAX_IMG_MODELS = 3;
// أبعاد مطلوبة (ماشي مضمونة لكل النماذج)
const IMAGE_RATIOS = {
  square:    { width: 1024, height: 1024, ar: "1 / 1" },
  portrait:  { width: 576,  height: 1024, ar: "9 / 16" },
  landscape: { width: 1024, height: 576,  ar: "16 / 9" }
};
// القالب تعليمات إضافية كتتجمع مع وصف المستخدم، وما كتبدلوش
const IMAGE_TEMPLATE_PROMPTS = {
  product:   "clean commercial product photography, clear subject, studio light",
  ad:        "polished advertising visual with a clear focal point and usable composition",
  realistic: "natural photographic look, realistic materials and lighting",
  creative:  "imaginative artwork with a distinctive visual direction"
};
let selectedImageTemplate = null;
const IMAGE_PROMPT_MAX = 500;
// تُستعمل فقط إذا تعذّر الوصول لـ /api/images/models فـ السيرفر، باش الأداة تبقى خدامة
const FALLBACK_IMAGE_MODELS = [
  { id: "flux", label: "FLUX.1 Schnell" },
  { id: "sdxl", label: "Stable Diffusion XL" },
  { id: "dreamshaper", label: "DreamShaper" },
  { id: "pollinations-flux", label: "Flux (Free)" },
  { id: "zimage", label: "Z-Image Turbo" },
  { id: "sana", label: "Sana" },
  { id: "flux-klein", label: "FLUX Klein" },
  { id: "sdxl-lightning", label: "SDXL Lightning" }
];
let IMAGE_MODELS = [];
let selectedImgModels = new Set();

function renderImgChips() {
  const box = $("imgModelChips");
  box.innerHTML = "";
  IMAGE_MODELS.forEach(m => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip";
    chip.textContent = m.label || m.id;
    chip.setAttribute("aria-pressed", selectedImgModels.has(m.id));
    chip.onclick = () => {
      if (selectedImgModels.has(m.id)) selectedImgModels.delete(m.id);
      else if (selectedImgModels.size < MAX_IMG_MODELS) selectedImgModels.add(m.id);
      else return;
      chip.setAttribute("aria-pressed", selectedImgModels.has(m.id));
      updateImgEstimate();
    };
    box.appendChild(chip);
  });
  updateImgEstimate();
}

function currentImgDimensions() {
  return IMAGE_RATIOS[$("imgRatioSel").value] || IMAGE_RATIOS.square;
}

function updateImgEstimate() {
  const box = $("imgEstimate");
  if (!box) return;
  const n = selectedImgModels.size;
  box.innerHTML = "";
  const line = document.createElement("span");
  line.textContent = t("isEstimate", n);
  box.appendChild(line);
  const ratioKey = $("imgRatioSel").value;
  if (ratioKey !== "square") {
    // نبينو غير النماذج اللي مؤكد أنها ما كتضمنش النسبة، وما كنفترضوش دعم لشي نموذج
    const names = IMAGE_MODELS.filter(m => selectedImgModels.has(m.id) && m.supportsDims !== true).map(m => m.label);
    if (names.length) {
      const warn = document.createElement("span");
      warn.className = "warn";
      warn.textContent = t("isRatioNote", names.join(", "));
      box.appendChild(warn);
    }
  }
  $("imgResults").style.setProperty("--img-ar", currentImgDimensions().ar);
}

document.querySelectorAll("#imgTemplates .is-tpl").forEach(b => {
  b.onclick = () => {
    const key = b.dataset.tpl;
    selectedImageTemplate = selectedImageTemplate === key ? null : key; // ضغطة ثانية كتلغي القالب
    document.querySelectorAll("#imgTemplates .is-tpl").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.tpl === selectedImageTemplate)));
    updateImgEstimate();
  };
});
$("imgRatioSel").onchange = updateImgEstimate;
$("imgStyleSel").addEventListener("change", updateImgEstimate);

async function loadImageModels() {
  try {
    const res = await fetch(BACKEND_URL + "/api/images/models");
    if (!res.ok) throw new Error("no image service");
    const data = await res.json();
    IMAGE_MODELS = (data.models || [])
      .filter(m => m && m.key)
      .map(m => ({ id: m.key, label: m.name || m.key, supportsDims: typeof m.supports_dimensions === "boolean" ? m.supports_dimensions : null }));
    if (!IMAGE_MODELS.length) throw new Error("empty");
  } catch (e) {
    // السيرفر ما عندوش هاد المسار بعد (أو تعطل)، نستعملو قائمة احتياطية باش الأداة تخدم
    IMAGE_MODELS = FALLBACK_IMAGE_MODELS;
  }
  selectedImgModels = new Set(IMAGE_MODELS.slice(0, 2).map(m => m.id));
  renderImgChips();
}

let lastImgUsage = null;

function renderImgUsage(d) {
  lastImgUsage = d;
  const pill = $("imgUsagePill");
  updateImgEstimate();
  if (!token) { dashImgUsage = null; pill.textContent = t("guestLabel"); return; }
  if (!d) { pill.textContent = "..."; return; }
  pill.textContent = t("imgRemainingLabel", d.remaining, d.limit);
  updateImgEstimate();
  dashImgUsage = d;
  renderDashboard();
}

async function refreshImageUsage() {
  if (!token) { renderImgUsage(null); return; }
  try {
    const res = await fetch(BACKEND_URL + "/api/images/usage", {
      headers: { "Authorization": "Bearer " + token }
    });
    if (res.status === 401) { renderImgUsage(null); return; }
    const data = await res.json();
    renderImgUsage(data);
  } catch (e) { /* صامت */ }
}

$("imgRun").onclick = async () => {
  if (!guard(false)) return;
  const p = $("imgPrompt").value.trim();
  if (!p) { alert(t("emptyImgAlert")); return; }
  const models = IMAGE_MODELS.filter(m => selectedImgModels.has(m.id));
  if (models.length === 0) { alert(t("noModelAlert")); return; }

  const style = IMG_STYLES[$("imgStyleSel").value] || "";
  const templateText = selectedImageTemplate ? IMAGE_TEMPLATE_PROMPTS[selectedImageTemplate] : "";
  const full = [templateText, p, style].filter(Boolean).join(", ");
  if (full.length > IMAGE_PROMPT_MAX) { alert(t("isTooLong")); return; }

  // حجب مبكر: ما كنخترعوش حصة إلا ما تحمّلاتش بيانات الاستعمال
  if (lastImgUsage && typeof lastImgUsage.remaining === "number" && lastImgUsage.remaining < models.length) {
    alert(t("isNotEnoughQuota", lastImgUsage.remaining, models.length));
    return;
  }
  const dimensions = currentImgDimensions();

  const out = $("imgResults");
  out.innerHTML = "";

  const btn = $("imgRun");
  running = true;
  syncButtons();
  btn.textContent = t("runningBtn");

  const cards = new Map();
  models.forEach(m => {
    const card = document.createElement("div");
    card.className = "res";
    const head = document.createElement("div");
    head.className = "res-head";
    const title = document.createElement("h4");
    title.textContent = m.label || m.id;
    const save = document.createElement("button");
    save.type = "button";
    save.className = "copy hidden";
    save.textContent = t("imgSave");
    head.append(title, save);
    const body = document.createElement("div");
    body.className = "body ph muted";
    body.textContent = t("imgLoading");
    const meta = document.createElement("div");
    meta.className = "is-meta hidden";
    card.append(head, meta, body);
    out.appendChild(card);
    cards.set(m.id, { body, save, meta, m });
  });

  let lastUsage = null;
  let stopAll = false;
  const runOne = async (m) => {
    if (stopAll) return;
    const { body, save, meta } = cards.get(m.id);
    const startedAt = performance.now();
    try {
      const res = await fetchWithTimeout(BACKEND_URL + "/api/images/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
        body: JSON.stringify({ model: m.id, prompt: full, width: dimensions.width, height: dimensions.height })
      }, 90000);

      const data = await res.json().catch(() => ({}));

      if (res.status === 401) { stopAll = true; sessionExpired(); return; }
      if (!res.ok) throw new Error(data.error || t("imgError"));
      if (!data.image) throw new Error(t("imgError"));

      const img = document.createElement("img");
      img.src = data.image;
      img.alt = p;
      body.className = "body";
      body.replaceChildren(img);
      save.classList.remove("hidden");

      // شفافية النتيجة: النموذج المطلوب، المستعمل فعلا (بديل؟)، والوقت
      const secs = ((performance.now() - startedAt) / 1000).toFixed(1);
      const used = data.model || m.label;
      const row = (label, value) => {
        const s = document.createElement("span");
        s.append(label + ": ");
        const b = document.createElement("b");
        b.textContent = value;
        s.appendChild(b);
        return s;
      };
      meta.replaceChildren(row(t("isRequested"), m.label), row(t("isUsed"), used), row(t("isTime"), secs + "s"));
      if (used !== m.label) {
        const n1 = document.createElement("span"); n1.className = "note"; n1.textContent = t("isFallback") + ": " + used;
        meta.appendChild(n1);
      }
      const dimsOk = typeof data.dimensions_applied === "boolean" ? data.dimensions_applied : null;
      if (dimsOk === false && (dimensions.width !== dimensions.height)) {
        const n2 = document.createElement("span"); n2.className = "note"; n2.textContent = t("isNoRatio");
        meta.appendChild(n2);
      }
      meta.classList.remove("hidden");

      save.onclick = () => {
        const a = document.createElement("a");
        a.href = data.image;
        const mime = (data.image.match(/^data:(image\/[a-z0-9.+-]+);/i) || [])[1] || "image/png";
        const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[mime.toLowerCase()] || "png";
        a.download = `querymix-${Date.now()}.${ext}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      };
      if (typeof data.remaining === "number") lastUsage = { remaining: data.remaining };
    } catch (err) {
      body.className = "body ph bad";
      body.textContent = err.message || t("imgError");
    }
  };
  // نولدو نموذجين فـ نفس الوقت بلا ما نتجاوزو حدود المزودين المجانيين (كان كيدير وحدة وحدة وكيبطّأ)
  const queue = models.slice();
  const IMG_CONCURRENCY = 2;
  await Promise.all(Array.from({ length: Math.min(IMG_CONCURRENCY, queue.length) }, async () => {
    while (queue.length && !stopAll) await runOne(queue.shift());
  }));

  running = false;
  btn.textContent = t("imgRun");
  syncButtons();
  if (lastUsage) refreshImageUsage();
};


// ---------- Product Listing Lab ----------
function buildProductPrompt() {
  const name = $("plName").value.trim();
  const features = $("plFeatures").value.trim();
  const audience = $("plAudience").value.trim();
  const language = LANG_NAMES[$("plLanguage").value] || "English";
  const task = $("plTask").value;
  const extra = $("plExtra").value.trim();

  const tasks = {
    description: "Write a clear product description with a headline, benefits based only on the supplied information, and a call to action.",
    seo: "Create an SEO title, a meta description, a product description and relevant keywords.",
    ad: "Create three marketing ad variations, each with a headline and a call to action.",
    all: "Create a product description, SEO content (title, meta description, keywords) and three marketing ad variations.",
    kit: `Create a complete listing kit using EXACTLY this format. Put each heading on its own line, keep the headings in English exactly as written, and write nothing before the first heading. Write the content under each heading in the requested language, as plain text without markdown, emojis or hashtags.
## TITLE
(one product title, at most 70 characters)
## DESCRIPTION
(one short paragraph of 2 to 4 sentences)
## BULLETS
(exactly 5 lines, each starting with "- ")
## SEO_TITLE
(at most 60 characters)
## SEO_DESCRIPTION
(at most 155 characters)
## AD_FACEBOOK
(one ad hook, at most 125 characters)
## AD_INSTAGRAM
(one ad hook, at most 125 characters)
## AD_TIKTOK
(one ad hook, at most 100 characters)`
  };

  return `You are an ecommerce content specialist.

Write all the content in this language: ${language}.

Product name: """${name}"""

Verified product information (the only facts you may use): """${features}"""

Target audience: ${audience || "Not specified"}

Task: ${tasks[task] || tasks.description}

Additional instructions: ${extra || "Use a professional and clear tone."}
${brandVoicePromptLine()}
IMPORTANT RULES:
- Use only the supplied product information.
- Never invent specifications, materials, sizes, guarantees or product benefits.
- Do not assume free delivery, discounts or certifications.
- If information is missing, do not fabricate it.
- Do not promise sales increases or guaranteed SEO ranking.
- Make the output clear, useful and suitable for an online store.`;
}

// حالة الزائر فـ Product Listing Lab: بلا جدار تسجيل صامت — عرض واضح للتجربة + مثال على المخرجات.
function showPlGuestCard() {
  const box = $("plResults");
  box.innerHTML = `<div style="grid-column:1/-1;background:#fff;border:1px solid #e6e1f5;border-radius:16px;padding:22px;max-width:640px;text-align:start">
    <h4 style="margin:0 0 8px;font-size:1.15rem">${t("plGuestTitle")}</h4>
    <p style="margin:0 0 16px;color:#4a4a4a">${t("plGuestBody")}</p>
    <div style="border:1px solid #eee;border-radius:12px;padding:14px;background:#faf9ff">
      <div class="hint" style="margin:0 0 8px">${t("plGuestSampleLabel")}</div>
      <strong style="display:block;margin-bottom:6px">${t("shOutTitle")}</strong>
      <p style="margin:0 0 8px">${t("shOutDesc")}</p>
      <span class="hint">${t("shNote")}</span>
    </div>
    <button type="button" class="btn btn-p" id="plGuestCta" style="margin-top:16px">${t("plGuestCta")}</button>
  </div>`;
  $("plGuestCta").onclick = () => openAuth(true);
  box.scrollIntoView({ behavior: "smooth", block: "center" });
}

$("plRun").onclick = () => {
  if (!token) { showPlGuestCard(); return; }
  if (!guard(true)) return;
  const name = $("plName").value.trim();
  const features = $("plFeatures").value.trim();
  if (!name || !features) { alert(t("plRequired")); return; }
  runOnModels(buildProductPrompt(), $("plResults"), $("plRun"), "", { kit: $("plTask").value === "kit" });
};

// ---------- V4.6: Product Lab extras (brand voice, draft, example) ----------
(function initProductLabExtras() {
  const bv = loadBrandVoice();
  const fields = { tone: "bvTone", use: "bvUse", avoid: "bvAvoid", notes: "bvNotes" };
  if (bv) {
    Object.entries(fields).forEach(([k, id]) => { $(id).value = bv[k] || ""; });
    $("bvApply").checked = bv.apply !== false;
    $("bvBox").open = false;
  }
  const status = (key) => { $("bvStatus").textContent = key ? t(key) : ""; };
  $("bvSave").onclick = () => {
    const o = { apply: $("bvApply").checked };
    Object.entries(fields).forEach(([k, id]) => { o[k] = $(id).value.trim().slice(0, 300); });
    try { localStorage.setItem(BV_KEY, JSON.stringify(o)); status("bvSaved"); } catch (e) { status("bvSaveFail"); }
  };
  $("bvClear").onclick = () => {
    try { localStorage.removeItem(BV_KEY); } catch (e) {}
    Object.values(fields).forEach(id => { $(id).value = ""; });
    $("bvApply").checked = true; status("bvCleared");
  };
  $("bvApply").onchange = () => { const cur = loadBrandVoice(); if (cur) { cur.apply = $("bvApply").checked; try { localStorage.setItem(BV_KEY, JSON.stringify(cur)); } catch (e) {} } };

  // draft of the form (kept on this device for 7 days; cleared on logout)
  const dIds = ["plName", "plFeatures", "plAudience", "plLanguage", "plTask", "plExtra"];
  const draft = qmCache.get("pl_draft", 7 * 24 * 3600 * 1000);
  if (draft) dIds.forEach(id => { if (draft[id] != null && !$(id).value) $(id).value = draft[id]; });
  let dt = null;
  const saveDraft = () => { clearTimeout(dt); dt = setTimeout(() => { const o = {}; dIds.forEach(id => { o[id] = $(id).value; }); qmCache.set("pl_draft", o); }, 600); };
  dIds.forEach(id => { $(id).addEventListener("input", saveDraft); $(id).addEventListener("change", saveDraft); });

  $("plExample").onclick = () => {
    $("plName").value = t("exName"); $("plFeatures").value = t("exFeatures"); $("plAudience").value = t("exAudience");
    $("plLanguage").value = currentLang; $("plTask").value = "kit"; saveDraft();
  };
})();
$("navProductLab").addEventListener("click", () => setTool("productLab"));
$("heroPlBadge").addEventListener("click", () => setTool("productLab"));
$("heroCta1Link").addEventListener("click", () => setTool("productLab"));
$("showcaseCta").addEventListener("click", () => setTool("productLab"));
$("plSecBtn").addEventListener("click", () => { setTool("productLab"); $("tools").scrollIntoView(); });


// ---------- Redesign v11 additions (UI only; no change to API/auth/payment/usage logic) ----------

// SEO/social meta follows the selected language
function updateMetaTags() {
  const set = (id, v) => { const el = $(id); if (el) el.setAttribute("content", v); };
  set("metaDesc", t("metaDesc"));
  set("ogDesc", t("metaDesc")); set("twDesc", t("metaDesc"));
  set("ogTitle", t("pageTitle")); set("twTitle", t("pageTitle"));
}

// Dashboard: only values returned by existing endpoints
//   /api/usage        -> is_premium, in_trial, trial_days_left, chat_used, chat_limit, chat_remaining
//   /api/images/usage -> used, limit, remaining
//   /api/saved-results-> results[] (count)
//   session           -> email (localStorage azizart_email)
function setBar(id, used, limit) {
  const el = $(id);
  if (!el) return;
  el.style.width = (limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0) + "%";
}
var savedItems = [];
function renderDashboard() {
  if (!token) return;
  $("dashEmail").textContent = userEmail || "";
  $("dashWelcomeEmail").textContent = userEmail || "";
  const d = lastUsage;
  const num = (v) => typeof v === "number" && isFinite(v);
  if (d) {
    $("dashPlan").textContent = d.is_premium ? t("dashPlanPremium") : (d.in_trial ? t("dashPlanTrial") : t("dashPlanEnded"));
    $("dashSubStatus").textContent = d.is_premium ? t("dashStatusActive") : (d.in_trial ? t("dashStatusTrial") : t("dashStatusNone"));
    const showTrial = !d.is_premium && d.in_trial && num(d.trial_days_left);
    $("dashTrialLeft").textContent = showTrial ? String(d.trial_days_left) : "";
    $("dashTrialLeft").classList.toggle("hidden", !showTrial);
    $("dashTrialLeftLbl").classList.toggle("hidden", !showTrial);
    let chatShown = false;
    if (d.unlimited === true) { $("dashChatTxt").textContent = t("dashUnlimited"); setBar("dashChatBar", 0, 0); chatShown = true; }
    else if (num(d.chat_used) && num(d.chat_limit)) { $("dashChatTxt").textContent = `${d.chat_used} / ${d.chat_limit}`; setBar("dashChatBar", d.chat_used, d.chat_limit); chatShown = true; }
    $("dashChatRow").classList.toggle("hidden", !chatShown);
  } else {
    ["dashPlan", "dashSubStatus"].forEach(id => $(id).textContent = "");
    $("dashChatRow").classList.add("hidden");
  }
  const g = dashImgUsage;
  const imgOk = g && num(g.used) && num(g.limit);
  if (imgOk) { $("dashImgTxt").textContent = `${g.used} / ${g.limit}`; setBar("dashImgBar", g.used, g.limit); }
  $("dashImgRow").classList.toggle("hidden", !imgOk);
  $("dashSavedCount").textContent = savedCount == null ? "" : t("dashSavedCount", savedCount);
  const list = $("dashSavedList");
  list.replaceChildren();
  (savedItems || []).slice(0, 5).forEach(item => {
    const row = document.createElement("div");
    row.className = "saved-item";
    const info = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = item.title || t("savedTitle");
    const meta = document.createElement("small");
    const dt = item.created_at ? new Date(item.created_at) : null;
    meta.textContent = [item.model || item.kind, dt && !isNaN(dt) ? dt.toLocaleDateString() : ""].filter(Boolean).join(" · ");
    info.append(title, meta);
    const use = document.createElement("button");
    use.type = "button";
    use.className = "btn btn-w btn-sm";
    use.textContent = t("useSavedBtn");
    use.onclick = () => { closeDashboard(); setTool("edit"); $("editText").value = item.content || ""; $("tools").scrollIntoView({ block: "start" }); $("editText").focus(); };
    row.append(info, use);
    list.appendChild(row);
  });
}
function clearDashboard() {
  ["dashEmail", "dashWelcomeEmail", "dashPlan", "dashSubStatus", "dashTrialLeft", "dashChatTxt", "dashImgTxt", "dashSavedCount", "dashMsg"].forEach(id => { $(id).textContent = ""; });
  $("dashSavedList").replaceChildren();
  ["dashChatRow", "dashImgRow"].forEach(id => $(id).classList.add("hidden"));
  setBar("dashChatBar", 0, 0); setBar("dashImgBar", 0, 0);
  savedItems = [];
}
var dashLastFocus = null;
function openDashboard() {
  if (!token) return;
  dashLastFocus = document.activeElement;
  $("dashboard").classList.remove("hidden");
  document.body.classList.add("dash-open");
  setMenu(false);
  renderDashboard();
  refreshUsage(); refreshImageUsage(); loadSavedResults();
  $("dashTitle").focus();
}
function closeDashboard() {
  if ($("dashboard").classList.contains("hidden")) return;
  $("dashboard").classList.add("hidden");
  document.body.classList.remove("dash-open");
  if (dashLastFocus && document.contains(dashLastFocus) && token) dashLastFocus.focus();
  dashLastFocus = null;
}
$("dashBack").onclick = closeDashboard;
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("dashboard").classList.contains("hidden") && !document.querySelector(".modal.open")) closeDashboard(); });
$("dashPricingLink").addEventListener("click", () => { closeDashboard(); });
$("dashOpenWorkspace").onclick = () => { closeDashboard(); $("tools").scrollIntoView(); };
$("dashSavedBtn").onclick = () => { closeDashboard(); loadSavedResults(); $("savedList").scrollIntoView({ block: "center" }); };
$("dashLogoutBtn").onclick = () => { logout(); window.scrollTo(0, 0); };
$("dashResetBtn").onclick = async () => {
  const msg = $("dashMsg");
  if (!userEmail) return;
  $("dashResetBtn").disabled = true;
  msg.textContent = t("working");
  try {
    const res = await fetch(BACKEND_URL + "/api/auth/forgot", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: userEmail, lang: currentLang })
    });
    const data = await res.json().catch(() => ({}));
    msg.textContent = res.ok ? t("forgotSent") : (data.error || t("genericError"));
  } catch (e) { msg.textContent = t("connError"); }
  $("dashResetBtn").disabled = false;
};
$("dashLogoutBtn").classList.add("btn-w");

// Password visibility toggles (login / register / reset)
function syncPwToggle(btn) {
  const input = $(btn.dataset.pwFor);
  const shown = input.type === "text";
  btn.textContent = shown ? "🙈" : "👁";
  btn.setAttribute("aria-pressed", shown ? "true" : "false");
  btn.setAttribute("aria-label", t(shown ? "pwHide" : "pwShow"));
}
document.querySelectorAll(".pw-toggle").forEach(btn => {
  btn.addEventListener("click", () => {
    const input = $(btn.dataset.pwFor);
    input.type = input.type === "password" ? "text" : "password";
    syncPwToggle(btn);
    input.focus();
  });
  syncPwToggle(btn);
});
// reset password fields back to hidden whenever a modal closes/opens
["modal", "resetModal"].forEach(id => new MutationObserver(() => {
  if (!$(id).classList.contains("open")) document.querySelectorAll("#" + id + " .pw-toggle").forEach(b => {
    $(b.dataset.pwFor).type = "password"; syncPwToggle(b);
  });
}).observe($(id), { attributes: true, attributeFilter: ["class"] }));

// Keyboard activation for link-style controls in the auth modal
["switchLink", "forgotLink"].forEach(id => $(id).addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $(id).click(); }
}));

// Mobile comparison: sticky model-pill bar that jumps between the stacked cards
function buildResultNav(container) {
  const cards = Array.from(container.querySelectorAll(":scope > .res"));
  let nav = container.previousElementSibling;
  if (!nav || !nav.classList.contains("res-nav")) {
    if (cards.length < 2) return;
    nav = document.createElement("div");
    nav.className = "res-nav";
    nav.setAttribute("role", "group");
    container.before(nav);
  }
  nav.setAttribute("aria-label", t("compareSelectedLabel"));
  nav.replaceChildren();
  if (cards.length < 2) { nav.classList.add("hidden"); return; }
  nav.classList.remove("hidden");
  cards.forEach((card, i) => {
    const h = card.querySelector("h4");
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = h ? h.textContent : String(i + 1);
    b.setAttribute("aria-current", i === 0 ? "true" : "false");
    b.onclick = () => {
      card.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      nav.querySelectorAll("button").forEach(x => x.setAttribute("aria-current", x === b ? "true" : "false"));
    };
    nav.appendChild(b);
  });
}
document.querySelectorAll(".results.compare-layout").forEach(c => {
  let pending = false;
  new MutationObserver(() => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; buildResultNav(c); });
  }).observe(c, { childList: true });
});

// ---------- Init ----------
setTool("productLab");
(function () {
  let initial = "en";
  try {
    const saved = localStorage.getItem("qm_lang");
    if (saved && I18N[saved]) initial = saved;
    else {
      const n = (navigator.language || "").slice(0, 2);
      if (n === "fr" || n === "ar") initial = n;
    }
  } catch (e) {}
  setLanguage(initial);
})();
loadFreeModels();
loadImageModels();
refreshImageUsage();

// ---------- V4.3: optional original image slots ----------
// A slot shows images/<name>.webp ONLY if that file exists on the site. No file => nothing is rendered (no placeholder, no broken icon).
Object.assign(I18N.ar, { imgAltProductLab: "منتج مميز في استوديو تصوير تجاري", imgAltCompare: "ثلاث لوحات زجاجية تمثل إجابات ثلاثة نماذج ذكاء اصطناعي مرتبطة بسؤال واحد", imgAltText: "مستند رقمي تحيط به عناصر تحرير ذكية", imgAltImage: "استوديو إبداعي لتوليد الصور بالذكاء الاصطناعي", imgAltData: "لوحات تحليل بيانات ورسوم بيانية عائمة" });
Object.assign(I18N.fr, { imgAltProductLab: "Produit haut de gamme dans un studio photo commercial", imgAltCompare: "Trois panneaux de verre représentant les réponses de trois modèles d'IA reliés à une seule question", imgAltText: "Document numérique entouré d'éléments d'édition intelligents", imgAltImage: "Studio créatif de génération d'images par IA", imgAltData: "Panneaux d'analyse de données et graphiques flottants" });
Object.assign(I18N.en, { imgAltProductLab: "Premium product in a commercial photography studio", imgAltCompare: "Three glass panels representing three AI model answers connected to one question", imgAltText: "A digital document surrounded by intelligent editing elements", imgAltImage: "A creative AI image-generation studio", imgAltData: "Floating data analysis panels and charts" });
(function initAssetSlots() {
  const slots = [...document.querySelectorAll(".asset[data-asset]")];
  const files = {};
  const setAlt = (img, slot) => { img.alt = slot.dataset.decorative ? "" : t(slot.dataset.alt); };
  // Resolve to {src,w,h,source} for the first image that exists: the new original (images/<name>.webp), else the existing fallback.
  function probe(src) {
    if (!(src in files)) {
      files[src] = new Promise(res => {
        const p = new Image();
        p.onload = () => res({ src, w: p.naturalWidth, h: p.naturalHeight });
        p.onerror = () => res(null);
        p.src = src;
      });
    }
    return files[src];
  }
  function mount(slot) {
    const candidates = [[slot.dataset.src || ("images/" + slot.dataset.asset + ".webp"), "original"]];
    if (slot.dataset.fallback) candidates.push([slot.dataset.fallback, "fallback"]);
    (async () => {
      for (const [src, kind] of candidates) {
        const r = await probe(src);
        if (!r) continue;
        const img = document.createElement("img");
        img.src = r.src; img.width = r.w; img.height = r.h;
        if (slot.dataset.w) { img.width = +slot.dataset.w; img.height = +slot.dataset.h; }
        img.decoding = "async";
        if (!slot.dataset.eager) img.loading = "lazy";
        setAlt(img, slot);
        slot.replaceChildren(img);
        slot.dataset.source = kind;
        slot.classList.add("asset-ready");
        return;
      }
    })();
  }
  slots.forEach(mount);
  new MutationObserver(() => slots.forEach(s => { const img = s.querySelector("img"); if (img) setAlt(img, s); }))
    .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();

// ---------- روابط خارجية لكل أداة: /?tool=csv#tools ----------
// كل صفحة من صفحات الأدوات كتربط هنا، والأداة كتفتح مباشرة.
(function pickToolFromUrl() {
  renderToolPages();
  const key = (new URLSearchParams(location.search).get("tool") || "").toLowerCase();
  if (!key) return;
  const map = { productlab: "productLab", pl: "productLab", compare: "edit", edit: "edit",
                image: "image", data: "data", csv: "data", summary: "summary", summarize: "summary",
                agents: "agents", translator: "agents", writer: "agents", coder: "agents" };
  const tool = map[key];
  if (!tool) return;
  setTool(tool);
  if (["translator", "writer", "coder"].includes(key) && $("agentSel")) {
    renderAgents();
    $("agentSel").value = key;
    renderAgents();
  }
})();
