import { DEFAULT_AI_TUTOR_SETTINGS } from '@/data/aiProviders';
import type {
  EnglishLevel,
  EpisodeRange,
  LearningGoal,
  PlaylistEpisode,
  TaskPriority,
  TimeSlot,
  UserSettings,
  VideoResource,
  VideoTimeRange,
} from '@/types/coach';

/**
 * Hossam's Personal English Learning Academy Curriculum (A2 -> B1/B2).
 * Built strictly from verified YouTube videos & full playlist metadata,
 * organized into a balanced 7-day general English mastery plan covering:
 * listening, pronunciation/shadowing, core grammar & tenses, everyday conversations,
 * practical workplace/social English, and AI Tutor speaking practice.
 */

export const MURAD_ALL_EPISODES: PlaylistEpisode[] = [
  {
    "index": 1,
    "videoId": "TQIqLok9qXI",
    "title": "كورس شامل كامل من الصفر للمبتدئين لتعلم اللغة الانجليزية المستوى الثاني-ركز على كلامي (الحلقة رقم ١)",
    "estMinutes": 20,
    "url": "https://www.youtube.com/watch?v=TQIqLok9qXI&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=1"
  },
  {
    "index": 2,
    "videoId": "D2qDBvzHyTY",
    "title": "كورس شامل كامل من الصفر للمبتدئين لتعلم الانجليزية المستوى الثاني-شرح عربي انجليزي (الحلقة رقم ٢)",
    "estMinutes": 23,
    "url": "https://www.youtube.com/watch?v=D2qDBvzHyTY&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=2"
  },
  {
    "index": 3,
    "videoId": "T4N1GC58hlM",
    "title": "كورس شامل كامل للمبتدئين لتعلم الانجليزية المستوى الثاني-اروع فيديو لتعلم المحاثة(الحلقة رقم ٣)",
    "estMinutes": 10,
    "url": "https://www.youtube.com/watch?v=T4N1GC58hlM&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=3",
    "titleAr": "الحلقة ٣: أروع فيديو لتعلم المحادثة (نقطة توقف حسام)",
    "isHighYield": true
  },
  {
    "index": 4,
    "videoId": "f19qTJ6LILo",
    "title": "كورس شامل كامل من الصفر للمبتدئين لتعلم اللغة الانجليزية المستوى الثاني-محادثة+استماع( الحلقة رقم٤)",
    "estMinutes": 14,
    "url": "https://www.youtube.com/watch?v=f19qTJ6LILo&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=4",
    "titleAr": "الحلقة ٤: محادثة + استماع تفاعلي",
    "isHighYield": true
  },
  {
    "index": 5,
    "videoId": "7Ozf0KX4Haw",
    "title": "كورس شامل كامل من الصفر للمبتدئين لتعلم  الانجليزية المستوى الثاني- محادثات+ استماع (الحلقة رقم ٥)",
    "estMinutes": 31,
    "url": "https://www.youtube.com/watch?v=7Ozf0KX4Haw&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=5",
    "titleAr": "الحلقة ٥: محادثات واستماع للحياة اليومية",
    "isHighYield": true
  },
  {
    "index": 6,
    "videoId": "74t0Wu3lQeQ",
    "title": "كورس شامل كامل من الصفر للمبتدئين لتعلم  الانجليزية المستوى الثاني- المضارع المستمر ( الحلقة رقم ٦)",
    "estMinutes": 16,
    "url": "https://www.youtube.com/watch?v=74t0Wu3lQeQ&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=6",
    "titleAr": "الحلقة ٦: المضارع المستمر في الكلام اليومي",
    "isHighYield": true
  },
  {
    "index": 7,
    "videoId": "ZCxEfIQM2gE",
    "title": "كورس شامل كامل من الصفر للمبتدئين لتعلم الإنجليزية المستوى الثاني-انطق صح-(الحلقة رقم٧)",
    "estMinutes": 22,
    "url": "https://www.youtube.com/watch?v=ZCxEfIQM2gE&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=7"
  },
  {
    "index": 8,
    "videoId": "WbjTU0Na3ds",
    "title": "كورس شامل كامل من الصفر للمبتدئين لتعلم الإنجليزية-المستوى الثاني-محادثات -( الحلقة رقم ٩)",
    "estMinutes": 11,
    "url": "https://www.youtube.com/watch?v=WbjTU0Na3ds&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=8"
  },
  {
    "index": 9,
    "videoId": "1ehx-IiCFNY",
    "title": "كورس شامل كامل من الصفر للمبتدئين لتعلم الإنجليزية المستوى الثاني-طريقة حفظ الكلمات  (الحلقة رقم ١٠)",
    "estMinutes": 12,
    "url": "https://www.youtube.com/watch?v=1ehx-IiCFNY&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=9",
    "titleAr": "الحلقة ١٠: طريقة ذكية لحفظ الكلمات دون نسيان",
    "isHighYield": true
  },
  {
    "index": 10,
    "videoId": "_qKAumvCxy4",
    "title": "كورس من الصفرللمبتدئين لتعلم الإنجليزية-المستوى الثاني-اذكى طريقة لتطوير مهارة التحدث(الحلقة رقم ١١)",
    "estMinutes": 13,
    "url": "https://www.youtube.com/watch?v=_qKAumvCxy4&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=10",
    "titleAr": "الحلقة ١١: أذكى طريقة لتطوير مهارة التحدث",
    "isHighYield": true
  },
  {
    "index": 11,
    "videoId": "x5RZUuYhqvA",
    "title": "كورس المستوى الثاني- قاعده مهمه واساسية(الحلقة رقم ١٢)",
    "estMinutes": 20,
    "url": "https://www.youtube.com/watch?v=x5RZUuYhqvA&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=11"
  },
  {
    "index": 12,
    "videoId": "Hl8cwcdRgDA",
    "title": "كورس المستوى الثاني- اروع درس لحروف الجر(الحلقة رقم ١٤)",
    "estMinutes": 10,
    "url": "https://www.youtube.com/watch?v=Hl8cwcdRgDA&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=12",
    "titleAr": "الحلقة ١٤: أروع درس لحروف الجر (in / at / on / for)",
    "isHighYield": true
  },
  {
    "index": 13,
    "videoId": "8Kbj4J-TGm0",
    "title": "كورس شامل  من الصفر للمبتدئين لتعلم  الانجليزية المستوى الثاني-مستحيل تنسى هذا الدرس (الحلقة رقم١٣)",
    "estMinutes": 22,
    "url": "https://www.youtube.com/watch?v=8Kbj4J-TGm0&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=13"
  },
  {
    "index": 14,
    "videoId": "7vmHRUfMCeY",
    "title": "كورس شامل لتعلم الإنجليزية المستوى الثاني- الماضي بشكل لم تعرفة من قبل (الحلقة رقم ١٣)",
    "estMinutes": 14,
    "url": "https://www.youtube.com/watch?v=7vmHRUfMCeY&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=14",
    "titleAr": "الحلقة ١٣: التحدث عن الماضي بشكل لم تعرفه من قبل",
    "isHighYield": true
  },
  {
    "index": 15,
    "videoId": "ZN_zPXpHCGk",
    "title": "احترف القراءه في ١٥دقيقة مع مراد- المستوى الثاني(الحلقة رقم ١٥)",
    "estMinutes": 15,
    "url": "https://www.youtube.com/watch?v=ZN_zPXpHCGk&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=15"
  },
  {
    "index": 16,
    "videoId": "R4v6gfQMDOg",
    "title": "اقوى درس يهملة الكثيرويخطئ فيه الكثيرعن الضمائر المتكررة والمتشابهه - المستوى الثاني (الحلقة رقم ١٦)",
    "estMinutes": 15,
    "url": "https://www.youtube.com/watch?v=R4v6gfQMDOg&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=16"
  },
  {
    "index": 17,
    "videoId": "sW-MPuvpl2Q",
    "title": "أ أتحداك في ١٠ دقايق-اجمل وأقوى فيديو لترسيخ اللغة الإنجليزية في عقلك-المستوى الثاني(الحلقة رقم ١٧)",
    "estMinutes": 11,
    "url": "https://www.youtube.com/watch?v=sW-MPuvpl2Q&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=17"
  },
  {
    "index": 18,
    "videoId": "qnBpPT32Oxw",
    "title": "اهم زمن في اللغة الإنجليزية ولا يفهمه اغلب الناس+اخطاء متكررة الجزء 1- المستوى الثاني(الحلقة رقم ١٨)",
    "estMinutes": 11,
    "url": "https://www.youtube.com/watch?v=qnBpPT32Oxw&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=18"
  },
  {
    "index": 19,
    "videoId": "sxM4hWf9N88",
    "title": "اهم زمن في اللغة الإنجليزية -الفرق بين  Are you-Do you -الجزء الثاني _المستوى الثاني(الحلقة رقم 19)",
    "estMinutes": 28,
    "url": "https://www.youtube.com/watch?v=sxM4hWf9N88&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=19",
    "titleAr": "الحلقة ١٩: الفرق بين Are you و Do you",
    "isHighYield": true
  },
  {
    "index": 20,
    "videoId": "9DPNNgWs28s",
    "title": "احترف التحدث عن المستقبل I 'll- I won't ) future ) -المستوى الثاني (الحلقة رقم ٢٠)",
    "estMinutes": 13,
    "url": "https://www.youtube.com/watch?v=9DPNNgWs28s&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=20",
    "titleAr": "الحلقة ٢٠: التحدث عن المستقبل (I’ll / I won’t)",
    "isHighYield": true
  },
  {
    "index": 21,
    "videoId": "z_7tjRkWo2k",
    "title": "الكلمة التي حيرت دارسي اللغة الإنجليزية ولم يعرفو لها معنى محدد-المستوى الثاني( الحلقة رقم ٢١)",
    "estMinutes": 14,
    "url": "https://www.youtube.com/watch?v=z_7tjRkWo2k&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=21"
  },
  {
    "index": 22,
    "videoId": "ImDVa6wRS_U",
    "title": "كلمة واحدة أحبطت الكثير ولا يعرفو لها معنى محدد-المستوى الثاني(الحلقة رقم ٢٢)",
    "estMinutes": 15,
    "url": "https://www.youtube.com/watch?v=ImDVa6wRS_U&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=22"
  },
  {
    "index": 23,
    "videoId": "tnhSkeh3hL0",
    "title": "كيف تحول الفعل الى إسم بطريقة اسهل مما تتخيل-المستوى الثاني (الحلقة رقم ٢٣)",
    "estMinutes": 15,
    "url": "https://www.youtube.com/watch?v=tnhSkeh3hL0&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=23"
  },
  {
    "index": 24,
    "videoId": "doiv0AGIzY8",
    "title": "أتحداك في ٢٥ دقيقه- أجمل واقوى فيديو لترسيخ اللغة الإنجليزية في عقلك-المستوى الثاني(الحلقة رقم٢٤)",
    "estMinutes": 25,
    "url": "https://www.youtube.com/watch?v=doiv0AGIzY8&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=24"
  },
  {
    "index": 25,
    "videoId": "t03MXprW8ZE",
    "title": "طريقة سحرية مجربة  ترسخ اللغة الإنجليزية في عقلك -المستوى الثاني(الحلقة رقم ٢٥)",
    "estMinutes": 20,
    "url": "https://www.youtube.com/watch?v=t03MXprW8ZE&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=25"
  },
  {
    "index": 26,
    "videoId": "HtCza_xcnYQ",
    "title": "نصائح لكل من يريد أن يدرس اللغة الإنجليزية",
    "estMinutes": 12,
    "url": "https://www.youtube.com/watch?v=HtCza_xcnYQ&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=26"
  },
  {
    "index": 27,
    "videoId": "EV6ROBnLyp8",
    "title": "ستصبح محترف عندما تتحدث عن الماضي في اللغة الإنجليزية-المستوى الثاني(الحلقة رقم ٢٦)",
    "estMinutes": 18,
    "url": "https://www.youtube.com/watch?v=EV6ROBnLyp8&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=27"
  },
  {
    "index": 28,
    "videoId": "IpU3v3xTlmI",
    "title": "اجمل درس لتبسيط تصريفات الأفعال  في اللغة الإنجليزية - المستوى الثاني(الحلقة رقم ٢٧)",
    "estMinutes": 17,
    "url": "https://www.youtube.com/watch?v=IpU3v3xTlmI&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=28"
  },
  {
    "index": 29,
    "videoId": "IaVQ7DRPbE4",
    "title": "فيديو واحد لكي تصبح محترف في تكوين الجمل الانجليزية بمختلف الأزمنة - المستوى الثاني(الحلقة رقم ٢٨)",
    "estMinutes": 17,
    "url": "https://www.youtube.com/watch?v=IaVQ7DRPbE4&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=29"
  },
  {
    "index": 30,
    "videoId": "z__qBzWAREk",
    "title": "The Secret Method Most People Don't Know for Learning English - Level 2 (Episode 29)",
    "estMinutes": 16,
    "url": "https://www.youtube.com/watch?v=z__qBzWAREk&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=30"
  },
  {
    "index": 31,
    "videoId": "t-Y8ZguGo6Y",
    "title": "احترف القراءه و النطق  الصحيح في اللغة الإنجليزية- المستوى الثاني(الحلقة رقم ٣٠)",
    "estMinutes": 26,
    "url": "https://www.youtube.com/watch?v=t-Y8ZguGo6Y&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=31"
  },
  {
    "index": 32,
    "videoId": "dnzco_YA-rI",
    "title": "خلاصة اللغة الإنجليزية في فيديو واحد - المستوى الثاني - (الحلقة رقم 31)",
    "estMinutes": 12,
    "url": "https://www.youtube.com/watch?v=dnzco_YA-rI&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=32"
  },
  {
    "index": 33,
    "videoId": "kKvrF5Jh2nM",
    "title": "كيف تعرف عن نفسك باللغة الإنجليزية بشكل محترف - المستوى الثاني(الحلقة رقم ٣٢)",
    "estMinutes": 15,
    "url": "https://www.youtube.com/watch?v=kKvrF5Jh2nM&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=33",
    "titleAr": "الحلقة ٣٢: كيف تعرف عن نفسك بالإنجليزية بثقة",
    "isHighYield": true
  },
  {
    "index": 34,
    "videoId": "qljd7ndszTM",
    "title": "ان كنت تريد أن تطور محادثتك في اللغة الإنجليزية - هذا  الفيديو مهم لك -المستوى الثاني(الحلقة رقم٣٣)",
    "estMinutes": 14,
    "url": "https://www.youtube.com/watch?v=qljd7ndszTM&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=34"
  },
  {
    "index": 35,
    "videoId": "5hCZn1vBmFU",
    "title": "من اجمل دروس القراءة والنطق للمبتدئين- المستوى الثاني(الحلقة رقم ٣٤)",
    "estMinutes": 14,
    "url": "https://www.youtube.com/watch?v=5hCZn1vBmFU&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=35"
  },
  {
    "index": 36,
    "videoId": "8-mQqnp6sBY",
    "title": "اذا اردت ان تعرف كيف تكون جمل انجليزية  متنوعه شاهد هذا الفيديو- المستوى الثاني(الحلقة رقم ٣٥)",
    "estMinutes": 14,
    "url": "https://www.youtube.com/watch?v=8-mQqnp6sBY&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=36"
  },
  {
    "index": 37,
    "videoId": "cc1RJP0g3Rg",
    "title": "احترف القراءه و النطق في اللغة الإنجليزية- المستوى الثاني(الحلقة رقم ٣٦)",
    "estMinutes": 10,
    "url": "https://www.youtube.com/watch?v=cc1RJP0g3Rg&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=37"
  },
  {
    "index": 38,
    "videoId": "p4uE8AY90go",
    "title": "(اخيرا ) اختبر نفسك في المستوى الثاني في اللغة الإنجليزية - المستوى الثاني(الحلقة رقم ٣٧)",
    "estMinutes": 7,
    "url": "https://www.youtube.com/watch?v=p4uE8AY90go&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=38"
  },
  {
    "index": 39,
    "videoId": "Sc7mfAnbIP0",
    "title": "صدق أو لا تصدق خلاصة  المستوى الثاني كامل في فيديو واحد  اكثر من 50 قاعدة-(الحلقة رقم ٣٨)",
    "estMinutes": 36,
    "url": "https://www.youtube.com/watch?v=Sc7mfAnbIP0&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=39"
  },
  {
    "index": 40,
    "videoId": "dxFX5i-l54w",
    "title": "كلام من ذهب - كيف تدرس اللغة الإنجليزية بسهولة وذكاء - المستوى الثاني- (الحلقة رقم39)",
    "estMinutes": 25,
    "url": "https://www.youtube.com/watch?v=dxFX5i-l54w&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=40"
  }
];

export const ZAMERICAN_CONVERSATION_EPISODES: PlaylistEpisode[] = [
  {
    "index": 1,
    "videoId": "82a1udwePtk",
    "title": "تعلم المحادثة الإنجليزية : محادثة إنجليزية في المطار : ١",
    "estMinutes": 11,
    "url": "https://www.youtube.com/watch?v=82a1udwePtk&list=PLp22-4PivYmKp2aC7PI7K0POsf812xLBN&index=1",
    "isHighYield": true
  },
  {
    "index": 2,
    "videoId": "v7S1q845FMk",
    "title": "محادثة إنجليزية في الطائرة : تعلم المحادثة الانجليزية للمبتدئين : ٢",
    "estMinutes": 13,
    "url": "https://www.youtube.com/watch?v=v7S1q845FMk&list=PLp22-4PivYmKp2aC7PI7K0POsf812xLBN&index=2",
    "isHighYield": true
  },
  {
    "index": 3,
    "videoId": "XGUi081D_xk",
    "title": "محادثة باللغة الإنجليزية : محادثة مع ظابط الجوازات في المطار : ٣",
    "estMinutes": 18,
    "url": "https://www.youtube.com/watch?v=XGUi081D_xk&list=PLp22-4PivYmKp2aC7PI7K0POsf812xLBN&index=3",
    "isHighYield": true
  },
  {
    "index": 4,
    "videoId": "JDgnAh9WtNQ",
    "title": "محادثة إنجليزي استقبال شخص من المطار : تعلم المحادثة الإنجليزية للمبتدئين : ٤",
    "estMinutes": 13,
    "url": "https://www.youtube.com/watch?v=JDgnAh9WtNQ&list=PLp22-4PivYmKp2aC7PI7K0POsf812xLBN&index=4",
    "isHighYield": true
  },
  {
    "index": 5,
    "videoId": "TrKt19UuJJc",
    "title": "محادثة إنجليزية عن الملابس والتسوق : تعلم المحادثة الإنجليزية : ٥",
    "estMinutes": 15,
    "url": "https://www.youtube.com/watch?v=TrKt19UuJJc&list=PLp22-4PivYmKp2aC7PI7K0POsf812xLBN&index=5",
    "isHighYield": true
  },
  {
    "index": 6,
    "videoId": "8zjKLXCNr3Q",
    "title": "محادثة عن التسوق والغلاء : كورس تعلم المحادثة الإنجليزية : ٦",
    "estMinutes": 16,
    "url": "https://www.youtube.com/watch?v=8zjKLXCNr3Q&list=PLp22-4PivYmKp2aC7PI7K0POsf812xLBN&index=6"
  },
  {
    "index": 7,
    "videoId": "obiiXJ5vhes",
    "title": "محادثة إنجليزية عن الطقس : كورس تعلم المحادثة الإنجليزية للمبتدئين : ٧",
    "estMinutes": 18,
    "url": "https://www.youtube.com/watch?v=obiiXJ5vhes&list=PLp22-4PivYmKp2aC7PI7K0POsf812xLBN&index=7"
  },
  {
    "index": 8,
    "videoId": "9La3dZ0ZCLI",
    "title": "محادثة إنجليزية عن المتحف : كورس تعلم المحادثة للمبتدئين : ٨",
    "estMinutes": 13,
    "url": "https://www.youtube.com/watch?v=9La3dZ0ZCLI&list=PLp22-4PivYmKp2aC7PI7K0POsf812xLBN&index=8"
  },
  {
    "index": 9,
    "videoId": "zTSv5DIKhB8",
    "title": "محادثة بالانجليزي عن الوداع : تعلم المحادثة الانجليزية : ٩",
    "estMinutes": 14,
    "url": "https://www.youtube.com/watch?v=zTSv5DIKhB8&list=PLp22-4PivYmKp2aC7PI7K0POsf812xLBN&index=9"
  }
];

export const ZAMERICAN_LISTENING_EPISODES: PlaylistEpisode[] = [
  {
    "index": 1,
    "videoId": "LtrWXSeaDz8",
    "title": "كورس شامل لتحسين وتقوية مهارة الاستماع في اللغة الانجليزية من الصفر : تعلم مهارة الاستماع : المقدمة",
    "estMinutes": 4,
    "url": "https://www.youtube.com/watch?v=LtrWXSeaDz8&list=PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ&index=1",
    "isHighYield": true
  },
  {
    "index": 2,
    "videoId": "FoxJ1JzYnbs",
    "title": "كورس شامل لتحسين وتقوية مهارة الاستماع في اللغة الانجليزية من الصفر : تعلم مهارة الاستماع : الحلقة 1",
    "estMinutes": 11,
    "url": "https://www.youtube.com/watch?v=FoxJ1JzYnbs&list=PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ&index=2",
    "isHighYield": true
  },
  {
    "index": 3,
    "videoId": "2qz5BG9xtlc",
    "title": "كورس شامل لتحسين وتقوية مهارة الاستماع في اللغة الانجليزية من الصفر : تعلم مهارة الاستماع : الحلقة 2",
    "estMinutes": 12,
    "url": "https://www.youtube.com/watch?v=2qz5BG9xtlc&list=PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ&index=3",
    "isHighYield": true
  },
  {
    "index": 4,
    "videoId": "kFVLZRIMoV4",
    "title": "كورس شامل لتحسين وتقوية مهارة الاستماع في اللغة الانجليزية من الصفر : تعلم مهارة الاستماع : الحلقة 3",
    "estMinutes": 11,
    "url": "https://www.youtube.com/watch?v=kFVLZRIMoV4&list=PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ&index=4",
    "isHighYield": true
  },
  {
    "index": 5,
    "videoId": "WrmQrEQ1ujE",
    "title": "كورس شامل لتحسين وتقوية مهارة الاستماع في اللغة الانجليزية من الصفر : تعلم مهارة الاستماع : الحلقة 4",
    "estMinutes": 12,
    "url": "https://www.youtube.com/watch?v=WrmQrEQ1ujE&list=PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ&index=5",
    "isHighYield": true
  },
  {
    "index": 6,
    "videoId": "tMfezsO5ewI",
    "title": "كورس شامل لتحسين وتقوية مهارة الاستماع في اللغة الانجليزية من الصفر : تعلم مهارة الاستماع : الحلقة 5",
    "estMinutes": 12,
    "url": "https://www.youtube.com/watch?v=tMfezsO5ewI&list=PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ&index=6",
    "isHighYield": true
  },
  {
    "index": 7,
    "videoId": "NP2g734jQPg",
    "title": "كورس شامل لتحسين وتقوية مهارة الاستماع في اللغة الانجليزية من الصفر : تعلم مهارة الاستماع : الحلقة 6",
    "estMinutes": 11,
    "url": "https://www.youtube.com/watch?v=NP2g734jQPg&list=PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ&index=7"
  },
  {
    "index": 8,
    "videoId": "a1lySMuY-R8",
    "title": "كورس شامل لتحسين وتقوية مهارة الاستماع في اللغة الانجليزية من الصفر : تعلم مهارة الاستماع : الحلقة 7",
    "estMinutes": 10,
    "url": "https://www.youtube.com/watch?v=a1lySMuY-R8&list=PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ&index=8"
  },
  {
    "index": 9,
    "videoId": "QXZYTGG5vIE",
    "title": "كورس شامل لتحسين وتقوية مهارة الاستماع في اللغة الانجليزية من الصفر : تعلم مهارة الاستماع : الحلقة 8",
    "estMinutes": 10,
    "url": "https://www.youtube.com/watch?v=QXZYTGG5vIE&list=PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ&index=9"
  },
  {
    "index": 10,
    "videoId": "Q-Yu-eRD-lY",
    "title": "كورس شامل لتحسين وتقوية مهارة الاستماع في اللغة الانجليزية من الصفر : تعلم مهارة الاستماع : الحلقة 9",
    "estMinutes": 11,
    "url": "https://www.youtube.com/watch?v=Q-Yu-eRD-lY&list=PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ&index=10"
  },
  {
    "index": 11,
    "videoId": "LKXVYdDB0GM",
    "title": "كورس شامل لتحسين وتقوية مهارة الاستماع في اللغة الانجليزية من الصفر تعلم مهارة الاستماع : الحلقة 10",
    "estMinutes": 10,
    "url": "https://www.youtube.com/watch?v=LKXVYdDB0GM&list=PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ&index=11"
  },
  {
    "index": 12,
    "videoId": "BaUY36rVS0E",
    "title": "كورس شامل لتحسين وتقوية مهارة الاستماع في اللغة الانجليزية من الصفر تعلم مهارة الاستماع : الحلقة 11",
    "estMinutes": 10,
    "url": "https://www.youtube.com/watch?v=BaUY36rVS0E&list=PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ&index=12"
  },
  {
    "index": 13,
    "videoId": "9GkqXNu0fro",
    "title": "كورس شامل لتحسين وتقوية مهارة الاستماع في اللغة الانجليزية من الصفر تعلم مهارة الاستماع : الحلقة 12",
    "estMinutes": 12,
    "url": "https://www.youtube.com/watch?v=9GkqXNu0fro&list=PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ&index=13"
  },
  {
    "index": 14,
    "videoId": "HWz36dzGtkI",
    "title": "كورس شامل لتحسين وتقوية مهارة الاستماع في اللغة الانجليزية من الصفر تعلم مهارة الاستماع : الحلقة 13",
    "estMinutes": 12,
    "url": "https://www.youtube.com/watch?v=HWz36dzGtkI&list=PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ&index=14"
  },
  {
    "index": 15,
    "videoId": "ntGUoLae54k",
    "title": "كورس شامل لتحسين وتقوية مهارة الاستماع في اللغة الانجليزية من الصفر تعلم مهارة الاستماع : الحلقة 14",
    "estMinutes": 10,
    "url": "https://www.youtube.com/watch?v=ntGUoLae54k&list=PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ&index=15"
  },
  {
    "index": 16,
    "videoId": "u11Vm_fZOvc",
    "title": "كورس شامل لتحسين وتقوية مهارة الاستماع في اللغة الانجليزية من الصفر تعلم مهارة الاستماع : الحلقة 15",
    "estMinutes": 12,
    "url": "https://www.youtube.com/watch?v=u11Vm_fZOvc&list=PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ&index=16"
  }
];

export const CURRICULUM_RESOURCES: VideoResource[] = [
  // =========================================================================
  // DAY 1 — كسر رهبة التحدث + أساسيات النطق والاستماع والمحادثة الأولى
  // =========================================================================
  {
    id: 'res-zamerican-listening',
    kind: 'playlist',
    track: 'recommended',
    titleAr: 'كورس تقوية الاستماع — المستوى ١ (ZAmericanEnglish)',
    titleEn: 'Listening Mastery Course Level 1 — ZAmericanEnglish',
    channel: 'zAmericanEnglish',
    category: 'listening',
    descriptionAr:
      'تمارين عملية لتدريب الأذن على فهم الإنجليزية المنطوقة بسرعة طبيعية وربط الكلمات دون ترجمة ذهنية بطيئة.',
    whyRecommendedAr:
      'بداية مثالية ليومك الأول يا حسام: تدريب الأذن المبكر يجعلك تلتقط الكلام الإنجليزي بسهولة من المرة الأولى.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ',
    playlistId: 'PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ',
    estMinutes: 62,
    episodes: ZAMERICAN_LISTENING_EPISODES,
    defaultRange: {
      startEpisode: 1,
      endEpisode: 6,
    },
    recommendedEpisodes: [1, 2, 3, 4, 5, 6],
    dayHint: 1,
    slotHint: 'morning1',
    priority: 'critical',
    learningGoals: ['daily_fluency', 'general_foundation', 'listening_speaking', 'work_career'],
    interviewTypes: ['daily_fluency', 'general_foundation', 'listening_speaking', 'work_career'],
    linkedQuizId: 'quiz-day1-foundations-pronunciation',
    tags: ['استماع', 'تدريب الأذن', 'ZAmericanEnglish'],
  },
  {
    id: 'res-cozy-shadowing',
    kind: 'video',
    track: 'recommended',
    titleAr: 'تدريب التظليل الصوتي Shadowing لمستوى A2–B1',
    titleEn: 'Shadowing Practice — English Speaking Practice (A2–B1)',
    channel: 'English Cozy Chat',
    category: 'shadowing',
    descriptionAr:
      'تدريب ترديد فوري بصوت عالٍ وراء المتحدث لبناء طلاقة اللسان وتقليل التوقفات المحرجة عند الكلام.',
    whyRecommendedAr:
      'يكسر حاجز الصمت من أول يوم عبر ترديد عبارات يومية حقيقية بإيقاع هادئ ومناسب لمستواك.',
    youtubeUrl: 'https://www.youtube.com/watch?v=4yLX8rwTqF8',
    videoId: '4yLX8rwTqF8',
    durationSec: 629,
    estMinutes: 11,
    dayHint: 1,
    slotHint: 'morning2',
    priority: 'critical',
    learningGoals: ['daily_fluency', 'listening_speaking', 'general_foundation', 'work_career'],
    interviewTypes: ['daily_fluency', 'listening_speaking', 'general_foundation', 'work_career'],
    linkedQuizId: 'quiz-day1-foundations-pronunciation',
    tags: ['Shadowing', 'نطق', 'طلاقة A2-B1'],
  },
  {
    id: 'res-vanessa-intro',
    kind: 'video',
    track: 'recommended',
    titleAr: 'كيف تقدم نفسك بالإنجليزية بثقة ووضوح (Vanessa)',
    titleEn: 'How to INTRODUCE Yourself in English',
    channel: 'Speak English With Vanessa',
    category: 'conversation',
    descriptionAr:
      'تعلم جمل طبيعية للتعريف بنفسك، هواياتك، وعملك أو دراستك بأسلوب سلس في المواقف الاجتماعية والمهنية.',
    whyRecommendedAr:
      'نطق Vanessa الواضح يعلمك كيف تبدأ أي تعارف باللغة الإنجليزية بثقة تامة دون حفظ جامد.',
    youtubeUrl: 'https://www.youtube.com/watch?v=N0hqwvMCvUk',
    videoId: 'N0hqwvMCvUk',
    durationSec: 824,
    estMinutes: 14,
    dayHint: 1,
    slotHint: 'evening1',
    priority: 'critical',
    learningGoals: ['daily_fluency', 'general_foundation', 'listening_speaking', 'work_career'],
    interviewTypes: ['daily_fluency', 'general_foundation', 'listening_speaking', 'work_career'],
    linkedQuizId: 'quiz-day1-foundations-pronunciation',
    tags: ['تعارف', 'تقديم النفس', 'تحدث'],
  },
  {
    id: 'res-murad-highyield',
    kind: 'playlist',
    track: 'recommended',
    titleAr: 'الحلقات المنتقاة من مراد المستوى ٢ (بدءاً من الحلقة ٣ التي توقفت عندها)',
    titleEn: 'Murad Level 2 — High-Yield Speaking & Grammar Selection',
    channel: 'تعلم الانجليزية مع مراد English Language',
    category: 'grammar',
    descriptionAr:
      'مسار ذكي يكمّل من الحلقة ٣ (T4N1GC58hlM) ويركز على أهم حلقات المحادثة، الأزمنة (المضارع، الماضي، المستقبل)، وحروف الجر، والتعريف بالنفس من أصل ٤٠ حلقة.',
    whyRecommendedAr:
      'يستكمل مسارك الذي بدأته مع مراد من الحلقة ٣ ويجمع لك أهم حلقات القواعد والتحدث بدون تشتيت.',
    youtubeUrl: 'https://www.youtube.com/watch?v=T4N1GC58hlM&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=3',
    playlistId: 'PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1',
    estMinutes: 175,
    episodes: MURAD_ALL_EPISODES,
    defaultRange: {
      startEpisode: 3,
      endEpisode: 33,
      selectedEpisodes: [3, 4, 5, 6, 9, 10, 12, 14, 19, 20, 33],
    },
    recommendedEpisodes: [3, 4, 5, 6, 9, 10, 12, 14, 19, 20, 33],
    dayHint: 2,
    slotHint: 'morning1',
    priority: 'critical',
    learningGoals: ['daily_fluency', 'general_foundation', 'listening_speaking', 'work_career'],
    interviewTypes: ['daily_fluency', 'general_foundation', 'listening_speaking', 'work_career'],
    linkedQuizId: 'quiz-day2-tenses-sentence-building',
    tags: ['مراد', 'المستوى الثاني', 'أزمنة', 'محادثة'],
  },

  // =========================================================================
  // DAY 2 — بناء الجملة الإنجليزية الصحيحة والأزمنة الثلاثة
  // =========================================================================
  {
    id: 'res-taleek-vocab',
    kind: 'video',
    track: 'recommended',
    titleAr: 'بناء الجمل والمفردات العملية في المواقف المهنية واليومية (طليق)',
    titleEn: 'Practical English Vocabulary & Dialogue Phrases — Taleek',
    channel: 'Taleek',
    category: 'foundation',
    descriptionAr:
      'درس ثري لبناء حصيلة المفردات الأساسية وتوظيفها في جمل سليمة باستخدام الأزمنة الصحيحة.',
    whyRecommendedAr:
      'يعزز مخزونك من الكلمات والعبارات العملية ويدربك على استخدامها داخل جمل كاملة.',
    youtubeUrl: 'https://www.youtube.com/watch?v=kk6zv5Pw5BQ',
    videoId: 'kk6zv5Pw5BQ',
    durationSec: 1310,
    estMinutes: 22,
    dayHint: 2,
    slotHint: 'morning2',
    priority: 'high',
    learningGoals: ['general_foundation', 'daily_fluency', 'work_career'],
    interviewTypes: ['general_foundation', 'daily_fluency', 'work_career'],
    linkedQuizId: 'quiz-day2-tenses-sentence-building',
    tags: ['مفردات', 'جمل', 'طليق'],
  },
  {
    id: 'res-clinic-basics',
    kind: 'video',
    track: 'recommended',
    titleAr: 'تطبيق عملي للأسئلة والأجوبة الإنجليزية للمبتدئين (English Clinic)',
    titleEn: 'Essential Spoken Q&A Patterns for Beginners (English Clinic)',
    channel: 'English Clinic - دكتور انجلش',
    category: 'foundation',
    descriptionAr:
      'شرح مبسط بالعربي لكيفية فهم الأسئلة الإنجليزية الشائعة والرد عليها بجمل واضحة خالية من التردد.',
    whyRecommendedAr:
      'يربط القواعد بالكلام العملي ويعلمك كيف تصيغ إجابات واثقة عند التحدث مع الآخرين.',
    youtubeUrl: 'https://www.youtube.com/watch?v=Bcrjjx6qZKk',
    videoId: 'Bcrjjx6qZKk',
    durationSec: 613,
    estMinutes: 10,
    dayHint: 2,
    slotHint: 'evening1',
    priority: 'high',
    learningGoals: ['general_foundation', 'work_career', 'daily_fluency'],
    interviewTypes: ['general_foundation', 'work_career', 'daily_fluency'],
    linkedQuizId: 'quiz-day2-tenses-sentence-building',
    tags: ['أسئلة وأجوبة', 'عربي-إنجليزي', 'تأسيس'],
  },

  // =========================================================================
  // DAY 3 — المحادثات اليومية والحوارات الحياتية
  // =========================================================================
  {
    id: 'res-zamerican-conversation',
    kind: 'playlist',
    track: 'recommended',
    titleAr: 'كورس المحادثة المستوى الأول (ZAmericanEnglish) — مواقف السفر والحياة (٩ حلقات)',
    titleEn: 'ZAmericanEnglish Conversation Level 1 (9 Daily Situations)',
    channel: 'zAmericanEnglish',
    category: 'conversation',
    descriptionAr:
      'سلسلة المحادثات اليومية العملية (تبدأ من المطار 82a1udwePtk ثم الطائرة، الجوازات، الاستقبال، التسوق، الطقس، المتحف، والوداع).',
    whyRecommendedAr:
      'ممتازة لليوم الثالث لأنها تضعك في مواقف حياتية وسفر حقيقية وتزيد طلاقتك في الحوار التلقائي.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLp22-4PivYmKp2aC7PI7K0POsf812xLBN',
    playlistId: 'PLp22-4PivYmKp2aC7PI7K0POsf812xLBN',
    estMinutes: 71,
    episodes: ZAMERICAN_CONVERSATION_EPISODES,
    defaultRange: {
      startEpisode: 1,
      endEpisode: 5,
    },
    recommendedEpisodes: [1, 2, 3, 4, 5],
    dayHint: 3,
    slotHint: 'morning1',
    priority: 'critical',
    learningGoals: ['daily_fluency', 'listening_speaking', 'general_foundation'],
    interviewTypes: ['daily_fluency', 'listening_speaking', 'general_foundation'],
    linkedQuizId: 'quiz-day3-daily-conversations',
    tags: ['محادثة يومية', 'ZAmericanEnglish', 'سفر ومطار'],
  },
  {
    id: 'res-najim-shop',
    kind: 'video',
    track: 'recommended',
    titleAr: 'محادثة يومية في الدكان والتسوق للمبتدئين (Najim talks English)',
    titleEn: 'Everyday Shop Conversation for Beginners — Najim talks English',
    channel: 'Najim talks English',
    category: 'conversation',
    descriptionAr:
      'حوار واقعي بسيط وممتع للتدرب على عبارات الشراء والسؤال عن الأسعار والطلب بلطف.',
    whyRecommendedAr:
      'أسلوب Najim الحيوي يعطيك عبارات تستخدمها فوراً في الشارع والسفر والحياة اليومية.',
    youtubeUrl: 'https://www.youtube.com/watch?v=JI_kkTPaOFI',
    videoId: 'JI_kkTPaOFI',
    durationSec: 912,
    estMinutes: 15,
    dayHint: 3,
    slotHint: 'morning2',
    priority: 'high',
    learningGoals: ['daily_fluency', 'listening_speaking', 'general_foundation'],
    interviewTypes: ['daily_fluency', 'listening_speaking', 'general_foundation'],
    linkedQuizId: 'quiz-day3-daily-conversations',
    tags: ['Najim', 'محادثة يومية', 'تسوق'],
  },
  {
    id: 'res-najim-work',
    kind: 'video',
    track: 'recommended',
    titleAr: 'محادثة مستوى B1/B2 حول الحياة اليومية وآداب العمل (Najim talks English)',
    titleEn: 'Workplace & Everyday Etiquette Dialogue (B1/B2) — Najim talks English',
    channel: 'Najim talks English',
    category: 'conversation',
    descriptionAr:
      'حوار طبيعي يرفع مستواك من الجمل البسيطة إلى أسلوب أكثر نضجاً في التواصل مع الزملاء والناس.',
    whyRecommendedAr:
      'جسر رائع بين المحادثات البسيطة والمستوى المتوسط B1 لتكتسب ثقة أكبر في التحدث.',
    youtubeUrl: 'https://www.youtube.com/watch?v=RiH_B8cWhxE',
    videoId: 'RiH_B8cWhxE',
    durationSec: 897,
    estMinutes: 15,
    dayHint: 3,
    slotHint: 'evening1',
    priority: 'high',
    learningGoals: ['daily_fluency', 'work_career', 'listening_speaking'],
    interviewTypes: ['daily_fluency', 'work_career', 'listening_speaking'],
    linkedQuizId: 'quiz-day3-daily-conversations',
    tags: ['Najim', 'B1-B2', 'حوار عملي'],
  },

  // =========================================================================
  // DAY 4 — الاستماع السريع والفهم الطبيعي بدون ترجمة
  // =========================================================================
  {
    id: 'res-bbc-confidence',
    kind: 'video',
    track: 'recommended',
    titleAr: 'تحسين الاستماع الطبيعي والتحدث بثقة (BBC Real Easy English)',
    titleEn: 'Confidence & Natural Listening | BBC Real Easy English',
    channel: 'BBC Learning English',
    category: 'listening',
    descriptionAr:
      'حوار بريطاني سهل ومفهوم من BBC يدربك على التقاط المعنى الطبيعي والتحدث دون قلق.',
    whyRecommendedAr:
      'إنجليزية أصلية واضحة تساعد أذنك على التعود على اللهجة البريطانية السهلة والمصطلحات الواقعية.',
    youtubeUrl: 'https://www.youtube.com/watch?v=VFA53-P4yPo',
    videoId: 'VFA53-P4yPo',
    durationSec: 382,
    estMinutes: 6,
    dayHint: 4,
    slotHint: 'morning1',
    priority: 'critical',
    learningGoals: ['listening_speaking', 'daily_fluency', 'general_foundation', 'work_career'],
    interviewTypes: ['listening_speaking', 'daily_fluency', 'general_foundation', 'work_career'],
    linkedQuizId: 'quiz-day4-listening-comprehension',
    tags: ['BBC', 'استماع', 'ثقة'],
  },
  {
    id: 'res-bbc-at-work',
    kind: 'video',
    track: 'recommended',
    titleAr: 'حوارات ومواقف التواصل السريع بالعمل (BBC English at Work)',
    titleEn: 'Quick Natural Responses — BBC English at Work',
    channel: 'BBC Learning English',
    category: 'listening',
    descriptionAr:
      'مشهد تمثيلي سريع من ٤ دقائق يوضح كيف تصيغ ردوداً ذكية وواضحة عندما يوجَّه لك سؤال مفاجئ.',
    whyRecommendedAr:
      'قصير ومكثف ويعلمك عبارات ربط سريعة تستخدمها في أي محادثة مهنية أو يومية.',
    youtubeUrl: 'https://www.youtube.com/watch?v=sj-dX3fZmq0',
    videoId: 'sj-dX3fZmq0',
    durationSec: 231,
    estMinutes: 4,
    dayHint: 4,
    slotHint: 'morning2',
    priority: 'high',
    learningGoals: ['listening_speaking', 'work_career', 'daily_fluency'],
    interviewTypes: ['listening_speaking', 'work_career', 'daily_fluency'],
    linkedQuizId: 'quiz-day4-listening-comprehension',
    tags: ['BBC', 'مواقف عمل', 'استماع'],
  },
  {
    id: 'res-murad-conversations',
    kind: 'video',
    track: 'recommended',
    titleAr: 'تجميع أهم وأقوى دروس المحادثات الإنجليزية (تعلم مع مراد — ٤٥ دقيقة)',
    titleEn: 'Best English Conversations Compilation — Learn with Murad',
    channel: 'تعلم مع مراد',
    category: 'conversation',
    descriptionAr:
      'جلسة مجمّعة من ٤٥ دقيقة لأهم المحادثات والتعبيرات اليومية، ممتازة للتدريب السماعي وتثبيت الجمل في الذهن.',
    whyRecommendedAr:
      'تجميع مركز يغنيك عن التنقل بين عشرات المقاطع ويثبت الجمل الحياتية في ذاكرتك طويلة المدى.',
    youtubeUrl: 'https://www.youtube.com/watch?v=swyUsgPlVKk',
    videoId: 'swyUsgPlVKk',
    durationSec: 2718,
    estMinutes: 45,
    dayHint: 4,
    slotHint: 'evening1',
    priority: 'critical',
    learningGoals: ['daily_fluency', 'listening_speaking', 'general_foundation'],
    interviewTypes: ['daily_fluency', 'listening_speaking', 'general_foundation'],
    linkedQuizId: 'quiz-day4-listening-comprehension',
    tags: ['مراد', 'تجميع محادثات', 'استماع'],
  },

  // =========================================================================
  // DAY 5 — القواعد العملية وحروف الجر والماضي + مقاطع أحمد ياغي 100h
  // =========================================================================
  {
    id: 'res-murad-prepositions',
    kind: 'video',
    track: 'recommended',
    titleAr: 'أروع درس لحروف الجر الأساسية بدون تعقيد (مراد — الحلقة ١٤)',
    titleEn: 'Essential English Prepositions (in, at, on, for) — Murad',
    channel: 'تعلم الانجليزية مع مراد English Language',
    category: 'grammar',
    descriptionAr:
      'شرح عملي يزيل الخلط نهائياً بين حروف الجر للوقت والمكان والمهارات (good at / interested in / on Monday).',
    whyRecommendedAr:
      'حل مباشر لأكثر خطأ شائع يقع فيه متعلمو الإنجليزية العرب عند التحدث والكتابة.',
    youtubeUrl: 'https://www.youtube.com/watch?v=Hl8cwcdRgDA',
    videoId: 'Hl8cwcdRgDA',
    durationSec: 621,
    estMinutes: 10,
    dayHint: 5,
    slotHint: 'morning1',
    priority: 'critical',
    learningGoals: ['general_foundation', 'daily_fluency', 'work_career'],
    interviewTypes: ['general_foundation', 'daily_fluency', 'work_career'],
    linkedQuizId: 'quiz-day5-grammar-prepositions-past',
    tags: ['حروف الجر', 'قواعد عملية', 'مراد'],
  },
  {
    id: 'res-murad-past',
    kind: 'video',
    track: 'recommended',
    titleAr: 'سرد القصص والخبرات بالماضي بشكل لن تنساه (مراد — الحلقة ١٣)',
    titleEn: 'Past Simple Storytelling Mastery — Murad',
    channel: 'تعلم الانجليزية مع مراد English Language',
    category: 'grammar',
    descriptionAr:
      'تبسيط رائع لزمن الماضي البسيط لتتمكن من حكي ما فعلته أمس أو العام الماضي بثقة وسلاسة.',
    whyRecommendedAr:
      'نصف محادثاتنا اليومية هي حكاية مواقف حدثت في الماضي؛ هذا الدرس يضبطها لك في ١٤ دقيقة.',
    youtubeUrl: 'https://www.youtube.com/watch?v=7vmHRUfMCeY',
    videoId: '7vmHRUfMCeY',
    durationSec: 862,
    estMinutes: 14,
    dayHint: 5,
    slotHint: 'morning2',
    priority: 'critical',
    learningGoals: ['general_foundation', 'daily_fluency', 'listening_speaking'],
    interviewTypes: ['general_foundation', 'daily_fluency', 'listening_speaking'],
    linkedQuizId: 'quiz-day5-grammar-prepositions-past',
    tags: ['الماضي البسيط', 'سرد القصص', 'مراد'],
  },
  {
    id: 'res-ahmad-yaghi-100h',
    kind: 'video',
    track: 'recommended',
    titleAr: 'مقاطع منتقاة من كورس الـ ١٠٠ ساعة (أحمد ياغي) — تحليل الجملة والتحدث',
    titleEn: '100-Hour Complete Course A0–B2 (Ahmad Yaghi) — Targeted Chunks',
    channel: 'تعلم الإنجليزية مع أحمد ياغي',
    category: 'foundation',
    descriptionAr:
      'الفيديو الشامل (~١٠٣ ساعات و٤٤ دقيقة) مقسم إلى ١٢ مقطعاً زمنياً عملياً (٢٣–٦٠ دقيقة) من الفهرس الحقيقي، مع إمكانية ضبط دقيقة البداية والنهاية بحرية تامة.',
    whyRecommendedAr:
      'بدل مشاهدة ١٠٠ ساعة دفعة واحدة، نختار لك مقطع التحدث A1 أو تحليل الجملة (٥٥–٦٠ دقيقة) لسد الثغرات وبناء الجمل بوضوح.',
    youtubeUrl: 'https://www.youtube.com/watch?v=5CiVaKCswRw',
    videoId: '5CiVaKCswRw',
    durationSec: 373487,
    estMinutes: 55,
    startSec: 35920,
    endSec: 39220,
    segments: [
  {
    "id": "ay-level-test",
    "index": 1,
    "titleAr": "اختبار تحديد المستوى (23 دقيقة)",
    "titleEn": "Placement Level Test",
    "startSec": 156,
    "endSec": 1544,
    "estMinutes": 23,
    "focusTagAr": "تقييم مبدئي",
    "descriptionAr": "مقطع قصير لتقييم مستوى حسام الحالي قبل اختيار المقاطع الأنسب له."
  },
  {
    "id": "ay-foundations",
    "index": 2,
    "titleAr": "التأسيس السريع: بناء الجملة والضمائر (55 دقيقة)",
    "titleEn": "Foundations — Core Sentence Structure",
    "startSec": 1656,
    "endSec": 4956,
    "estMinutes": 55,
    "focusTagAr": "تأسيس A0–A1",
    "descriptionAr": "مراجعة أسس تكوين الجملة البسيطة والضمائر من بداية قسم التأسيس."
  },
  {
    "id": "ay-listening-a1",
    "index": 3,
    "titleAr": "الاستماع A1: تدريب الأذن للمبتدئين (50 دقيقة)",
    "titleEn": "Listening Practice A1",
    "startSec": 30932,
    "endSec": 33932,
    "estMinutes": 50,
    "focusTagAr": "استماع A1",
    "descriptionAr": "تعود على سرعة المتحدثين وفهم الجمل اليومية بدون ترجمة حرفية."
  },
  {
    "id": "ay-speaking-a1",
    "index": 4,
    "titleAr": "التحدث A1: جمل التعريف والتواصل اليومي (55 دقيقة)",
    "titleEn": "Speaking Practice A1",
    "startSec": 35920,
    "endSec": 39220,
    "estMinutes": 55,
    "focusTagAr": "تحدث A1",
    "descriptionAr": "تدريب عملي على نطق جمل التعريف بالنفس والتواصل اليومي بطريقة تفاعلية."
  },
  {
    "id": "ay-500-words",
    "index": 5,
    "titleAr": "ماراثون 500 كلمة أساسية — الدفعة الأولى (50 دقيقة)",
    "titleEn": "500 Core Words Marathon (Part 1)",
    "startSec": 52930,
    "endSec": 55930,
    "estMinutes": 50,
    "focusTagAr": "مفردات أساسية",
    "descriptionAr": "تثبيت أهم الكلمات والأفعال المستخدمة يومياً في الحياة والعمل."
  },
  {
    "id": "ay-listening-a2",
    "index": 6,
    "titleAr": "الاستماع A2: فهم الجمل المترابطة (50 دقيقة)",
    "titleEn": "Listening Practice A2",
    "startSec": 93417,
    "endSec": 96417,
    "estMinutes": 50,
    "focusTagAr": "استماع A2",
    "descriptionAr": "انتقل من التقاط كلمة واحدة إلى فهم الفكرة العامة للمحادثة."
  },
  {
    "id": "ay-speaking-a2",
    "index": 7,
    "titleAr": "التحدث A2: سرد المواقف والروتين (55 دقيقة)",
    "titleEn": "Speaking Practice A2",
    "startSec": 98135,
    "endSec": 101435,
    "estMinutes": 55,
    "focusTagAr": "تحدث A2",
    "descriptionAr": "ممتاز للحديث عن يومك، تجاربك السابقة، وخططك بوضوح."
  },
  {
    "id": "ay-sentence-analysis",
    "index": 8,
    "titleAr": "تحليل الجملة: كيف تركب جملة سليمة بلا تردد (60 دقيقة)",
    "titleEn": "Sentence Analysis & Structure",
    "startSec": 130898,
    "endSec": 134498,
    "estMinutes": 60,
    "focusTagAr": "تراكيب عملية",
    "descriptionAr": "فهم ترتيب الفاعل والفعل والمفعول والظروف لتتحدث بلا أخطاء ترتيب."
  },
  {
    "id": "ay-speaking-b1",
    "index": 9,
    "titleAr": "التحدث B1: جمل متماسكة وثقة أكبر (55 دقيقة)",
    "titleEn": "Speaking Practice B1",
    "startSec": 143123,
    "endSec": 146423,
    "estMinutes": 55,
    "focusTagAr": "تحدث B1",
    "descriptionAr": "رفع مستوى التعبير من جمل قصيرة إلى فقرات واضحة ومنظمة."
  },
  {
    "id": "ay-1000-sentences",
    "index": 10,
    "titleAr": "ماراثون 1000 جملة للحياة اليومية — الجزء ١ (60 دقيقة)",
    "titleEn": "1000 Daily Life Sentences (Chunk 1)",
    "startSec": 151194,
    "endSec": 154794,
    "estMinutes": 60,
    "focusTagAr": "قوالب جاهزة",
    "descriptionAr": "حفظ تراكيب يومية جاهزة تساعدك على الرد السريع في أي حوار."
  },
  {
    "id": "ay-40-dialogues",
    "index": 11,
    "titleAr": "ماراثون احكي معي: حوارات تفاعلية (55 دقيقة)",
    "titleEn": "Speak With Me — 40 Dialogues (Chunk 1)",
    "startSec": 176159,
    "endSec": 179459,
    "estMinutes": 55,
    "focusTagAr": "حوار تفاعلي",
    "descriptionAr": "ترديد ومشاركة في حوارات قصيرة لكسر رهبة التحدث بالصوت العالي."
  },
  {
    "id": "ay-speaking-b2",
    "index": 12,
    "titleAr": "التحدث B2: تعبير متقدم بطلاقة عالية (55 دقيقة)",
    "titleEn": "Speaking Practice B2",
    "startSec": 355088,
    "endSec": 358388,
    "estMinutes": 55,
    "focusTagAr": "تحدث B2",
    "descriptionAr": "مقطع متقدم لتحسين جودة التعبير والمفردات عندما تتقن الأساسيات."
  }
],
    dayHint: 5,
    slotHint: 'evening1',
    priority: 'high',
    learningGoals: ['general_foundation', 'daily_fluency', 'listening_speaking'],
    interviewTypes: ['general_foundation', 'daily_fluency', 'listening_speaking'],
    linkedQuizId: 'quiz-ahmad-yaghi-checkpoint',
    tags: ['100 ساعة', 'أحمد ياغي', 'تحليل الجملة', 'مقاطع زمنية'],
  },

  // =========================================================================
  // DAY 6 — التظليل الصوتي والطلاقة في المواقف الاجتماعية والعملية
  // =========================================================================
  {
    id: 'res-talkenglish-full',
    kind: 'video',
    track: 'recommended',
    titleAr: 'حوارات وأسئلة التواصل العملي الكاملة للمبتدئين (Talk English)',
    titleEn: 'Practical Q&A & Full Spoken Practice | Beginners — Talk English',
    channel: 'Talk English',
    category: 'shadowing',
    descriptionAr:
      'تدريب كامل من ٣٧ دقيقة يأخذك من التحية وحتى الحوار العملي المفصل بوضوح عالٍ للمستوى المبتدئ والمتوسط.',
    whyRecommendedAr:
      'يبني ثقتك في المواقف الرسمية والعملية ويدربك على الاستماع ثم الرد بجمل كاملة.',
    youtubeUrl: 'https://www.youtube.com/watch?v=O83ovoMKKWk',
    videoId: 'O83ovoMKKWk',
    durationSec: 2246,
    estMinutes: 37,
    dayHint: 6,
    slotHint: 'morning1',
    priority: 'critical',
    learningGoals: ['work_career', 'daily_fluency', 'listening_speaking'],
    interviewTypes: ['work_career', 'daily_fluency', 'listening_speaking'],
    linkedQuizId: 'quiz-day6-shadowing-fluency',
    tags: ['محادثة عملية', 'أسئلة وأجوبة', 'Talk English'],
  },
  {
    id: 'res-mia-slow-mock',
    kind: 'video',
    track: 'recommended',
    titleAr: 'بودكاست الإنجليزية البطيئة الواضحة — حوار كامل لمستوى B1 (Mia)',
    titleEn: "Clear Slow English Podcast — Practical Dialogue & 5 Questions (B1)",
    channel: "Mia's Clear English",
    category: 'listening',
    descriptionAr:
      'حوار هادئ بصوت نقي لمستوى B1 يعلمك القاعدة الذهبية: جمل قصيرة وواضحة ومفهومة أفضل من التعقيد.',
    whyRecommendedAr:
      'يريح أذنك من السرعة المفرطة ويجعلك تفهم كل كلمة وتقلدها مباشرة.',
    youtubeUrl: 'https://www.youtube.com/watch?v=f2qLMjsPRLM',
    videoId: 'f2qLMjsPRLM',
    durationSec: 747,
    estMinutes: 13,
    dayHint: 6,
    slotHint: 'morning2',
    priority: 'high',
    learningGoals: ['listening_speaking', 'daily_fluency', 'work_career'],
    interviewTypes: ['listening_speaking', 'daily_fluency', 'work_career'],
    linkedQuizId: 'quiz-day6-shadowing-fluency',
    tags: ['Slow English', 'B1', 'استماع'],
  },
  {
    id: 'res-vanessa-top10',
    kind: 'video',
    track: 'recommended',
    titleAr: 'أشهر ١٠ أسئلة تواصل وإجابات سريعة وذكية (Vanessa)',
    titleEn: 'Top 10 Practical Questions and QUICK Answers — Vanessa',
    channel: 'Speak English With Vanessa',
    category: 'work_career',
    descriptionAr:
      'قوالب إجابات سريعة وطبيعية حول نقاط القوة، التعامل مع التحديات، والحديث عن خططك باللغة الإنجليزية.',
    whyRecommendedAr:
      'يمنحك جمل جاهزة وسلسة تستخدمها في التعارف المهني أو المقابلات أو الدردشة العميقة.',
    youtubeUrl: 'https://www.youtube.com/watch?v=03lUEpWg8OM',
    videoId: '03lUEpWg8OM',
    durationSec: 927,
    estMinutes: 15,
    dayHint: 6,
    slotHint: 'evening1',
    priority: 'high',
    learningGoals: ['work_career', 'daily_fluency'],
    interviewTypes: ['work_career', 'daily_fluency'],
    linkedQuizId: 'quiz-day6-shadowing-fluency',
    tags: ['Vanessa', 'عبارات سريعة', 'تواصل مهني'],
  },
  {
    id: 'res-lucy-about-yourself',
    kind: 'video',
    track: 'recommended',
    titleAr: 'صياغة قصتك الشخصية بالمعادلة الثلاثية: حاضر-ماضي-مستقبل (Lucy)',
    titleEn: 'Tell Me About Yourself — Present-Past-Future Structure (Lucy)',
    channel: 'English with Lucy',
    category: 'work_career',
    descriptionAr:
      'كيف تربط حاضرك بماضيك وخططك المستقبلية في فقرة أنيقة خلال ٩ دقائق فقط.',
    whyRecommendedAr:
      'تحسن قدرتك على التعبير المترابط عن نفسك سواء في حديث اجتماعي جاد أو بيئة عمل.',
    youtubeUrl: 'https://www.youtube.com/watch?v=xLzy3-CQIls',
    videoId: 'xLzy3-CQIls',
    durationSec: 526,
    estMinutes: 9,
    dayHint: 6,
    slotHint: 'evening1',
    priority: 'high',
    learningGoals: ['work_career', 'daily_fluency', 'general_foundation'],
    interviewTypes: ['work_career', 'daily_fluency', 'general_foundation'],
    linkedQuizId: 'quiz-day6-shadowing-fluency',
    tags: ['Lucy', 'معادلة الحاضر-الماضي-المستقبل', 'تعبير'],
  },
  {
    id: 'res-marina-shadowing',
    kind: 'video',
    track: 'recommended',
    titleAr: 'جلسة تظليل صوتي متكاملة لنبرة المتحدث الواثق (linguamarina)',
    titleEn: 'Shadowing English Speaking Practice — Fluency & Intonation',
    channel: 'linguamarina',
    category: 'shadowing',
    descriptionAr:
      'تدريب عملي مكثف على تكرار العبارات الإنجليزية بنفس الإيقاع والانسيابية لتقوية عضلة النطق.',
    whyRecommendedAr:
      'أقوى تمرين لنقل إنجليزيتك من مرحلة التفكير البطيء إلى الطلاقة العملية.',
    youtubeUrl: 'https://www.youtube.com/watch?v=H-YeGKCm-Zo',
    videoId: 'H-YeGKCm-Zo',
    durationSec: 1590,
    estMinutes: 27,
    dayHint: 6,
    slotHint: 'evening2',
    priority: 'critical',
    learningGoals: ['listening_speaking', 'daily_fluency', 'work_career'],
    interviewTypes: ['listening_speaking', 'daily_fluency', 'work_career'],
    linkedQuizId: 'quiz-day6-shadowing-fluency',
    tags: ['Shadowing', 'نبرة', 'طلاقة'],
  },

  // =========================================================================
  // DAY 7 — التقييم الشامل والمحادثة الحرة + مسار العمل الاختياري
  // =========================================================================
  {
    id: 'res-simple-b1-mock',
    kind: 'video',
    track: 'recommended',
    titleAr: 'حوار تفاعلي كامل لمستوى B1 & B2 (SimpleEnglishEveryday)',
    titleEn: 'Full Spoken Practice Dialogue for Learners | B1 & B2',
    channel: 'SimpleEnglishEveryday',
    category: 'practice_hub',
    descriptionAr:
      'تطبيق واقعي شامل يجمع الحديث التمهيدي، وصف الخبرات، الأسئلة الصعبة، وعبارات الإغلاق اللطيفة.',
    whyRecommendedAr:
      'ممتاز في اليوم السابع لقياس مدى فهمك لمستوى B1-B2 قبل جلستك الحرة مع المعلم الذكي AI.',
    youtubeUrl: 'https://www.youtube.com/watch?v=IbxFs5iaVwQ',
    videoId: 'IbxFs5iaVwQ',
    durationSec: 1500,
    estMinutes: 25,
    dayHint: 7,
    slotHint: 'morning1',
    priority: 'critical',
    learningGoals: ['daily_fluency', 'work_career', 'listening_speaking'],
    interviewTypes: ['daily_fluency', 'work_career', 'listening_speaking'],
    linkedQuizId: 'quiz-day7-comprehensive-ai-review',
    tags: ['B1-B2', 'حوار شامل', 'مراجعة'],
  },
  {
    id: 'res-dalilk-guide',
    kind: 'video',
    track: 'recommended',
    titleAr: 'دليلك العملي لأهم ١٠ أسئلة تواصل مهني بالإنجليزي (دليلك)',
    titleEn: '10 Essential Workplace Communication Q&As (Dalilk)',
    channel: 'دليلك للانجليزي',
    category: 'work_career',
    descriptionAr:
      'ملخص سريع لـ ١٠ أسئلة وعبارات احترافية مفيدة في بيئة العمل والاجتماعات.',
    whyRecommendedAr:
      'مراجعة مركزة في ١٤ دقيقة تربط كل ما تعلمه حسام خلال الأسبوع بتطبيق عملي في العمل.',
    youtubeUrl: 'https://www.youtube.com/watch?v=-EgiYA-mG-k',
    videoId: '-EgiYA-mG-k',
    durationSec: 836,
    estMinutes: 14,
    dayHint: 7,
    slotHint: 'morning2',
    priority: 'high',
    learningGoals: ['work_career', 'general_foundation'],
    interviewTypes: ['work_career', 'general_foundation'],
    linkedQuizId: 'quiz-day7-comprehensive-ai-review',
    tags: ['دليلك', 'عمل', '١٠ أسئلة'],
  },
  {
    id: 'res-sondos-interview',
    kind: 'video',
    track: 'optional',
    titleAr: 'كيف أعبر عن نفسي ومهاراتي بثقة بالإنجليزي (سندس عبدالحليم)',
    titleEn: 'Expressing Strengths & Experience Clearly (Sondos AbdelHalim)',
    channel: 'Learn English with Sondos AbdelHalim',
    category: 'work_career',
    descriptionAr:
      'شرح واضح بالعربي والإنجليزي لصياغة جمل المهارات الشخصية والردود الذكية على الأسئلة المباشرة.',
    whyRecommendedAr:
      'مورد إضافي رائع إذا اختار حسام هدف "إنجليزية العمل والمقابلات" أو أراد تعميق الإجابات الرسمية.',
    youtubeUrl: 'https://www.youtube.com/watch?v=a5zzNxUohoI',
    videoId: 'a5zzNxUohoI',
    durationSec: 1216,
    estMinutes: 20,
    dayHint: 7,
    slotHint: 'evening1',
    priority: 'normal',
    learningGoals: ['work_career', 'general_foundation'],
    interviewTypes: ['work_career', 'general_foundation'],
    linkedQuizId: 'quiz-day7-comprehensive-ai-review',
    tags: ['سندس', 'مهارات', 'اختياري'],
  },

  // =========================================================================
  // OPTIONAL FULL SEQUENTIAL PLAYLIST — مسار مراد الكامل (٤٠ حلقة)
  // =========================================================================
  {
    id: 'res-murad-l2-full',
    kind: 'playlist',
    track: 'optional',
    titleAr: 'كورس مراد المستوى الثاني الكامل (٤٠ حلقة متسلسلة) — من الحلقة ٣',
    titleEn: 'Murad English Level 2 Full Sequential Course (40 Episodes)',
    channel: 'تعلم الانجليزية مع مراد English Language',
    category: 'foundation',
    descriptionAr:
      'القائمة الكاملة للمستوى الثاني مع مراد (٤٠ حلقة محققة). مضبوطة لتبدأ من الحلقة ٣ (T4N1GC58hlM) حيث توقف حسام مع تحكم كامل بحد البداية والنهاية.',
    whyRecommendedAr:
      'مسار اختياري إذا رغب حسام في دراسة جميع الـ ٤٠ حلقة بالترتيب بدلاً من الحلقات المنتقاة فقط.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1',
    playlistId: 'PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1',
    estMinutes: 132,
    episodes: MURAD_ALL_EPISODES,
    defaultRange: {
      startEpisode: 3,
      endEpisode: 10,
    },
    recommendedEpisodes: [3, 4, 5, 6, 9, 10, 12, 14, 19, 20, 33],
    dayHint: 2,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['general_foundation', 'daily_fluency', 'listening_speaking', 'work_career'],
    interviewTypes: ['general_foundation', 'daily_fluency', 'listening_speaking', 'work_career'],
    linkedQuizId: 'quiz-murad-l2-checkpoint',
    tags: ['مراد', '٤٠ حلقة', 'اختياري', 'تأسيس'],
  },
];

export const RECOMMENDED_RESOURCES: VideoResource[] = CURRICULUM_RESOURCES.filter(
  (r) => r.track !== 'optional' && r.track !== 'custom',
);

export const OPTIONAL_RESOURCES: VideoResource[] = CURRICULUM_RESOURCES.filter(
  (r) => r.track === 'optional',
);

export const DEFAULT_ACTIVE_TRACK_IDS: string[] = RECOMMENDED_RESOURCES.map((r) => r.id);

export const DEFAULT_PLAYLIST_LIMITS: Record<string, EpisodeRange> = {
  'res-murad-highyield': {
    startEpisode: 3,
    endEpisode: 33,
    selectedEpisodes: [3, 4, 5, 6, 9, 10, 12, 14, 19, 20, 33],
  },
  'res-zamerican-listening': {
    startEpisode: 1,
    endEpisode: 6,
  },
  'res-zamerican-conversation': {
    startEpisode: 1,
    endEpisode: 5,
  },
  'res-murad-l2-full': {
    startEpisode: 3,
    endEpisode: 10,
  },
};

export const DEFAULT_VIDEO_TIME_LIMITS: Record<string, VideoTimeRange> = {
  'res-ahmad-yaghi-100h': {
    startSec: 35920,
    endSec: 39220,
    segmentId: 'ay-speaking-a1',
    titleAr: 'التحدث A1: جمل التعريف والتواصل اليومي (55 دقيقة)',
  },
};

export const LEARNING_GOAL_METADATA: Record<
  LearningGoal,
  { labelAr: string; shortAr: string; descriptionAr: string }
> = {
  daily_fluency: {
    labelAr: 'الطلاقة والمحادثة اليومية',
    shortAr: 'محادثة وطلاقة',
    descriptionAr: 'تطوير الكلام التلقائي في المواقف اليومية والسفر والتواصل الطبيعي.',
  },
  general_foundation: {
    labelAr: 'تأسيس شامل (قواعد + مفردات + استماع)',
    shortAr: 'تأسيس متكامل',
    descriptionAr: 'بناء قاعدة متينة في الأزمنة وحروف الجر وتركيب الجملة من الصفر إلى B1.',
  },
  listening_speaking: {
    labelAr: 'الاستماع السريع والتقليد الصوتي',
    shortAr: 'استماع ونطق',
    descriptionAr: 'تدريب الأذن على سرعة المتحدثين الأصليين وتحسين النطق عبر Shadowing.',
  },
  work_career: {
    labelAr: 'إنجليزية العمل والتواصل المهني',
    shortAr: 'إنجليزية العمل',
    descriptionAr: 'صياغة احترافية للتعريف بالنفس والاجتماعات والمواقف الوظيفية.',
  },
};

export const ENGLISH_LEVEL_METADATA: Record<
  EnglishLevel,
  { labelAr: string; descriptionAr: string }
> = {
  'A1-A2': {
    labelAr: 'مبتدئ — A1 إلى A2',
    descriptionAr: 'تأسيس الجمل الأساسية، الضمائر، والمحادثات اليومية البسيطة.',
  },
  'A2-B1': {
    labelAr: 'متوسط أولي — A2 إلى B1',
    descriptionAr: 'كسر رهبة الكلام، ضبط الأزمنة الثلاثة، والاستماع الطبيعي.',
  },
  'B1-B2': {
    labelAr: 'متوسط متقدم — B1 إلى B2',
    descriptionAr: 'تعميق الطلاقة، سرد القصص المتماسكة، والتعبير المهني.',
  },
};

export const DEFAULT_USER_SETTINGS: UserSettings = {
  userName: 'حسام',
  studentName: 'حسام',
  currentLevel: 'A2-B1',
  learningGoal: 'daily_fluency',
  interviewType: 'daily_fluency',
  startDate: '2026-11-28',
  targetDate: '2026-12-05',
  interviewDate: '2026-12-05',
  currentDate: '2026-11-27',
  dailyHours: 7,
  slotWeights: {
    morning1: 105,
    morning2: 105,
    evening1: 105,
    evening2: 105,
  },
  activeTrackIds: DEFAULT_ACTIVE_TRACK_IDS,
  playlistLimits: DEFAULT_PLAYLIST_LIMITS,
  videoTimeLimits: DEFAULT_VIDEO_TIME_LIMITS,
  aiTutor: DEFAULT_AI_TUTOR_SETTINGS,
};

export const SLOT_METADATA: Record<
  TimeSlot,
  { labelAr: string; subtitleAr: string; defaultMinutes: number; timeWindowAr: string }
> = {
  morning1: {
    labelAr: 'الصباح ١',
    subtitleAr: 'الاستيعاب المركّز وتدريب الأذن',
    defaultMinutes: 105,
    timeWindowAr: '٠٩:٠٠ – ١٠:٤٥ صباحاً',
  },
  morning2: {
    labelAr: 'الصباح ٢',
    subtitleAr: 'بناء الجمل والقواعد التطبيقية',
    defaultMinutes: 105,
    timeWindowAr: '١١:٠٠ – ١٢:٤٥ ظهراً',
  },
  evening1: {
    labelAr: 'المساء ١',
    subtitleAr: 'التحدث والتظليل الصوتي (Shadowing)',
    defaultMinutes: 105,
    timeWindowAr: '٠٥:٠٠ – ٠٦:٤٥ مساءً',
  },
  evening2: {
    labelAr: 'المساء ٢',
    subtitleAr: 'الاختبار التفاعلي ومحادثة المعلم الذكي AI',
    defaultMinutes: 105,
    timeWindowAr: '٠٨:٠٠ – ٠٩:٤٥ مساءً',
  },
};

export interface DayThemeMeta {
  dayIndex: number;
  titleAr: string;
  goalAr: string;
  focusBadgeAr: string;
  quizId: string;
}

export const DAY_THEMES: DayThemeMeta[] = [
  {
    dayIndex: 1,
    titleAr: 'اليوم ١ — كسر رهبة التحدث + أساسيات النطق والمحادثة الأولى',
    goalAr: 'تفعيل الأذن مع ZAmericanEnglish، ترديد Shadowing A2–B1، وإتقان تقديم نفسك بالإنجليزية بثقة.',
    focusBadgeAr: 'نطق واستماع وبداية التحدث',
    quizId: 'quiz-day1-foundations-pronunciation',
  },
  {
    dayIndex: 2,
    titleAr: 'اليوم ٢ — بناء الجملة الإنجليزية الصحيحة والأزمنة الثلاثة',
    goalAr: 'إتقان المضارع والماضي والمستقبل والفرق بين Are you و Do you مع حلقات مراد المنتقاة.',
    focusBadgeAr: 'بناء الجملة والأزمنة',
    quizId: 'quiz-day2-tenses-sentence-building',
  },
  {
    dayIndex: 3,
    titleAr: 'اليوم ٣ — المحادثات اليومية والحوارات الحياتية الواقعية',
    goalAr: 'اكتساب عبارات السفر، التسوق، والتعامل اليومي والعملي مع ZAmericanEnglish و Najim talks English.',
    focusBadgeAr: 'محادثات حياتية',
    quizId: 'quiz-day3-daily-conversations',
  },
  {
    dayIndex: 4,
    titleAr: 'اليوم ٤ — الاستماع السريع والفهم الطبيعي بدون ترجمة',
    goalAr: 'رفع سرعة التقاط الكلام من BBC Learning English وتجميعة محادثات مراد لتفهم السياق مباشرة.',
    focusBadgeAr: 'استماع طبيعي سريع',
    quizId: 'quiz-day4-listening-comprehension',
  },
  {
    dayIndex: 5,
    titleAr: 'اليوم ٥ — القواعد العملية، حروف الجر، وسرد القصص بالماضي',
    goalAr: 'ضبط حروف الجر، حكاية قصص الماضي، واستثمار مقطع مركز من كورس أحمد ياغي ١٠٠ ساعة.',
    focusBadgeAr: 'حروف الجر والماضي',
    quizId: 'quiz-day5-grammar-prepositions-past',
  },
  {
    dayIndex: 6,
    titleAr: 'اليوم ٦ — التظليل الصوتي (Shadowing) والطلاقة الاجتماعية والعملية',
    goalAr: 'تدريب اللسان على التحدث بانسيابية في المواقف العملية والشخصية دون تلعثم.',
    focusBadgeAr: 'طلاقة ومواقف متقدمة',
    quizId: 'quiz-day6-shadowing-fluency',
  },
  {
    dayIndex: 7,
    titleAr: 'اليوم ٧ — التقييم الشامل والمحادثة الحرة مع المعلم الذكي AI',
    goalAr: 'قياس التقدم الأسبوعي عبر الحوار الشامل وممارسة دردشة حرة وتصحيح فوري مع معلم حسام الذكي.',
    focusBadgeAr: 'تقييم ومحادثة AI حرة',
    quizId: 'quiz-day7-comprehensive-ai-review',
  },
];

export interface PracticeBlueprintItem {
  id: string;
  dayIndex: number;
  slot: TimeSlot;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  priority: TaskPriority;
  estMinutes: number;
  linkedQuizId?: string;
  learningGoals?: LearningGoal[];
}

export const PRACTICE_BLUEPRINT: PracticeBlueprintItem[] = [
  // Day 1
  {
    id: 'prac-d1-listening-notes',
    dayIndex: 1,
    slot: 'morning1',
    titleAr: 'تدوين ١٥ تعبيراً سماعياً وتكرارها بصوت مسموع',
    titleEn: '15 Listening Chunks Repeat-Aloud',
    descriptionAr: 'التقط ١٥ عبارة من حلقات الاستماع واكتب معناها بالاستخدام لا بالترجمة الحرفية، ثم انطقها بصوت واضح.',
    priority: 'critical',
    estMinutes: 45,
  },
  {
    id: 'prac-d1-shadow-warm',
    dayIndex: 1,
    slot: 'morning2',
    titleAr: '٣ جولات تظليل صوتي + تسجيل صوت حسام ١ دقيقة',
    titleEn: 'Shadowing Warm-up & 1-Min Voice Check',
    descriptionAr: 'ردد خلف المتحدث 3 مرات (بالنص ثم بدون نص) ثم سجل دقيقتك الأولى بالصوت.',
    priority: 'high',
    estMinutes: 70,
  },
  {
    id: 'prac-d1-intro-ai',
    dayIndex: 1,
    slot: 'evening1',
    titleAr: 'تطبيق عملي مع المعلم الذكي AI: قدّم نفسك بالإنجليزية',
    titleEn: 'AI Tutor Practice: Introduce Yourself',
    descriptionAr: 'افتح تبويب المعلم الذكي AI واكتب ٤ جمل تعرف فيها بنفسك واطلب منه تصحيحها وتشجيعك.',
    priority: 'critical',
    estMinutes: 70,
  },
  {
    id: 'prac-d1-vocab-cards',
    dayIndex: 1,
    slot: 'evening2',
    titleAr: 'بطاقة كلمات اليوم الأول + مراجعة النطق الصحيح',
    titleEn: 'Day 1 Core Phrases Consolidation',
    descriptionAr: 'راجع كل جملة نطقتها اليوم وثبت ١٠ جمل يومية كاملة في دفتر حسام.',
    priority: 'normal',
    estMinutes: 65,
  },
  // Day 2
  {
    id: 'prac-d2-tense-matrix',
    dayIndex: 2,
    slot: 'morning1',
    titleAr: 'تمرين تحويل الجملة بين الأزمنة الثلاثة (مضارع / ماضي / مستقبل)',
    titleEn: 'Three-Tense Transformation Drill',
    descriptionAr: 'اختر ١٠ أفعال يومية (work, study, meet, travel...) وصغ منها ٣٠ جملة كاملة في الأزمنة الثلاثة.',
    priority: 'critical',
    estMinutes: 60,
  },
  {
    id: 'prac-d2-are-vs-do',
    dayIndex: 2,
    slot: 'morning2',
    titleAr: 'ورشة أسئلة سريعة: Are you vs Do you + جمل I have',
    titleEn: 'Question Framing Workshop (Are you vs Do you)',
    descriptionAr: 'كوّن ١٥ سؤالاً وجواباً صحيحاً لتتخلص نهائياً من أخطاء مثل Are you work أو I am experience.',
    priority: 'high',
    estMinutes: 70,
  },
  {
    id: 'prac-d2-clinic-qa',
    dayIndex: 2,
    slot: 'evening1',
    titleAr: 'تدريب شفهي: الرد على أسئلة بسيطة بجمل من ٣ أجزاء',
    titleEn: '3-Part Spoken Response Drill',
    descriptionAr: 'درّب لسانك على عدم الاكتفاء بـ Yes/No بل إضافة جملة توضيح ومثال قصير.',
    priority: 'high',
    estMinutes: 65,
  },
  {
    id: 'prac-d2-ai-grammar',
    dayIndex: 2,
    slot: 'evening2',
    titleAr: 'جلسة "صحّح جملتي" مع المعلم الذكي AI',
    titleEn: 'AI Tutor Grammar-Fix Session',
    descriptionAr: 'جرّب كتابة ٥ جمل عن يومك في وضع "صحّح جملتي" مع AI وتعلّم سبب كل تصحيح بالعربي.',
    priority: 'high',
    estMinutes: 60,
  },
  // Day 3
  {
    id: 'prac-d3-travel-roleplay',
    dayIndex: 3,
    slot: 'morning1',
    titleAr: 'تمثيل حوارات المطار والجوازات بصوتين (سؤال وجواب)',
    titleEn: 'Travel & Airport Two-Role Speaking',
    descriptionAr: 'مثّل دور المسافر والموظف بصوت عالٍ لتثبيت عبارات الطلب والاستفسار المهذب.',
    priority: 'high',
    estMinutes: 45,
  },
  {
    id: 'prac-d3-daily-errands',
    dayIndex: 3,
    slot: 'morning2',
    titleAr: 'بنك عبارات التسوق والمقهى والمطعم (٢٥ عبارة جاهزة)',
    titleEn: '25 Daily Errands & Polite Requests',
    descriptionAr: 'تدرب على عبارات مثل Could I have..., How much is..., Do you happen to know... بصوت مسموع.',
    priority: 'high',
    estMinutes: 70,
  },
  {
    id: 'prac-d3-work-etiquette',
    dayIndex: 3,
    slot: 'evening1',
    titleAr: 'تلخيص حوار Najim B1/B2 بصوتك في ٥ جمل مترابطة',
    titleEn: 'Retell the Workplace Dialogue Out Loud',
    descriptionAr: 'اشرح فكرة المحادثة بإنجليزية بسيطة من إنشائك دون قراءة النص.',
    priority: 'critical',
    estMinutes: 75,
  },
  {
    id: 'prac-d3-ai-roleplay',
    dayIndex: 3,
    slot: 'evening2',
    titleAr: 'تمثيل موقف تفاعلي مع المعلم الذكي AI (مقهى أو سفر)',
    titleEn: 'Interactive AI Roleplay Session',
    descriptionAr: 'اختر وضع "تمثيل موقف" في تبويب المعلم الذكي وخض حواراً من ٦ تبادلات مع AI.',
    priority: 'critical',
    estMinutes: 65,
  },
  // Day 4
  {
    id: 'prac-d4-no-translate',
    dayIndex: 4,
    slot: 'morning1',
    titleAr: 'تدريب الفهم المباشر بدون ترجمة حرفية (Chunk Listening)',
    titleEn: 'Direct Comprehension Without Word-by-Word Translation',
    descriptionAr: 'استمع لكل مقطع مرتين: المرة الأولى للفهم العام، والثانية لالتقاط العبارات الجديدة وترديدها.',
    priority: 'critical',
    estMinutes: 75,
  },
  {
    id: 'prac-d4-bbc-phrases',
    dayIndex: 4,
    slot: 'morning2',
    titleAr: 'تدوين ونطق ٨ عبارات بريطانية سهلة من BBC في جملك الخاصة',
    titleEn: '8 Natural BBC Phrases in Your Own Sentences',
    descriptionAr: 'حوّل كل تعبير سمعته في BBC إلى جملة تصف موقفاً حقيقياً في حياتك يا حسام.',
    priority: 'high',
    estMinutes: 75,
  },
  {
    id: 'prac-d4-murad-shadow',
    dayIndex: 4,
    slot: 'evening1',
    titleAr: 'ممارسة شفهية مع تجميعة مراد: أوقف الفيديو وأجب قبل سماع الرد',
    titleEn: 'Pause-and-Respond Conversation Sprint',
    descriptionAr: 'عند كل سؤال في تجميعة المحادثات، أوقف المقطع ١٥ ثانية وأجب بصوتك أولاً.',
    priority: 'critical',
    estMinutes: 60,
  },
  {
    id: 'prac-d4-ear-review',
    dayIndex: 4,
    slot: 'evening2',
    titleAr: 'مراجعة الكلمات التي تتشابه سمعياً وتصحيح نطقها',
    titleEn: 'Sound-Alike Listening Clarity Check',
    descriptionAr: 'راجع الكلمات السريعة والربط الصوتي مثل wanna / going to / could you.',
    priority: 'normal',
    estMinutes: 55,
  },
  // Day 5
  {
    id: 'prac-d5-prep-drills',
    dayIndex: 5,
    slot: 'morning1',
    titleAr: 'تمارين حروف الجر (in / on / at / for) في ٢٠ جملة من حياتك',
    titleEn: '20 Real-Life Preposition Sentences',
    descriptionAr: 'اكتب وانطق جملاً عن مواعيدك، مدينتك، هواياتك (good at / interested in) للتخلص من الخلط تماماً.',
    priority: 'critical',
    estMinutes: 70,
  },
  {
    id: 'prac-d5-storytelling',
    dayIndex: 5,
    slot: 'morning2',
    titleAr: 'احكِ قصتين قصيرتين عن موقف في الماضي بوضوح',
    titleEn: 'Two Short Past Simple Stories Out Loud',
    descriptionAr: 'اكتب وانطق قصة رحلة أو موقف نجاح في ٦ جمل بأفعال الماضي الصحيحة (went, built, solved, met).',
    priority: 'critical',
    estMinutes: 75,
  },
  {
    id: 'prac-d5-yaghi-apply',
    dayIndex: 5,
    slot: 'evening1',
    titleAr: 'تطبيق عملي على مقطع أحمد ياغي: تحليل وبناء ١٥ جملة سليمة',
    titleEn: 'Sentence Analysis & Building (15 Clean Sentences)',
    descriptionAr: 'استخدم قاعدة الفاعل + الفعل + المفعول + المكان + الزمان مع ظروف التكرار (always/usually).',
    priority: 'high',
    estMinutes: 45,
  },
  {
    id: 'prac-d5-ai-story',
    dayIndex: 5,
    slot: 'evening2',
    titleAr: 'احكِ قصتك بالماضي للمعلم الذكي AI واطلب تقييم الأزمنة وحروف الجر',
    titleEn: 'AI Tutor Past-Story Feedback',
    descriptionAr: 'أرسل قصتك القصيرة للـ AI ليراجع أفعال الماضي وحروف الجر ويزودك بصياغة أكثر طبيعية.',
    priority: 'high',
    estMinutes: 60,
  },
  // Day 6
  {
    id: 'prac-d6-talk-shadow',
    dayIndex: 6,
    slot: 'morning1',
    titleAr: 'ترديد حوارات Talk English بتسجيل صوتي ومقارنة النبرة',
    titleEn: 'Dialogue Imitation & Rhythm Check',
    descriptionAr: 'لاحظ الوقفات الطبيعية ونبرة السؤال والرد وقلدها بوضوح.',
    priority: 'critical',
    estMinutes: 60,
  },
  {
    id: 'prac-d6-slow-to-steady',
    dayIndex: 6,
    slot: 'morning2',
    titleAr: 'تمرين الجمل القصيرة الواضحة (قاعدة الوضوح قبل السرعة)',
    titleEn: 'Short Clear Sentences Fluency Drill',
    descriptionAr: 'درّب نفسك على قول أفكار متقدمة باستخدام جمل بسيطة واضحة ومباشرة.',
    priority: 'high',
    estMinutes: 75,
  },
  {
    id: 'prac-d6-personal-pitch',
    dayIndex: 6,
    slot: 'evening1',
    titleAr: 'دمج معادلة Lucy و Vanessa: حديث متواصل دقيقتين عن نفسك وطموحك',
    titleEn: '2-Minute Smooth Self-Story Sprint',
    descriptionAr: 'تحدث دقيقتين متواصلتين عن يومك، خلفيتك، وهدفك باستخدام أدوات الربط (Actually, However, As a result).',
    priority: 'critical',
    estMinutes: 75,
  },
  {
    id: 'prac-d6-marina-fluency',
    dayIndex: 6,
    slot: 'evening2',
    titleAr: 'إكمال التظليل الصوتي السريع لكسر آخر بقايا التردد',
    titleEn: 'High-Confidence Shadowing Cool-Down',
    descriptionAr: 'كرر أصعب المقاطع التي واجهتك اليوم حتى تصبح سهلة على اللسان.',
    priority: 'high',
    estMinutes: 55,
  },
  // Day 7
  {
    id: 'prac-d7-weekly-synthesis',
    dayIndex: 7,
    slot: 'morning1',
    titleAr: 'مراجعة دفتر حسام الأسبوعي: أقوى ٥٠ عبارة و٢٠ قاعدة عملية',
    titleEn: 'Weekly Golden Notebook Review',
    descriptionAr: 'راجع ملخص الأسبوع كاملاً وانطق أهم التعبيرات الجاهزة بصوت واثق.',
    priority: 'critical',
    estMinutes: 75,
  },
  {
    id: 'prac-d7-voice-check',
    dayIndex: 7,
    slot: 'morning2',
    titleAr: 'اختبار نطق وتحدث حر ٣ دقائق متواصلة مقارنة باليوم الأول',
    titleEn: '3-Minute Fluency Progress Recording',
    descriptionAr: 'سجل ٣ دقائق حرة بالإنجليزية وقارن ثقتك وسلاستك بتسجيل اليوم الأول.',
    priority: 'critical',
    estMinutes: 75,
  },
  {
    id: 'prac-d7-ai-free-chat',
    dayIndex: 7,
    slot: 'evening1',
    titleAr: 'جلسة محادثة حرة شاملة مع المعلم الذكي AI (١٠ رسائل متبادلة)',
    titleEn: 'Open English Conversation with AI Tutor',
    descriptionAr: 'تحدث بحرية مع المعلم الذكي في أي موضوع يهمك (عمل، سفر، هوايات، خطط) مع الاستماع للنطق.',
    priority: 'critical',
    estMinutes: 90,
  },
  {
    id: 'prac-d7-next-week',
    dayIndex: 7,
    slot: 'evening2',
    titleAr: 'رسم خطة الأسبوع القادم (مقاطع أحمد ياغي B1-B2 أو بقية حلقات مراد)',
    titleEn: 'Plan Your Next Learning Milestone',
    descriptionAr: 'حدد خطواتك التالية لإكمال ما تبقى من حلقات مراد أو مقاطع B1–B2 عند أحمد ياغي.',
    priority: 'normal',
    estMinutes: 60,
  },
];

export const RECOMMENDED_PLAN_RATIONALE = {
  headlineAr: 'لماذا صُمّمت هذه الخطة المتدرجة خصيصاً لك يا حسام؟',
  summaryAr:
    'تعلم الإنجليزية الحقيقي لا يتحقق بالمشاهدة السلبية لـ ١٠٠ ساعة متواصلة؛ النتيجة السريعة تأتي من الدمج اليومي بين الاستماع الذكي، التظليل الصوتي (Shadowing)، القواعد العملية، والمحادثة الفورية مع المعلم الذكي AI.',
  pointsAr: [
    {
      titleAr: 'مصادرك المفضلة موزعة بذكاء لا بعشوائية',
      detailAr:
        'استفدنا من سلسلة مراد بدءاً من الحلقة ٣ التي توقفت عندها، وكورسي الاستماع والمحادثة من ZAmericanEnglish، ومقاطع منتقاة من كورس أحمد ياغي (١٠٠ ساعة) بدون إرهاق أو تشتت.',
    },
    {
      titleAr: 'أصوات أصلية وتنوع واقعي (BBC + Vanessa + Lucy + Najim)',
      detailAr:
        'المزج بين الشرح العربي الواضح والحوارات الأصلية السهلة يدرب أذنك على الفهم المباشر بدون ترجمة ويبني ثقتك في النطق.',
    },
    {
      titleAr: 'تطبيق يومي مع المعلم الذكي AI ومجاني عبر GitHub APIs',
      detailAr:
        'كل يوم ينتهي بتطبيق فعلي على ما شاهدته: تصحيح جمل، تمثيل مواقف، ودردشة حية مع استماع للنطق بحيث تتحول المعرفة إلى كلام منطوق.',
    },
  ],
};

export function getResourceById(
  resourceId: string,
  customResources: VideoResource[] = [],
): VideoResource | undefined {
  return (
    CURRICULUM_RESOURCES.find((r) => r.id === resourceId) ??
    customResources.find((r) => r.id === resourceId)
  );
}

export function getSelectedEpisodes(
  resource: VideoResource,
  range?: EpisodeRange,
): PlaylistEpisode[] {
  const episodes = resource.episodes ?? [];
  if (episodes.length === 0) return [];
  const activeRange = range ?? resource.defaultRange;
  if (!activeRange) return episodes;
  if (activeRange.selectedEpisodes && activeRange.selectedEpisodes.length > 0) {
    const wanted = new Set(activeRange.selectedEpisodes);
    return episodes.filter((ep) => wanted.has(ep.index));
  }
  const start = Math.max(1, activeRange.startEpisode);
  const end = Math.min(episodes.length, Math.max(start, activeRange.endEpisode));
  return episodes.filter((ep) => ep.index >= start && ep.index <= end);
}

export function buildYouTubeWatchUrl(
  resource: VideoResource,
  options?: { episode?: PlaylistEpisode; startSec?: number },
): string {
  if (resource.kind === 'playlist' && resource.playlistId) {
    if (options?.episode) {
      return `https://www.youtube.com/watch?v=${options.episode.videoId}&list=${resource.playlistId}&index=${options.episode.index}`;
    }
    const first = getSelectedEpisodes(resource)[0] ?? resource.episodes?.[0];
    if (first) {
      return `https://www.youtube.com/watch?v=${first.videoId}&list=${resource.playlistId}&index=${first.index}`;
    }
    return `https://www.youtube.com/playlist?list=${resource.playlistId}`;
  }
  const vid = resource.videoId ?? '';
  const start = options?.startSec ?? resource.startSec;
  if (typeof start === 'number' && start > 0) {
    return `https://www.youtube.com/watch?v=${vid}&t=${Math.floor(start)}s`;
  }
  return resource.youtubeUrl || `https://www.youtube.com/watch?v=${vid}`;
}

export function buildYouTubeEmbedUrl(
  resource: VideoResource,
  options?: { episode?: PlaylistEpisode; startSec?: number; endSec?: number },
): string {
  if (resource.kind === 'playlist') {
    const ep = options?.episode ?? getSelectedEpisodes(resource)[0] ?? resource.episodes?.[0];
    if (ep && resource.playlistId) {
      return `https://www.youtube.com/embed/${ep.videoId}?list=${resource.playlistId}&rel=0`;
    }
    if (resource.playlistId) {
      return `https://www.youtube.com/embed/videoseries?list=${resource.playlistId}&rel=0`;
    }
  }
  const vid = resource.videoId ?? '';
  const params = new URLSearchParams({ rel: '0' });
  const start = options?.startSec ?? resource.startSec;
  const end = options?.endSec ?? resource.endSec;
  if (typeof start === 'number' && start > 0) {
    params.set('start', String(Math.floor(start)));
  }
  if (typeof end === 'number' && end > (start ?? 0)) {
    params.set('end', String(Math.floor(end)));
  }
  return `https://www.youtube.com/embed/${vid}?${params.toString()}`;
}
