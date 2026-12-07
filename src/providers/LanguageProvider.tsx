import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { readString, writeString } from "@/lib/storage";

const translations = {
  ar: {
    appName: "العبها!",
    appNameLatin: "El3abha",
    tagline: "ألعاب أونلاين مع أصحابك",
    playAsGuest: "العب كضيف",
    whatsYourName: "اسمك إيه؟",
    nameWillShow: "الاسم ده هيظهر لأصحابك في الغرفة والنتائج",
    yourName: "اكتب اسمك",
    startPlaying: "يلا نلعب",
    skipName: "تخطي",
    enterYourName: "اكتب اسمك الأول أو دوس تخطي",
    loginOrCreate: "تسجيل الدخول أو إنشاء حساب",
    guestNote: "تقدر تبدأ كضيف وتعمل حساب في أي وقت",
    error: "حصل خطأ",
    tryAgain: "حاول مرة تانية",
    welcome: "أهلاً بيك",
    readyToPlay: "جاهز تلعب؟",
    guestMode: "داخل كضيف",
    player: "لاعب",
    createRoom: "إنشاء غرفة",
    createRoomSub: "ابدأ لعبة وادعُ أصحابك",
    joinRoom: "الانضمام لغرفة",
    joinRoomSub: "ادخل بكود الغرفة",
    popularGames: "ألعاب مشهورة",
    busComplete: "أتوبيس كومبليت",
    busDesc: "اختار حرف وجاوب في أسرع وقت",
    spy: "مين الجاسوس؟",
    spyDesc: "اكتشف مين الشخص المختلف",
    soon: "قريباً",
    home: "الرئيسية",
    games: "الألعاب",
    profile: "حسابي",
    gamesLibrary: "مكتبة الألعاب",
    drawGuess: "ارسم وخمّن",
    drawDesc: "ارسم كلمة وخلي أصحابك يخمنوها",
    trivia: "بنك المعلومات",
    triviaDesc: "منافسة أسئلة ثقافية وسرعة بديهة في جولات سريعة مع الشلة",
    mafia: "مافيا",
    mafiaDesc: "مين البريء ومين المافيا؟",
    guestPlayer: "لاعب ضيف",
    registeredAccount: "حساب مسجل",
    changeLanguage: "تغيير اللغة",
    signOut: "تسجيل الخروج",
    account: "حسابك",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    login: "دخول",
    createAccount: "إنشاء حساب",
    back: "رجوع",
    validation: "اكتب بريد صحيح وكلمة مرور 6 أحرف على الأقل",
    success: "تم",
    checkEmail: "راجع بريدك لتأكيد الحساب لو تأكيد البريد مفعّل",
    welcomeBack: "أهلاً بعودتك",
    chooseGame: "اختار اللعبة اللي تحب تلعبها",
    notConnected: "لسه بنجهز الاتصال",
    configureSupabaseFirst:
      "أضف بيانات مشروع Supabase وشغّل ملف قاعدة البيانات أولاً",
    roomMvpNote: "شارك كود الغرفة مع أصحابك عشان يدخلوا يلعبوا معاك",
    enterRoomCode: "اكتب كود الغرفة اللي صاحبك بعتهولك",
    invalidRoomCode: "الكود لازم يكون 6 حروف أو أرقام",
    roomNotFound: "مفيش غرفة بالكود ده، راجع الكود وجرب تاني",
    roomNotAccepting: "الغرفة بدأت خلاص، مش بتقبل لاعبين جداد",
    roomFull: "الغرفة كاملة",

    // Home
    roomCode: "كود الغرفة",
    join: "انضم بكود",
    joining: "بندخل...",
    firstGameAvailable: "أول لعبة متاحة الآن",
    playersOnline: "2 – 8 لاعبين أونلاين",
    busHeroDesc:
      "لعبة الورقة والقلم اللي كلنا بنحبها، دلوقتي أونلاين مع أصحابك! اختاروا الحرف، املوا الخانات بأسرع وقت: ولد، بنت، حيوان، نبات، جماد، بلد، واضغطوا «أتوبيس كومبليت!» قبل أي حد.",
    startRoomWithFriends: "ابدأ غرفة مع أصحابك",
    moreGamesComing: "ألعاب تانية جاية في السكة",
    comingSoonInApp: "قريباً في العبها!",
    letterChallenge: "تحدي الحروف",
    letterChallengeDesc:
      "كوّن أطول سلسلة كلمات تبدأ بآخر حرف من كلمة صاحبك قبل انتهاء الوقت.",
    triviaDescLong: "منافسة أسئلة ثقافية وسرعة بديهة في جولات سريعة مع الشلة.",
    drawDescLong: "ارسم الكلمة السرية بأسلوبك وخلي أصحابك يخمنوها في 45 ثانية.",
    dark: "داكن",
    light: "فاتح",

    // Room
    roomTitle: "غرفة أتوبيس كومبليت",
    roomSubtitle: "تجهيز قواعد الجولة ودعوة الأصحاب",
    playerRoomSubtitle: "في انتظار صاحب الغرفة لبدء اللعب",
    inviteFriends: "ادعُ أصحابك للغرفة",
    inviteHint: "ابعت الكود أو الرابط على جروب الواتساب.",
    copyLink: "انسخ الرابط",
    linkCopied: "تم نسخ الرابط",
    playersInRoom: "اللاعبون في الغرفة",
    host: "صاحب الغرفة",
    hostHint: "يتحكم في الإعدادات والطرد",
    ready: "جاهز",
    gettingReady: "بيستعد...",
    you: "(أنت)",
    roundEndMode: "طريقة إنهاء الجولة",
    roundEndHint: "تحكم في شرط انتهاء كل جولة",
    hostControls: "تحكم صاحب الغرفة",
    hostSettings: "إعدادات المضيف",
    endByTimer: "بوقت",
    endByTimerHint: "تنتهي الجولة بانتهاء الوقت فقط",
    endByBus: "أتوبيس",
    endByBusHint: "تنتهي عند ضغط أتوبيس كومبليت",
    endByBoth: "الاتنين معاً",
    endByBothHint: "الوقت أو أتوبيس، أيهما أسبق",
    roundDuration: "مدة الجولة (ثانية)",
    roundDurationHint: "أو لحين ضغط أتوبيس كومبليت",
    secondsShort: "ثانية",
    customCategoriesHint: "أي فئة تكتبها بتتحفظ مع الغرفة وتتلعب معاها.",
    categoriesTitle: "تخصيص الفئات",
    categoriesChosen: "الفئات المختارة",
    categoriesHint: "اختر أو أضف الفئات اللي هتتلعب في كل جولة",
    categoriesLockedHint: "الفئات المحددة من صاحب الغرفة لكل جولة",
    addCategory: "إضافة",
    newCategoryPlaceholder: "أضف فئة جديدة (مثال: رياضة)...",
    categoriesSelectedCount: "{count} فئات مختارة",
    categoriesPickAtLeastOne: "لازم تختار فئة واحدة على الأقل",
    chosen: "مختار",
    startGameNow: "ابدأ اللعب الآن",
    startGameWithCount: "ابدأ اللعب الآن ({count} لاعبين)",
    imReady: "أنا جاهز للّعب",
    waitingHost: "في انتظار {name} لبدء الجولة...",
    waitingReady: "في انتظار باقي اللاعبين يستعدوا",

    // Game
    exit: "خروج",
    roundNumber: "الجولة {number}",
    currentLetter: "حرف الجولة الحالية",
    typeWordsWithLetter: "اكتب كلمات تبدأ بحرف {letter}",
    enterToMove: "اضغط Enter للانتقال السريع للخانة التالية",
    slotsCompleted: "{done}/{total} خانات مكتملة",
    completed: "مكتمل",
    required: "مطلوب",
    scoringNote: "توزيع النقاط",
    scoringNoteBody: "10 نقاط للإجابة الفريدة، و5 نقاط إذا تشابهت مع لاعب آخر.",
    friendsProgress: "تقدم أصحابك الآن",
    live: "مباشر",
    slotsShort: "{done}/{total}",
    busCompleteButton: "أتوبيس كومبليت!",
    roundStopped: "أتوبيس كومبليت! توقفت الجولة",
    collectingAnswers: "جاري تجميع إجابات اللاعبين ومراجعة النقاط...",
    showResults: "عرض النتائج",
    saving: "بيتحفظ...",
    saved: "تم الحفظ ✓",
    saveFailed: "مش اتحفظ",
    answersHint: "اكتب إجاباتك",
    placeAnswer: "اكتب اسم {category} بحرف {letter}...",

    // Results
    roundResults: "نتائج الجولة",
    roundEnded: "انتهت الجولة {number}",
    rankFirst: "المركز الأول",
    rankSecond: "المركز الثاني",
    rankThird: "المركز الثالث",
    champion: "بطل المباراة",
    points: "نقطة",
    correctAnswers: "{count} إجابات صحيحة",
    fastestPlayer: "أسرع لاعب",
    roundAnswers: "إجابات الجولة (حرف {letter})",
    notWritten: "لم تُكتب",
    readyForNextRound: "جاهز للجولة الجاية؟",
    roundsLeft: "باقي {count} جولات على نهاية المباراة",
    startNextRound: "ابدأ الجولة {number}",
    backToRoom: "العودة للغرفة",
    showFinalResults: "النتائج النهائية",
    finalResults: "النتائج النهائية",
    matchEnded: "انتهت المباراة",
    totalOfRounds: "مجموع نقاط الجولات",
    totalOfRoundsHint: "تفاصيل نقاط كل لاعب في كل جولة والمجموع النهائي",
    total: "المجموع الكلي",
    roundShort: "ج{number}",
    matchOver: "انتهت المباراة!",
    playNewMatch: "لعب ماتش جديد",
    replayHint: "عايز تعيد التحدي مع نفس الصحاب؟",
    noResults: "مفيش نتائج لسه",
    noResultsHint: "لما الجولة تخلص هتلاقي ترتيب اللاعبين هنا.",
    loadingResults: "جاري تحميل النتائج...",
    loadingRoom: "جاري تحميل الغرفة...",
    loadingRound: "جاري تحميل الجولة...",
    roomMissing: "الغرفة غير موجودة",
    roundMissing: "تعذر العثور على الجولة",
    retry: "إعادة المحاولة",

    // Profile
    profileSubtitle: "الملف الشخصي",
    save: "حفظ",
    saved_: "تم الحفظ",
    chooseAvatar: "اختر صورتك:",
    activePlayer: "لاعب نشط",
    matches: "مباراة",
    wins: "فوز",
    pointsLabel: "نقطة",
    appSettings: "إعدادات التطبيق",
    appearance: "المظهر (فاتح / داكن)",
    appLanguage: "لغة التطبيق",
    soundEffects: "المؤثرات الصوتية",
    on: "مفعّل",
    off: "مقفول",
    recentMatches: "آخر المباريات",
    noMatches: "لسه ملعبتش أي ماتش",
    noMatchesHint: "أول ما تلعب جولة هتظهر هنا.",
  },
  en: {
    appName: "Yalla Nel3ab",
    appNameLatin: "El3abha",
    tagline: "Games online with your friends",
    playAsGuest: "Continue as guest",
    whatsYourName: "What's your name?",
    nameWillShow: "This is the name your friends see in the room and results",
    yourName: "Your name",
    startPlaying: "Let's play",
    skipName: "Skip",
    enterYourName: "Type your name first, or tap Skip",
    loginOrCreate: "Log in or create account",
    guestNote: "Start as a guest and create an account anytime",
    error: "Error",
    tryAgain: "Please try again",
    welcome: "Welcome",
    readyToPlay: "Ready to play?",
    guestMode: "Playing as guest",
    player: "Player",
    createRoom: "Create room",
    createRoomSub: "Start a game and invite friends",
    joinRoom: "Join a room",
    joinRoomSub: "Enter a room code",
    popularGames: "Popular games",
    busComplete: "Bus Complete",
    busDesc: "Pick a letter and answer quickly",
    spy: "Who is the spy?",
    spyDesc: "Find the player who is different",
    soon: "Coming soon",
    home: "Home",
    games: "Games",
    profile: "Profile",
    gamesLibrary: "Game library",
    drawGuess: "Draw & Guess",
    drawDesc: "Draw a word and let friends guess",
    trivia: "Trivia",
    triviaDesc: "Test your knowledge against friends",
    mafia: "Mafia",
    mafiaDesc: "Who is innocent and who is mafia?",
    guestPlayer: "Guest player",
    registeredAccount: "Registered account",
    changeLanguage: "Change language",
    signOut: "Sign out",
    account: "Your account",
    email: "Email address",
    password: "Password",
    login: "Log in",
    createAccount: "Create account",
    back: "Back",
    validation: "Enter a valid email and a password of at least 6 characters",
    success: "Success",
    checkEmail:
      "Check your email to confirm your account if confirmation is enabled",
    welcomeBack: "Welcome back",
    chooseGame: "Choose the game you want to play",
    notConnected: "Not connected yet",
    configureSupabaseFirst:
      "Add your Supabase project credentials and run the database SQL first",
    roomMvpNote: "Share the room code with your friends so they can join you",
    enterRoomCode: "Enter the room code your friend sent you",
    invalidRoomCode: "The code must be 6 letters or numbers",
    roomNotFound: "No room with that code. Check it and try again",
    roomNotAccepting: "This room already started and is not accepting players",
    roomFull: "This room is full",

    roomCode: "Room code",
    join: "Join with code",
    joining: "Joining...",
    firstGameAvailable: "First game available now",
    playersOnline: "2 – 8 players online",
    busHeroDesc:
      "The pen-and-paper game everyone loves, now online with your friends. Pick the letter, fill the boxes fast: name, animal, plant, object, country, and hit \"Bus Complete!\" before anyone else.",
    startRoomWithFriends: "Start a room with friends",
    moreGamesComing: "More games on the way",
    comingSoonInApp: "Coming soon to El3abha",
    letterChallenge: "Letter chain",
    letterChallengeDesc:
      "Build the longest word chain that starts with the last letter of your friend's word, before time runs out.",
    triviaDescLong: "Fast trivia rounds with the crew.",
    drawDescLong: "Draw the secret word your way and let friends guess in 45 seconds.",
    dark: "Dark",
    light: "Light",

    roomTitle: "Bus Complete room",
    roomSubtitle: "Set the round rules and invite your friends",
    playerRoomSubtitle: "Waiting for the host to start",
    inviteFriends: "Invite your friends",
    inviteHint: "Send the code or the link to your WhatsApp group.",
    copyLink: "Copy link",
    linkCopied: "Link copied",
    playersInRoom: "Players in the room",
    host: "Host",
    hostHint: "Controls the settings and can kick",
    ready: "Ready",
    gettingReady: "Getting ready...",
    you: "(you)",
    roundEndMode: "How a round ends",
    roundEndHint: "Control when every round stops",
    hostControls: "Host controls",
    hostSettings: "Host settings",
    endByTimer: "By time",
    endByTimerHint: "The countdown ends the round",
    endByBus: "Bus",
    endByBusHint: "Ends when someone hits Bus Complete",
    endByBoth: "Both",
    endByBothHint: "Time or bus, whichever comes first",
    roundDuration: "Round length (seconds)",
    roundDurationHint: "Or until someone hits Bus Complete",
    secondsShort: "seconds",
    customCategoriesHint: "A category you add is saved with the room and played with it.",
    categoriesTitle: "Customise the categories",
    categoriesChosen: "Selected categories",
    categoriesHint: "Pick or add the categories played every round",
    categoriesLockedHint: "Categories chosen by the host for every round",
    addCategory: "Add",
    newCategoryPlaceholder: "Add a category (e.g. sports)...",
    categoriesSelectedCount: "{count} categories selected",
    categoriesPickAtLeastOne: "Pick at least one category",
    chosen: "Chosen",
    startGameNow: "Start playing now",
    startGameWithCount: "Start playing now ({count} players)",
    imReady: "I'm ready to play",
    waitingHost: "Waiting for {name} to start the round...",
    waitingReady: "Waiting for the other players to get ready",

    exit: "Exit",
    roundNumber: "Round {number}",
    currentLetter: "This round's letter",
    typeWordsWithLetter: "Write words starting with {letter}",
    enterToMove: "Press Enter to jump to the next box",
    slotsCompleted: "{done}/{total} boxes filled",
    completed: "Filled",
    required: "Required",
    scoringNote: "How points work",
    scoringNoteBody: "10 points for a unique answer, 5 if you match another player.",
    friendsProgress: "Your friends right now",
    live: "Live",
    slotsShort: "{done}/{total}",
    busCompleteButton: "Bus Complete!",
    roundStopped: "Bus Complete! The round stopped",
    collectingAnswers: "Collecting everyone's answers and counting points...",
    showResults: "Show results",
    saving: "Saving...",
    saved: "Saved ✓",
    saveFailed: "Not saved",
    answersHint: "Write your answers",
    placeAnswer: "Type {category} with {letter}...",

    roundResults: "Round results",
    roundEnded: "Round {number} finished",
    rankFirst: "1st place",
    rankSecond: "2nd place",
    rankThird: "3rd place",
    champion: "Match champion",
    points: "points",
    correctAnswers: "{count} correct answers",
    fastestPlayer: "fastest player",
    roundAnswers: "Round answers (letter {letter})",
    notWritten: "Not written",
    readyForNextRound: "Ready for the next round?",
    roundsLeft: "{count} rounds left in the match",
    startNextRound: "Start round {number}",
    backToRoom: "Back to the room",
    showFinalResults: "Final results",
    finalResults: "Final results",
    matchEnded: "Match finished",
    totalOfRounds: "Points per round",
    totalOfRoundsHint: "Every player's points in every round, and the total",
    total: "Total",
    roundShort: "R{number}",
    matchOver: "The match is over!",
    playNewMatch: "Play a new match",
    replayHint: "Want a rematch with the same friends?",
    noResults: "No results yet",
    noResultsHint: "Once the round ends, the ranking shows up here.",
    loadingResults: "Loading results...",
    loadingRoom: "Loading the room...",
    loadingRound: "Loading the round...",
    roomMissing: "Room not found",
    roundMissing: "Round not found",
    retry: "Try again",

    profileSubtitle: "Profile",
    save: "Save",
    saved_: "Saved",
    chooseAvatar: "Pick your avatar:",
    activePlayer: "Active player",
    matches: "matches",
    wins: "wins",
    pointsLabel: "points",
    appSettings: "App settings",
    appearance: "Appearance (light / dark)",
    appLanguage: "App language",
    soundEffects: "Sound effects",
    on: "On",
    off: "Off",
    recentMatches: "Recent matches",
    noMatches: "No matches played yet",
    noMatchesHint: "Your first round will show up here.",
  },
} as const;

type Language = keyof typeof translations;
export type TranslationKey = keyof typeof translations.ar;
type TranslationParams = Record<string, string | number>;

const LanguageContext = createContext<{
  language: Language;
  t: (key: TranslationKey, params?: TranslationParams) => string;
  toggleLanguage: () => void;
} | null>(null);

const LANGUAGE_STORAGE_KEY = "language";

function readStoredLanguage(): Language {
  const stored = readString(LANGUAGE_STORAGE_KEY);

  return stored === "ar" || stored === "en" ? stored : "ar";
}

// "{count} players" -> "4 players". Missing values are left as they are so a
// missing param shows up in review instead of printing "undefined".
function fillParams(template: string, params?: TranslationParams) {
  if (!params) return template;

  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Read the saved choice on the first render, so a refresh keeps the language
  // instead of falling back to Arabic.
  const [language, setLanguage] = useState<Language>(readStoredLanguage);

  useEffect(() => {
    writeString(LANGUAGE_STORAGE_KEY, language);

    // The layout direction is written into the components themselves
    // (row-reverse, and writingDirection on every text node), so the document
    // stays LTR. Letting the browser mirror the tree on top of that flipped the
    // same rows twice on web and not on native, which is how a screen ends up
    // looking different in the two places.
    if (typeof document === "undefined") return;

    document.documentElement.lang = language;
    document.documentElement.dir = "ltr";
  }, [language]);

  const value = useMemo(
    () => ({
      language,
      t: (key: TranslationKey, params?: TranslationParams) =>
        fillParams(translations[language][key], params),
      toggleLanguage: () =>
        setLanguage((current) => (current === "ar" ? "en" : "ar")),
    }),
    [language],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value)
    throw new Error("useLanguage must be used inside LanguageProvider");
  return value;
}
