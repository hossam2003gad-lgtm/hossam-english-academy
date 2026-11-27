import type {
  EpisodeRange,
  InterviewType,
  PlaylistEpisode,
  TaskPriority,
  TimeSlot,
  UserSettings,
  VideoResource,
  VideoTimeRange,
} from '@/types/coach';

/**
 * Curated curriculum data built from verified YouTube metadata.
 * Primary Recommended Track prioritizes high-yield A2-B1 interview, grammar-rescue,
 * shadowing, and mock-interview resources for rapid 7-day readiness.
 * The user's original 100h / sequential / airport resources remain available
 * as toggleable Optional Tracks with customizable episode and timestamp limits.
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
    "titleAr": "الحلقة ٣: أروع فيديو لتعلم المحادثة (نقطة التوقف السابقة)",
    "isHighYield": true
  },
  {
    "index": 4,
    "videoId": "f19qTJ6LILo",
    "title": "كورس شامل كامل من الصفر للمبتدئين لتعلم اللغة الانجليزية المستوى الثاني-محادثة+استماع( الحلقة رقم٤)",
    "estMinutes": 14,
    "url": "https://www.youtube.com/watch?v=f19qTJ6LILo&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=4"
  },
  {
    "index": 5,
    "videoId": "7Ozf0KX4Haw",
    "title": "كورس شامل كامل من الصفر للمبتدئين لتعلم  الانجليزية المستوى الثاني- محادثات+ استماع (الحلقة رقم ٥)",
    "estMinutes": 31,
    "url": "https://www.youtube.com/watch?v=7Ozf0KX4Haw&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=5"
  },
  {
    "index": 6,
    "videoId": "74t0Wu3lQeQ",
    "title": "كورس شامل كامل من الصفر للمبتدئين لتعلم  الانجليزية المستوى الثاني- المضارع المستمر ( الحلقة رقم ٦)",
    "estMinutes": 16,
    "url": "https://www.youtube.com/watch?v=74t0Wu3lQeQ&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=6",
    "titleAr": "الحلقة ٦: المضارع المستمر لوصف مشاريعك الحالية",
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
    "url": "https://www.youtube.com/watch?v=1ehx-IiCFNY&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=9"
  },
  {
    "index": 10,
    "videoId": "_qKAumvCxy4",
    "title": "كورس من الصفرللمبتدئين لتعلم الإنجليزية-المستوى الثاني-اذكى طريقة لتطوير مهارة التحدث(الحلقة رقم ١١)",
    "estMinutes": 13,
    "url": "https://www.youtube.com/watch?v=_qKAumvCxy4&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=10",
    "titleAr": "الحلقة ١١: أذكى طريقة لتطوير مهارة التحدث بسرعة",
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
    "titleAr": "الحلقة ١٣: التحدث عن الماضي لإجابات الخبرة السابقة",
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
    "titleAr": "الحلقة ١٩: الفرق بين Are you و Do you لتفادي أخطاء الأسئلة",
    "isHighYield": true
  },
  {
    "index": 20,
    "videoId": "9DPNNgWs28s",
    "title": "احترف التحدث عن المستقبل I 'll- I won't ) future ) -المستوى الثاني (الحلقة رقم ٢٠)",
    "estMinutes": 13,
    "url": "https://www.youtube.com/watch?v=9DPNNgWs28s&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=20",
    "titleAr": "الحلقة ٢٠: التحدث عن المستقبل والخطط (I will / I won’t)",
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
    "titleAr": "الحلقة ٣٢: كيف تعرف عن نفسك بالإنجليزية بشكل محترف",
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
    "url": "https://www.youtube.com/watch?v=JDgnAh9WtNQ&list=PLp22-4PivYmKp2aC7PI7K0POsf812xLBN&index=4"
  },
  {
    "index": 5,
    "videoId": "TrKt19UuJJc",
    "title": "محادثة إنجليزية عن الملابس والتسوق : تعلم المحادثة الإنجليزية : ٥",
    "estMinutes": 15,
    "url": "https://www.youtube.com/watch?v=TrKt19UuJJc&list=PLp22-4PivYmKp2aC7PI7K0POsf812xLBN&index=5"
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
  // PRIMARY RECOMMENDED TRACK — الخطة الذهبية الموصى بها للمقابلة (7 أيام)
  // =========================================================================
  {
    id: 'res-clinic-basics',
    kind: 'video',
    track: 'recommended',
    titleAr: 'أهم أسئلة الإنترفيو للمبتدئين وكيف تجتازها بنجاح',
    titleEn: 'Top Beginner Job Interview Questions (English Clinic)',
    channel: 'English Clinic - دكتور انجلش',
    category: 'interview',
    descriptionAr:
      'شرح عملي بالعربي لأهم أسئلة مقابلة العمل للمبتدئين وكيفية تجنب الإجابات التقليدية وبناء الثقة أمام مسؤول التوظيف.',
    whyRecommendedAr:
      'أفضل مدخل ليومك الأول: يزيل الرهبة النفسية ويشرح بالعربي ما يتوقعه المحاور من إجاباتك الأولى.',
    youtubeUrl: 'https://www.youtube.com/watch?v=Bcrjjx6qZKk',
    videoId: 'Bcrjjx6qZKk',
    durationSec: 613,
    estMinutes: 10,
    dayHint: 1,
    slotHint: 'morning1',
    priority: 'critical',
    interviewTypes: ['job', 'general'],
    linkedQuizId: 'quiz-day1-interview-foundations',
    tags: ['مقابلة', 'مبتدئين', 'أساسيات', 'عربي-إنجليزي'],
  },
  {
    id: 'res-dalilk-guide',
    kind: 'video',
    track: 'recommended',
    titleAr: 'دليلك الشامل لأهم ١٠ أسئلة في مقابلة العمل بالإنجليزي',
    titleEn: 'Complete Guide to Top 10 Interview Questions in English',
    channel: 'دليلك للانجليزي',
    category: 'interview',
    descriptionAr:
      'خريطة سريعة لأهم ١٠ أسئلة متكررة في المقابلات مع نماذج إجابات منظمة تناسب مستويات المبتدئ والمتوسط.',
    whyRecommendedAr:
      'يغطي ١٠ أسئلة جوهرية في ١٤ دقيقة فقط، مما يمنحك هيكل الإجابات قبل البدء في حفظ التفاصيل.',
    youtubeUrl: 'https://www.youtube.com/watch?v=-EgiYA-mG-k',
    videoId: '-EgiYA-mG-k',
    durationSec: 836,
    estMinutes: 14,
    dayHint: 1,
    slotHint: 'morning2',
    priority: 'critical',
    interviewTypes: ['job', 'general', 'university'],
    linkedQuizId: 'quiz-day1-interview-foundations',
    tags: ['أسئلة شائعة', 'خطة إجابة', 'مبتدئين'],
  },
  {
    id: 'res-taleek-interview',
    kind: 'video',
    track: 'recommended',
    titleAr: 'مفردات وعبارات مقابلة العمل الاحترافية (طليق)',
    titleEn: 'Job Interview Vocabulary & Phrases — Taleek',
    channel: 'Taleek',
    category: 'interview',
    descriptionAr:
      'درس منظم لبناء الحصيلة اللغوية الخاصة بمقابلات العمل مع النطق الصحيح والاستخدام داخل جمل جاهزة.',
    whyRecommendedAr:
      'يركز على المصطلحات العملية للمقابلات بدلاً من حفظ كلمات عشوائية غير مستخدمة أمام المحاور.',
    youtubeUrl: 'https://www.youtube.com/watch?v=kk6zv5Pw5BQ',
    videoId: 'kk6zv5Pw5BQ',
    durationSec: 1310,
    estMinutes: 22,
    dayHint: 1,
    slotHint: 'evening1',
    priority: 'high',
    interviewTypes: ['job', 'general'],
    linkedQuizId: 'quiz-day1-interview-foundations',
    tags: ['مفردات', 'نطق', 'طليق'],
  },
  {
    id: 'res-murad-highyield',
    kind: 'playlist',
    track: 'recommended',
    titleAr: 'حلقات الإنقاذ الذهبية من مراد (المستوى ٢): المحادثة، حروف الجر، والماضي',
    titleEn: 'Murad Level 2 — High-Yield Grammar & Speaking Rescue',
    channel: 'تعلم الانجليزية مع مراد English Language',
    category: 'foundation',
    descriptionAr:
      'انتقاء الحلقات الأعلى تأثيراً للمقابلة فقط من قائمة مراد (بدءاً من الحلقة ٣ التي توقفت عندها): المحادثة، المضارع المستمر، حروف الجر، الماضي البسيط، الفرق بين Are you و Do you، والتعريف بالنفس.',
    whyRecommendedAr:
      'بدلاً من إضاعة ٤٠ حلقة قبل المقابلة، نأخذ من مراد فقط الـ ٨ حلقات التي تعالج أخطاء المقابلات القاتلة وتكمل نقطة توقفك عند الحلقة ٣.',
    youtubeUrl: 'https://www.youtube.com/watch?v=T4N1GC58hlM&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=3',
    playlistId: 'PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1',
    estMinutes: 115,
    episodes: MURAD_ALL_EPISODES,
    defaultRange: {
      startEpisode: 3,
      endEpisode: 33,
      selectedEpisodes: [3, 6, 10, 12, 14, 19, 20, 33],
    },
    recommendedEpisodes: [3, 6, 10, 12, 14, 19, 20, 33],
    dayHint: 1,
    slotHint: 'evening2',
    priority: 'high',
    interviewTypes: ['job', 'visa', 'university', 'general'],
    linkedQuizId: 'quiz-murad-l2-checkpoint',
    tags: ['قواعد', 'حروف الجر', 'الماضي', 'مراد', 'إنقاذ'],
  },
  {
    id: 'res-sondos-interview',
    kind: 'video',
    track: 'recommended',
    titleAr: 'كيف أجتاز المقابلة الشخصية وأهم أسئلة الإنترفيو',
    titleEn: 'How To Answer Interview Questions (Sondos AbdelHalim)',
    channel: 'Learn English with Sondos AbdelHalim',
    category: 'interview',
    descriptionAr:
      'شرح واضح بالعربية والإنجليزية لأكثر الأسئلة الشخصية والمهنية تكراراً وكيفية صياغة إجابة مقنعة وبسيطة.',
    whyRecommendedAr:
      'يجمع بين بساطة الشرح العربي وقوة الصياغة الإنجليزية المناسبة للمقابلات الحقيقية.',
    youtubeUrl: 'https://www.youtube.com/watch?v=a5zzNxUohoI',
    videoId: 'a5zzNxUohoI',
    durationSec: 1216,
    estMinutes: 20,
    dayHint: 2,
    slotHint: 'morning1',
    priority: 'critical',
    interviewTypes: ['job', 'university', 'general'],
    linkedQuizId: 'quiz-day2-self-intro-strengths',
    tags: ['أسئلة شخصية', 'نقاط القوة', 'مقابلة'],
  },
  {
    id: 'res-vanessa-intro',
    kind: 'video',
    track: 'recommended',
    titleAr: 'كيف تقدم نفسك بالإنجليزية بثقة ووضوح (Vanessa)',
    titleEn: 'How to INTRODUCE Yourself in English',
    channel: 'Speak English With Vanessa',
    category: 'interview',
    descriptionAr:
      'نطق واضح وطبيعي لعبارات التعريف بالنفس والخبرة والشغف دون تكلف أو جمل محفوظة جامدة.',
    whyRecommendedAr:
      'اللكنة الواضحة والإيقاع الهادئ يساعدانك على تقليد نبرة المتحدث الواثق من أول دقيقة في المقابلة.',
    youtubeUrl: 'https://www.youtube.com/watch?v=N0hqwvMCvUk',
    videoId: 'N0hqwvMCvUk',
    durationSec: 824,
    estMinutes: 14,
    dayHint: 2,
    slotHint: 'morning2',
    priority: 'critical',
    interviewTypes: ['job', 'visa', 'university', 'general'],
    linkedQuizId: 'quiz-day2-self-intro-strengths',
    tags: ['تقديم النفس', 'ثقة', 'استماع'],
  },
  {
    id: 'res-lucy-about-yourself',
    kind: 'video',
    track: 'recommended',
    titleAr: 'إجابة مثالية لسؤال: Tell Me About Yourself (Lucy)',
    titleEn: 'Tell Me About Yourself - An Excellent Answer to this Interview Question',
    channel: 'English with Lucy',
    category: 'interview',
    descriptionAr:
      'تعلم معادلة الحاضر-الماضي-المستقبل لبناء أقوى إجابة لأول سؤال في كل مقابلة خلال ٩ دقائق مركزة.',
    whyRecommendedAr:
      'سؤال Tell me about yourself يفتح الباب لباقي المقابلة؛ إتقانه يعطيك انطباعاً ممتازاً من الثواني الأولى.',
    youtubeUrl: 'https://www.youtube.com/watch?v=xLzy3-CQIls',
    videoId: 'xLzy3-CQIls',
    durationSec: 526,
    estMinutes: 9,
    dayHint: 2,
    slotHint: 'evening1',
    priority: 'critical',
    interviewTypes: ['job', 'university', 'visa', 'general'],
    linkedQuizId: 'quiz-day2-self-intro-strengths',
    tags: ['Tell me about yourself', 'الحاضر-الماضي-المستقبل'],
  },
  {
    id: 'res-vanessa-top10',
    kind: 'video',
    track: 'recommended',
    titleAr: 'أشهر ١٠ أسئلة مقابلة وإجابات سريعة وذكية (Vanessa)',
    titleEn: 'Top 10 Interview Questions and QUICK Answers',
    channel: 'Speak English With Vanessa',
    category: 'interview',
    descriptionAr:
      'إجابات مركزة لأسئلة نقاط القوة والضعف وسبب ترك العمل والعمل تحت الضغط بأسلوب عملي وسلس.',
    whyRecommendedAr:
      'يعطيك قوالب إجابة قصيرة وسريعة الحفظ والفهم في ١٥ دقيقة بدلاً من الخطب الطويلة.',
    youtubeUrl: 'https://www.youtube.com/watch?v=03lUEpWg8OM',
    videoId: '03lUEpWg8OM',
    durationSec: 927,
    estMinutes: 15,
    dayHint: 3,
    slotHint: 'morning1',
    priority: 'critical',
    interviewTypes: ['job', 'general'],
    linkedQuizId: 'quiz-day3-past-storytelling-top10',
    tags: ['Top 10', 'نقاط الضعف', 'إجابات سريعة'],
  },
  {
    id: 'res-bbc-confidence',
    kind: 'video',
    track: 'recommended',
    titleAr: 'نصائح للشعور بالثقة في مقابلات العمل (BBC Real Easy English)',
    titleEn: 'Tips for feeling confident in job interviews | Real Easy English',
    channel: 'BBC Learning English',
    category: 'interview',
    descriptionAr:
      'حوار بريطاني سهل وواضح يناقش عبارات الثقة والتحضير الذهني والاستماع السليم لأسئلة المقابلة.',
    whyRecommendedAr:
      'إنجليزية سهلة وموثوقة من BBC ترفع فهمك للأسئلة المسموعة وتضيف عبارات طبيعية لإجاباتك.',
    youtubeUrl: 'https://www.youtube.com/watch?v=VFA53-P4yPo',
    videoId: 'VFA53-P4yPo',
    durationSec: 382,
    estMinutes: 6,
    dayHint: 3,
    slotHint: 'morning2',
    priority: 'high',
    interviewTypes: ['job', 'university', 'general'],
    linkedQuizId: 'quiz-day3-past-storytelling-top10',
    tags: ['BBC', 'ثقة', 'استماع سهل'],
  },
  {
    id: 'res-bbc-at-work',
    kind: 'video',
    track: 'recommended',
    titleAr: 'كيفية الإجابة عن أسئلة المقابلة في بيئة العمل (BBC English at Work)',
    titleEn: 'Answering interview questions - 02 - English at Work',
    channel: 'BBC Learning English',
    category: 'interview',
    descriptionAr:
      'موقف تمثيلي قصير من ٤ دقائق يوضح الأخطاء الشائعة في المقابلة وكيفية تحويلها إلى إجابة مهنية.',
    whyRecommendedAr:
      'مثال درامي سريع يرسخ الفرق بين الإجابة المرتبكة والإجابة الاحترافية في دقائق معدودة.',
    youtubeUrl: 'https://www.youtube.com/watch?v=sj-dX3fZmq0',
    videoId: 'sj-dX3fZmq0',
    durationSec: 231,
    estMinutes: 4,
    dayHint: 3,
    slotHint: 'evening1',
    priority: 'high',
    interviewTypes: ['job', 'general'],
    linkedQuizId: 'quiz-day3-past-storytelling-top10',
    tags: ['BBC', 'أخطاء شائعة', 'تمثيل عملي'],
  },
  {
    id: 'res-zamerican-listening',
    kind: 'playlist',
    track: 'recommended',
    titleAr: 'كورس تقوية الاستماع — المستوى ١ (ZAmericanEnglish)',
    titleEn: 'Listening Mastery Course Level 1 — ZAmericanEnglish',
    channel: 'zAmericanEnglish',
    category: 'conversation',
    descriptionAr:
      'تمارين موجهة لتدريب الأذن على سرعة الكلام الطبيعي وربط الكلمات دون ترجمة ذهنية بطيئة (نوصي بالحلقات ١ إلى ٦ قبل المقابلة).',
    whyRecommendedAr:
      'فهم سؤال المحاور من المرة الأولى نصف الإجابة! حلقات الاستماع المركزة أفضل من دروس المطار للمقابلات.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ',
    playlistId: 'PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ',
    estMinutes: 62,
    episodes: ZAMERICAN_LISTENING_EPISODES,
    defaultRange: {
      startEpisode: 1,
      endEpisode: 6,
    },
    recommendedEpisodes: [1, 2, 3, 4, 5, 6],
    dayHint: 4,
    slotHint: 'morning1',
    priority: 'high',
    interviewTypes: ['job', 'visa', 'university', 'general'],
    linkedQuizId: 'quiz-zamerican-conversation-travel',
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
      'تدريب ترديد فوري وراء المتحدث لبناء طلاقة اللسان وتقليل التوقفات المحرجة عند الكلام.',
    whyRecommendedAr:
      'تدرّج هادئ وممتاز لمستوى A2-B1 يكسر حاجز الصمت ويجعل لسانك يعتاد النطق الإنجليزي المتصل.',
    youtubeUrl: 'https://www.youtube.com/watch?v=4yLX8rwTqF8',
    videoId: '4yLX8rwTqF8',
    durationSec: 629,
    estMinutes: 11,
    dayHint: 4,
    slotHint: 'morning2',
    priority: 'high',
    interviewTypes: ['job', 'visa', 'university', 'general'],
    linkedQuizId: 'quiz-day4-shadowing-pronunciation',
    tags: ['Shadowing', 'طلاقة', 'A2-B1'],
  },
  {
    id: 'res-marina-shadowing',
    kind: 'video',
    track: 'recommended',
    titleAr: 'جلسة تظليل صوتي متخصصة لمقابلة العمل (linguamarina)',
    titleEn: 'Shadowing English Speaking Practice: Job Interview in English',
    channel: 'linguamarina',
    category: 'shadowing',
    descriptionAr:
      'محاكاة كاملة بالتقليد الصوتي لمقابلة عمل حقيقية، تكرر فيها كل عبارة بنفس الإيقاع والنبرة.',
    whyRecommendedAr:
      'أهم تمرين لتحويل المعرفة النظرية إلى سرعة استجابة منطوقة بنبرة طبيعية أثناء المقابلة.',
    youtubeUrl: 'https://www.youtube.com/watch?v=H-YeGKCm-Zo',
    videoId: 'H-YeGKCm-Zo',
    durationSec: 1590,
    estMinutes: 27,
    dayHint: 4,
    slotHint: 'evening1',
    priority: 'critical',
    interviewTypes: ['job', 'general'],
    linkedQuizId: 'quiz-day4-shadowing-pronunciation',
    tags: ['Shadowing', 'مقابلة عمل', 'نبرة صوت'],
  },
  {
    id: 'res-talkenglish-full',
    kind: 'video',
    track: 'recommended',
    titleAr: 'أسئلة وأجوبة وتدريب مقابلة عمل شامل للمبتدئين (Talk English)',
    titleEn: 'Job Interview in English: Questions, Answers & Full Practice | Beginners',
    channel: 'Talk English',
    category: 'mock',
    descriptionAr:
      'درس متكامل من ٣٧ دقيقة يأخذك من تحية البداية وحتى شكر النهاية مع أمثلة عملية وعبارات طوارئ.',
    whyRecommendedAr:
      'يغطي سيناريو المقابلة الكامل من الباب للباب بلغة واضحة تناسب المبتدئين وتهيئك للأسئلة المفاجئة.',
    youtubeUrl: 'https://www.youtube.com/watch?v=O83ovoMKKWk',
    videoId: 'O83ovoMKKWk',
    durationSec: 2246,
    estMinutes: 37,
    dayHint: 5,
    slotHint: 'morning1',
    priority: 'critical',
    interviewTypes: ['job', 'visa', 'university', 'general'],
    linkedQuizId: 'quiz-day5-surprise-questions',
    tags: ['أسئلة وأجوبة', 'مبتدئين', 'سيناريو كامل'],
  },
  {
    id: 'res-mia-slow-mock',
    kind: 'video',
    track: 'recommended',
    titleAr: 'محاكاة مقابلة بالإنجليزية البطيئة الواضحة — ٥ أسئلة أساسية (B1)',
    titleEn: "Job Interview in English | 5 Questions + Full Mock Interview | Slow English Podcast",
    channel: "Mia's Clear English",
    category: 'mock',
    descriptionAr:
      'محاكاة هادئة بصوت واضح لمستوى B1 تساعدك على استيعاب كل كلمة ثم محاكاة الإجابات بصوتك.',
    whyRecommendedAr:
      'أفضل جسر بين الفهم البطيء والمحاكاة السريعة: يعلمك القاعدة الذهبية للإجابات القصيرة الواضحة.',
    youtubeUrl: 'https://www.youtube.com/watch?v=f2qLMjsPRLM',
    videoId: 'f2qLMjsPRLM',
    durationSec: 747,
    estMinutes: 13,
    dayHint: 6,
    slotHint: 'morning1',
    priority: 'critical',
    interviewTypes: ['job', 'visa', 'university', 'general'],
    linkedQuizId: 'quiz-day6-mock-interview-check',
    tags: ['Mock Interview', 'Slow English', 'B1'],
  },
  {
    id: 'res-simple-b1-mock',
    kind: 'video',
    track: 'recommended',
    titleAr: 'محاكاة مقابلة عمل كاملة ومفصلة لمستوى B1 & B2 (SimpleEnglishEveryday)',
    titleEn: 'Job Interview in English: A Full Mock Interview for Learners | B1 & B2',
    channel: 'SimpleEnglishEveryday',
    category: 'mock',
    descriptionAr:
      'مقابلة تجريبية متكاملة تغطي الحديث القصير، معادلة Past-Present-Future، نقاط الضعف، الأسئلة الفخ، وأسئلة ختامية للمحاور.',
    whyRecommendedAr:
      'الاختبار العملي النهائي الأقرب للمقابلة الحقيقية قبل يومك الكبير؛ يغطي كل تفاصيل المقابلة.',
    youtubeUrl: 'https://www.youtube.com/watch?v=IbxFs5iaVwQ',
    videoId: 'IbxFs5iaVwQ',
    durationSec: 1500,
    estMinutes: 25,
    dayHint: 6,
    slotHint: 'evening1',
    priority: 'critical',
    interviewTypes: ['job', 'university', 'general'],
    linkedQuizId: 'quiz-day6-mock-interview-check',
    tags: ['Mock Interview', 'B1-B2', 'مقابلة كاملة'],
  },

  // =========================================================================
  // OPTIONAL / USER-PLANNED TRACKS — مسارات التأسيس الاختيارية ومصادرك الخاصة
  // =========================================================================
  {
    id: 'res-ahmad-yaghi-100h',
    kind: 'video',
    track: 'optional',
    titleAr: 'كورس الـ ١٠٠ ساعة الشامل من الصفر حتى B2 (أحمد ياغي) — مقاطع مخصصة',
    titleEn: '100-Hour Complete English Course A0–B2 (Ahmad Yaghi)',
    channel: 'تعلم الإنجليزية مع أحمد ياغي',
    category: 'foundation',
    descriptionAr:
      'الفيديو الضخم الكامل (~١٠٣ ساعات و٤٤ دقيقة) مقسم هنا إلى مقاطع عملية (٢٣–٦٠ دقيقة) مبنية على الفهرس الزمني الحقيقي للفيديو، مع إمكانية تحديد دقيقة البداية والنهاية بحرية.',
    whyRecommendedAr:
      'مسار اختياري ممتاز للتأسيس طويل المدى بعد المقابلة أو لسد ثغرة محددة (مثل التحدث A1/A2 أو ١٠٠٠ جملة يومية) عبر اختيار مقطع زمني واحد دون تشتيت خطة الـ ٧ أيام.',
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
    "descriptionAr": "مقطع قصير لتقييم مستواك الحالي قبل اختيار المقاطع الأنسب لك."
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
    "descriptionAr": "تعود على سرعة المتحدثين وفهم الأسئلة الشائعة بدون ترجمة حرفية."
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
    "descriptionAr": "تدريب عملي على نطق جمل التعريف بالنفس والعمل بطريقة تفاعلية."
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
    "descriptionAr": "تثبيت أهم الكلمات والأفعال المستخدمة يومياً في العمل والمقابلات."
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
    "descriptionAr": "انتقل من التقاط كلمة واحدة إلى فهم الفكرة العامة للسؤال."
  },
  {
    "id": "ay-speaking-a2",
    "index": 7,
    "titleAr": "التحدث A2: سرد الخبرات والروتين (55 دقيقة)",
    "titleEn": "Speaking Practice A2",
    "startSec": 98135,
    "endSec": 101435,
    "estMinutes": 55,
    "focusTagAr": "تحدث A2",
    "descriptionAr": "مهم للحديث عن مهامك السابقة وما تفعله في يوم العمل."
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
    "descriptionAr": "فهم ترتيب الفاعل والفعل والمفعول والظروف لتجنب الأخطاء أثناء التوتر."
  },
  {
    "id": "ay-speaking-b1",
    "index": 9,
    "titleAr": "التحدث B1: إجابات متماسكة وثقة أكبر (55 دقيقة)",
    "titleEn": "Speaking Practice B1",
    "startSec": 143123,
    "endSec": 146423,
    "estMinutes": 55,
    "focusTagAr": "تحدث B1",
    "descriptionAr": "رفع مستوى الإجابة من جمل قصيرة إلى فقرات واضحة ومنظمة."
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
    "descriptionAr": "حفظ تراكيب جاهزة تساعدك على الاستجابة الفورية في المحادثة."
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
    "titleAr": "التحدث B2: صياغة احترافية للمقابلات المتقدمة (55 دقيقة)",
    "titleEn": "Speaking Practice B2",
    "startSec": 355088,
    "endSec": 358388,
    "estMinutes": 55,
    "focusTagAr": "تحدث B2",
    "descriptionAr": "مقطع متقدم لتحسين جودة التعبير والمفردات المهنية إن أردت التحدي."
  }
],
    dayHint: 5,
    slotHint: 'evening2',
    priority: 'normal',
    interviewTypes: ['job', 'visa', 'university', 'general'],
    linkedQuizId: 'quiz-ahmad-yaghi-checkpoint',
    tags: ['100 ساعة', 'أحمد ياغي', 'اختياري', 'مقاطع زمنية'],
  },
  {
    id: 'res-murad-l2-full',
    kind: 'playlist',
    track: 'optional',
    titleAr: 'كورس مراد المستوى الثاني الكامل (٤٠ حلقة) — البدء من الحلقة ٣',
    titleEn: 'Murad English Level 2 Full Sequential Playlist (40 Episodes)',
    channel: 'تعلم الانجليزية مع مراد English Language',
    category: 'foundation',
    descriptionAr:
      'القائمة الكاملة للمستوى الثاني مع مراد (٤٠ حلقة كاملة محققة بالترتيب). مضبوطة لتبدأ من الحلقة ٣ (T4N1GC58hlM) حيث توقفت، مع تحكم كامل بحد البداية والنهاية.',
    whyRecommendedAr:
      'إذا كنت تفضل المتابعة المتسلسلة لكل الحلقات من ٣ إلى ١٠ (أو أكثر) بدلاً من الاكتفاء بالحلقات المنتقاة، يمكنك تفعيل هذا المسار الاختياري.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1',
    playlistId: 'PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1',
    estMinutes: 132,
    episodes: MURAD_ALL_EPISODES,
    defaultRange: {
      startEpisode: 3,
      endEpisode: 10,
    },
    recommendedEpisodes: [3, 6, 10, 12, 14, 19, 20, 33],
    dayHint: 2,
    slotHint: 'evening2',
    priority: 'normal',
    interviewTypes: ['job', 'visa', 'university', 'general'],
    linkedQuizId: 'quiz-murad-l2-checkpoint',
    tags: ['مراد', 'المستوى الثاني', 'اختياري', '٤٠ حلقة'],
  },
  {
    id: 'res-zamerican-conversation',
    kind: 'playlist',
    track: 'optional',
    titleAr: 'كورس المحادثة المستوى الأول (ZAmericanEnglish) — المطار والسفر (٩ حلقات)',
    titleEn: 'ZAmericanEnglish Conversation Level 1 (Airport & Travel — 9 Episodes)',
    channel: 'zAmericanEnglish',
    category: 'conversation',
    descriptionAr:
      'سلسلة المحادثة العملية للمبتدئين (٩ حلقات تبدأ بمحادثة المطار 82a1udwePtk ثم الطائرة وضابط الجوازات والاستقبال والتسوق). مفيدة جداً لمقابلات السفر والتأشيرة والانطلاق بالكلام.',
    whyRecommendedAr:
      'موضوعاتها تركز على السفر والمطار والتسوق وليس مقابلات العمل مباشرة، لذا وضعناها كمسار اختياري متاح بضغطة زر (وممتاز إذا كانت مقابلتك مقابلة سفارة/تأشيرة).',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLp22-4PivYmKp2aC7PI7K0POsf812xLBN',
    playlistId: 'PLp22-4PivYmKp2aC7PI7K0POsf812xLBN',
    estMinutes: 71,
    episodes: ZAMERICAN_CONVERSATION_EPISODES,
    defaultRange: {
      startEpisode: 1,
      endEpisode: 5,
    },
    recommendedEpisodes: [1, 2, 3],
    dayHint: 4,
    slotHint: 'evening2',
    priority: 'normal',
    interviewTypes: ['visa', 'general'],
    linkedQuizId: 'quiz-zamerican-conversation-travel',
    tags: ['ZAmericanEnglish', 'المطار', 'محادثة', 'تأشيرة', 'اختياري'],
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
    selectedEpisodes: [3, 6, 10, 12, 14, 19, 20, 33],
  },
  'res-zamerican-listening': {
    startEpisode: 1,
    endEpisode: 6,
  },
  'res-murad-l2-full': {
    startEpisode: 3,
    endEpisode: 10,
  },
  'res-zamerican-conversation': {
    startEpisode: 1,
    endEpisode: 5,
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

export const DEFAULT_USER_SETTINGS: UserSettings = {
  startDate: '2026-11-28',
  interviewDate: '2026-12-05',
  currentDate: '2026-11-27',
  interviewType: 'job',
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
};

export const SLOT_METADATA: Record<
  TimeSlot,
  { labelAr: string; subtitleAr: string; defaultMinutes: number; timeWindowAr: string }
> = {
  morning1: {
    labelAr: 'الصباح ١',
    subtitleAr: 'الاستيعاب المركّز وحل عقدة القواعد',
    defaultMinutes: 105,
    timeWindowAr: '٠٩:٠٠ – ١٠:٤٥ صباحاً',
  },
  morning2: {
    labelAr: 'الصباح ٢',
    subtitleAr: 'فيديو المهارة وبناء مسودة إجاباتك',
    defaultMinutes: 105,
    timeWindowAr: '١١:٠٠ – ١٢:٤٥ ظهراً',
  },
  evening1: {
    labelAr: 'المساء ١',
    subtitleAr: 'التقليد الصوتي (Shadowing) والتدريب الشفهي',
    defaultMinutes: 105,
    timeWindowAr: '٠٥:٠٠ – ٠٦:٤٥ مساءً',
  },
  evening2: {
    labelAr: 'المساء ٢',
    subtitleAr: 'التثبيت العملي والاختبار التفاعلي اليومي',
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
    titleAr: 'اليوم ١ — فك الرهبة، خريطة الأسئلة، وإنقاذ الأزمنة وحروف الجر',
    goalAr: 'فهم بنية المقابلة كاملة وإصلاح أخطاء الأزمنة وحروف الجر الشائعة مثل good at و interested in.',
    focusBadgeAr: 'أساسيات وإنقاذ قواعد',
    quizId: 'quiz-day1-interview-foundations',
  },
  {
    dayIndex: 2,
    titleAr: 'اليوم ٢ — إتقان "Tell me about yourself" ونقاط القوة والضعف',
    goalAr: 'بناء تعريف شخصي احترافي من ٦٠ ثانية بمعادلة الحاضر-الماضي-المستقبل وتقديم نقطة ضعف بذكاء.',
    focusBadgeAr: 'التعريف الشخصي',
    quizId: 'quiz-day2-self-intro-strengths',
  },
  {
    dayIndex: 3,
    titleAr: 'اليوم ٣ — سرد الإنجازات بالماضي البسيط وأشهر ١٠ أسئلة مقابلة',
    goalAr: 'تحويل خبراتك السابقة إلى قصص قصيرة مقنعة بأفعال الماضي الصحيحة وبأسلوب STAR المبسط.',
    focusBadgeAr: 'قصص الإنجاز و Top 10',
    quizId: 'quiz-day3-past-storytelling-top10',
  },
  {
    dayIndex: 4,
    titleAr: 'اليوم ٤ — تدريب الأذن والتقليد الصوتي (Shadowing) لكسر التردد',
    goalAr: 'تدريب الأذن على سرعة الأسئلة وتدريب اللسان على التحدث بانسيابية دون توقفات طويلة.',
    focusBadgeAr: 'طلاقة واستماع',
    quizId: 'quiz-day4-shadowing-pronunciation',
  },
  {
    dayIndex: 5,
    titleAr: 'اليوم ٥ — إدارة الأسئلة المفاجئة وعبارات الطوارئ اللغوية',
    goalAr: 'تجهيز عبارات ذكية عندما لا تفهم سؤالاً أو تحتاج ثواني للتفكير، والإجابة بدبلوماسية عن الراتب والضغط.',
    focusBadgeAr: 'أسئلة مفاجئة وطوارئ',
    quizId: 'quiz-day5-surprise-questions',
  },
  {
    dayIndex: 6,
    titleAr: 'اليوم ٦ — المحاكاة الكاملة للمقابلة (Slow → B1 Mock Interview)',
    goalAr: 'خوض مقابلتين تجريبيتين كاملتين بصوت عالٍ مع تسجيل ومراجعة نقاط التحسين.',
    focusBadgeAr: 'محاكاة كاملة',
    quizId: 'quiz-day6-mock-interview-check',
  },
  {
    dayIndex: 7,
    titleAr: 'اليوم ٧ — التجهيز النهائي والبروفة الأخيرة قبل يوم المقابلة',
    goalAr: 'تلميع أقوى ٧ إجابات، تجهيز ٣ أسئلة تطرحها أنت على المحاور، وتهدئة الأعصاب للنوم المبكر.',
    focusBadgeAr: 'البروفة النهائية',
    quizId: 'quiz-day7-final-dress-rehearsal',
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
  interviewTypes?: InterviewType[];
}

export const PRACTICE_BLUEPRINT: PracticeBlueprintItem[] = [
  // Day 1
  {
    id: 'prac-d1-notes',
    dayIndex: 1,
    slot: 'morning1',
    titleAr: 'تدوين ٣٠ جملة وعبارة افتتاحية للمقابلة بصوت مسموع',
    titleEn: '30 Core Interview Phrases Drill',
    descriptionAr: 'اكتب وانطق ٣٠ جملة أساسية للترحيب والتعريف بالاسم والمهنة مع مراجعة good at / interested in / responsible for.',
    priority: 'critical',
    estMinutes: 75,
  },
  {
    id: 'prac-d1-tense-fix',
    dayIndex: 1,
    slot: 'morning2',
    titleAr: 'ورشة إصلاح الأخطاء المتكررة: I have vs I am وحروف الجر',
    titleEn: 'Grammar Rescue Workshop',
    descriptionAr: 'تدرب على ٢٠ جملة تصحح فيها أخطاء العرب الشائعة مثل سنوات الخبرة والعمل في شركة والتخرج في عام محدد.',
    priority: 'high',
    estMinutes: 75,
  },
  {
    id: 'prac-d1-speak-drill',
    dayIndex: 1,
    slot: 'evening1',
    titleAr: 'تدريب نطق مفردات طليق وبناء بطاقة الإجابات الأولية',
    titleEn: 'Vocabulary Out-Loud Flashcards',
    descriptionAr: 'كرر مفردات المقابلة بصوت واضح وسجل لنفسك ٣ جمل تعريفية بسيطة.',
    priority: 'high',
    estMinutes: 60,
  },
  // Day 2
  {
    id: 'prac-d2-intro-script',
    dayIndex: 2,
    slot: 'morning1',
    titleAr: 'كتابة وصقل إجابة "Tell me about yourself" بـ ٦ جمل ذهبية',
    titleEn: 'Draft Your 60-Second Self-Introduction',
    descriptionAr: 'اكتب مسودة من ٣ أجزاء (الحاضر، الماضي، المستقبل) واختصرها لتنطقها بطلاقة خلال ٦٠ ثانية.',
    priority: 'critical',
    estMinutes: 70,
  },
  {
    id: 'prac-d2-strength-weakness',
    dayIndex: 2,
    slot: 'morning2',
    titleAr: 'صياغة ٣ نقاط قوة بدليل + نقطة ضعف تتحول إلى تحسن',
    titleEn: 'Strengths & Diplomatic Weakness Builder',
    descriptionAr: 'جهز ٣ أمثلة عملية تثبت نقاط قوتك، واكتب صياغة ذكية لنقطة ضعف حقيقية مع خطة تطويرك لها.',
    priority: 'critical',
    estMinutes: 80,
  },
  {
    id: 'prac-d2-mirror-intro',
    dayIndex: 2,
    slot: 'evening1',
    titleAr: 'تمرين المرآة والتسجيل الصوتي: تكرار التقديم ١٠ مرات',
    titleEn: 'Mirror & Voice-Memo Self-Intro Drill',
    descriptionAr: 'سجّل صوتك ١٠ مرات دون قراءة من الورقة وراقب سرعة الكلام ووضوح مخارج الحروف.',
    priority: 'critical',
    estMinutes: 85,
  },
  {
    id: 'prac-d2-review',
    dayIndex: 2,
    slot: 'evening2',
    titleAr: 'مراجعة إجابات اليوم الثاني مع بطاقة المفردات الشخصية',
    titleEn: 'Personal Role Vocabulary Polish',
    descriptionAr: 'راجع ١٥ مصطلحاً مرتبطاً بتخصصك أو غرض سفرك/دراستك لتوظيفها في الغد.',
    priority: 'normal',
    estMinutes: 50,
  },
  // Day 3
  {
    id: 'prac-d3-past-verbs',
    dayIndex: 3,
    slot: 'morning1',
    titleAr: 'بنك أفعال الماضي للإنجازات (Led, Built, Solved, Improved)',
    titleEn: 'Past Simple Achievement Verbs Drill',
    descriptionAr: 'حفظ وتوظيف ٢٠ فعلاً ماضياً في جمل تصف مشاريعك أو مواقف نجاحك السابقة.',
    priority: 'critical',
    estMinutes: 75,
  },
  {
    id: 'prac-d3-star-stories',
    dayIndex: 3,
    slot: 'morning2',
    titleAr: 'بناء قصتين بأسلوب STAR (موقف، مهمة، إجراء، نتيجة)',
    titleEn: 'Two Short STAR Stories Workshop',
    descriptionAr: 'اكتب وتدرب على قصتين من ٥ جمل لكل قصة: واحدة عن حل مشكلة والأخرى عن العمل ضمن فريق.',
    priority: 'critical',
    estMinutes: 85,
  },
  {
    id: 'prac-d3-top10-outloud',
    dayIndex: 3,
    slot: 'evening1',
    titleAr: 'تدريب شفهي على الأسئلة ١ إلى ١٠ بدون توقف طويل',
    titleEn: 'Top 10 Q&A Rapid Speaking Sprint',
    descriptionAr: 'أجب على كل سؤال خلال ٣٠-٤٥ ثانية مع استخدام جمل الانتقال البسيطة.',
    priority: 'high',
    estMinutes: 85,
  },
  {
    id: 'prac-d3-why-us',
    dayIndex: 3,
    slot: 'evening2',
    titleAr: 'تجهيز إجابة: Why this company / Why should we hire you?',
    titleEn: 'Motivation & Fit Answer Polish',
    descriptionAr: 'اربط مهاراتك باحتياجات الجهة أو البرنامج الذي تتقدم له في ٤ جمل مقنعة.',
    priority: 'high',
    estMinutes: 55,
  },
  // Day 4
  {
    id: 'prac-d4-ear-dictation',
    dayIndex: 4,
    slot: 'morning1',
    titleAr: 'تدريب التقاط المعنى السريع دون ترجمة كلمة بكلمة',
    titleEn: 'Active Listening & Chunking Drill',
    descriptionAr: 'استمع لكل جملة مرة واحدة ثم لخص معناها بصوتك فوراً لتقليل التوتر عند سماع أسئلة غير متوقعة.',
    priority: 'high',
    estMinutes: 40,
  },
  {
    id: 'prac-d4-shadowing-rounds',
    dayIndex: 4,
    slot: 'morning2',
    titleAr: '٣ جولات تظليل صوتي (Shadowing) لرفع سلاسة اللسان',
    titleEn: '3-Round Fluency Shadowing Session',
    descriptionAr: 'الجولة الأولى بالنص، الثانية بدون نص، الثالثة بتسجيل صوتك ومقارنة النبرة والوقفات.',
    priority: 'critical',
    estMinutes: 85,
  },
  {
    id: 'prac-d4-marina-repeat',
    dayIndex: 4,
    slot: 'evening1',
    titleAr: 'تثبيت عبارات الانتقال والربط (Actually, For example, As a result)',
    titleEn: 'Interview Connectors & Rhythm Drill',
    descriptionAr: 'توظيف أدوات الربط الطبيعية لإعطاء نفسك وقتاً للتفكير دون صمت محرج.',
    priority: 'high',
    estMinutes: 70,
  },
  {
    id: 'prac-d4-pronunciation-fix',
    dayIndex: 4,
    slot: 'evening2',
    titleAr: 'مراجعة الكلمات التي تتعثر في نطقها من تخصصك',
    titleEn: 'Pronunciation Friction Repair',
    descriptionAr: 'اجمع أصعب ١٥ كلمة في سيرتك أو تخصصك وتدرب على نطقها في جمل كاملة.',
    priority: 'normal',
    estMinutes: 55,
  },
  // Day 5
  {
    id: 'prac-d5-emergency-phrases',
    dayIndex: 5,
    slot: 'morning1',
    titleAr: 'حفظ وتجربة ٨ عبارات إنقاذ للأسئلة الصعبة أو غير المفهومة',
    titleEn: 'Interview Emergency & Buy-Time Phrases',
    descriptionAr: 'تدرب على عبارات مثل: Could you please rephrase that? و That is an interesting question — let me organize my thoughts.',
    priority: 'critical',
    estMinutes: 65,
  },
  {
    id: 'prac-d5-tricky-questions',
    dayIndex: 5,
    slot: 'morning2',
    titleAr: 'معالجة الأسئلة الحساسة: الراتب، الفجوة الزمنية، والضغط',
    titleEn: 'Diplomatic Answers for Tricky Questions',
    descriptionAr: 'تجهيز إجابات مهذبة وواثقة للأسئلة المفاجئة دون تبرير سلبي أو توتر.',
    priority: 'critical',
    estMinutes: 90,
  },
  {
    id: 'prac-d5-reverse-questions',
    dayIndex: 5,
    slot: 'evening1',
    titleAr: 'إعداد ٤ أسئلة ذكية تسألها أنت للمحاور في النهاية',
    titleEn: 'Prepare 4 Smart Closing Questions',
    descriptionAr: 'تجهيز أسئلة تُظهر اهتمامك الجاد بالعمل أو المنحة في ختام المقابلة.',
    priority: 'high',
    estMinutes: 80,
  },
  {
    id: 'prac-d5-random-sprint',
    dayIndex: 5,
    slot: 'evening2',
    titleAr: 'تحدي الأسئلة العشوائية (مؤقت ٦٠ ثانية لكل سؤال)',
    titleEn: '60-Second Random Question Blitz',
    descriptionAr: 'اسحب ١٠ أسئلة بترتيب عشوائي وأجب عنها فوراً بدون تحضير مسبق.',
    priority: 'high',
    estMinutes: 55,
  },
  // Day 6
  {
    id: 'prac-d6-slow-roleplay',
    dayIndex: 6,
    slot: 'morning1',
    titleAr: 'إعادة تمثيل مقابلة Mia خطوة بخطوة بصوتك المسجل',
    titleEn: 'Guided Slow-to-Steady Roleplay',
    descriptionAr: 'أوقف الفيديو بعد كل سؤال وأجب بصوتك في ٤٥ ثانية ثم استمع لنفسك وقارن الوضوح.',
    priority: 'critical',
    estMinutes: 85,
  },
  {
    id: 'prac-d6-self-critique',
    dayIndex: 6,
    slot: 'morning2',
    titleAr: 'تشخيص التسجيلات الصوتية وإصلاح نقاط التردد',
    titleEn: 'Self-Recording Audit & Repair',
    descriptionAr: 'لاحظ المواضع التي تكرر فيها نفس الكلمة أو يتغير الزمن وحسّنها مباشرة.',
    priority: 'high',
    estMinutes: 90,
  },
  {
    id: 'prac-d6-full-mock',
    dayIndex: 6,
    slot: 'evening1',
    titleAr: 'جولة محاكاة كاملة من ١٥ دقيقة بدون توقف (بملابس رسمية)',
    titleEn: 'Full 15-Minute Dress-Code Mock Interview',
    descriptionAr: 'اجلس أمام الكاميرا أو المرآة وخض مقابلة كاملة من الترحيب وحتى الوداع بدون مسودة أمامك.',
    priority: 'critical',
    estMinutes: 75,
  },
  {
    id: 'prac-d6-camera-posture',
    dayIndex: 6,
    slot: 'evening2',
    titleAr: 'اختبار الكاميرا والإضاءة والتواصل البصري ولغة الجسد',
    titleEn: 'Body Language & Camera Check',
    descriptionAr: 'اضبط مستوى النظر والابتسامة الهادئة وسرعة التنفس قبل الإجابات.',
    priority: 'normal',
    estMinutes: 55,
  },
  // Day 7
  {
    id: 'prac-d7-golden-seven',
    dayIndex: 7,
    slot: 'morning1',
    titleAr: 'مراجعة أقوى ٧ إجابات في بطاقة التلخيص السريعة',
    titleEn: 'Golden 7 Answers Flash Review',
    descriptionAr: 'مراجعة هادئة لأهم ٧ أسئلة دون حشو قواعد جديدة أو إرهاق ذهني.',
    priority: 'critical',
    estMinutes: 90,
  },
  {
    id: 'prac-d7-final-mock',
    dayIndex: 7,
    slot: 'morning2',
    titleAr: 'البروفة الشفهية النهائية بنبرة واثقة وهادئة',
    titleEn: 'Final Calm Oral Dress Rehearsal',
    descriptionAr: 'تجربة هادئة واحدة كاملة بتركيز على الوضوح والهدوء لا على الكمال اللغوي.',
    priority: 'critical',
    estMinutes: 95,
  },
  {
    id: 'prac-d7-checklist',
    dayIndex: 7,
    slot: 'evening1',
    titleAr: 'تجهيز السيرة الذاتية، الملاحظات الورقية، وعبارات البدء',
    titleEn: 'Logistics & Cue-Card Preparation',
    descriptionAr: 'رتب بطاقة نقاط مفتاحية من كلمات فقط (لا جمل طويلة) وتأكد من جاهزية المكان والإنترنت أو الطريق.',
    priority: 'high',
    estMinutes: 85,
  },
  {
    id: 'prac-d7-cool-down',
    dayIndex: 7,
    slot: 'evening2',
    titleAr: 'مراجعة ختامية لطيفة وراحة ذهنية قبل يوم المقابلة',
    titleEn: 'Confidence Cool-Down & Early Rest',
    descriptionAr: 'استمع لمقطع ثقة هادئ لمدة ١٠ دقائق ثم أغلق الدروس لتضمن ذهناً صافياً غداً.',
    priority: 'normal',
    estMinutes: 60,
  },
];

export const RECOMMENDED_PLAN_RATIONALE = {
  headlineAr: 'لماذا الخطة الذهبية الموصى بها أفضل لك من البدء بكورس الـ ١٠٠ ساعة أو دروس المطار؟',
  summaryAr:
    'عندما تفصلك أيام معدودة عن المقابلة، النجاح لا يأتي من حفظ آلاف الكلمات العامة، بل من إتقان ٢٥ سؤالاً ومهارة تتكرر في ٩٠٪ من المقابلات مع تدريب الأذن واللسان عليها يومياً.',
  pointsAr: [
    {
      titleAr: 'التركيز على أسئلة المقابلة الحقيقية أولاً',
      detailAr:
        'فيديوهات Vanessa و Lucy و BBC و English Clinic و Mia تعطيك قوالب إجابة فورية لـ "Tell me about yourself" ونقاط القوة والضعف وقصص الماضي، وهي ما تُقيّم عليه فعلياً في المقابلة.',
    },
    {
      titleAr: 'أخذ الخلاصة فقط من مراد و ZAmericanEnglish',
      detailAr:
        'بدلاً من قضاء ساعات في محادثات المطار أو ٤٠ حلقة متسلسلة، نأخذ من مراد الـ ٨ حلقات الأعلى تأثيراً (بدءاً من الحلقة ٣ التي توقفت عندها) ومن ZAmericanEnglish أول ٦ حلقات لتقوية الاستماع.',
    },
    {
      titleAr: 'مصادرك الثلاثة محفوظة وقابلة للتخصيص بالكامل',
      detailAr:
        'فيديو الـ ١٠٠ ساعة لأحمد ياغي مقسّم إلى ١٢ مقطعاً زمنياً، وقائمة مراد الكاملة (٤٠ حلقة)، وكورس المحادثة (٩ حلقات) كلها متاحة في مكتبة الموارد والإعدادات لتفعيلها أو ضبط حدود حلقاتها في أي وقت.',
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
