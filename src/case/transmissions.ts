// Exhibit F's script: one interview, five questions, each answered in a different language and
// broadcast on its own frequency. Names, levels and fluency scores come from LanguagesData in
// src/constants/data.ts (matched by `languageId`), so only what the subject says lives here.
// Keep each answer at the level the data claims: the Japanese one should stay simple.

export type Transmission = {
  /** The language's id in LanguagesData. */
  languageId: string;
  /** BCP 47 tag for the `lang` attribute, so browsers pick the right font and voice. */
  lang: string;
  /** In tenths of a megahertz: 904 is 90.4 MHz. The dial runs from 88.0 to 108.0. */
  frequency: number;
  /** Asked by the interviewer, in English. */
  question: string;
  /** The subject's answer, in the language itself. */
  answer: string;
  /** English translation; null when the answer is already in English. */
  translation: string | null;
  /** The analyst's verdict, written on a sticky note. */
  note: string;
  /** Letters that flicker in the static as you tune close to this station. */
  noise: string;
};

export const TRANSMISSIONS: Transmission[] = [
  {
    languageId: "en",
    lang: "en",
    frequency: 904,
    question: "How do you work with teams in other time zones?",
    answer:
      "I write things down: clear tickets, honest estimates and short demos instead of long status updates. I've worked with clients and teams across the US, Australia and India, so a time difference is just part of the plan.",
    translation: null,
    note: "Native level. Zero buzzwords detected.",
    noise: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
  },
  {
    languageId: "hi",
    lang: "hi",
    frequency: 936,
    question: "Production just went down. What do you do?",
    answer:
      "पहले तो घबराता नहीं। लॉग्स देखता हूँ, गड़बड़ी की जड़ ढूँढता हूँ और उसे ठीक करता हूँ। फिर लिखता हूँ कि ऐसा दोबारा क्यों नहीं होगा।",
    translation:
      "First, I don't panic. I read the logs, find the root of the problem and fix it. Then I write down why it won't happen again.",
    note: "Native. Also right about the logs.",
    noise: "कखगघचछजझटठडढणतथदधनपफबभमयरलवशषसह",
  },
  {
    languageId: "fr",
    lang: "fr",
    frequency: 971,
    question: "Why are you learning French?",
    answer:
      "Parce que j'aime apprendre de nouvelles choses, pas seulement des langages de programmation. Mon français n'est pas encore parfait, mais il progresse petit à petit.",
    translation:
      "Because I like learning new things, not just programming languages. My French isn't perfect yet, but it's getting better little by little.",
    note: "Intermediate, and honest about it. The grammar holds up.",
    noise: "abcdefghijklmnopqrstuvwxyzéèêàçùô",
  },
  {
    languageId: "gj",
    lang: "gu",
    frequency: 1013,
    question: "How would you explain your job to your grandmother?",
    answer:
      "દાદી, હું એવી વેબસાઇટ બનાવું છું જે ઝડપથી ખૂલે અને વાપરવામાં સહેલી હોય. ના, મને ટીવી રિપેર કરતાં નથી આવડતું.",
    translation:
      "Grandma, I build websites that open quickly and are easy to use. No, I can't fix the TV.",
    note: "Mother tongue. Grandma was unavailable for comment.",
    noise: "કખગઘચછજઝટઠડઢણતથદધનપફબભમયરલવશષસહળ",
  },
  {
    languageId: "jp",
    lang: "ja",
    frequency: 1057,
    question: "Please introduce yourself.",
    answer: "はじめまして。ジェイディープです。インドのプネーにすんでいます。ウェブアプリをつくっています。よろしくおねがいします。",
    translation:
      "Nice to meet you. I'm Jaydeep. I live in Pune, India. I build web apps. I look forward to working with you.",
    note: "Elementary: short, polite and correct. Textbook, in the good way.",
    noise: "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん",
  },
];
