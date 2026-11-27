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

// Verified YouTube Playlist: ZAmericanEnglish Phonetics Level 1 (14 Episodes)
export const ZAMERICAN_PHONETICS_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: '804e5iDYzSc', title: 'كورس الصوتيات المستوى الأول — الحلقة ١: مقدمة ومخارج الحروف الأساسية', estMinutes: 12, isHighYield: true, url: 'https://www.youtube.com/watch?v=804e5iDYzSc&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=1' },
  { index: 2, videoId: 'DTZAQ9B1yIU', title: 'كورس الصوتيات — الحلقة ٢: الحروف المتحركة القصيرة الجزء الأول', estMinutes: 12, url: 'https://www.youtube.com/watch?v=DTZAQ9B1yIU&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=2' },
  { index: 3, videoId: 'ac0rDm-G2wM', title: 'كورس الصوتيات — الحلقة ٣: الحروف المتحركة القصيرة الجزء الثاني', estMinutes: 12, url: 'https://www.youtube.com/watch?v=ac0rDm-G2wM&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=3' },
  { index: 4, videoId: 'Lc7tVqD1Xl4', title: 'كورس الصوتيات — الحلقة ٤: الفرق الدقيق بين P و B وتدفق الهواء', estMinutes: 12, isHighYield: true, url: 'https://www.youtube.com/watch?v=Lc7tVqD1Xl4&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=4' },
  { index: 5, videoId: 'Shn-VnocabE', title: 'كورس الصوتيات — الحلقة ٥: نطق TH الصحيح (/θ/ و /ð/) بدون أخطاء', estMinutes: 12, isHighYield: true, url: 'https://www.youtube.com/watch?v=Shn-VnocabE&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=5' },
  { index: 6, videoId: 'AH5S0i3PJ00', title: 'كورس الصوتيات — الحلقة ٦: الأصوات المتشابهة Short /ɪ/ vs Long /iː/', estMinutes: 12, isHighYield: true, url: 'https://www.youtube.com/watch?v=AH5S0i3PJ00&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=6' },
  { index: 7, videoId: 'fDD0qKMw1iQ', title: 'كورس الصوتيات — الحلقة ٧: نبر الكلمات والفروق الصوتية اليومية', estMinutes: 12, url: 'https://www.youtube.com/watch?v=fDD0qKMw1iQ&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=7' },
  { index: 8, videoId: 'JuMgujNb4sI', title: 'كورس الصوتيات — الحلقة ٨: نطق حرفي R و L بطلاقة أمريكية', estMinutes: 12, url: 'https://www.youtube.com/watch?v=JuMgujNb4sI&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=8' },
  { index: 9, videoId: 'bnu4lt5g5RU', title: 'كورس الصوتيات — الحلقة ٩: الحروف الصامتة (Silent Letters) في الإنجليزية', estMinutes: 12, isHighYield: true, url: 'https://www.youtube.com/watch?v=bnu4lt5g5RU&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=9' },
  { index: 10, videoId: 'Gc17j2Jj46Y', title: 'كورس الصوتيات — الحلقة ١٠: ربط الكلمات معاً (Connected Speech)', estMinutes: 12, isHighYield: true, url: 'https://www.youtube.com/watch?v=Gc17j2Jj46Y&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=10' },
  { index: 11, videoId: 'zbKiMyIYQP8', title: 'كورس الصوتيات — الحلقة ١١: سر صوت الـ Schwa الأكثر تكراراً', estMinutes: 12, isHighYield: true, url: 'https://www.youtube.com/watch?v=zbKiMyIYQP8&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=11' },
  { index: 12, videoId: 'HYy3zN4JN3Q', title: 'كورس الصوتيات — الحلقة ١٢: نطق نهايات الأفعال (-ed / -s) بوضوح', estMinutes: 12, isHighYield: true, url: 'https://www.youtube.com/watch?v=HYy3zN4JN3Q&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=12' },
  { index: 13, videoId: 'T5CWmfET7vY', title: 'كورس الصوتيات — الحلقة ١٣: التنغيم والإيقاع الصوتي للجمل الطويلة', estMinutes: 12, url: 'https://www.youtube.com/watch?v=T5CWmfET7vY&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=13' },
  { index: 14, videoId: 'R_lxkkzyUqw', title: 'كورس الصوتيات — الحلقة ١٤: مراجعة وتطبيق نطق عملي شامل', estMinutes: 12, isHighYield: true, url: 'https://www.youtube.com/watch?v=R_lxkkzyUqw&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=14' },
];

// Verified YouTube Playlist: ZAmericanEnglish Grammar Level 1 (15 Episodes)
export const ZAMERICAN_GRAMMAR_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: '26qCP6YLfiA', title: 'كورس القواعد — الحلقة ١: الضمائر وهيكل الجملة البسيطة', estMinutes: 12, isHighYield: true, url: 'https://www.youtube.com/watch?v=26qCP6YLfiA&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=1' },
  { index: 2, videoId: 'wes9C0ZT6gQ', title: 'كورس القواعد — الحلقة ٢: فعل الكينونة Verb to Be (am / is / are)', estMinutes: 12, isHighYield: true, url: 'https://www.youtube.com/watch?v=wes9C0ZT6gQ&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=2' },
  { index: 3, videoId: 'Q8gMUILX6xk', title: 'كورس القواعد — الحلقة ٣: زمن المضارع البسيط والعادات اليومية', estMinutes: 12, isHighYield: true, url: 'https://www.youtube.com/watch?v=Q8gMUILX6xk&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=3' },
  { index: 4, videoId: '7vhocM2c54I', title: 'كورس القواعد — الحلقة ٤: تكوين السؤال باستخدام Do / Does و Are you', estMinutes: 12, isHighYield: true, url: 'https://www.youtube.com/watch?v=7vhocM2c54I&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=4' },
  { index: 5, videoId: 'Q1Vv-L47xh8', title: 'كورس القواعد — الحلقة ٥: نفي الجمل الإنجليزية بدون أخطاء', estMinutes: 12, url: 'https://www.youtube.com/watch?v=Q1Vv-L47xh8&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=5' },
  { index: 6, videoId: 'ssp4xahm824', title: 'كورس القواعد — الحلقة ٦: المضارع المستمر (-ing) ووصف اللحظة الحالية', estMinutes: 12, isHighYield: true, url: 'https://www.youtube.com/watch?v=ssp4xahm824&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=6' },
  { index: 7, videoId: 'oSNLR7zep_E', title: 'كورس القواعد — الحلقة ٧: أساسيات الماضي البسيط (Past Simple)', estMinutes: 12, isHighYield: true, url: 'https://www.youtube.com/watch?v=oSNLR7zep_E&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=7' },
  { index: 8, videoId: 'lLuBnyzSr4M', title: 'كورس القواعد — الحلقة ٨: الأفعال الشاذة الأكثر استخداماً في الحياة اليومية', estMinutes: 12, url: 'https://www.youtube.com/watch?v=lLuBnyzSr4M&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=8' },
  { index: 9, videoId: 'GlbaB-gzXrw', title: 'كورس القواعد — الحلقة ٩: التعبير عن المستقبل (Will vs Going to)', estMinutes: 12, isHighYield: true, url: 'https://www.youtube.com/watch?v=GlbaB-gzXrw&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=9' },
  { index: 10, videoId: '_eeFz69Z3JE', title: 'كورس القواعد — الحلقة ١٠: أدوات النكرة والمعرفة (a / an / the)', estMinutes: 12, url: 'https://www.youtube.com/watch?v=_eeFz69Z3JE&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=10' },
  { index: 11, videoId: 'pULndA3TeWw', title: 'كورس القواعد — الحلقة ١١: الأسماء المعدودة وغير المعدودة والجمع', estMinutes: 12, url: 'https://www.youtube.com/watch?v=pULndA3TeWw&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=11' },
  { index: 12, videoId: 'kRg0eI-ztrE', title: 'كورس القواعد — الحلقة ١٢: صفات الملكية والصفات الأساسية', estMinutes: 12, url: 'https://www.youtube.com/watch?v=kRg0eI-ztrE&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=12' },
  { index: 13, videoId: 'PRp7qezu02A', title: 'كورس القواعد — الحلقة ١٣: حروف الجر للزمان والمكان (in / on / at)', estMinutes: 12, isHighYield: true, url: 'https://www.youtube.com/watch?v=PRp7qezu02A&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=13' },
  { index: 14, videoId: 'YQO2OTxlBXA', title: 'كورس القواعد — الحلقة ١٤: الأفعال الناقصة (can / could / should / must)', estMinutes: 12, isHighYield: true, url: 'https://www.youtube.com/watch?v=YQO2OTxlBXA&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=14' },
  { index: 15, videoId: '7_-J6-zNYF0', title: 'كورس القواعد — الحلقة ١٥: مراجعة شاملة لقواعد المستوى الأول', estMinutes: 12, isHighYield: true, url: 'https://www.youtube.com/watch?v=7_-J6-zNYF0&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=15' },
];

// Verified BBC Tim's Pronunciation Workshop Videos (8 Episodes)
export const BBC_TIM_PRONUNCIATION_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: 'mV_CEIroJs8', title: "Tim's Pronunciation Workshop 1: Linking consonant to vowel sounds", estMinutes: 5, isHighYield: true, url: 'https://www.youtube.com/watch?v=mV_CEIroJs8' },
  { index: 2, videoId: 'psI7E_J1zPo', title: "Tim's Pronunciation Workshop 2: Consonant-vowel assimilation & connected speech", estMinutes: 5, isHighYield: true, url: 'https://www.youtube.com/watch?v=psI7E_J1zPo' },
  { index: 3, videoId: 'i_ohrkQmzdQ', title: "Tim's Pronunciation Workshop 3: How native speakers drop T/D sounds", estMinutes: 5, isHighYield: true, url: 'https://www.youtube.com/watch?v=i_ohrkQmzdQ' },
  { index: 4, videoId: 'IOfEQjlKH64', title: "Tim's Pronunciation Workshop 4: Intrusive /r/ & /w/ linking in fast speech", estMinutes: 5, url: 'https://www.youtube.com/watch?v=IOfEQjlKH64' },
  { index: 5, videoId: '2Oi0NLl5Fdg', title: "Tim's Pronunciation Workshop 5: Understanding the Schwa (/ə/) vowel", estMinutes: 5, isHighYield: true, url: 'https://www.youtube.com/watch?v=2Oi0NLl5Fdg' },
  { index: 6, videoId: 'pzze3JfGDoA', title: "Tim's Pronunciation Workshop 6: Pronouncing 'the' (/ðə/ vs /ðiː/)", estMinutes: 5, url: 'https://www.youtube.com/watch?v=pzze3JfGDoA' },
  { index: 7, videoId: '3rXlFsd-yUA', title: "Tim's Pronunciation Workshop 7: Natural 'gonna' and 'wanna' reductions", estMinutes: 5, isHighYield: true, url: 'https://www.youtube.com/watch?v=3rXlFsd-yUA' },
  { index: 8, videoId: 'IC-mO3QcAOY', title: "Tim's Pronunciation Workshop 8: Weak forms & natural sentence rhythm", estMinutes: 5, isHighYield: true, url: 'https://www.youtube.com/watch?v=IC-mO3QcAOY' },
];

// Verified BBC Learning English 6 Minute English Episodes (10 Verified)
export const BBC_6_MINUTE_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: 'Q0Cgk4kKDfQ', title: 'BBC 6 Minute English — Episode 1: Everyday English Listening & Vocabulary', estMinutes: 6, isHighYield: true, url: 'https://www.youtube.com/watch?v=Q0Cgk4kKDfQ&list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt&index=1' },
  { index: 2, videoId: 'oHxs1dCUXlI', title: 'BBC 6 Minute English — Episode 2: Modern Habits & Real Expressions', estMinutes: 6, isHighYield: true, url: 'https://www.youtube.com/watch?v=oHxs1dCUXlI&list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt&index=2' },
  { index: 3, videoId: 'h-NZcQF7jgI', title: 'BBC 6 Minute English — Episode 3: Daily Conversations & Opinion Phrases', estMinutes: 6, isHighYield: true, url: 'https://www.youtube.com/watch?v=h-NZcQF7jgI&list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt&index=3' },
  { index: 4, videoId: '-ukHyqiEH1U', title: 'BBC 6 Minute English — Episode 4: Storytelling & Useful Idioms', estMinutes: 6, url: 'https://www.youtube.com/watch?v=-ukHyqiEH1U&list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt&index=4' },
  { index: 5, videoId: 'npka43vhwNo', title: 'BBC 6 Minute English — Episode 5: Culture, Travel & Clear Listening', estMinutes: 6, isHighYield: true, url: 'https://www.youtube.com/watch?v=npka43vhwNo&list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt&index=5' },
  { index: 6, videoId: 'pjFlVc-EDzc', title: 'BBC 6 Minute English — Episode 6: Technology & Smart Phrasal Verbs', estMinutes: 6, isHighYield: true, url: 'https://www.youtube.com/watch?v=pjFlVc-EDzc&list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt&index=6' },
  { index: 7, videoId: 'CelIpn03m1w', title: 'BBC 6 Minute English — Episode 7: Health, Routine & Natural Rhythm', estMinutes: 6, url: 'https://www.youtube.com/watch?v=CelIpn03m1w&list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt&index=7' },
  { index: 8, videoId: '9ZdPuQtQyUU', title: 'BBC 6 Minute English — Episode 8: Communication Skills in Daily Life', estMinutes: 6, url: 'https://www.youtube.com/watch?v=9ZdPuQtQyUU&list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt&index=8' },
  { index: 9, videoId: 'GDwLjLHsGGg', title: 'BBC 6 Minute English — Episode 9: Practical Discussion & Vocabulary', estMinutes: 6, url: 'https://www.youtube.com/watch?v=GDwLjLHsGGg&list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt&index=9' },
  { index: 10, videoId: '1VQNMDSzWpE', title: 'BBC 6 Minute English — Episode 10: Listening Consolidation & Review', estMinutes: 6, url: 'https://www.youtube.com/watch?v=1VQNMDSzWpE&list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt&index=10' },
];

export const CURRICULUM_RESOURCES: VideoResource[] = [
  // =========================================================================
  // WEEK 1 (Days 1–7) — كسر الصمت، الصوتيات الأساسية، القواعد الأولية، والاستماع
  // =========================================================================
  {
    id: 'res-zamerican-phonetics',
    kind: 'playlist',
    track: 'recommended',
    titleAr: 'كورس الصوتيات والنطق من الصفر — المستوى ١ (ZAmericanEnglish)',
    titleEn: 'Phonetics & Pronunciation Mastery Level 1 — ZAmericanEnglish',
    channel: 'zAmericanEnglish',
    category: 'phonetics',
    descriptionAr:
      'أقوى مرجع صوتيات للمتحدثين بالعربية: يشرح مخارج الحروف الصعبة (P/B, TH, V/F, الحروف الصامتة، والربط الصوتي) بأسلوب عملي قصير.',
    whyRecommendedAr:
      'ضبط الصوتيات في الأسبوع الأول هو الأساس الذي يحسن استماعك ونطقك معاً من اليوم الأول يا حسام.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc',
    playlistId: 'PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc',
    estMinutes: 72,
    episodes: ZAMERICAN_PHONETICS_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 6 },
    recommendedEpisodes: [1, 4, 5, 6, 9, 10],
    dayHint: 1,
    slotHint: 'morning1',
    priority: 'critical',
    learningGoals: ['daily_fluency', 'general_foundation', 'listening_speaking', 'work_career'],
    interviewTypes: ['daily_fluency', 'general_foundation', 'listening_speaking', 'work_career'],
    linkedQuizId: 'quiz-phonetics-mastery',
    tags: ['صوتيات', 'نطق', 'ZAmericanEnglish'],
  },
  {
    id: 'res-zamerican-grammar',
    kind: 'playlist',
    track: 'recommended',
    titleAr: 'كورس قواعد اللغة الإنجليزية العملية — المستوى ١ (ZAmericanEnglish)',
    titleEn: 'Practical English Grammar Level 1 — ZAmericanEnglish',
    channel: 'zAmericanEnglish',
    category: 'grammar',
    descriptionAr:
      'بناء الجملة خطوة بخطوة: الضمائر، المضارع، السؤال بـ Do/Does، الماضي، المستقبل، وأهم حروف الجر بأمثلة يومية واضحة.',
    whyRecommendedAr:
      'يزيل التخمين أثناء الكلام ويبني لك قالباً ذهنياً سليماً لتكوين الجمل الصحيحة دون ترجمة حرفية.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G',
    playlistId: 'PLp22-4PivYmLebd3vD0_WfIteVUlSA44G',
    estMinutes: 72,
    episodes: ZAMERICAN_GRAMMAR_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 6 },
    recommendedEpisodes: [1, 2, 3, 4, 6, 7, 9, 13],
    dayHint: 2,
    slotHint: 'morning2',
    priority: 'critical',
    learningGoals: ['general_foundation', 'daily_fluency', 'listening_speaking', 'work_career'],
    interviewTypes: ['general_foundation', 'daily_fluency', 'listening_speaking', 'work_career'],
    linkedQuizId: 'quiz-day2-tenses-sentence-building',
    tags: ['قواعد', 'أزمنة', 'ZAmericanEnglish'],
  },
  {
    id: 'res-murad-highyield',
    kind: 'playlist',
    track: 'recommended',
    titleAr: 'الحلقات المنتقاة عالية التأثير — كورس مراد المستوى الثاني (من الحلقة ٣)',
    titleEn: 'High-Yield Selected Episodes — Murad English Level 2 (From Ep 3)',
    channel: 'تعلم الانجليزية مع مراد English Language',
    category: 'foundation',
    descriptionAr:
      '١١ حلقة مركزة تبدأ من الحلقة ٣ حيث توقفت: تكوين السؤال، المضارع، التحدث اليومي، الماضي، حروف الجر، وعبارات الوصف.',
    whyRecommendedAr:
      'بديل ذكي لإكمال الجوهري من مستوى ٢ عند مراد في ساعات مركزة دون تكرار الحلقات التمهيدية.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1',
    playlistId: 'PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1',
    estMinutes: 132,
    episodes: MURAD_ALL_EPISODES,
    defaultRange: {
      startEpisode: 3,
      endEpisode: 33,
      selectedEpisodes: [3, 4, 5, 6, 9, 10, 12, 14, 19, 20, 33],
    },
    recommendedEpisodes: [3, 4, 5, 6, 9, 10, 12, 14, 19, 20, 33],
    dayHint: 3,
    slotHint: 'morning1',
    priority: 'critical',
    learningGoals: ['general_foundation', 'daily_fluency', 'listening_speaking', 'work_career'],
    interviewTypes: ['general_foundation', 'daily_fluency', 'listening_speaking', 'work_career'],
    linkedQuizId: 'quiz-murad-l2-checkpoint',
    tags: ['مراد', 'حلقات منتقاة', 'من الحلقة 3'],
  },
  {
    id: 'res-zamerican-listening',
    kind: 'playlist',
    track: 'recommended',
    titleAr: 'كورس تقوية الاستماع السريع — المستوى ١ (ZAmericanEnglish)',
    titleEn: 'Listening Mastery Course Level 1 — ZAmericanEnglish',
    channel: 'zAmericanEnglish',
    category: 'listening',
    descriptionAr:
      'تمارين عملية لتدريب الأذن على فهم الإنجليزية المنطوقة بسرعة طبيعية والتقاط الكلمات المربوطة من أول مرة.',
    whyRecommendedAr:
      'الاستماع هو نصف المحادثة؛ عندما تعتاد أذنك على الإيقاع السريع يختفي التوتر أثناء الرد.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ',
    playlistId: 'PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ',
    estMinutes: 62,
    episodes: ZAMERICAN_LISTENING_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 6 },
    recommendedEpisodes: [1, 2, 3, 4, 5, 6],
    dayHint: 5,
    slotHint: 'morning2',
    priority: 'critical',
    learningGoals: ['listening_speaking', 'daily_fluency', 'general_foundation'],
    interviewTypes: ['listening_speaking', 'daily_fluency', 'general_foundation'],
    linkedQuizId: 'quiz-day1-foundations-pronunciation',
    tags: ['استماع', 'تدريب الأذن', 'ZAmericanEnglish'],
  },
  {
    id: 'res-vanessa-intro',
    kind: 'video',
    track: 'recommended',
    titleAr: 'التحدث والتعريف بالنفس بطبيعية مع Vanessa (محادثات يومية واقعية)',
    titleEn: 'Natural Daily English Conversations — Speak English With Vanessa',
    channel: 'Speak English With Vanessa',
    category: 'conversation',
    descriptionAr:
      'حديث إنجليزي طبيعي وهادئ مع تعبيرات يومية يستخدمها المتحدثون الأصليون لتقديم أنفسهم وفتح حوار دافئ.',
    whyRecommendedAr:
      'يعوّدك على الإنجليزية الأمريكية السلسة والنطق الواضح بدون تصنع أكاديمي.',
    youtubeUrl: 'https://www.youtube.com/watch?v=N0hqwvMCvUk',
    videoId: 'N0hqwvMCvUk',
    estMinutes: 20,
    dayHint: 6,
    slotHint: 'evening1',
    priority: 'high',
    learningGoals: ['daily_fluency', 'listening_speaking'],
    interviewTypes: ['daily_fluency', 'listening_speaking'],
    linkedQuizId: 'quiz-day1-foundations-pronunciation',
    tags: ['Vanessa', 'محادثة طبيعية', 'أكسنت أمريكي'],
  },

  // =========================================================================
  // WEEK 2 (Days 8–14) — الماضي وسرد القصص + ورشة BBC للنطق + المحادثات اليومية
  // =========================================================================
  {
    id: 'res-murad-past',
    kind: 'video',
    track: 'recommended',
    titleAr: 'سرد القصص والماضي البسيط بأسلوب لا يُنسى (مراد — الحلقة ١٣)',
    titleEn: 'Past Simple Storytelling Mastery — Murad',
    channel: 'تعلم الانجليزية مع مراد English Language',
    category: 'grammar',
    descriptionAr:
      'تبسيط زمن الماضي البسيط والأفعال الشاذة وكيفية حكي موقف حدث معك أمس أو الأسبوع الماضي بطلاقة.',
    whyRecommendedAr:
      'أكثر من نصف حديثنا اليومي يحكي عن مواقف في الماضي؛ إتقانه ينقل كلامك فوراً من A2 إلى B1.',
    youtubeUrl: 'https://www.youtube.com/watch?v=7vmHRUfMCeY',
    videoId: '7vmHRUfMCeY',
    durationSec: 862,
    estMinutes: 14,
    dayHint: 8,
    slotHint: 'morning1',
    priority: 'critical',
    learningGoals: ['general_foundation', 'daily_fluency', 'listening_speaking'],
    interviewTypes: ['general_foundation', 'daily_fluency', 'listening_speaking'],
    linkedQuizId: 'quiz-day5-grammar-prepositions-past',
    tags: ['الماضي البسيط', 'سرد القصص', 'مراد'],
  },
  {
    id: 'res-murad-prepositions',
    kind: 'video',
    track: 'recommended',
    titleAr: 'إزالة الخلط نهائياً في حروف الجر الأساسية (مراد — الحلقة ١٤)',
    titleEn: 'Essential English Prepositions (in, at, on, for) — Murad',
    channel: 'تعلم الانجليزية مع مراد English Language',
    category: 'grammar',
    descriptionAr:
      'شرح عملي يفرق بين in و on و at و for و since بأمثلة الحياة اليومية الشائعة.',
    whyRecommendedAr:
      'يصلح فوراً أشهر الأخطاء المتكررة عند المتعلمين العرب في الأوقات والأماكن والصفات.',
    youtubeUrl: 'https://www.youtube.com/watch?v=Hl8cwcdRgDA',
    videoId: 'Hl8cwcdRgDA',
    durationSec: 621,
    estMinutes: 10,
    dayHint: 8,
    slotHint: 'morning2',
    priority: 'high',
    learningGoals: ['general_foundation', 'daily_fluency'],
    interviewTypes: ['general_foundation', 'daily_fluency'],
    linkedQuizId: 'quiz-day5-grammar-prepositions-past',
    tags: ['حروف الجر', 'مراد'],
  },
  {
    id: 'res-bbc-tim-pronunciation',
    kind: 'playlist',
    track: 'recommended',
    titleAr: "ورشة Tim العملية لنطق المتحدثين الأصليين (BBC Tim's Pronunciation Workshop)",
    titleEn: "Tim's Pronunciation Workshop — BBC Learning English (8 Episodes)",
    channel: 'BBC Learning English',
    category: 'phonetics',
    descriptionAr:
      '٨ حلقات قصيرة (٥ دقائق للحلقة) تشرح كيف يربط البريطانيون الكلمات في الحديث السريع وأسرار صوت الـ Schwa وإسقاط الحروف.',
    whyRecommendedAr:
      'يحل لغز "أفهم القواعد المكتوبة لكني لا أفهم كلام الأجانب السريع" لأنك ترى كيف تندمج الأصوات.',
    youtubeUrl: 'https://www.youtube.com/watch?v=mV_CEIroJs8',
    estMinutes: 40,
    episodes: BBC_TIM_PRONUNCIATION_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 6 },
    recommendedEpisodes: [1, 2, 3, 5, 7, 8],
    dayHint: 9,
    slotHint: 'morning1',
    priority: 'high',
    learningGoals: ['listening_speaking', 'daily_fluency'],
    interviewTypes: ['listening_speaking', 'daily_fluency'],
    linkedQuizId: 'quiz-phonetics-mastery',
    tags: ['BBC', 'Tim Workshop', 'نطق بريطاني'],
  },
  {
    id: 'res-zamerican-conversation',
    kind: 'playlist',
    track: 'recommended',
    titleAr: 'كورس المحادثات اليومية والواقعية (ZAmericanEnglish — ٩ حلقات)',
    titleEn: 'Everyday Conversations Course — ZAmericanEnglish',
    channel: 'zAmericanEnglish',
    category: 'conversation',
    descriptionAr:
      'مواقف حياتية حقيقية: في المطار، الفندق، السوبرماركت، طلب القهوة، والسؤال عن الطريق باستخدام عبارات جاهزة.',
    whyRecommendedAr:
      'يمنحك حصيلة جمل فورية لكل مشوار يومي أو سفر دون تفكير في الترجمة.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLp22-4PivYmKp2aC7PI7K0POsf812xLBN',
    playlistId: 'PLp22-4PivYmKp2aC7PI7K0POsf812xLBN',
    estMinutes: 72,
    episodes: ZAMERICAN_CONVERSATION_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 6 },
    recommendedEpisodes: [1, 2, 3, 4, 5, 6],
    dayHint: 10,
    slotHint: 'morning2',
    priority: 'critical',
    learningGoals: ['daily_fluency', 'listening_speaking', 'general_foundation'],
    interviewTypes: ['daily_fluency', 'listening_speaking', 'general_foundation'],
    linkedQuizId: 'quiz-zamerican-conversation-travel',
    tags: ['محادثات يومية', 'سفر وتسوق', 'ZAmericanEnglish'],
  },
  {
    id: 'res-cozy-shadowing',
    kind: 'video',
    track: 'recommended',
    titleAr: 'تمرين التظليل الصوتي العملي (Shadowing A2–B1 — English Cozy Chat)',
    titleEn: 'Interactive English Shadowing Practice A2–B1',
    channel: 'English Cozy Chat',
    category: 'shadowing',
    descriptionAr:
      'حوارات طبيعية مخصصة للتكرار بصوت عالٍ مباشرة خلف المتحدث لضبط النبرة والسرعة وتقليل التردد.',
    whyRecommendedAr:
      'تطبيق Shadowing يكسر جمود الفك واللسان ويزيد سلاسة كلامك بشكل ملحوظ خلال أيام.',
    youtubeUrl: 'https://www.youtube.com/watch?v=4yLX8rwTqF8',
    videoId: '4yLX8rwTqF8',
    estMinutes: 25,
    dayHint: 12,
    slotHint: 'evening1',
    priority: 'high',
    learningGoals: ['listening_speaking', 'daily_fluency'],
    interviewTypes: ['listening_speaking', 'daily_fluency'],
    linkedQuizId: 'quiz-day6-shadowing-fluency',
    tags: ['Shadowing', 'ترديد صوتي', 'طلاقة'],
  },
  {
    id: 'res-vanessa-slow-conversation',
    kind: 'video',
    track: 'recommended',
    titleAr: 'تدريب الفهم والمحادثة الواضحة البطيئة (Speak English With Vanessa)',
    titleEn: 'Slow & Clear Everyday Conversation Practice — Vanessa',
    channel: 'Speak English With Vanessa',
    category: 'conversation',
    descriptionAr:
      'جلسة حديث ممتع وبسرعة مريحة لبناء الجمل الواقعية في التواصل مع الأصدقاء والجيران.',
    whyRecommendedAr:
      'مثالية للأسبوع الثاني: سرعة واضحة تسمح لك بتقليد مخارج الحروف وتثبيت عبارات الرد اليومي.',
    youtubeUrl: 'https://www.youtube.com/watch?v=LMUUEQd6YFM',
    videoId: 'LMUUEQd6YFM',
    estMinutes: 22,
    dayHint: 13,
    slotHint: 'evening1',
    priority: 'high',
    learningGoals: ['daily_fluency', 'listening_speaking'],
    interviewTypes: ['daily_fluency', 'listening_speaking'],
    linkedQuizId: 'quiz-day3-daily-conversations',
    tags: ['Vanessa', 'استماع ومحادثة', 'A2-B1'],
  },

  // =========================================================================
  // WEEK 3 (Days 15–21) — الأزمنة المتقدمة + BBC 6 Minute English + أحمد ياغي
  // =========================================================================
  {
    id: 'res-najim-shop',
    kind: 'video',
    track: 'recommended',
    titleAr: 'حوارات التسوق والخدمات اليومية بطبيعية (Najim talks English)',
    titleEn: 'Shopping & Everyday Polite Phrases — Najim',
    channel: 'Najim talks English',
    category: 'conversation',
    descriptionAr:
      'عبارات مهذبة لطلب المساعدة، سؤال عن السعر والمقاس، والتفاوض البسيط في المتاجر والمطاعم.',
    whyRecommendedAr:
      'مواقف متكررة جداً في الحياة والسفر تجعل كلامك يبدو واثقاً ومهذباً.',
    youtubeUrl: 'https://www.youtube.com/watch?v=JI_kkTPaOFI',
    videoId: 'JI_kkTPaOFI',
    estMinutes: 12,
    dayHint: 16,
    slotHint: 'morning1',
    priority: 'high',
    learningGoals: ['daily_fluency'],
    interviewTypes: ['daily_fluency'],
    linkedQuizId: 'quiz-day3-daily-conversations',
    tags: ['تسوق', 'نجيم', 'مواقف'],
  },
  {
    id: 'res-murad-conversations',
    kind: 'video',
    track: 'recommended',
    titleAr: 'تجميع أهم وأقوى المحادثات الإنجليزية اليومية (تعلم مع مراد — ٤٥ دقيقة)',
    titleEn: 'Best English Conversations Compilation — Learn with Murad',
    channel: 'تعلم مع مراد',
    category: 'conversation',
    descriptionAr:
      'جلسة مركزة من ٤٥ دقيقة تجمع أهم الحوارات الواقعية التي يحتاجها المتحدث العربي في حياته اليومية.',
    whyRecommendedAr:
      'تجميع رائع للاستماع أثناء الراحة أو المراجعة وتثبيت العبارات الجاهزة.',
    youtubeUrl: 'https://www.youtube.com/watch?v=swyUsgPlVKk',
    videoId: 'swyUsgPlVKk',
    durationSec: 2718,
    estMinutes: 45,
    dayHint: 17,
    slotHint: 'evening1',
    priority: 'high',
    learningGoals: ['daily_fluency', 'listening_speaking', 'general_foundation'],
    interviewTypes: ['daily_fluency', 'listening_speaking', 'general_foundation'],
    linkedQuizId: 'quiz-day4-listening-comprehension',
    tags: ['مراد', 'تجميع محادثات', 'استماع'],
  },
  {
    id: 'res-bbc-6min-english',
    kind: 'playlist',
    track: 'recommended',
    titleAr: 'سلسلة BBC 6 Minute English — فهم الأخبار والآراء في ٦ دقائق',
    titleEn: 'BBC 6 Minute English — Authentic Listening & Vocabulary',
    channel: 'BBC Learning English',
    category: 'listening',
    descriptionAr:
      'حوارات حقيقية من BBC مدتها ٦ دقائق حول مواضيع الحياة والتقنية والصحة مع شرح مفردات جديدة في سياق طبيعي.',
    whyRecommendedAr:
      'تدرج ذكي لنقلك من مجرد فهم جمل معزولة إلى فهم نقاشات طويلة وتكوين رأي واضح بالإنجليزية.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt',
    playlistId: 'PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt',
    estMinutes: 36,
    episodes: BBC_6_MINUTE_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 6 },
    recommendedEpisodes: [1, 2, 3, 5, 6],
    dayHint: 18,
    slotHint: 'morning2',
    priority: 'critical',
    learningGoals: ['listening_speaking', 'daily_fluency', 'general_foundation'],
    interviewTypes: ['listening_speaking', 'daily_fluency', 'general_foundation'],
    linkedQuizId: 'quiz-bbc-listening-connectors',
    tags: ['BBC', '6 Minute English', 'استماع واقعي'],
  },
  {
    id: 'res-bbc-confidence',
    kind: 'video',
    track: 'recommended',
    titleAr: 'التعامل مع صعوبات الاستماع وفهم المتحدثين السريعين (BBC Learning English)',
    titleEn: 'Understand Fast Speakers & Build Listening Confidence — BBC',
    channel: 'BBC Learning English',
    category: 'listening',
    descriptionAr:
      'تكتيكات ذكية لفهم المعنى الإجمالي وتجاوز التوتر عندما يتحدث الطرف الآخر بسرعة.',
    whyRecommendedAr:
      'يعطيك أدوات عملية مثل طلب التوضيح بلطف وفهم المعنى من السياق.',
    youtubeUrl: 'https://www.youtube.com/watch?v=VFA53-P4yPo',
    videoId: 'VFA53-P4yPo',
    estMinutes: 12,
    dayHint: 20,
    slotHint: 'morning1',
    priority: 'high',
    learningGoals: ['listening_speaking', 'daily_fluency'],
    interviewTypes: ['listening_speaking', 'daily_fluency'],
    linkedQuizId: 'quiz-day4-listening-comprehension',
    tags: ['BBC', 'ثقة الاستماع'],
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
      'الفيديو الشامل (~١٠٣ ساعات و٤٤ دقيقة) مقسم إلى ١٢ مقطعاً زمنياً عملياً (٢٣–٦٠ دقيقة) من الفهرس الحقيقي، مع تحكم كامل بمقاطع البداية والنهاية.',
    whyRecommendedAr:
      'بدل الغرق في ١٠٠ ساعة دفعة واحدة، تأخذ مقاطع مركزة من تحليل الجملة والتحدث A1/A2 لسد أي ثغرة متبقية.',
    youtubeUrl: 'https://www.youtube.com/watch?v=5CiVaKCswRw',
    videoId: '5CiVaKCswRw',
    durationSec: 373487,
    estMinutes: 55,
    startSec: 35920,
    endSec: 39220,
    segments: [
      { id: 'ay-level-test', index: 1, titleAr: 'اختبار تحديد المستوى (23 دقيقة)', titleEn: 'Placement Level Test', startSec: 156, endSec: 1544, estMinutes: 23, focusTagAr: 'تقييم مبدئي', descriptionAr: 'مقطع قصير لتقييم مستوى حسام الحالي قبل اختيار المقاطع الأنسب له.' },
      { id: 'ay-foundations', index: 2, titleAr: 'التأسيس السريع: بناء الجملة والضمائر (55 دقيقة)', titleEn: 'Foundations — Core Sentence Structure', startSec: 1656, endSec: 4956, estMinutes: 55, focusTagAr: 'تأسيس A0–A1', descriptionAr: 'مراجعة أسس تكوين الجملة البسيطة والضمائر من بداية قسم التأسيس.' },
      { id: 'ay-listening-a1', index: 3, titleAr: 'الاستماع A1: تدريب الأذن للمبتدئين (50 دقيقة)', titleEn: 'Listening Practice A1', startSec: 30932, endSec: 33932, estMinutes: 50, focusTagAr: 'استماع A1', descriptionAr: 'تعود على سرعة المتحدثين وفهم الجمل اليومية بدون ترجمة حرفية.' },
      { id: 'ay-speaking-a1', index: 4, titleAr: 'التحدث A1: جمل التعريف والتواصل اليومي (55 دقيقة)', titleEn: 'Speaking Practice A1', startSec: 35920, endSec: 39220, estMinutes: 55, focusTagAr: 'تحدث A1', descriptionAr: 'تدريب عملي على نطق جمل التعريف بالنفس والتواصل اليومي بطريقة تفاعلية.' },
      { id: 'ay-500-words', index: 5, titleAr: 'ماراثون 500 كلمة أساسية — الدفعة الأولى (50 دقيقة)', titleEn: '500 Core Words Marathon (Part 1)', startSec: 52930, endSec: 55930, estMinutes: 50, focusTagAr: 'مفردات أساسية', descriptionAr: 'تثبيت أهم الكلمات والأفعال المستخدمة يومياً في الحياة والعمل.' },
      { id: 'ay-listening-a2', index: 6, titleAr: 'الاستماع A2: فهم الجمل المترابطة (50 دقيقة)', titleEn: 'Listening Practice A2', startSec: 93417, endSec: 96417, estMinutes: 50, focusTagAr: 'استماع A2', descriptionAr: 'انتقل من التقاط كلمة واحدة إلى فهم الفكرة العامة للمحادثة.' },
      { id: 'ay-speaking-a2', index: 7, titleAr: 'التحدث A2: سرد المواقف والروتين (55 دقيقة)', titleEn: 'Speaking Practice A2', startSec: 98135, endSec: 101435, estMinutes: 55, focusTagAr: 'تحدث A2', descriptionAr: 'ممتاز للحديث عن يومك، تجاربك السابقة، وخططك بوضوح.' },
      { id: 'ay-sentence-analysis', index: 8, titleAr: 'تحليل الجملة: كيف تركب جملة سليمة بلا تردد (60 دقيقة)', titleEn: 'Sentence Analysis & Structure', startSec: 130898, endSec: 134498, estMinutes: 60, focusTagAr: 'تراكيب عملية', descriptionAr: 'فهم ترتيب الفاعل والفعل والمفعول والظروف لتتحدث بلا أخطاء ترتيب.' },
      { id: 'ay-speaking-b1', index: 9, titleAr: 'التحدث B1: جمل متماسكة وثقة أكبر (55 دقيقة)', titleEn: 'Speaking Practice B1', startSec: 143123, endSec: 146423, estMinutes: 55, focusTagAr: 'تحدث B1', descriptionAr: 'رفع مستوى التعبير من جمل قصيرة إلى فقرات واضحة ومنظمة.' },
      { id: 'ay-1000-sentences', index: 10, titleAr: 'ماراثون 1000 جملة للحياة اليومية — الجزء ١ (60 دقيقة)', titleEn: '1000 Daily Life Sentences (Chunk 1)', startSec: 151194, endSec: 154794, estMinutes: 60, focusTagAr: 'قوالب جاهزة', descriptionAr: 'حفظ تراكيب يومية جاهزة تساعدك على الرد السريع في أي حوار.' },
      { id: 'ay-40-dialogues', index: 11, titleAr: 'ماراثون احكي معي: حوارات تفاعلية (55 دقيقة)', titleEn: 'Speak With Me — 40 Dialogues (Chunk 1)', startSec: 176159, endSec: 179459, estMinutes: 55, focusTagAr: 'حوار تفاعلي', descriptionAr: 'ترديد ومشاركة في حوارات قصيرة لكسر رهبة التحدث بالصوت العالي.' },
      { id: 'ay-speaking-b2', index: 12, titleAr: 'التحدث B2: تعبير متقدم بطلاقة عالية (55 دقيقة)', titleEn: 'Speaking Practice B2', startSec: 355088, endSec: 358388, estMinutes: 55, focusTagAr: 'تحدث B2', descriptionAr: 'مقطع متقدم لتحسين جودة التعبير والمفردات عندما تتقن الأساسيات.' },
    ],
    dayHint: 21,
    slotHint: 'evening1',
    priority: 'high',
    learningGoals: ['general_foundation', 'daily_fluency', 'listening_speaking'],
    interviewTypes: ['general_foundation', 'daily_fluency', 'listening_speaking'],
    linkedQuizId: 'quiz-ahmad-yaghi-checkpoint',
    tags: ['100 ساعة', 'أحمد ياغي', 'تحليل الجملة', 'مقاطع زمنية'],
  },

  // =========================================================================
  // WEEK 4 (Days 22–28) — الطلاقة التلقائية + ترديد Vanessa + مراجعة B1
  // =========================================================================
  {
    id: 'res-vanessa-speakwithme',
    kind: 'video',
    track: 'recommended',
    titleAr: 'تكلم معي بطلاقة: تعبيرات يومية وسرد الخبرات (Speak English With Vanessa)',
    titleEn: 'Speak With Me — Everyday Fluency & Natural Phrasing | Vanessa',
    channel: 'Speak English With Vanessa',
    category: 'shadowing',
    descriptionAr:
      'تدريب تفاعلي متقدم نسبياً للرد بصوت عالٍ وبناء فقرات كاملة باستخدام Present Perfect وأدوات الربط الطبيعية.',
    whyRecommendedAr:
      'تتويج عملي لأسبوعك الرابع قبل التقييم النهائي مع المعلم الذكي AI.',
    youtubeUrl: 'https://www.youtube.com/watch?v=LdVSAmOZ2jg',
    videoId: 'LdVSAmOZ2jg',
    estMinutes: 25,
    dayHint: 23,
    slotHint: 'morning2',
    priority: 'critical',
    learningGoals: ['daily_fluency', 'listening_speaking'],
    interviewTypes: ['daily_fluency', 'listening_speaking'],
    linkedQuizId: 'quiz-present-perfect-fluency',
    tags: ['Vanessa', 'طلاقة', 'الأسبوع الرابع'],
  },
  {
    id: 'res-najim-work',
    kind: 'video',
    track: 'recommended',
    titleAr: 'مواقف التواصل العملي وحل المشكلات اليومية بالإنجليزية (Najim)',
    titleEn: 'Practical Real-Life Situations & Clear Replies — Najim',
    channel: 'Najim talks English',
    category: 'conversation',
    descriptionAr:
      'عبارات مهذبة للاعتذار، طلب التوضيح، حل سوء التفاهم، والتحدث بلباقة في المواقف الحياتية والعملية.',
    whyRecommendedAr:
      'يعلمك كيف تتصرف لغوياً بثقة وهدوء في أي موقف غير متوقع.',
    youtubeUrl: 'https://www.youtube.com/watch?v=RiH_B8cWhxE',
    videoId: 'RiH_B8cWhxE',
    estMinutes: 14,
    dayHint: 25,
    slotHint: 'evening1',
    priority: 'high',
    learningGoals: ['daily_fluency', 'work_career'],
    interviewTypes: ['daily_fluency', 'work_career'],
    linkedQuizId: 'quiz-day7-comprehensive-ai-review',
    tags: ['نجيم', 'مواقف عملية', 'لباقة'],
  },

  // =========================================================================
  // OPTIONAL TRACK — مسار مراد الكامل (٤٠ حلقة) + مسار العمل والمقابلات الاختياري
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
      'القائمة الكاملة للمستوى الثاني مع مراد (٤٠ حلقة محققة). مضبوطة لتبدأ من الحلقة ٣ حيث توقف حسام.',
    whyRecommendedAr:
      'مسار اختياري إذا رغب حسام في دراسة جميع الـ ٤٠ حلقة بالترتيب.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1',
    playlistId: 'PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1',
    estMinutes: 132,
    episodes: MURAD_ALL_EPISODES,
    defaultRange: { startEpisode: 3, endEpisode: 10 },
    recommendedEpisodes: [3, 4, 5, 6, 9, 10, 12, 14, 19, 20, 33],
    dayHint: 4,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['general_foundation', 'daily_fluency', 'listening_speaking', 'work_career'],
    interviewTypes: ['general_foundation', 'daily_fluency', 'listening_speaking', 'work_career'],
    linkedQuizId: 'quiz-murad-l2-checkpoint',
    tags: ['مراد', '٤٠ حلقة', 'اختياري'],
  },
  {
    id: 'res-bbc-at-work',
    kind: 'video',
    track: 'optional',
    titleAr: 'اختياري (إنجليزية العمل): ردود سريعة في المكتب والاجتماعات — BBC at Work',
    titleEn: 'Workplace Communication & Quick Replies — BBC English at Work',
    channel: 'BBC Learning English',
    category: 'work_career',
    descriptionAr:
      'مشهد عملي قصير يوضح صياغة الردود المهنية في بيئة العمل والاجتماعات.',
    whyRecommendedAr: 'مفيد لمن يرغب بإضافة مصطلحات العمل والاجتماعات لمساره.',
    youtubeUrl: 'https://www.youtube.com/watch?v=sj-dX3fZmq0',
    videoId: 'sj-dX3fZmq0',
    durationSec: 231,
    estMinutes: 4,
    dayHint: 22,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['work_career'],
    interviewTypes: ['work_career'],
    linkedQuizId: 'quiz-day7-comprehensive-ai-review',
    tags: ['اختياري', 'إنجليزية العمل', 'BBC'],
  },
  {
    id: 'res-sondos-interview',
    kind: 'video',
    track: 'optional',
    titleAr: 'اختياري (مسار العمل): عبارات التواصل المهني والتعريف في المواقف الرسمية — سندس',
    titleEn: 'Career Communication & Structured Introductions — Sondos',
    channel: 'Sondos Abdelrahman',
    category: 'work_career',
    descriptionAr:
      'مورد اختياري مخصص فقط لمن يختار هدف إنجليزية العمل والمقابلات المهنية.',
    whyRecommendedAr:
      'اختياري بالكامل — لا يظهر في خطة التعلم العامة إلا إذا فعّلت مسار العمل.',
    youtubeUrl: 'https://www.youtube.com/watch?v=a5zzNxUohoI',
    videoId: 'a5zzNxUohoI',
    estMinutes: 20,
    dayHint: 26,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['work_career'],
    interviewTypes: ['work_career'],
    linkedQuizId: 'quiz-day7-comprehensive-ai-review',
    tags: ['اختياري', 'سندس', 'إنجليزية العمل'],
  },
  {
    id: 'res-taleek-vocab',
    kind: 'video',
    track: 'optional',
    titleAr: 'اختياري (مفردات إضافية): كلمات وعبارات للتواصل المهني — طليق',
    titleEn: 'Practical Communication Vocabulary — Taleek',
    channel: 'Taleek',
    category: 'work_career',
    descriptionAr: 'مورد اختياري لإثراء حصيلة المفردات لمن يهدف للتواصل المهني.',
    whyRecommendedAr: 'أداة دعم اختيارية لقسم العمل والتواصل الرسمي.',
    youtubeUrl: 'https://www.youtube.com/watch?v=kk6zv5Pw5BQ',
    videoId: 'kk6zv5Pw5BQ',
    estMinutes: 18,
    dayHint: 14,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['work_career'],
    interviewTypes: ['work_career'],
    linkedQuizId: 'quiz-day2-tenses-sentence-building',
    tags: ['اختياري', 'مفردات', 'طليق'],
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
  'res-zamerican-phonetics': { startEpisode: 1, endEpisode: 6 },
  'res-zamerican-grammar': { startEpisode: 1, endEpisode: 6 },
  'res-murad-highyield': {
    startEpisode: 3,
    endEpisode: 33,
    selectedEpisodes: [3, 4, 5, 6, 9, 10, 12, 14, 19, 20, 33],
  },
  'res-zamerican-listening': { startEpisode: 1, endEpisode: 6 },
  'res-bbc-tim-pronunciation': { startEpisode: 1, endEpisode: 6 },
  'res-zamerican-conversation': { startEpisode: 1, endEpisode: 6 },
  'res-bbc-6min-english': { startEpisode: 1, endEpisode: 6 },
  'res-murad-l2-full': { startEpisode: 3, endEpisode: 10 },
};

export const DEFAULT_VIDEO_TIME_LIMITS: Record<string, VideoTimeRange> = {
  'res-ahmad-yaghi-100h': {
    startSec: 35920,
    endSec: 39220,
    segmentId: 'ay-speaking-a1',
    titleAr: 'التحدث A1: جمل التعريف والتواصل اليومي (55 دقيقة)',
  },
};

export const PACE_PRESETS: Record<
  'light' | 'balanced' | 'intensive',
  {
    id: 'light' | 'balanced' | 'intensive';
    labelAr: string;
    subtitleAr: string;
    daysCount: number;
    dailyHours: number;
    descriptionAr: string;
  }
> = {
  light: {
    id: 'light',
    labelAr: 'خفيف ومريح (٢٨ يوم · ١.٥ ساعة/يوم)',
    subtitleAr: 'مناسب مع الانشغال اليومي',
    daysCount: 28,
    dailyHours: 1.5,
    descriptionAr: 'نصف ساعة تأسيس تفاعلي + حصة فيديو واستماع قصيرة بدون ضغط.',
  },
  balanced: {
    id: 'balanced',
    labelAr: 'متوازن مثالي (٢٨ يوم · ٣ ساعات/يوم) — موصى به',
    subtitleAr: 'خطة معلمك الشخصي ٤ أسابيع',
    daysCount: 28,
    dailyHours: 3,
    descriptionAr: 'تدرج مدروس لـ ٤ أسابيع: صوتيات، قواعد، استماع، ترديد صوتي ومحادثة AI.',
  },
  intensive: {
    id: 'intensive',
    labelAr: 'مكثف سريع (٧ أيام · ٧ ساعات/يوم)',
    subtitleAr: 'معسكر إنجليزي متفرغ',
    daysCount: 7,
    dailyHours: 7,
    descriptionAr: 'ضغط الخطة الأساسية في أسبوع مكثف عند التفرغ الكامل.',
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
    labelAr: 'تأسيس شامل (صوتيات + قواعد + استماع)',
    shortAr: 'تأسيس متكامل',
    descriptionAr: 'بناء قاعدة متينة في النطق والأزمنة وحروف الجر وتركيب الجملة من الصفر إلى B1.',
  },
  listening_speaking: {
    labelAr: 'الاستماع السريع والنطق الصحيح',
    shortAr: 'استماع ونطق',
    descriptionAr: 'تدريب الأذن على سرعة المتحدثين الأصليين وتحسين النطق عبر الصوتيات وShadowing.',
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
    descriptionAr: 'تأسيس الصوتيات، الجمل الأساسية، الضمائر، والمحادثات اليومية البسيطة.',
  },
  'A2-B1': {
    labelAr: 'متوسط أولي — A2 إلى B1',
    descriptionAr: 'كسر رهبة الكلام، ضبط الأزمنة الأساسية والماضي، والاستماع الطبيعي.',
  },
  'B1-B2': {
    labelAr: 'متوسط متقدم — B1 إلى B2',
    descriptionAr: 'تعميق الطلاقة، سرد القصص المتماسكة، والتعبير الطبيعي الواثق.',
  },
};

export const DEFAULT_USER_SETTINGS: UserSettings = {
  userName: 'حسام',
  studentName: 'حسام',
  currentLevel: 'A2-B1',
  learningGoal: 'daily_fluency',
  interviewType: 'daily_fluency',
  startDate: '2026-11-28',
  targetDate: '2026-12-26',
  interviewDate: '2026-12-26',
  currentDate: '2026-11-27',
  dailyHours: 3,
  pacePreset: 'balanced',
  slotWeights: {
    morning1: 45,
    morning2: 45,
    evening1: 45,
    evening2: 45,
  },
  audio: {
    accent: 'en-US',
    rate: 0.95,
    soundEffects: true,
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
    labelAr: 'الصوتيات والتأسيس',
    subtitleAr: 'الدرس التفاعلي + القاعدة الأساسية',
    defaultMinutes: 45,
    timeWindowAr: 'الفترة الأولى',
  },
  morning2: {
    labelAr: 'الفيديو والاستماع',
    subtitleAr: 'مشاهدة مرجعية مع النطق والتدوين',
    defaultMinutes: 45,
    timeWindowAr: 'الفترة الثانية',
  },
  evening1: {
    labelAr: 'التحدث والتقليد الصوتي',
    subtitleAr: 'تطبيق صوتي + محادثة مع AI',
    defaultMinutes: 45,
    timeWindowAr: 'الفترة الثالثة',
  },
  evening2: {
    labelAr: 'الإملاء والاختبار السريع',
    subtitleAr: 'تثبيت المفردات وتقييم اليوم',
    defaultMinutes: 45,
    timeWindowAr: 'الفترة الرابعة',
  },
};

export interface DayThemeMeta {
  dayIndex: number;
  weekNumber: 1 | 2 | 3 | 4;
  titleAr: string;
  goalAr: string;
  focusBadgeAr: string;
  quizId: string;
  lessonId?: string;
}

export const DAY_THEMES: DayThemeMeta[] = [
  // Week 1 — كسر الصمت والصوتيات وبناء الجملة
  { dayIndex: 1, weekNumber: 1, titleAr: 'اليوم ١ — مخارج الحروف الصعبة (P/B و TH) والتعريف بنفسك', goalAr: 'تأسيس النطق السليم بالصوتيات وتقديم نفسك بثقة بالصوت العالي.', focusBadgeAr: 'الأسبوع ١ · الصوتيات', quizId: 'quiz-day1-foundations-pronunciation', lessonId: 'lesson-1-sounds-intro' },
  { dayIndex: 2, weekNumber: 1, titleAr: 'اليوم ٢ — المضارع البسيط وتكوين السؤال الصحيح (Do vs Are)', goalAr: 'فهم متى تستخدم Do you ومتى تستخدم Are you بلا تفكير.', focusBadgeAr: 'الأسبوع ١ · القواعد', quizId: 'quiz-day2-tenses-sentence-building', lessonId: 'lesson-2-present-questions' },
  { dayIndex: 3, weekNumber: 1, titleAr: 'اليوم ٣ — إنقاذ حروف الجر الشائعة (in / on / at / for / since)', goalAr: 'إصلاح أخطاء حروف الجر اليومية مع حلقات مراد المنتقاة.', focusBadgeAr: 'الأسبوع ١ · مراد', quizId: 'quiz-day5-grammar-prepositions-past', lessonId: 'lesson-3-prepositions-rescue' },
  { dayIndex: 4, weekNumber: 1, titleAr: 'اليوم ٤ — المضارع المستمر (-ing) ووصف ما يحدث حولك', goalAr: 'وصف يومك وما تفعله الآن بوضوح عبر جمل سمعية منطوقة.', focusBadgeAr: 'الأسبوع ١ · التحدث', quizId: 'quiz-day2-tenses-sentence-building', lessonId: 'lesson-2-present-questions' },
  { dayIndex: 5, weekNumber: 1, titleAr: 'اليوم ٥ — تدريب الأذن على الكلام الطبيعي (Listening L1)', goalAr: 'التقاط الكلمات المربوطة في الاستماع دون ترجمة حرفية.', focusBadgeAr: 'الأسبوع ١ · الاستماع', quizId: 'quiz-day1-foundations-pronunciation', lessonId: 'lesson-1-sounds-intro' },
  { dayIndex: 6, weekNumber: 1, titleAr: 'اليوم ٦ — المحادثة الأمريكية الطبيعية والترحيب الدافئ (Vanessa)', goalAr: 'تطبيق التحيات وفتح الدردشة الودية بصوت مسموع.', focusBadgeAr: 'الأسبوع ١ · محادثة', quizId: 'quiz-day1-foundations-pronunciation', lessonId: 'lesson-1-sounds-intro' },
  { dayIndex: 7, weekNumber: 1, titleAr: 'اليوم ٧ — مراجعة الأسبوع الأول + دردشة تقويمية مع معلمك AI', goalAr: 'اختبار ما تعلمته في الصوتيات والمضارع خلال الأسبوع الأول.', focusBadgeAr: 'تقييم الأسبوع ١', quizId: 'quiz-phonetics-mastery', lessonId: 'lesson-3-prepositions-rescue' },

  // Week 2 — الماضي وسرد القصص وورشة النطق والحوارات اليومية
  { dayIndex: 8, weekNumber: 2, titleAr: 'اليوم ٨ — الماضي البسيط (Past Simple) وحكي قصص يومك', goalAr: 'إتقان الأفعال المنتظمة والشاذة وصيغة السؤال والنفي بـ did.', focusBadgeAr: 'الأسبوع ٢ · الماضي', quizId: 'quiz-day5-grammar-prepositions-past', lessonId: 'lesson-8-past-simple' },
  { dayIndex: 9, weekNumber: 2, titleAr: 'اليوم ٩ — ورشة BBC Tim: كيف يربط الأجانب الكلمات؟', goalAr: 'كسر حاجز السرعة بفهم دمج الأصوات والـ Schwa في كلام المتحدثين.', focusBadgeAr: 'الأسبوع ٢ · BBC Tim', quizId: 'quiz-phonetics-mastery', lessonId: 'lesson-1-sounds-intro' },
  { dayIndex: 10, weekNumber: 2, titleAr: 'اليوم ١٠ — عبارات التسوق والمطعم والسؤال عن الاتجاهات', goalAr: 'ممارسة المواقف الحياتية المتكررة بأدب وثقة كاملة.', focusBadgeAr: 'الأسبوع ٢ · مواقف', quizId: 'quiz-day3-daily-conversations', lessonId: 'lesson-10-daily-errands' },
  { dayIndex: 11, weekNumber: 2, titleAr: 'اليوم ١١ — أدوات الاستفهام وسؤال المتابعة في الحوار', goalAr: 'استخدام Who/What/Where/How long للحفاظ على استمرار أي محادثة.', focusBadgeAr: 'الأسبوع ٢ · حوارات', quizId: 'quiz-zamerican-conversation-travel', lessonId: 'lesson-10-daily-errands' },
  { dayIndex: 12, weekNumber: 2, titleAr: 'اليوم ١٢ — التظليل الصوتي العملي (Cozy Chat Shadowing)', goalAr: 'ترديد حوارات طبيعية بنفس الإيقاع لتقليل التردد والتوقف.', focusBadgeAr: 'الأسبوع ٢ · Shadowing', quizId: 'quiz-day6-shadowing-fluency', lessonId: 'lesson-8-past-simple' },
  { dayIndex: 13, weekNumber: 2, titleAr: 'اليوم ١٣ — محادثة هادئة واضحة (Vanessa) + إملاء سمعي', goalAr: 'تقليد مخارج الحروف في سرعة مريحة وتثبيت الإملاء.', focusBadgeAr: 'الأسبوع ٢ · نطق', quizId: 'quiz-day3-daily-conversations', lessonId: 'lesson-10-daily-errands' },
  { dayIndex: 14, weekNumber: 2, titleAr: 'اليوم ١٤ — تقييم الأسبوع الثاني: سرد قصة بالماضي مع المعلم AI', goalAr: 'سرد موقف شخصي حقيقي بالماضي ومراجعته مع المعلم الذكي.', focusBadgeAr: 'تقييم الأسبوع ٢', quizId: 'quiz-murad-l2-checkpoint', lessonId: 'lesson-8-past-simple' },

  // Week 3 — المستقبل والاستماع الأصلي BBC 6 Minute وأحمد ياغي
  { dayIndex: 15, weekNumber: 3, titleAr: 'اليوم ١٥ — التعبير عن المستقبل والخطط (Will vs Going to)', goalAr: 'التمييز العملي بين القرار السريع والخطة المسبقة لـ 2027.', focusBadgeAr: 'الأسبوع ٣ · المستقبل', quizId: 'quiz-day2-tenses-sentence-building', lessonId: 'lesson-15-future-continuous' },
  { dayIndex: 16, weekNumber: 3, titleAr: 'اليوم ١٦ — لباقة المواقف اليومية في المتجر والخدمات (Najim)', goalAr: 'التعامل بلباقة وطلب المساعدة وتغيير الطلبات بالإنجليزية.', focusBadgeAr: 'الأسبوع ٣ · معاملات', quizId: 'quiz-day3-daily-conversations', lessonId: 'lesson-10-daily-errands' },
  { dayIndex: 17, weekNumber: 3, titleAr: 'اليوم ١٧ — تجميع المحادثات اليومية المكثف (تعلم مع مراد)', goalAr: 'تثبيت عشرات القوالب اليومية الجاهزة عبر الاستماع المتصل.', focusBadgeAr: 'الأسبوع ٣ · محادثات', quizId: 'quiz-day4-listening-comprehension', lessonId: 'lesson-15-future-continuous' },
  { dayIndex: 18, weekNumber: 3, titleAr: 'اليوم ١٨ — التعبير عن الرأي والربط مع BBC 6 Minute English', goalAr: 'استخدام In my opinion و However لفهم ومناقشة مواضيع واقعية.', focusBadgeAr: 'الأسبوع ٣ · BBC 6m', quizId: 'quiz-bbc-listening-connectors', lessonId: 'lesson-18-opinions-connectors' },
  { dayIndex: 19, weekNumber: 3, titleAr: 'اليوم ١٩ — الأفعال الناقصة للقدرة والنصيحة (Can / Could / Should)', goalAr: 'صياغة الاقتراحات والنصائح وطلب الأشياء بطريقة راقية.', focusBadgeAr: 'الأسبوع ٣ · تراكيب', quizId: 'quiz-bbc-listening-connectors', lessonId: 'lesson-18-opinions-connectors' },
  { dayIndex: 20, weekNumber: 3, titleAr: 'اليوم ٢٠ — تقنيات فهم الكلام السريع وعدم الارتباك (BBC)', goalAr: 'كيف تستمر في الكلام بذكاء حتى لو ضاعت منك كلمة.', focusBadgeAr: 'الأسبوع ٣ · استراتيجية', quizId: 'quiz-day4-listening-comprehension', lessonId: 'lesson-18-opinions-connectors' },
  { dayIndex: 21, weekNumber: 3, titleAr: 'اليوم ٢١ — مقطع منتقى من كورس ١٠٠ ساعة (أحمد ياغي) + التقييم', goalAr: 'مراجعة شاملة لتحليل الجملة وبناء العبارات اليومية.', focusBadgeAr: 'تقييم الأسبوع ٣', quizId: 'quiz-ahmad-yaghi-checkpoint', lessonId: 'lesson-15-future-continuous' },

  // Week 4 — الطلاقة التلقائية، المضارع التام، والتخرج
  { dayIndex: 22, weekNumber: 4, titleAr: 'اليوم ٢٢ — إتقان السؤال غير المباشر واللباقة اليومية', goalAr: 'تحويل الأسئلة المباشرة الحادة إلى أسلوب لطيف وطبيعي.', focusBadgeAr: 'الأسبوع ٤ · ذوق لغوي', quizId: 'quiz-day6-shadowing-fluency', lessonId: 'lesson-18-opinions-connectors' },
  { dayIndex: 23, weekNumber: 4, titleAr: 'اليوم ٢٣ — المضارع التام للخبرات والإنجازات (Present Perfect)', goalAr: 'التفريق الحاسم بين I have done و I did في الحديث عن الخبرات.', focusBadgeAr: 'الأسبوع ٤ · إتقان B1', quizId: 'quiz-present-perfect-fluency', lessonId: 'lesson-23-present-perfect-fluency' },
  { dayIndex: 24, weekNumber: 4, titleAr: 'اليوم ٢٤ — ترديد صوتي طويل مع Vanessa وبناء الثقة الكاملة', goalAr: 'تحدث لمدة دقيقتين متواصلتين عن حياتك دون توقف.', focusBadgeAr: 'الأسبوع ٤ · Shadowing', quizId: 'quiz-present-perfect-fluency', lessonId: 'lesson-23-present-perfect-fluency' },
  { dayIndex: 25, weekNumber: 4, titleAr: 'اليوم ٢٥ — التعامل الذكي مع المواقف الصعبة وسوء الفهم (Najim)', goalAr: 'الاعتذار اللبق، توضيح قصدك بعبارات أبسط (Paraphrasing).', focusBadgeAr: 'الأسبوع ٤ · مواقف ذكية', quizId: 'quiz-day7-comprehensive-ai-review', lessonId: 'lesson-23-present-perfect-fluency' },
  { dayIndex: 26, weekNumber: 4, titleAr: 'اليوم ٢٦ — تمثيل مواقف حقيقية (Roleplay): سفر، مطعم، وتعارف', goalAr: '٣ جلسات تمثيل أدوار حية بالصوت والميكروفون مع معلمك AI.', focusBadgeAr: 'الأسبوع ٤ · تمثيل أدوار', quizId: 'quiz-zamerican-conversation-travel', lessonId: 'lesson-10-daily-errands' },
  { dayIndex: 27, weekNumber: 4, titleAr: 'اليوم ٢٧ — مراجعة الأخطاء الشائعة وتلميع النطق النهائي', goalAr: 'إعادة فحص الكلمات والجمل التي أخطأت فيها سابقاً وتثبيتها بالصوت.', focusBadgeAr: 'الأسبوع ٤ · مراجعة ذكية', quizId: 'quiz-phonetics-mastery', lessonId: 'lesson-1-sounds-intro' },
  { dayIndex: 28, weekNumber: 4, titleAr: 'اليوم ٢٨ — التخرج والتقييم الشامل + خطة التقدم نحو B2', goalAr: 'محادثة مفتوحة ١٠ دقائق بالصوت مع AI + الاختبار الشامل النهائي.', focusBadgeAr: 'يوم التخرج 🌟', quizId: 'quiz-day7-comprehensive-ai-review', lessonId: 'lesson-23-present-perfect-fluency' },
];

export function getDayThemeForDay(dayIndex: number): DayThemeMeta {
  const safeIdx = Math.max(1, Math.min(28, Math.round(dayIndex)));
  return (
    DAY_THEMES.find((d) => d.dayIndex === safeIdx) ??
    DAY_THEMES[DAY_THEMES.length - 1]
  );
}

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
  { id: 'prac-d1-phonetics', dayIndex: 1, slot: 'evening1', titleAr: 'الدرس التفاعلي ١: صوتيات P/B و TH + تقديم نفسك بالصوت', titleEn: 'Interactive Lesson 1: Phonetics & Introductions', descriptionAr: 'افتح الدرس التفاعلي، اسمع الأمثلة الأمريكية والبريطانية بسرعة بطيئة وطبيعية، وجرب نطقك بالميكروفون.', priority: 'critical', estMinutes: 25, linkedQuizId: 'quiz-day1-foundations-pronunciation' },
  { id: 'prac-d2-present-q', dayIndex: 2, slot: 'evening1', titleAr: 'الدرس التفاعلي ٢: تكوين السؤال بـ Do / Are + تدريب الإملاء', titleEn: 'Lesson 2: Do you vs Are you Speaking Drill', descriptionAr: 'حول ٥ جمل إلى أسئلة صحيحة بصوت مسموع واختبر سمعك في تمرين الإملاء.', priority: 'critical', estMinutes: 25, linkedQuizId: 'quiz-day2-tenses-sentence-building' },
  { id: 'prac-d3-preps', dayIndex: 3, slot: 'evening1', titleAr: 'الدرس التفاعلي ٣: إتقان in/on/at و تصحيح الأخطاء الشائعة', titleEn: 'Lesson 3: Prepositions Rescue with AI', descriptionAr: 'استخدم المعلم الذكي AI لتصحيح ٤ جمل عن مدينتك وعملك ووقتك باستخدام حروف الجر السليمة.', priority: 'critical', estMinutes: 25, linkedQuizId: 'quiz-day5-grammar-prepositions-past' },
  { id: 'prac-d4-continuous', dayIndex: 4, slot: 'evening1', titleAr: 'وصف ٥ مشاهد يحدثون الآن بصيغة المضارع المستمر', titleEn: 'Describe What Is Happening Right Now', descriptionAr: 'انطق بصوت مسموع ٥ جمل تصف فيها ماذا تفعل الآن وما يفعله من حولك.', priority: 'high', estMinutes: 20 },
  { id: 'prac-d5-dictation', dayIndex: 5, slot: 'evening1', titleAr: 'مختبر الأصوات: التظليل والإملاء لـ ٦ جمل سريعة', titleEn: 'Listening & Dictation Lab', descriptionAr: 'اكتب ٦ جمل تسمعها من المختبر الصوتي ثم راجع نطق كل كلمة بالسرعة البطيئة 0.7x.', priority: 'high', estMinutes: 25 },
  { id: 'prac-d6-ai-intro', dayIndex: 6, slot: 'evening2', titleAr: 'دردشة تعارف ودية مع المعلم الذكي AI (٦ رسائل)', titleEn: 'Friendly First Chat with AI Tutor', descriptionAr: 'تحدث مع المعلم الذكي كصديق جديد: اسمك، مدينتك، هوايتك، واسمع رده بالصوت.', priority: 'critical', estMinutes: 25 },
  { id: 'prac-d7-review-w1', dayIndex: 7, slot: 'morning2', titleAr: 'مراجعة بطاقات الأسبوع الأول وتثبيت ٢٥ كلمة بالصوت', titleEn: 'Week 1 Audio Flashcards Review', descriptionAr: 'راجع كافة مفردات الأسبوع الأول في مختبر الأصوات حتى تتقنها جميعاً.', priority: 'critical', estMinutes: 30, linkedQuizId: 'quiz-phonetics-mastery' },

  { id: 'prac-d8-past', dayIndex: 8, slot: 'evening1', titleAr: 'الدرس التفاعلي ٨: احكِ يومك أمس بالماضي البسيط مع الميكروفون', titleEn: 'Lesson 8: Tell Yesterday’s Story Aloud', descriptionAr: 'تحدث ٣٠ ثانية متصلة عن أمسك باستخدام الأفعال الشاذة وتأكد من النفي الصحيح بـ didn’t.', priority: 'critical', estMinutes: 25, linkedQuizId: 'quiz-day5-grammar-prepositions-past' },
  { id: 'prac-d9-tim-shadow', dayIndex: 9, slot: 'evening1', titleAr: 'ورشة الربط الصوتي (Connected Speech): نطق ٨ عبارات مدمجة', titleEn: 'Connected Speech Aloud Drill', descriptionAr: 'قلّد نطق Tim في عبارات مثل what are you going to do و kind of في مختبر الأصوات.', priority: 'high', estMinutes: 25 },
  { id: 'prac-d10-errands', dayIndex: 10, slot: 'evening1', titleAr: 'الدرس التفاعلي ١٠: تمثيل موقف المقهى والسوبرماركت مع AI', titleEn: 'Lesson 10: Café & Shopping Roleplay', descriptionAr: 'افتح وضع تمثيل الأدوار في المعلم الذكي واطلب قهوتك وحسابك بأسلوب مهذب.', priority: 'critical', estMinutes: 25, linkedQuizId: 'quiz-day3-daily-conversations' },
  { id: 'prac-d11-questions', dayIndex: 11, slot: 'morning2', titleAr: 'توليد ١٠ أسئلة متابعة ذكية لإبقاء الحوار حياً', titleEn: 'Follow-Up Questions Fluency', descriptionAr: 'تدرب على الرد ثم طرح سؤال: Really? Why did you choose that?', priority: 'normal', estMinutes: 20 },
  { id: 'prac-d12-shadow', dayIndex: 12, slot: 'morning2', titleAr: 'تظليل صوتي ١٥ دقيقة متواصلة مع تسجيل صوتك', titleEn: '15-Minute Unstopped Shadowing', descriptionAr: 'كرر وراء Cozy Chat دون توقف للترجمة حتى تشعر بانسيابية الكلام.', priority: 'high', estMinutes: 20 },
  { id: 'prac-d13-minimal', dayIndex: 13, slot: 'morning2', titleAr: 'تحدي الثنائيات الصوتية (/ɪ/ vs /iː/ و /ɜːr/ vs /ɔː/)', titleEn: 'Phonetic Contrast Mic Check', descriptionAr: 'سجّل live/leave و work/walk في مختبر الأصوات وحقق دقة أعلى من ٨٠٪.', priority: 'high', estMinutes: 20 },
  { id: 'prac-d14-review-w2', dayIndex: 14, slot: 'morning1', titleAr: 'اختبار نهاية الأسبوع الثاني + ملخص أخطاء القواعد', titleEn: 'Week 2 Checkpoint & AI Correction', descriptionAr: 'أرسل فقرة من ٤ جمل عن آخر رحلة أو خروج لك ليصححها لك AI مع البديل الأجمل.', priority: 'critical', estMinutes: 30, linkedQuizId: 'quiz-murad-l2-checkpoint' },

  { id: 'prac-d15-future', dayIndex: 15, slot: 'evening1', titleAr: 'الدرس التفاعلي ١٥: خططك للأسبوع والشهر القادم (going to / will)', titleEn: 'Lesson 15: Talking About Future Plans', descriptionAr: 'تحدث عن ٣ أهداف تنوي تحقيقها واستخدم going to مقابل قرارات will اللحظية.', priority: 'critical', estMinutes: 25, linkedQuizId: 'quiz-day2-tenses-sentence-building' },
  { id: 'prac-d16-service', dayIndex: 16, slot: 'evening1', titleAr: 'تمثيل دور في المطار والعيادة عبر المحادثة النصية والصوتية', titleEn: 'Travel & Services Roleplay', descriptionAr: 'تواصل في موقف تغيير حجز أو السؤال عن منتج باستخدام عبارات مهذبة.', priority: 'high', estMinutes: 25 },
  { id: 'prac-d17-listening-notes', dayIndex: 17, slot: 'morning2', titleAr: 'استخلاص ١٠ تعبيرات محادثة من تجميعة مراد ونطقها بصوت مسموع', titleEn: '10 Everyday Expressions Capture', descriptionAr: 'احفظ النطق الطبيعي والتنغيم لـ ١٠ تعبيرات جديدة واختبرها مع AI.', priority: 'normal', estMinutes: 20 },
  { id: 'prac-d18-opinions', dayIndex: 18, slot: 'evening1', titleAr: 'الدرس التفاعلي ١٨: عبّر عن رأيك واربط أفكارك بـ BBC Vocabulary', titleEn: 'Lesson 18: Opinions & Natural Connectors', descriptionAr: 'ناقش فكرة من حلقة BBC 6 Minute English مستخدماً In my opinion و On the other hand.', priority: 'critical', estMinutes: 25, linkedQuizId: 'quiz-bbc-listening-connectors' },
  { id: 'prac-d19-modals', dayIndex: 19, slot: 'evening1', titleAr: 'تقديم ٥ نصائح باللغة الإنجليزية لصديق يتعلم البرمجة أو السفر', titleEn: 'Giving Advice with Should / Could', descriptionAr: 'اكتب وانطق ٥ نصائح عملية بصيغ مهذبة ثم اسمع تصحيح AI.', priority: 'high', estMinutes: 20 },
  { id: 'prac-d20-paraphrase', dayIndex: 20, slot: 'evening1', titleAr: 'تمرين "الالتفاف الذكي" عندما تنسى كلمة إنجليزية', titleEn: 'Smart Paraphrasing Fluency Game', descriptionAr: 'اشرح ٥ أشياء بكلمات بسيطة بديلة بدون التوقف أو التحويل للعربية.', priority: 'high', estMinutes: 20 },
  { id: 'prac-d21-ay-practice', dayIndex: 21, slot: 'morning2', titleAr: 'مراجعة حصيلة الأسابيع الثلاثة وتحدي ١٠ دقائق حديث متصل', titleEn: 'Week 3 Milestone Conversation', descriptionAr: 'أنهِ مقطع أحمد ياغي المختار وطبق أهم ٥ جمل منه في حوار مع المعلم الذكي.', priority: 'critical', estMinutes: 30, linkedQuizId: 'quiz-ahmad-yaghi-checkpoint' },

  { id: 'prac-d22-polite', dayIndex: 22, slot: 'evening1', titleAr: 'الطلب بأسلوب غير مباشر (Could you tell me where...?)', titleEn: 'Polite Indirect Questions Drill', descriptionAr: 'استبدل الأسئلة المباشرة الحادة بأسئلة يومية راقية ومحببة.', priority: 'high', estMinutes: 20 },
  { id: 'prac-d23-perfect', dayIndex: 23, slot: 'evening1', titleAr: 'الدرس التفاعلي ٢٣: الحديث عن خبراتك وإنجازاتك بـ Present Perfect', titleEn: 'Lesson 23: Life Experiences with Present Perfect', descriptionAr: 'تحدث عما جربته في حياتك (I have learned / I have visited) ومتى حدث (Past Simple).', priority: 'critical', estMinutes: 25, linkedQuizId: 'quiz-present-perfect-fluency' },
  { id: 'prac-d24-monologue', dayIndex: 24, slot: 'evening1', titleAr: 'دقيقتان متواصلتان بالإنجليزية بدون توقف (Monologue)', titleEn: '2-Minute Uninterrupted Speech Challenge', descriptionAr: 'تحدث بصوت واضح عن رحلتك في تعلم الإنجليزية وأهدافك القادمة.', priority: 'high', estMinutes: 20 },
  { id: 'prac-d25-problems', dayIndex: 25, slot: 'morning2', titleAr: 'تمثيل موقف حل مشكلة وتوضيح سوء فهم مع المعلم الذكي', titleEn: 'Handling Misunderstandings Roleplay', descriptionAr: 'جرّب عبارات I think there was a small misunderstanding و Could we double-check this?', priority: 'high', estMinutes: 20 },
  { id: 'prac-d26-roleplay-marathon', dayIndex: 26, slot: 'evening1', titleAr: 'ماراثون ٣ سيناريوهات حية بالصوت مع المعلم الذكي AI', titleEn: '3-Scenario Real-Life Roleplay Marathon', descriptionAr: 'فندق + صيدلية/تسوق + لقاء تعارف جديد بسرعة كلام طبيعية.', priority: 'critical', estMinutes: 30, linkedQuizId: 'quiz-zamerican-conversation-travel' },
  { id: 'prac-d27-polish', dayIndex: 27, slot: 'evening1', titleAr: 'المراجعة الذكية النهائية لأصعب الصوتيات والكلمات المعلّمة', titleEn: 'Smart Pronunciation & Vocab Polish', descriptionAr: 'أعد اختبار البطاقات التي واجهت فيها صعوبة وحقق ٩٠٪+ في مختبر الأصوات.', priority: 'critical', estMinutes: 25, linkedQuizId: 'quiz-phonetics-mastery' },
  { id: 'prac-d28-graduation', dayIndex: 28, slot: 'evening1', titleAr: 'جلسة التخرج مع المعلم الشخصي AI وتحديد مسار B1–B2 التالي', titleEn: 'Academy Graduation Conversation with AI Coach', descriptionAr: 'محادثة مفتوحة كاملة مع معلمك الشخصي لتقييم قفزتك من اليوم الأول إلى اليوم ٢٨.', priority: 'critical', estMinutes: 30, linkedQuizId: 'quiz-day7-comprehensive-ai-review' },
];

export const RECOMMENDED_PLAN_RATIONALE = {
  headlineAr: 'منهجية معلمك الشخصي (٤ أسابيع — من تأسيس الصوت إلى الطلاقة)',
  summaryAr:
    'تم بناء هذه الخطة لمدة ٢٨ يوماً لحسام بالدمج الذكي بين الدروس التفاعلية المكتوبة، مختبر الأصوات والنطق (أمريكي وبريطاني)، مراجع الفيديو المنتقاة، والذكاء الاصطناعي المحسّن.',
  pointsAr: [
    {
      titleAr: 'صوتيات ونطق عملي منذ اليوم الأول (ZAmerican Phonetics + BBC Tim)',
      detailAr:
        'تتصدر الصوتيات ومخارج الحروف والربط الصوتي الأسبوع الأول والثاني مع تدريبات استماع وإملاء وميكروفون فوري.',
    },
    {
      titleAr: 'مراجع فيديو صافية ١٠٠٪ لتعلم الإنجليزية (بدون تشتيت)',
      detailAr:
        'شمل المسار الأساسي دروس الصوتيات والقواعد والاستماع والمحادثات الواقعية مع BBC 6 Minute و Vanessa ومراد وأحمد ياغي، ونقلنا مسار العمل للاختياري.',
    },
    {
      titleAr: 'جدولة مرنة تناسب وقتك (خفيف / متوازن ٢٨ يوم / مكثف ٧ أيام)',
      detailAr:
        'الوضع المتوازن يستغرق نحو ساعتين إلى ثلاث يومياً، مع ترحيل تلقائي ذكي إذا تأخرت ومزامنة فورية مع سحابة Supabase.',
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
  if (resource.kind === 'playlist') {
    const ep =
      options?.episode ?? getSelectedEpisodes(resource)[0] ?? resource.episodes?.[0];
    if (ep) {
      return resource.playlistId
        ? `https://www.youtube.com/watch?v=${ep.videoId}&list=${resource.playlistId}&index=${ep.index}`
        : `https://www.youtube.com/watch?v=${ep.videoId}`;
    }
    if (resource.playlistId) {
      return `https://www.youtube.com/playlist?list=${resource.playlistId}`;
    }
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
    const ep =
      options?.episode ?? getSelectedEpisodes(resource)[0] ?? resource.episodes?.[0];
    if (ep) {
      return resource.playlistId
        ? `https://www.youtube.com/embed/${ep.videoId}?list=${resource.playlistId}&rel=0`
        : `https://www.youtube.com/embed/${ep.videoId}?rel=0`;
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
