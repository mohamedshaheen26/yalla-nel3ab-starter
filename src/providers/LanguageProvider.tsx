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
    appName: "يلا نلعب",
    tagline: "اللعب أحلى لما نكون كلنا مع بعض",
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
    trivia: "معلومات عامة",
    triviaDesc: "اختبر معلوماتك وتحدى أصحابك",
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
  },
  en: {
    appName: "Yalla Nel3ab",
    tagline: "Games are better together",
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
  },
} as const;

type Language = keyof typeof translations;
export type TranslationKey = keyof typeof translations.ar;
const LanguageContext = createContext<{
  language: Language;
  t: (key: TranslationKey) => string;
  toggleLanguage: () => void;
} | null>(null);

const LANGUAGE_STORAGE_KEY = "language";

function readStoredLanguage(): Language {
  const stored = readString(LANGUAGE_STORAGE_KEY);

  return stored === "ar" || stored === "en" ? stored : "ar";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Read the saved choice on the first render, so a refresh keeps the language
  // instead of falling back to Arabic.
  const [language, setLanguage] = useState<Language>(readStoredLanguage);

  useEffect(() => {
    writeString(LANGUAGE_STORAGE_KEY, language);

    // Keep the web document in sync with the UI language: Arabic reads right
    // to left, English left to right.
    if (typeof document === "undefined") return;

    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  }, [language]);
  const value = useMemo(
    () => ({
      language,
      t: (key: TranslationKey) => translations[language][key],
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
