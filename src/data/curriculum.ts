import { DEFAULT_AI_TUTOR_SETTINGS } from '@/data/aiProviders';
import type {
  CefrLevel,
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
 * Hossam's Personal English Learning Academy Curriculum (A0 -> A1 -> A2 -> B1 -> B2 -> C1).
 * Starts strictly FROM ZERO (A0: English Alphabet A-Z, Letter Sounds, Numbers, First Greetings,
 * Pronouns & Verb to Be) and builds smoothly across 28 days using 100% live-verified YouTube
 * courses & playlists (ZAmericanEnglish, Taleek, Rachel's English, Murad L2 from Ep 3,
 * BBC Tim's Pronunciation Workshop, BBC 6 Minute English, Cozy Chat, Vanessa, Ahmad Yaghi 100h).
 */

// Verified YouTube Playlist: ZAmericanEnglish From Zero Level 1 (PLp22-4PivYmIFAnru_L7fnMhSV5YffLTZ)
export const ZAMERICAN_FROM_ZERO_EPISODES: PlaylistEpisode[] = [
  {
    index: 1,
    videoId: '77IK9T45kiU',
    title: 'تعلم اللغة الإنجليزية من الصفر للمبتدئين بأفضل طريقة من أكبر قناة في العالم',
    titleAr: 'الحلقة ١: الانطلاقة من الصفر (كيف تبدأ وتنطق الحروف والكلمات الأولى)',
    estMinutes: 9,
    isHighYield: true,
    url: 'https://www.youtube.com/watch?v=77IK9T45kiU&list=PLp22-4PivYmIFAnru_L7fnMhSV5YffLTZ&index=1',
  },
  {
    index: 2,
    videoId: 'AZZCsweJaiw',
    title: 'كورس شامل لتعلم اللغة الانجليزية من الصفر للمبتدئين : تعلم الوظائف باللغة الإنجليزية : الحلقة 2',
    estMinutes: 8,
    url: 'https://www.youtube.com/watch?v=AZZCsweJaiw&list=PLp22-4PivYmIFAnru_L7fnMhSV5YffLTZ&index=2',
  },
  {
    index: 3,
    videoId: 'S_deJPyvtfo',
    title: 'كورس شامل لتعلم اللغة الانجليزية من الصفر للمبتدئين كلمات عن العائلة : الحلقة 3',
    titleAr: 'الحلقة ٣: كلمات العائلة والتعريف بالأقارب',
    estMinutes: 12,
    isHighYield: true,
    url: 'https://www.youtube.com/watch?v=S_deJPyvtfo&list=PLp22-4PivYmIFAnru_L7fnMhSV5YffLTZ&index=3',
  },
  {
    index: 4,
    videoId: 'm8VUaW1b_z8',
    title: 'كورس شامل لتعلم اللغة الانجليزية من الصفر للمبتدئين: كلمات المنزل والفصل : الحلقة 4',
    titleAr: 'الحلقة ٤: كلمات المنزل والأدوات اليومية',
    estMinutes: 11,
    isHighYield: true,
    url: 'https://www.youtube.com/watch?v=m8VUaW1b_z8&list=PLp22-4PivYmIFAnru_L7fnMhSV5YffLTZ&index=4',
  },
  {
    index: 5,
    videoId: 'gBhK2m_CdQc',
    title: 'كورس شامل لتعلم اللغة الانجليزية من الصفر للمبتدئين : تكملة كلمات الوظائف : الحلقة 5',
    estMinutes: 12,
    url: 'https://www.youtube.com/watch?v=gBhK2m_CdQc&list=PLp22-4PivYmIFAnru_L7fnMhSV5YffLTZ&index=5',
  },
  {
    index: 6,
    videoId: 'Th9S81mblxo',
    title: 'تعلم اللغة الإنجليزية للمبتدئين : الدرس السادس : مفردات عن الحيوانات',
    estMinutes: 8,
    url: 'https://www.youtube.com/watch?v=Th9S81mblxo&list=PLp22-4PivYmIFAnru_L7fnMhSV5YffLTZ&index=6',
  },
  {
    index: 7,
    videoId: 'gZBAXCRrl_U',
    title: 'تعلم الصفات المضادة في اللغة الإنجليزية : كورس تعلم اللغة الانجليزية للمبتدئين من الصفر : ٧',
    titleAr: 'الحلقة ٧: الصفات الأساسية وعكسها (big/small, hot/cold)',
    estMinutes: 17,
    isHighYield: true,
    url: 'https://www.youtube.com/watch?v=gZBAXCRrl_U&list=PLp22-4PivYmIFAnru_L7fnMhSV5YffLTZ&index=7',
  },
  {
    index: 8,
    videoId: '63Riw1SEDPk',
    title: 'تعلم كلمات إنجليزية عن الخضروات : كورس شامل لتعلم الانجليزي من الصفر : ٨',
    estMinutes: 11,
    url: 'https://www.youtube.com/watch?v=63Riw1SEDPk&list=PLp22-4PivYmIFAnru_L7fnMhSV5YffLTZ&index=8',
  },
  {
    index: 9,
    videoId: 'pI3CrFMsduY',
    title: 'تعلم الأرقام الإنجليزية : كورس تعليم اللغة الإنجليزية للمبتدئين من الصفر : ٩',
    titleAr: 'الحلقة ٩: الأرقام الإنجليزية من 0 حتى المئة ونطقها الصحيح',
    estMinutes: 14,
    isHighYield: true,
    url: 'https://www.youtube.com/watch?v=pI3CrFMsduY&list=PLp22-4PivYmIFAnru_L7fnMhSV5YffLTZ&index=9',
  },
  {
    index: 10,
    videoId: 'q_bAo_n0pDU',
    title: 'كلمات انجليزية عن الوقت : كورس تعلم اللغة الانجليزية من الصفر: ١٠',
    titleAr: 'الحلقة ١٠: التعبير عن الوقت والساعة واليوم',
    estMinutes: 14,
    isHighYield: true,
    url: 'https://www.youtube.com/watch?v=q_bAo_n0pDU&list=PLp22-4PivYmIFAnru_L7fnMhSV5YffLTZ&index=10',
  },
  {
    index: 11,
    videoId: 'HIz-rb0lMAY',
    title: 'تعلم كلمات انجليزية عن التاريخ : كورس تعليم اللغة الانجليزية للمبتدئين من الصفر : ١١',
    estMinutes: 13,
    url: 'https://www.youtube.com/watch?v=HIz-rb0lMAY&list=PLp22-4PivYmIFAnru_L7fnMhSV5YffLTZ&index=11',
  },
  {
    index: 12,
    videoId: 'QQ66VKPsAag',
    title: 'تعلم كلمات انجليزية عن الرياضة : كورس تعلم اللغة الإنجليزية للمبتدئين كامل مجانا : ١٢',
    estMinutes: 12,
    url: 'https://www.youtube.com/watch?v=QQ66VKPsAag&list=PLp22-4PivYmIFAnru_L7fnMhSV5YffLTZ&index=12',
  },
  {
    index: 13,
    videoId: 'LBdAxKWOz1c',
    title: 'كلمات عن أجزاء الجسم باللغة الإنجليزية : كورس تعليم اللغة الإنجليزية للمبتدئين مجانا : ١٣',
    estMinutes: 15,
    url: 'https://www.youtube.com/watch?v=LBdAxKWOz1c&list=PLp22-4PivYmIFAnru_L7fnMhSV5YffLTZ&index=13',
  },
  {
    index: 14,
    videoId: 'pqGg9MiP2ic',
    title: 'كورس شامل لتعلم اللغة الانجليزية من الصفر للمبتدئين كورس كامل من البداية الى الاحتراف : الحلقة 14',
    estMinutes: 12,
    url: 'https://www.youtube.com/watch?v=pqGg9MiP2ic&list=PLp22-4PivYmIFAnru_L7fnMhSV5YffLTZ&index=14',
  },
  {
    index: 15,
    videoId: 'vLUn6_FMw3w',
    title: 'كورس شامل لتعلم اللغة الانجليزية من الصفر للمبتدئين كورس كامل من البداية الى الاحتراف : الحلقة 15',
    estMinutes: 12,
    url: 'https://www.youtube.com/watch?v=vLUn6_FMw3w&list=PLp22-4PivYmIFAnru_L7fnMhSV5YffLTZ&index=15',
  },
];

// Verified YouTube Playlist: ZAmericanEnglish Reading Level 1 (PLp22-4PivYmI4PahZ0eyFjcihT7_VAs79)
export const ZAMERICAN_READING_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: '69aLCcVsrnw', title: 'قصص انجليزية قصيرة : كورس قراءة اللغة الانجليزية 1', estMinutes: 14, isHighYield: true, url: 'https://www.youtube.com/watch?v=69aLCcVsrnw&list=PLp22-4PivYmI4PahZ0eyFjcihT7_VAs79&index=1' },
  { index: 2, videoId: '_44mTsUG-b0', title: 'قصص انجليزية قصيرة : كورس قراءة اللغة الانجليزية 2', estMinutes: 13, isHighYield: true, url: 'https://www.youtube.com/watch?v=_44mTsUG-b0&list=PLp22-4PivYmI4PahZ0eyFjcihT7_VAs79&index=2' },
  { index: 3, videoId: 're_t-HmysYo', title: 'قصص انجليزية قصيرة : كورس قراءة اللغة الانجليزية 3', estMinutes: 13, isHighYield: true, url: 'https://www.youtube.com/watch?v=re_t-HmysYo&list=PLp22-4PivYmI4PahZ0eyFjcihT7_VAs79&index=3' },
  { index: 4, videoId: 'eN2jB_PtLS4', title: 'قصص انجليزية قصيرة : كورس قراءة اللغة الانجليزية 4', estMinutes: 12, isHighYield: true, url: 'https://www.youtube.com/watch?v=eN2jB_PtLS4&list=PLp22-4PivYmI4PahZ0eyFjcihT7_VAs79&index=4' },
  { index: 5, videoId: 'I2STyfx9jb0', title: 'قصص انجليزية قصيرة : كورس قراءة اللغة الانجليزية 5', estMinutes: 10, url: 'https://www.youtube.com/watch?v=I2STyfx9jb0&list=PLp22-4PivYmI4PahZ0eyFjcihT7_VAs79&index=5' },
  { index: 6, videoId: 'c8-DFcA2_r0', title: 'قصص انجليزية قصيرة : كورس قراءة اللغة الانجليزية 6', estMinutes: 12, url: 'https://www.youtube.com/watch?v=c8-DFcA2_r0&list=PLp22-4PivYmI4PahZ0eyFjcihT7_VAs79&index=6' },
  { index: 7, videoId: 'U0IUBBvtm8A', title: 'قصص انجليزية قصيرة : كورس قراءة اللغة الانجليزية 7', estMinutes: 12, url: 'https://www.youtube.com/watch?v=U0IUBBvtm8A&list=PLp22-4PivYmI4PahZ0eyFjcihT7_VAs79&index=7' },
  { index: 8, videoId: 'XYK6ZqJdoos', title: 'قصص انجليزية قصيرة : كورس قراءة اللغة الانجليزية 8', estMinutes: 14, url: 'https://www.youtube.com/watch?v=XYK6ZqJdoos&list=PLp22-4PivYmI4PahZ0eyFjcihT7_VAs79&index=8' },
  { index: 9, videoId: 'kC0u-nh3W-w', title: 'قصص انجليزية قصيرة : كورس قراءة اللغة الانجليزية 9', estMinutes: 18, url: 'https://www.youtube.com/watch?v=kC0u-nh3W-w&list=PLp22-4PivYmI4PahZ0eyFjcihT7_VAs79&index=9' },
  { index: 10, videoId: 'pUOqVHUPcMU', title: 'قصص انجليزية قصيرة : كورس قراءة اللغة الانجليزية 10', estMinutes: 13, url: 'https://www.youtube.com/watch?v=pUOqVHUPcMU&list=PLp22-4PivYmI4PahZ0eyFjcihT7_VAs79&index=10' },
  { index: 11, videoId: '4eS0uJpzqTY', title: 'قصص انجليزية قصيرة : كورس قراءة اللغة الانجليزية 11', estMinutes: 12, url: 'https://www.youtube.com/watch?v=4eS0uJpzqTY&list=PLp22-4PivYmI4PahZ0eyFjcihT7_VAs79&index=11' },
  { index: 12, videoId: 'AWji0pq48dU', title: 'قصص انجليزية قصيرة : كورس قراءة اللغة الانجليزية 12', estMinutes: 11, url: 'https://www.youtube.com/watch?v=AWji0pq48dU&list=PLp22-4PivYmI4PahZ0eyFjcihT7_VAs79&index=12' },
  { index: 13, videoId: 'VKGfhTvi7Rk', title: 'قصص انجليزية قصيرة : كورس قراءة اللغة الانجليزية 13', estMinutes: 12, url: 'https://www.youtube.com/watch?v=VKGfhTvi7Rk&list=PLp22-4PivYmI4PahZ0eyFjcihT7_VAs79&index=13' },
  { index: 14, videoId: '1YfWceaipe4', title: 'قصص انجليزية قصيرة : كورس قراءة اللغة الانجليزية 14', estMinutes: 13, url: 'https://www.youtube.com/watch?v=1YfWceaipe4&list=PLp22-4PivYmI4PahZ0eyFjcihT7_VAs79&index=14' },
  { index: 15, videoId: '1cM6cQAZ2BE', title: 'قصص انجليزية قصيرة : كورس قراءة اللغة الانجليزية 15', estMinutes: 18, url: 'https://www.youtube.com/watch?v=1cM6cQAZ2BE&list=PLp22-4PivYmI4PahZ0eyFjcihT7_VAs79&index=15' },
];

// Verified YouTube Playlist: Taleek A0/A1 Interactive Foundations (PLhS8ZKlYBoc4lHm4aWCP5X6Qd33v0xiYe)
export const TALEEK_A1_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: 'QUoGh3DXMiY', title: 'تعلم اللغة الانجليزية للمبتدئين من الصفر - الحروف التي تنطق خطأ', estMinutes: 7, isHighYield: true, url: 'https://www.youtube.com/watch?v=QUoGh3DXMiY&list=PLhS8ZKlYBoc4lHm4aWCP5X6Qd33v0xiYe&index=1' },
  { index: 2, videoId: '_x976ZEyV2M', title: 'تعلم اللغة الانجليزية للمبتدئين من الصفر - دمج الحروف', estMinutes: 10, isHighYield: true, url: 'https://www.youtube.com/watch?v=_x976ZEyV2M&list=PLhS8ZKlYBoc4lHm4aWCP5X6Qd33v0xiYe&index=2' },
  { index: 3, videoId: 'WphRsyDEJB8', title: 'تعلم اللغة الانجليزية للمبتدئين من الصفر بطريقة تفاعلية', estMinutes: 5, url: 'https://www.youtube.com/watch?v=WphRsyDEJB8&list=PLhS8ZKlYBoc4lHm4aWCP5X6Qd33v0xiYe&index=3' },
  { index: 4, videoId: 'QPZXykVAhUI', title: 'تعلم اللغة الانجليزية من الصفر للمبتدئين - النفي بطريقة تفاعلية', estMinutes: 7, url: 'https://www.youtube.com/watch?v=QPZXykVAhUI&list=PLhS8ZKlYBoc4lHm4aWCP5X6Qd33v0xiYe&index=4' },
  { index: 5, videoId: 'GAh_afFjZmM', title: 'تعلم اللغة الانجليزية من الصفر للمبتدئين - استعمال a an بطريقة تفاعلية', estMinutes: 8, isHighYield: true, url: 'https://www.youtube.com/watch?v=GAh_afFjZmM&list=PLhS8ZKlYBoc4lHm4aWCP5X6Qd33v0xiYe&index=5' },
  { index: 6, videoId: 'NOGVlxhjldc', title: 'اسماء الاشارة في اللغة الانجليزية للقريب والبعيد - تعلم الانجليزية من الصفر للمبتدئين', estMinutes: 7, isHighYield: true, url: 'https://www.youtube.com/watch?v=NOGVlxhjldc&list=PLhS8ZKlYBoc4lHm4aWCP5X6Qd33v0xiYe&index=6' },
  { index: 7, videoId: 'Kle9gQNlKtQ', title: 'اختبار اللغة الانجليزية للمبتدئين - اللغة في العقل الباطن', estMinutes: 3, url: 'https://www.youtube.com/watch?v=Kle9gQNlKtQ&list=PLhS8ZKlYBoc4lHm4aWCP5X6Qd33v0xiYe&index=7' },
  { index: 8, videoId: '2pRs3o-EDZs', title: 'الضمائر في اللغة الانجليزية كورس تعلم اللغة الانجليزية من الصفر للمبتدئين', estMinutes: 8, isHighYield: true, url: 'https://www.youtube.com/watch?v=2pRs3o-EDZs&list=PLhS8ZKlYBoc4lHm4aWCP5X6Qd33v0xiYe&index=8' },
  { index: 9, videoId: '3PASFynnkmI', title: 'تعلم اللغة الانجليزية للمبتدئين بشكل تفاعلي : قاعدة الفعل يمتلك مفرد و جمع', estMinutes: 11, url: 'https://www.youtube.com/watch?v=3PASFynnkmI&list=PLhS8ZKlYBoc4lHm4aWCP5X6Qd33v0xiYe&index=9' },
  { index: 10, videoId: '_WeMCvuMrP0', title: 'اداة التعريف في اللغة الانجليزية : كورس تعلم اللغة الانجليزية للمبتدئين من الصفر', estMinutes: 10, url: 'https://www.youtube.com/watch?v=_WeMCvuMrP0&list=PLhS8ZKlYBoc4lHm4aWCP5X6Qd33v0xiYe&index=10' },
  { index: 11, videoId: '6UH0yl3Wnas', title: 'ضمائر الملكية في اللغة الانجليزية : كورس تعلم اللغة الانجليزية من الصفر للمبتدئين', estMinutes: 8, url: 'https://www.youtube.com/watch?v=6UH0yl3Wnas&list=PLhS8ZKlYBoc4lHm4aWCP5X6Qd33v0xiYe&index=11' },
  { index: 12, videoId: 'PvOkASuNII8', title: 'ضمائر الملكية في اللغة الإنجليزية', estMinutes: 9, url: 'https://www.youtube.com/watch?v=PvOkASuNII8&list=PLhS8ZKlYBoc4lHm4aWCP5X6Qd33v0xiYe&index=12' },
  { index: 13, videoId: 'inopBytLt9U', title: 'التحدث عن الجمع في اللغة الإنجليزية : الفرق بين is - are', estMinutes: 9, url: 'https://www.youtube.com/watch?v=inopBytLt9U&list=PLhS8ZKlYBoc4lHm4aWCP5X6Qd33v0xiYe&index=13' },
  { index: 14, videoId: 'q-UWTTeYd80', title: 'استخدام verb to be لوصف الاشياء في اللغة الانجليزي', estMinutes: 10, isHighYield: true, url: 'https://www.youtube.com/watch?v=q-UWTTeYd80&list=PLhS8ZKlYBoc4lHm4aWCP5X6Qd33v0xiYe&index=14' },
  { index: 15, videoId: 'XDShdgkKwJI', title: 'السؤال بـ what و where في اللغة الانجليزية : كورس تعلم اللغة الانجليزية من الصفر للمبتدئين', estMinutes: 9, url: 'https://www.youtube.com/watch?v=XDShdgkKwJI&list=PLhS8ZKlYBoc4lHm4aWCP5X6Qd33v0xiYe&index=15' },
];

// Verified YouTube Playlist: Murad Level 1 From Zero (PLWXso7v6nBWstedGsFnY3Ndkiqnmqp5vJ)
export const MURAD_L1_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: 'oKcPmH_6y14', title: 'كورس شامل كامل من الصفر للمبتدئين — المستوى الأول (الحلقة ١)', estMinutes: 2, url: 'https://www.youtube.com/watch?v=oKcPmH_6y14&list=PLWXso7v6nBWstedGsFnY3Ndkiqnmqp5vJ&index=1' },
  { index: 2, videoId: 'rcoc95ShyqM', title: 'كورس شامل كامل من الصفر للمبتدئين — المستوى الأول (الحلقة ٢)', estMinutes: 12, url: 'https://www.youtube.com/watch?v=rcoc95ShyqM&list=PLWXso7v6nBWstedGsFnY3Ndkiqnmqp5vJ&index=2' },
  { index: 3, videoId: 'LTyifils6iE', title: 'كورس شامل كامل من الصفر للمبتدئين لتعلم الانجليزية (الحروف) — الحلقة ٣', estMinutes: 42, isHighYield: true, url: 'https://www.youtube.com/watch?v=LTyifils6iE&list=PLWXso7v6nBWstedGsFnY3Ndkiqnmqp5vJ&index=3' },
  { index: 4, videoId: '3bUxWWLIstw', title: 'كورس شامل كامل من الصفر للمبتدئين (الكلمات) — الحلقة ٤', estMinutes: 22, url: 'https://www.youtube.com/watch?v=3bUxWWLIstw&list=PLWXso7v6nBWstedGsFnY3Ndkiqnmqp5vJ&index=4' },
  { index: 5, videoId: '7BemzZY4Zas', title: 'كورس شامل كامل من الصفر للمبتدئين (النطق للمبتدئين) — الحلقة ٥', estMinutes: 15, isHighYield: true, url: 'https://www.youtube.com/watch?v=7BemzZY4Zas&list=PLWXso7v6nBWstedGsFnY3Ndkiqnmqp5vJ&index=5' },
  { index: 6, videoId: 'Fgyyti0DNag', title: 'كورس شامل كامل من الصفر للمبتدئين (كتابة الحروف) — الحلقة ٦', estMinutes: 13, url: 'https://www.youtube.com/watch?v=Fgyyti0DNag&list=PLWXso7v6nBWstedGsFnY3Ndkiqnmqp5vJ&index=6' },
  { index: 7, videoId: 'O-D3j6OsYK4', title: 'الأيام والشهور والفصول — المستوى الأول (الحلقة ٧)', estMinutes: 9, url: 'https://www.youtube.com/watch?v=O-D3j6OsYK4&list=PLWXso7v6nBWstedGsFnY3Ndkiqnmqp5vJ&index=7' },
  { index: 8, videoId: '7yhqkloRbPY', title: 'جسم الإنسان — المستوى الأول (الحلقة ٨)', estMinutes: 8, url: 'https://www.youtube.com/watch?v=7yhqkloRbPY&list=PLWXso7v6nBWstedGsFnY3Ndkiqnmqp5vJ&index=8' },
  { index: 9, videoId: 'jMQLMmiyOls', title: 'أهم جمل المحادثة للمبتدئين — المستوى الأول (الحلقة ٩)', estMinutes: 14, isHighYield: true, url: 'https://www.youtube.com/watch?v=jMQLMmiyOls&list=PLWXso7v6nBWstedGsFnY3Ndkiqnmqp5vJ&index=9' },
  { index: 10, videoId: 'lO23Xf2a5kk', title: 'أسماء الإشارة (this / that / these / those) — الحلقة ١٠', estMinutes: 8, url: 'https://www.youtube.com/watch?v=lO23Xf2a5kk&list=PLWXso7v6nBWstedGsFnY3Ndkiqnmqp5vJ&index=10' },
  { index: 11, videoId: 'X6-NvlAPZ5o', title: 'الألوان بالإنجليزية — المستوى الأول (الحلقة ١١)', estMinutes: 5, isHighYield: true, url: 'https://www.youtube.com/watch?v=X6-NvlAPZ5o&list=PLWXso7v6nBWstedGsFnY3Ndkiqnmqp5vJ&index=11' },
  { index: 12, videoId: '5tu0Qz53c0U', title: 'الأرقام بالإنجليزية — المستوى الأول (الحلقة ١٢)', estMinutes: 7, isHighYield: true, url: 'https://www.youtube.com/watch?v=5tu0Qz53c0U&list=PLWXso7v6nBWstedGsFnY3Ndkiqnmqp5vJ&index=12' },
  { index: 13, videoId: 'sievS0zYBmI', title: 'تكوين الجملة الإنجليزية للمبتدئين — الحلقة ١٣', estMinutes: 16, url: 'https://www.youtube.com/watch?v=sievS0zYBmI&list=PLWXso7v6nBWstedGsFnY3Ndkiqnmqp5vJ&index=13' },
  { index: 14, videoId: '816gBTPveDQ', title: 'الأسئلة بالإنجليزية للمبتدئين — الحلقة ١٤', estMinutes: 10, url: 'https://www.youtube.com/watch?v=816gBTPveDQ&list=PLWXso7v6nBWstedGsFnY3Ndkiqnmqp5vJ&index=14' },
  { index: 15, videoId: 'pyLYsJtwhzk', title: 'أدوات النكرة (a / an) — المستوى الأول (الحلقة ١٥)', estMinutes: 21, url: 'https://www.youtube.com/watch?v=pyLYsJtwhzk&list=PLWXso7v6nBWstedGsFnY3Ndkiqnmqp5vJ&index=15' },
];

// Verified YouTube Playlist: ZAmericanEnglish Grammar L1 From Movies (PLp22-4PivYmLBmV2wctgqyyRlIs1MhmNr)
export const ZAMERICAN_GRAMMAR_L1_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: 'jXgOjgokSgI', title: 'الفرق بين a an في اللغة الانجليزية : قواعد اللغة الانجليزية كاملة من الأفلام', estMinutes: 15, isHighYield: true, url: 'https://www.youtube.com/watch?v=jXgOjgokSgI&list=PLp22-4PivYmLBmV2wctgqyyRlIs1MhmNr&index=1' },
  { index: 2, videoId: '8sB-clmlZTg', title: 'الفرق بين this that في اللغة الانجليزية : شرح قواعد الانجليزي من الافلام', estMinutes: 12, isHighYield: true, url: 'https://www.youtube.com/watch?v=8sB-clmlZTg&list=PLp22-4PivYmLBmV2wctgqyyRlIs1MhmNr&index=2' },
  { index: 3, videoId: '3N1X6GdlgXw', title: 'الفرق بين these those في اللغة الانجليزية : شرح القواعد من الافلام للمبتدئين', estMinutes: 13, url: 'https://www.youtube.com/watch?v=3N1X6GdlgXw&list=PLp22-4PivYmLBmV2wctgqyyRlIs1MhmNr&index=3' },
  { index: 4, videoId: 'EA77V_aLwM0', title: 'الفعل المساعد في اللغة الانجليزية شرح القواعد من الافلام للمبتدئين', estMinutes: 14, isHighYield: true, url: 'https://www.youtube.com/watch?v=EA77V_aLwM0&list=PLp22-4PivYmLBmV2wctgqyyRlIs1MhmNr&index=4' },
  { index: 5, videoId: 'PWtRRcO43Tc', title: 'تكوين السؤال في اللغة الانجليزية : شرح القواعد من الافلام للمبتدئين', estMinutes: 14, isHighYield: true, url: 'https://www.youtube.com/watch?v=PWtRRcO43Tc&list=PLp22-4PivYmLBmV2wctgqyyRlIs1MhmNr&index=5' },
  { index: 6, videoId: 'kVO-Ky6ecbU', title: 'تكوين السؤال بأداة استفهام في اللغة الإنجليزية : شرح القواعد من الأفلام للمبتدئين', estMinutes: 12, isHighYield: true, url: 'https://www.youtube.com/watch?v=kVO-Ky6ecbU&list=PLp22-4PivYmLBmV2wctgqyyRlIs1MhmNr&index=6' },
  { index: 7, videoId: '5ko1npmYzVE', title: 'الصفات في اللغة الإنجليزية من الأفلام : الحلقة ٧', estMinutes: 13, url: 'https://www.youtube.com/watch?v=5ko1npmYzVE&list=PLp22-4PivYmLBmV2wctgqyyRlIs1MhmNr&index=7' },
  { index: 8, videoId: 'nPy8H4ZLmCQ', title: 'الاسم المعدود وغير المعدود في اللغة الانجليزية — الحلقة 8', estMinutes: 14, url: 'https://www.youtube.com/watch?v=nPy8H4ZLmCQ&list=PLp22-4PivYmLBmV2wctgqyyRlIs1MhmNr&index=8' },
  { index: 9, videoId: 'nyP4uJEZPAI', title: 'الجمع في اللغة الإنجليزية (s / es / ies) — الحلقة 9', estMinutes: 13, url: 'https://www.youtube.com/watch?v=nyP4uJEZPAI&list=PLp22-4PivYmLBmV2wctgqyyRlIs1MhmNr&index=9' },
  { index: 10, videoId: 'METPqSbqeCc', title: 'شرح Many, Much, little, a lot of, some — الحلقة 10', estMinutes: 17, url: 'https://www.youtube.com/watch?v=METPqSbqeCc&list=PLp22-4PivYmLBmV2wctgqyyRlIs1MhmNr&index=10' },
  { index: 11, videoId: 'r-PvBZSimRU', title: 'صفات وضمائر الملكية في اللغة الانجليزية — الحلقة 11', estMinutes: 11, url: 'https://www.youtube.com/watch?v=r-PvBZSimRU&list=PLp22-4PivYmLBmV2wctgqyyRlIs1MhmNr&index=11' },
  { index: 12, videoId: 'f9TGKc_8Wfc', title: 'ضمائر المفعول به في اللغة الإنجليزية — الحلقة ١٢', estMinutes: 12, url: 'https://www.youtube.com/watch?v=f9TGKc_8Wfc&list=PLp22-4PivYmLBmV2wctgqyyRlIs1MhmNr&index=12' },
  { index: 13, videoId: 'TzempEr7fjE', title: 'قاعدة whose للسؤال عن الملكية — الحلقة ١٣', estMinutes: 11, url: 'https://www.youtube.com/watch?v=TzempEr7fjE&list=PLp22-4PivYmLBmV2wctgqyyRlIs1MhmNr&index=13' },
  { index: 14, videoId: 'E2xhJmIuL2s', title: 'المضارع البسيط (Present Simple) من الأفلام — الحلقة ١٤', estMinutes: 28, url: 'https://www.youtube.com/watch?v=E2xhJmIuL2s&list=PLp22-4PivYmLBmV2wctgqyyRlIs1MhmNr&index=14' },
  { index: 15, videoId: 'uyHfvT_N0JM', title: 'اختبار على زمن المضارع البسيط — الحلقة ١٥', estMinutes: 21, url: 'https://www.youtube.com/watch?v=uyHfvT_N0JM&list=PLp22-4PivYmLBmV2wctgqyyRlIs1MhmNr&index=15' },
];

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

// Verified YouTube Playlist: ZAmericanEnglish Phonetics Level 1 (14 Episodes, PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc)
export const ZAMERICAN_PHONETICS_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: '804e5iDYzSc', title: 'تعلم الإنجليزية من الصفر حرفيا مع كورس الصوتيات وتعلم كيفية النطق الصحيح للحروف', estMinutes: 14, isHighYield: true, url: 'https://www.youtube.com/watch?v=804e5iDYzSc&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=1' },
  { index: 2, videoId: 'DTZAQ9B1yIU', title: 'كورس الصوتيات : تعلم نطق الحروف الانجليزية بشكل صحيح : كورس شامل للمبتدئين 2', estMinutes: 15, isHighYield: true, url: 'https://www.youtube.com/watch?v=DTZAQ9B1yIU&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=2' },
  { index: 3, videoId: 'ac0rDm-G2wM', title: 'كورس الصوتيات : تعلم نطق الحروف الانجليزية بشكل صحيح : كورس شامل للمبتدئين 3', estMinutes: 13, isHighYield: true, url: 'https://www.youtube.com/watch?v=ac0rDm-G2wM&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=3' },
  { index: 4, videoId: 'Lc7tVqD1Xl4', title: 'كورس الصوتيات : تعلم نطق الحروف الانجليزية بشكل صحيح : كورس شامل للمبتدئين 4', estMinutes: 10, isHighYield: true, url: 'https://www.youtube.com/watch?v=Lc7tVqD1Xl4&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=4' },
  { index: 5, videoId: 'Shn-VnocabE', title: 'كورس الصوتيات : تعلم نطق الحروف الانجليزية بشكل صحيح : كورس شامل للمبتدئين 5', estMinutes: 12, isHighYield: true, url: 'https://www.youtube.com/watch?v=Shn-VnocabE&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=5' },
  { index: 6, videoId: 'AH5S0i3PJ00', title: 'كورس الصوتيات : تعلم نطق الحروف الانجليزية بشكل صحيح : كورس شامل للمبتدئين 6', estMinutes: 15, isHighYield: true, url: 'https://www.youtube.com/watch?v=AH5S0i3PJ00&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=6' },
  { index: 7, videoId: 'fDD0qKMw1iQ', title: 'كورس الصوتيات : تعلم نطق الحروف الانجليزية بشكل صحيح : كورس شامل للمبتدئين 7', estMinutes: 16, url: 'https://www.youtube.com/watch?v=fDD0qKMw1iQ&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=7' },
  { index: 8, videoId: 'JuMgujNb4sI', title: 'كورس الصوتيات : تعلم نطق الحروف الانجليزية بشكل صحيح : كورس شامل للمبتدئين 8', estMinutes: 18, url: 'https://www.youtube.com/watch?v=JuMgujNb4sI&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=8' },
  { index: 9, videoId: 'bnu4lt5g5RU', title: 'نطق حرف R في اللغة الانجليزية: تعلم نطق الحروف الانجليزية بشكل صحيح : 9', estMinutes: 18, isHighYield: true, url: 'https://www.youtube.com/watch?v=bnu4lt5g5RU&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=9' },
  { index: 10, videoId: 'Gc17j2Jj46Y', title: 'كورس الصوتيات : تعلم نطق الحروف الانجليزية بشكل صحيح : كورس شامل للمبتدئين 10', estMinutes: 15, isHighYield: true, url: 'https://www.youtube.com/watch?v=Gc17j2Jj46Y&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=10' },
  { index: 11, videoId: 'zbKiMyIYQP8', title: 'كورس الصوتيات : تعلم نطق الحروف الانجليزية بشكل صحيح : كورس شامل للمبتدئين 11', estMinutes: 24, url: 'https://www.youtube.com/watch?v=zbKiMyIYQP8&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=11' },
  { index: 12, videoId: 'HYy3zN4JN3Q', title: 'كيف تنطق الكلمات الانجليزية بشكل صحيح : كورس شامل لتعلم الصوتيات 12', estMinutes: 24, isHighYield: true, url: 'https://www.youtube.com/watch?v=HYy3zN4JN3Q&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=12' },
  { index: 13, videoId: 'T5CWmfET7vY', title: 'كلمات انجليزية صعبة النطق باللهجة الامريكية والبريطانية : الحلقة 13', estMinutes: 25, url: 'https://www.youtube.com/watch?v=T5CWmfET7vY&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=13' },
  { index: 14, videoId: 'R_lxkkzyUqw', title: 'كورس الصوتيات : تعلم نطق الحروف الانجليزية بشكل صحيح كورس شامل للمبتدئين 14', estMinutes: 10, isHighYield: true, url: 'https://www.youtube.com/watch?v=R_lxkkzyUqw&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=14' },
];

// Verified YouTube Playlist: ZAmericanEnglish Grammar & Tenses (15 Episodes, PLp22-4PivYmLebd3vD0_WfIteVUlSA44G)
export const ZAMERICAN_GRAMMAR_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: '26qCP6YLfiA', title: 'a an the شرح ادوات التعريف في اللغة الانجليزية : الجزء الأول', estMinutes: 11, isHighYield: true, url: 'https://www.youtube.com/watch?v=26qCP6YLfiA&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=1' },
  { index: 2, videoId: 'wes9C0ZT6gQ', title: 'a an the شرح ادوات التعريف في اللغة الانجليزية : الجزء الثاني', estMinutes: 14, isHighYield: true, url: 'https://www.youtube.com/watch?v=wes9C0ZT6gQ&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=2' },
  { index: 3, videoId: 'Q8gMUILX6xk', title: 'شرح حروف الجر in - on - at في اللغة الانجليزية', estMinutes: 9, isHighYield: true, url: 'https://www.youtube.com/watch?v=Q8gMUILX6xk&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=3' },
  { index: 4, videoId: '7vhocM2c54I', title: 'المضارع البسيط في اللغة الانجليزية : شرح زمن الحاضر البسيط', estMinutes: 18, isHighYield: true, url: 'https://www.youtube.com/watch?v=7vhocM2c54I&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=4' },
  { index: 5, videoId: 'Q1Vv-L47xh8', title: 'شرح زمن المضارع البسيط من الافلام الاجنبية', estMinutes: 5, url: 'https://www.youtube.com/watch?v=Q1Vv-L47xh8&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=5' },
  { index: 6, videoId: 'ssp4xahm824', title: 'المضارع المستمر في اللغة الانجليزية (Present Continuous)', estMinutes: 7, isHighYield: true, url: 'https://www.youtube.com/watch?v=ssp4xahm824&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=6' },
  { index: 7, videoId: 'oSNLR7zep_E', title: 'الماضي البسيط في اللغة الانجليزية (Simple Past)', estMinutes: 8, isHighYield: true, url: 'https://www.youtube.com/watch?v=oSNLR7zep_E&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=7' },
  { index: 8, videoId: 'lLuBnyzSr4M', title: 'الماضي البسيط كما في الافلام الاجنبية', estMinutes: 6, url: 'https://www.youtube.com/watch?v=lLuBnyzSr4M&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=8' },
  { index: 9, videoId: 'GlbaB-gzXrw', title: 'الماضي المستمر في اللغة الانجليزية (Past Continuous)', estMinutes: 10, url: 'https://www.youtube.com/watch?v=GlbaB-gzXrw&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=9' },
  { index: 10, videoId: '_eeFz69Z3JE', title: 'زمن المضارع التام في اللغة الانجليزية (Present Perfect)', estMinutes: 7, isHighYield: true, url: 'https://www.youtube.com/watch?v=_eeFz69Z3JE&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=10' },
  { index: 11, videoId: 'pULndA3TeWw', title: 'الفرق بين المضارع التام والماضي البسيط', estMinutes: 11, isHighYield: true, url: 'https://www.youtube.com/watch?v=pULndA3TeWw&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=11' },
  { index: 12, videoId: 'kRg0eI-ztrE', title: 'المضارع التام في الافلام الاجنبية وطرق السؤال والنفي', estMinutes: 8, url: 'https://www.youtube.com/watch?v=kRg0eI-ztrE&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=12' },
  { index: 13, videoId: 'PRp7qezu02A', title: 'المستقبل البسيط والفرق بين will و going to', estMinutes: 10, isHighYield: true, url: 'https://www.youtube.com/watch?v=PRp7qezu02A&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=13' },
  { index: 14, videoId: 'YQO2OTxlBXA', title: 'الأفعال المركبة في اللغة الانجليزية وتصحيح أخطاء شائعة (Phrasal Verbs)', estMinutes: 10, url: 'https://www.youtube.com/watch?v=YQO2OTxlBXA&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=14' },
  { index: 15, videoId: '7_-J6-zNYF0', title: 'قاعدة if الحالة الأولى (Conditionals)', estMinutes: 11, url: 'https://www.youtube.com/watch?v=7_-J6-zNYF0&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=15' },
];

// Verified BBC Tim's Pronunciation Workshop Playlist (15 Episodes, PLcetZ6gSk96-ayXj5thbTpbh2vHWpP08o)
export const BBC_TIM_PRONUNCIATION_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: 'psI7E_J1zPo', title: "Tim's Pronunciation Workshop: 'was' and 'were'", estMinutes: 3, isHighYield: true, url: 'https://www.youtube.com/watch?v=psI7E_J1zPo&list=PLcetZ6gSk96-ayXj5thbTpbh2vHWpP08o&index=1' },
  { index: 2, videoId: 'KwDJnXt3ZVQ', title: "Tim's Pronunciation Workshop: The Schwa (/ə/)", estMinutes: 3, isHighYield: true, url: 'https://www.youtube.com/watch?v=KwDJnXt3ZVQ&list=PLcetZ6gSk96-ayXj5thbTpbh2vHWpP08o&index=2' },
  { index: 3, videoId: 'i_ohrkQmzdQ', title: "Tim's Pronunciation Workshop: Assimilation of /t/ and /p/", estMinutes: 3, isHighYield: true, url: 'https://www.youtube.com/watch?v=i_ohrkQmzdQ&list=PLcetZ6gSk96-ayXj5thbTpbh2vHWpP08o&index=3' },
  { index: 4, videoId: 'DCJrFM3hdlg', title: "Tim's Pronunciation Workshop: The intrusive /r/", estMinutes: 4, url: 'https://www.youtube.com/watch?v=DCJrFM3hdlg&list=PLcetZ6gSk96-ayXj5thbTpbh2vHWpP08o&index=4' },
  { index: 5, videoId: 'mV_CEIroJs8', title: "Tim's Pronunciation Workshop: Consonant - vowel linking", estMinutes: 3, isHighYield: true, url: 'https://www.youtube.com/watch?v=mV_CEIroJs8&list=PLcetZ6gSk96-ayXj5thbTpbh2vHWpP08o&index=5' },
  { index: 6, videoId: 'CQrH4a9Tx4o', title: "Tim's Pronunciation Workshop: Two ways to pronounce 'the'", estMinutes: 4, isHighYield: true, url: 'https://www.youtube.com/watch?v=CQrH4a9Tx4o&list=PLcetZ6gSk96-ayXj5thbTpbh2vHWpP08o&index=6' },
  { index: 7, videoId: 'wLprxwzWtc4', title: "Tim's Pronunciation Workshop: The linking /r/", estMinutes: 4, url: 'https://www.youtube.com/watch?v=wLprxwzWtc4&list=PLcetZ6gSk96-ayXj5thbTpbh2vHWpP08o&index=7' },
  { index: 8, videoId: '3rXlFsd-yUA', title: "Tim's Pronunciation Workshop: How to pronounce 'would you...?'", estMinutes: 3, isHighYield: true, url: 'https://www.youtube.com/watch?v=3rXlFsd-yUA&list=PLcetZ6gSk96-ayXj5thbTpbh2vHWpP08o&index=8' },
  { index: 9, videoId: 'c1l4HRaCMdw', title: "Tim's Pronunciation Workshop: Elision of /t/", estMinutes: 4, url: 'https://www.youtube.com/watch?v=c1l4HRaCMdw&list=PLcetZ6gSk96-ayXj5thbTpbh2vHWpP08o&index=9' },
  { index: 10, videoId: 'IC-mO3QcAOY', title: "Tim's Pronunciation Workshop: 'Have to'", estMinutes: 4, isHighYield: true, url: 'https://www.youtube.com/watch?v=IC-mO3QcAOY&list=PLcetZ6gSk96-ayXj5thbTpbh2vHWpP08o&index=10' },
  { index: 11, videoId: 'cu-VK3JlgAk', title: "Tim's Pronunciation Workshop: Linking /w/", estMinutes: 3, url: 'https://www.youtube.com/watch?v=cu-VK3JlgAk&list=PLcetZ6gSk96-ayXj5thbTpbh2vHWpP08o&index=11' },
  { index: 12, videoId: 'm-lWwRomisk', title: "Tim's Pronunciation Workshop: How fluent speakers pronounce 'and'", estMinutes: 4, url: 'https://www.youtube.com/watch?v=m-lWwRomisk&list=PLcetZ6gSk96-ayXj5thbTpbh2vHWpP08o&index=12' },
  { index: 13, videoId: 'Yrzg7DDo0ao', title: "Tim's Pronunciation Workshop: Assimilation of /n/ followed by /p/", estMinutes: 4, url: 'https://www.youtube.com/watch?v=Yrzg7DDo0ao&list=PLcetZ6gSk96-ayXj5thbTpbh2vHWpP08o&index=13' },
  { index: 14, videoId: 'M_tKuYaE620', title: "Tim's Pronunciation Workshop: Why /d/ sometimes disappears", estMinutes: 3, url: 'https://www.youtube.com/watch?v=M_tKuYaE620&list=PLcetZ6gSk96-ayXj5thbTpbh2vHWpP08o&index=14' },
  { index: 15, videoId: 'DzCvN1dJP1Y', title: "Tim's Pronunciation Workshop: Assimilation of /t/ and /j/", estMinutes: 4, url: 'https://www.youtube.com/watch?v=DzCvN1dJP1Y&list=PLcetZ6gSk96-ayXj5thbTpbh2vHWpP08o&index=15' },
];

// Verified BBC Learning English 6 Minute English Episodes (15 Verified, PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt)
export const BBC_6_MINUTE_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: 'Q0Cgk4kKDfQ', title: 'Is Gen Z getting less intelligent? — BBC 6 Minute English', estMinutes: 6, isHighYield: true, url: 'https://www.youtube.com/watch?v=Q0Cgk4kKDfQ&list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt&index=1' },
  { index: 2, videoId: 'oHxs1dCUXlI', title: 'Is our health being affected by microplastics? — BBC 6 Minute English', estMinutes: 6, isHighYield: true, url: 'https://www.youtube.com/watch?v=oHxs1dCUXlI&list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt&index=2' },
  { index: 3, videoId: 'h-NZcQF7jgI', title: 'Learning from different generations — BBC 6 Minute English', estMinutes: 6, isHighYield: true, url: 'https://www.youtube.com/watch?v=h-NZcQF7jgI&list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt&index=3' },
  { index: 4, videoId: '-ukHyqiEH1U', title: 'Could vaccines cure cancer? — BBC 6 Minute English', estMinutes: 6, url: 'https://www.youtube.com/watch?v=-ukHyqiEH1U&list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt&index=4' },
  { index: 5, videoId: 'npka43vhwNo', title: 'In a warming world, is air conditioning all positive? — BBC 6 Minute English', estMinutes: 6, isHighYield: true, url: 'https://www.youtube.com/watch?v=npka43vhwNo&list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt&index=5' },
  { index: 6, videoId: 'pjFlVc-EDzc', title: 'What should you eat for a better night’s sleep? — BBC 6 Minute English', estMinutes: 7, isHighYield: true, url: 'https://www.youtube.com/watch?v=pjFlVc-EDzc&list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt&index=6' },
  { index: 7, videoId: 'CelIpn03m1w', title: 'Why gold is so valuable — BBC 6 Minute English', estMinutes: 6, url: 'https://www.youtube.com/watch?v=CelIpn03m1w&list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt&index=7' },
  { index: 8, videoId: '9ZdPuQtQyUU', title: 'Is this the end of British drinking culture? — BBC 6 Minute English', estMinutes: 6, url: 'https://www.youtube.com/watch?v=9ZdPuQtQyUU&list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt&index=8' },
  { index: 9, videoId: 'GDwLjLHsGGg', title: 'What science tells us about the pain of a broken heart — BBC 6 Minute English', estMinutes: 6, url: 'https://www.youtube.com/watch?v=GDwLjLHsGGg&list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt&index=9' },
  { index: 10, videoId: '1VQNMDSzWpE', title: 'Why scratching feels good on our skin — BBC 6 Minute English', estMinutes: 6, url: 'https://www.youtube.com/watch?v=1VQNMDSzWpE&list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt&index=10' },
  { index: 11, videoId: '-XcALxwXJVY', title: 'Can apps teach you a language? — BBC 6 Minute English', estMinutes: 6, isHighYield: true, url: 'https://www.youtube.com/watch?v=-XcALxwXJVY&list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt&index=11' },
  { index: 12, videoId: 'rCIs5x0SGTY', title: "How do you feel when someone says 'no'? — BBC 6 Minute English", estMinutes: 6, url: 'https://www.youtube.com/watch?v=rCIs5x0SGTY&list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt&index=12' },
  { index: 13, videoId: 'xwseWCSXD3Y', title: 'How are smell adjectives different? — BBC 6 Minute English', estMinutes: 6, url: 'https://www.youtube.com/watch?v=xwseWCSXD3Y&list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt&index=13' },
  { index: 14, videoId: 'SC_opiKLohg', title: 'Sharing the road with driverless cars — BBC 6 Minute English', estMinutes: 6, url: 'https://www.youtube.com/watch?v=SC_opiKLohg&list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt&index=14' },
  { index: 15, videoId: 'D9jZMLm72a8', title: 'Who does the housework? — BBC 6 Minute English', estMinutes: 6, url: 'https://www.youtube.com/watch?v=D9jZMLm72a8&list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt&index=15' },
];

// Verified Progressive Foreign Native Conversation Playlists (A1 -> A2 -> B1 -> B2 -> C1)
// All video IDs & playlist IDs live-verified via YouTube oEmbed + embed check.

export const EASY_ENGLISH_SLOW_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: 'LLLJwE6vr2k', title: 'Restaurant Conversation in Slow English — Super Easy English', titleAr: 'محادثة مطعم كاملة بإنجليزية بطيئة وواضحة', estMinutes: 7, isHighYield: true, url: 'https://www.youtube.com/watch?v=LLLJwE6vr2k&list=PLUiFeF9KuaPabTQ1HEZ3pvD-JkiiqZRu9' },
  { index: 2, videoId: 'LAYbOaKn8DY', title: 'Conversation at the Doctor and Hospital — Super Easy English', titleAr: 'محادثة عند الطبيب والمستشفى بإيقاع واضح', estMinutes: 7, isHighYield: true, url: 'https://www.youtube.com/watch?v=LAYbOaKn8DY&list=PLUiFeF9KuaPabTQ1HEZ3pvD-JkiiqZRu9' },
  { index: 3, videoId: '-OknSRRyFJE', title: 'Conversations at the Airport in Slow English', titleAr: 'محادثة المطار والسفر للمبتدئين مع نص واضح', estMinutes: 8, isHighYield: true, url: 'https://www.youtube.com/watch?v=-OknSRRyFJE&list=PLUiFeF9KuaPabTQ1HEZ3pvD-JkiiqZRu9' },
  { index: 4, videoId: 'QdBrS0MQJbg', title: 'Everyday Routine Conversation for Beginners', titleAr: 'حوار الروتين اليومي المبسط بالأكسنت الطبيعي', estMinutes: 6, url: 'https://www.youtube.com/watch?v=QdBrS0MQJbg&list=PLUiFeF9KuaPabTQ1HEZ3pvD-JkiiqZRu9' },
];

export const BBC_EASY_CONVERSATIONS_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: 'I_tRSrPru94', title: 'How to Introduce Yourself — BBC Easy English Conversations Ep 1', titleAr: 'حوار التعريف بالنفس — BBC المحادثات السهلة', estMinutes: 6, isHighYield: true, url: 'https://www.youtube.com/watch?v=I_tRSrPru94&list=PLcetZ6gSk96_nT4udpbdVFMBgr-TVjkwW' },
  { index: 2, videoId: 'bq6GBbh3uhU', title: 'Talk About Your Daily Routine — BBC Easy English Conversations Ep 4', titleAr: 'التحدث عن روتينك اليومي في حوار حقيقي', estMinutes: 6, isHighYield: true, url: 'https://www.youtube.com/watch?v=bq6GBbh3uhU&list=PLcetZ6gSk96_nT4udpbdVFMBgr-TVjkwW' },
  { index: 3, videoId: 'kTf0V4HyFtM', title: 'Talk About Last Weekend — BBC Easy English Conversations Ep 13', titleAr: 'حكي عطلة نهاية الأسبوع بالماضي مع بريطانيين', estMinutes: 6, isHighYield: true, url: 'https://www.youtube.com/watch?v=kTf0V4HyFtM&list=PLcetZ6gSk96_nT4udpbdVFMBgr-TVjkwW' },
  { index: 4, videoId: 'Te-UyphkKRk', title: 'Describing Your Home — BBC Easy English Conversations Ep 20', titleAr: 'وصف منزلك وغرفتك في محادثة بريطانية سهلة', estMinutes: 6, url: 'https://www.youtube.com/watch?v=Te-UyphkKRk&list=PLcetZ6gSk96_nT4udpbdVFMBgr-TVjkwW' },
];

export const TEACHER_MIKE_SPEAKING_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: 'YRGbRd_UDBA', title: 'Speak English with Me — Talking to Tourists', titleAr: 'تكلم معي: مساعدة السائحين وتوجيههم', estMinutes: 10, isHighYield: true, url: 'https://www.youtube.com/watch?v=YRGbRd_UDBA&list=PL12vocZurruLLCN8m0vKRt3XLzJ0_3Mac' },
  { index: 2, videoId: 'tuUBFG0wIzw', title: 'Speak English with Me — Clothes Shopping', titleAr: 'تكلم معي: التسوق والسؤال عن المقاسات', estMinutes: 10, isHighYield: true, url: 'https://www.youtube.com/watch?v=tuUBFG0wIzw&list=PL12vocZurruLLCN8m0vKRt3XLzJ0_3Mac' },
  { index: 3, videoId: 'KhqTL8LUK4g', title: 'How to Talk About Your Job Naturally', titleAr: 'كيف تشرح عملك ووظيفتك ببساطة', estMinutes: 9, url: 'https://www.youtube.com/watch?v=KhqTL8LUK4g&list=PL12vocZurruL4SSqLOirfk5R385LVItTE' },
  { index: 4, videoId: 'aJa04yx9Ykk', title: 'Answering "Where Are You From?" Naturally', titleAr: 'الرد الطبيعي على أسئلة التعارف والبلد', estMinutes: 8, url: 'https://www.youtube.com/watch?v=aJa04yx9Ykk&list=PL12vocZurruL4SSqLOirfk5R385LVItTE' },
];

export const VANESSA_SPEAKING_DIALOGUES_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: 'nnDVoc5GwSc', title: 'Think and Speak in English: Daily Routine Conversation', titleAr: 'التفكير والتحدث مباشرة عن الروتين مع Vanessa', estMinutes: 18, isHighYield: true, url: 'https://www.youtube.com/watch?v=nnDVoc5GwSc&list=PLKWcPfZiScgC_6_u5kdcH6qg_YCyQoZ2e' },
  { index: 2, videoId: 'KXwxTXzjyyk', title: 'English Speaking Practice: 8 Real-Life Conversations', titleAr: '٨ حوارات يومية متكاملة للاستماع والتكرار', estMinutes: 24, isHighYield: true, url: 'https://www.youtube.com/watch?v=KXwxTXzjyyk&list=PLKWcPfZiScgC_6_u5kdcH6qg_YCyQoZ2e' },
  { index: 3, videoId: '7xuuz1KQivI', title: 'Speak With Me: Interactive English Conversation', titleAr: 'توقف وأجب معي بصوتك خطوة بخطوة', estMinutes: 19, isHighYield: true, url: 'https://www.youtube.com/watch?v=7xuuz1KQivI&list=PLKWcPfZiScgC_6_u5kdcH6qg_YCyQoZ2e' },
  { index: 4, videoId: 'a8hsKlzc01A', title: 'Order Food in English: Daily Restaurant Dialogue', titleAr: 'طلب الطعام والدفع في المطعم بأسلوب أمريكي مهذب', estMinutes: 14, url: 'https://www.youtube.com/watch?v=a8hsKlzc01A' },
  { index: 5, videoId: 'q72o7f_yzis', title: 'Real Life English Conversations Around the City', titleAr: 'محادثات حية في الشارع والمتاجر والمدينة', estMinutes: 16, url: 'https://www.youtube.com/watch?v=q72o7f_yzis' },
];

export const MMM_ENGLISH_SMALLTALK_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: '0I12mA0EejE', title: 'English Phrases for Daily Conversation (Small Talk)', titleAr: 'أهم عبارات الحديث الودي اليومي وبداية الكلام', estMinutes: 12, isHighYield: true, url: 'https://www.youtube.com/watch?v=0I12mA0EejE&list=PLD_5T89Ssbn2FYBjfhCbtKJEcoML1pT91' },
  { index: 2, videoId: 'aA8sgiw-8jA', title: 'Small Talk Practice: English Conversations at Work', titleAr: 'أحاديث جانبية مهذبة مع زملاء العمل', estMinutes: 13, isHighYield: true, url: 'https://www.youtube.com/watch?v=aA8sgiw-8jA&list=PLD_5T89Ssbn2FYBjfhCbtKJEcoML1pT91' },
  { index: 3, videoId: 'go5sBb6FbVM', title: 'Speak With Me: Friends Catch Up Conversation', titleAr: 'ممارسة حديث دافئ عند مقابلة الأصدقاء', estMinutes: 15, isHighYield: true, url: 'https://www.youtube.com/watch?v=go5sBb6FbVM&list=PLD_5T89Ssbn2FYBjfhCbtKJEcoML1pT91' },
  { index: 4, videoId: 'TeNTh1t7wVo', title: 'Talking On The Phone: Call the Bank With Me', titleAr: 'محادثة هاتفية واقعية مع خدمة العملاء والبنك', estMinutes: 14, url: 'https://www.youtube.com/watch?v=TeNTh1t7wVo&list=PLD_5T89Ssbn1uCVyeIZltIJsHrCIqNZSV' },
  { index: 5, videoId: 'UcVNwvpQm8A', title: 'Useful Small Talk Phrases & Natural Questions', titleAr: 'أسئلة المتابعة الطبيعية لإبقاء الحوار مستمراً', estMinutes: 11, url: 'https://www.youtube.com/watch?v=UcVNwvpQm8A&list=PLD_5T89Ssbn2FYBjfhCbtKJEcoML1pT91' },
];

export const BOB_CANADIAN_FIELDTRIPS_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: 'HQUW4T0w2zY', title: "Let's Learn English at the Shopping Mall (Field Trip)", titleAr: 'جولة ميدانية حقيقية ومفردات التسوق في المول', estMinutes: 16, isHighYield: true, url: 'https://www.youtube.com/watch?v=HQUW4T0w2zY&list=PLQut38RVINERTw9It9-fkKY8jgNEJ5AHC' },
  { index: 2, videoId: 'SdQBKXnaWGQ', title: 'Two English Teachers Describe Real Food & Taste', titleAr: 'حوار عفوي بين معلمين أصليين في تجربة الطعام', estMinutes: 18, isHighYield: true, url: 'https://www.youtube.com/watch?v=SdQBKXnaWGQ&list=PLQut38RVINERTw9It9-fkKY8jgNEJ5AHC' },
  { index: 3, videoId: 'ko9OGHeGNsg', title: 'How to Stop Translating in Your Head', titleAr: 'كيف تتوقف عن الترجمة داخل عقلك وتفكر بالإنجليزية', estMinutes: 14, isHighYield: true, url: 'https://www.youtube.com/watch?v=ko9OGHeGNsg&list=PLQut38RVINERTw9It9-fkKY8jgNEJ5AHC' },
];

export const EASY_ENGLISH_STREET_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: 'rueXDmgCKCY', title: 'Real Everyday English Conversation Practice — Easy English 239', titleAr: 'محادثات حية من الواقع الإنجليزي اليومي', estMinutes: 11, isHighYield: true, url: 'https://www.youtube.com/watch?v=rueXDmgCKCY&list=PLUiFeF9KuaPZiJqP0dcYoCvZ3dgUYcts2' },
  { index: 2, videoId: '9Kn14bCrtK0', title: 'Natural Zoom Work & Friends Conversations in English', titleAr: 'حوارات عمل واجتماعات أونلاين حقيقية مع أجانب', estMinutes: 10, isHighYield: true, url: 'https://www.youtube.com/watch?v=9Kn14bCrtK0&list=PLUiFeF9KuaPZiJqP0dcYoCvZ3dgUYcts2' },
  { index: 3, videoId: 'fEacJtQbTko', title: 'Street Interviews in Brighton: Asking Friends How They Met', titleAr: 'مقابلات شارع غير مكتوبة في بريطانيا مع متحدثين أصليين', estMinutes: 9, isHighYield: true, url: 'https://www.youtube.com/watch?v=fEacJtQbTko&list=PLUiFeF9KuaPZiJqP0dcYoCvZ3dgUYcts2' },
  { index: 4, videoId: 'JjEJQzRQFa0', title: 'Real Conversations Switching Past, Present & Future', titleAr: 'حوارات تدمج الماضي والمضارع والمستقبل بعفوية تامة', estMinutes: 12, url: 'https://www.youtube.com/watch?v=JjEJQzRQFa0&list=PLUiFeF9KuaPZiJqP0dcYoCvZ3dgUYcts2' },
  { index: 5, videoId: 'ilovOz2nnRw', title: 'Unscripted Brighton Street Chat (Natural Speed & Captions)', titleAr: 'دردشة شارع بريطانية طبيعية بسرعتها الحقيقية والترجمة النصية', estMinutes: 9, url: 'https://www.youtube.com/watch?v=ilovOz2nnRw&list=PLUiFeF9KuaPZiJqP0dcYoCvZ3dgUYcts2' },
];

export const TEACHER_MIKE_NATIVE_CHATS_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: 'cc9Ohic8L8Y', title: 'Ask an American Ep 5 (Michigan) — Unscripted Chat', titleAr: 'اسأل مواطناً أمريكياً: حوار عفوي عن الحياة في ميشيغان', estMinutes: 16, isHighYield: true, url: 'https://www.youtube.com/watch?v=cc9Ohic8L8Y&list=PL12vocZurruIhJjaSfb2QbXtcA8zooi0f' },
  { index: 2, videoId: 'HZjuWGI8dDg', title: 'Ask an American Ep 4 (Washington DC) — Real Conversation', titleAr: 'حوار مباشر مع أمريكية في واشنطن بأسلوب طبيعي', estMinutes: 15, isHighYield: true, url: 'https://www.youtube.com/watch?v=HZjuWGI8dDg&list=PL12vocZurruIhJjaSfb2QbXtcA8zooi0f' },
  { index: 3, videoId: '7rgnnEzEGm0', title: '2 Native Language Teachers Share Real Conversation Opinions', titleAr: 'حوار بودكاست بين أستاذين أصليين حول إتقان اللغات', estMinutes: 26, isHighYield: true, url: 'https://www.youtube.com/watch?v=7rgnnEzEGm0&list=PL12vocZurruLUKCfXEV3n6VHr5Rr5Pqr9' },
  { index: 4, videoId: 'RwOQY3s4-I8', title: 'English Conversation Podcast With Teacher Mike', titleAr: 'بودكاست استماع محادثة أمريكية واضح ومثمر', estMinutes: 22, url: 'https://www.youtube.com/watch?v=RwOQY3s4-I8&list=PL12vocZurruLUKCfXEV3n6VHr5Rr5Pqr9' },
];

export const REALLIFE_NATIVE_FLUENCY_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: 'GUGCy82NFQA', title: 'How to Think Directly in English Without Translating', titleAr: 'الانتقال للتفكير المباشر بالإنجليزية أثناء المحادثات', estMinutes: 17, isHighYield: true, url: 'https://www.youtube.com/watch?v=GUGCy82NFQA&list=PL2x4U6OI0-phlEwhuRMQxdDSr2eE0EM7E' },
  { index: 2, videoId: 'y5PRzSW0Pgw', title: '4 Native Accents Compared: US vs UK vs Australian vs South African', titleAr: 'مقارنة ٤ لهجات أصلية حقيقية وتدريب الأذن عليها', estMinutes: 16, isHighYield: true, url: 'https://www.youtube.com/watch?v=y5PRzSW0Pgw&list=PL2x4U6OI0-piEOsUEVj9-qFgzEJ4xF2EA' },
  { index: 3, videoId: 'pfb3GuzUWh0', title: 'How to Speak About Work, Careers & Native Expressions', titleAr: 'التحدث باحترافية عن عملك ومسيرتك بتعبيرات الأجانب', estMinutes: 19, isHighYield: true, url: 'https://www.youtube.com/watch?v=pfb3GuzUWh0' },
  { index: 4, videoId: 'wi-fcjeKv7M', title: 'Speak With Instant Confidence — RealLife English Podcast', titleAr: 'بودكاست الثقة والرد التلقائي في الحوارات الطويلة', estMinutes: 24, url: 'https://www.youtube.com/watch?v=wi-fcjeKv7M' },
];

export const ALL_EARS_ENGLISH_B2_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: 'FRpY0CJAqkQ', title: 'All Ears English 2142: Maintain Trust with Remote Colleagues', titleAr: 'حوار بودكاست أمريكي عن بناء الثقة في العمل عن بُعد', estMinutes: 16, isHighYield: true, url: 'https://www.youtube.com/watch?v=FRpY0CJAqkQ&list=PLMEF7db9xj-OfJRj20VT231knBWHBWY0d' },
  { index: 2, videoId: 'j5KPXhzHY-U', title: 'All Ears English 2251: Listen & Learn to Think on Your Feet', titleAr: 'كيف ترد بسرعة وذكاء أثناء المحادثات السريعة B2', estMinutes: 15, isHighYield: true, url: 'https://www.youtube.com/watch?v=j5KPXhzHY-U&list=PLMEF7db9xj-MFD7yRlBh2-gtZjOBKv9zg' },
  { index: 3, videoId: 'bJGuKomYFBA', title: "All Ears English 2257: Let's Bury the Hatchet! Resolving Conflict", titleAr: 'حوار ثنائي أمريكي لحل الخلافات وإدارة النقاش باحتراف', estMinutes: 15, isHighYield: true, url: 'https://www.youtube.com/watch?v=bJGuKomYFBA&list=PLMEF7db9xj-MFD7yRlBh2-gtZjOBKv9zg' },
  { index: 4, videoId: 'xtQQJETlN7c', title: 'Tips for Talking to Coworkers Naturally', titleAr: 'قواعد الحديث الطبيعي مع الزملاء في الشركات العالمية', estMinutes: 14, url: 'https://www.youtube.com/watch?v=xtQQJETlN7c&list=PLMEF7db9xj-OfJRj20VT231knBWHBWY0d' },
  { index: 5, videoId: '8LXwSNeRlHE', title: 'Answering Common Job Interview Questions Naturally', titleAr: 'محادثة متقدمة للإجابة على أسئلة العمل والمقابلات بطلاقة', estMinutes: 14, url: 'https://www.youtube.com/watch?v=8LXwSNeRlHE&list=PLMEF7db9xj-MdOSA0HpHEZK6thc-jQ921' },
  { index: 6, videoId: '0fe73fgY3ZA', title: 'All Ears English 2728: Speak English Out of Habit', titleAr: 'تحويل الإنجليزية لعادة تلقائية في المحادثات اليومية', estMinutes: 15, url: 'https://www.youtube.com/watch?v=0fe73fgY3ZA' },
];

export const EASY_ENGLISH_PODCAST_B2_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: 'bB4DwsBX8WQ', title: 'The Easy English Podcast #104: Expressions Native Speakers REALLY Use', titleAr: 'بودكاست #104: التعبيرات التي يستخدمها الأجانب فعلاً', estMinutes: 18, isHighYield: true, url: 'https://www.youtube.com/watch?v=bB4DwsBX8WQ&list=PLUiFeF9KuaPYmR2weCDV2zCrrSEnP7p71' },
  { index: 2, videoId: 'JtmfRwBZONY', title: 'The Easy English Podcast #102: How to be Indirect & Polite', titleAr: 'بودكاست #102: اللباقة والدبلوماسية في الطلب والرفض', estMinutes: 17, isHighYield: true, url: 'https://www.youtube.com/watch?v=JtmfRwBZONY&list=PLUiFeF9KuaPYmR2weCDV2zCrrSEnP7p71' },
  { index: 3, videoId: 'A3lus5bZ3A4', title: 'The Easy English Podcast #103: Conversations About Friendship', titleAr: 'بودكاست #103: نقاش طبيعي متعمق عن العلاقات والصداقة', estMinutes: 18, url: 'https://www.youtube.com/watch?v=A3lus5bZ3A4&list=PLUiFeF9KuaPYmR2weCDV2zCrrSEnP7p71' },
];

export const VANESSA_FAST_NATIVE_B2_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: 'mxDA_WjsRt0', title: 'Understand FAST Native English: Advanced Listening Practice', titleAr: 'تدريب فهم الكلام السريع المتصل عند الأجانب B2', estMinutes: 24, isHighYield: true, url: 'https://www.youtube.com/watch?v=mxDA_WjsRt0&list=PLKWcPfZiScgApTbS43FUY2Bl7Vatt1-r-' },
  { index: 2, videoId: 'Rr_t9OvBjws', title: 'Advanced Natural Conversation: Phrasal Verbs & Connected Speech', titleAr: 'محادثة متقدمة بالـ Phrasal Verbs واختصارات النطق', estMinutes: 28, isHighYield: true, url: 'https://www.youtube.com/watch?v=Rr_t9OvBjws&list=PLKWcPfZiScgApTbS43FUY2Bl7Vatt1-r-' },
  { index: 3, videoId: 'AkAPnHiHRdE', title: 'Feel Confident at Work: Professional Small Talk Phrases', titleAr: 'مناقشات مهنية واحترافية بطلاقة أمريكية طبيعية', estMinutes: 22, isHighYield: true, url: 'https://www.youtube.com/watch?v=AkAPnHiHRdE' },
  { index: 4, videoId: 'LeYIndII13w', title: '1.5 Hour Immersive Native Conversation Practice', titleAr: 'جلسة انغماس صوتي طويلة (ساعة ونصف) في الحوار الطبيعي', estMinutes: 90, url: 'https://www.youtube.com/watch?v=LeYIndII13w&list=PLKWcPfZiScgApTbS43FUY2Bl7Vatt1-r-' },
];

export const TV_SERIES_PODCASTS_B2_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: 'rTnbppxiHxc', title: 'Learn English with Real Podcasts — Priyanka Chopra Interview', titleAr: 'تحليل مقابلة بودكاست حقيقية بكلامها السريع وتعبيراتها', estMinutes: 20, isHighYield: true, url: 'https://www.youtube.com/watch?v=rTnbppxiHxc&list=PLlpAWCqcstzoaQQMEU2d5YnZ1FZ60mtoJ' },
  { index: 2, videoId: 'Ih7MQa5-yTs', title: 'Learn English with Real Interviews — Emma Watson', titleAr: 'تفكيك النطق البريطاني السريع في حوارات البودكاست', estMinutes: 19, isHighYield: true, url: 'https://www.youtube.com/watch?v=Ih7MQa5-yTs&list=PLlpAWCqcstzoaQQMEU2d5YnZ1FZ60mtoJ' },
  { index: 3, videoId: 'P26AE7NLx4Q', title: 'Learn English with Podcasts — Tom Holland Natural Chat', titleAr: 'فهم الدعابة والاختصارات الواقعية في مقابلات البودكاست', estMinutes: 18, url: 'https://www.youtube.com/watch?v=P26AE7NLx4Q&list=PLlpAWCqcstzoaQQMEU2d5YnZ1FZ60mtoJ' },
  { index: 4, videoId: 'aU58RGC4IKw', title: 'Learn English with Cinema Dialogue — Fast Connected Speech', titleAr: 'التدريب على فهم السرعة الحقيقية للسينما والأفلام', estMinutes: 17, url: 'https://www.youtube.com/watch?v=aU58RGC4IKw' },
];

export const LUKE_PODCAST_C1_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: 'Rd8Auzn-KfI', title: 'Walk & Talk London — Unscripted British Conversation', titleAr: 'جولة وحوار بريطاني عفوي غير مكتوب في شوارع لندن', estMinutes: 45, isHighYield: true, url: 'https://www.youtube.com/watch?v=Rd8Auzn-KfI&list=PLAy2UiT23ET2StEgsl6PWkZMYUa-JsWOL' },
  { index: 2, videoId: 'uSOZaWMVv8c', title: 'A Big Talk About Small Talk (With Ray Addam) [Ep 1007]', titleAr: 'حوار متعمق C1 مع ضيف أجنبي حول فن إدارة الأحاديث', estMinutes: 55, isHighYield: true, url: 'https://www.youtube.com/watch?v=uSOZaWMVv8c' },
  { index: 3, videoId: 'OVyAGFojRaw', title: 'Walk & Talk with 3 Native Speakers (Amber, Paul & Kyle)', titleAr: 'حوار رباعي بين ٤ متحدثين أصليين بتداخل وسرعة طبيعية', estMinutes: 50, isHighYield: true, url: 'https://www.youtube.com/watch?v=OVyAGFojRaw&list=PLAy2UiT23ET2StEgsl6PWkZMYUa-JsWOL' },
  { index: 4, videoId: 'zVLmnOW31c0', title: 'Catching Up with Amber & Paul: Unscripted British Banter', titleAr: 'نقاش مفتوح مليء بالتعبيرات والاصطلاحات البريطانية المتقدمة', estMinutes: 60, url: 'https://www.youtube.com/watch?v=zVLmnOW31c0&list=PLAy2UiT23ET2qxEK51vtoEukfD_-oachg' },
  { index: 5, videoId: 'lsytY4T4OMU', title: 'The Words of the Year 2025 with Native Co-Hosts', titleAr: 'تحليل المصطلحات الحديثة والثقافية في الإنجليزية المعاصرة', estMinutes: 55, url: 'https://www.youtube.com/watch?v=lsytY4T4OMU&list=PLAy2UiT23ET2qxEK51vtoEukfD_-oachg' },
  { index: 6, videoId: 'b0THApJaJTs', title: 'Walk & Talk Paris: Natural Storytelling Vlog', titleAr: 'سرد قصصي وتأملات بريطانية متصلة المستوى C1', estMinutes: 42, url: 'https://www.youtube.com/watch?v=b0THApJaJTs&list=PLAy2UiT23ET2StEgsl6PWkZMYUa-JsWOL' },
];

export const LUCY_ADVANCED_C1_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: '-M9vk7P13Jo', title: '30+ Advanced Everyday English Phrases Natives Really Use', titleAr: 'أكثر من ٣٠ تعبيراً متقدماً لترقية كلامك لمستوى C1', estMinutes: 18, isHighYield: true, url: 'https://www.youtube.com/watch?v=-M9vk7P13Jo&list=PLzMXToX8Kzqj3tX3m3vbIkrhyQzXFK3Mc' },
  { index: 2, videoId: 'xhieBepo6_A', title: 'Advanced C1–C2 Verbs for Total English Fluency', titleAr: 'أفعال دقيقة وقوية للمستوى المتقدم والطلاقة المهنية', estMinutes: 17, isHighYield: true, url: 'https://www.youtube.com/watch?v=xhieBepo6_A&list=PLzMXToX8Kzqj3tX3m3vbIkrhyQzXFK3Mc' },
  { index: 3, videoId: 'FZMznBKlbB0', title: 'Action Plan When You Understand Everything But Want Fluency', titleAr: 'خطة عملية لتحويل الفهم النظري لطلاقة لسان فورية', estMinutes: 16, isHighYield: true, url: 'https://www.youtube.com/watch?v=FZMznBKlbB0&list=PLzMXToX8Kzqj3tX3m3vbIkrhyQzXFK3Mc' },
  { index: 4, videoId: 'VdeENKRVf-I', title: 'C1 Advanced Adjectives to Enrich Your Speaking & Writing', titleAr: 'صفات غنية تعطي عمقاً لحديثك وتقاريرك الاحترافية', estMinutes: 16, url: 'https://www.youtube.com/watch?v=VdeENKRVf-I&list=PLzMXToX8Kzqj3tX3m3vbIkrhyQzXFK3Mc' },
  { index: 5, videoId: 'kcwXR5XmP2s', title: 'Test Your Level Across A1 to C1 in 20 Real Questions', titleAr: 'اختبار تقييم ذاتي ذكي من A1 حتى C1 في ٢٠ موقفاً', estMinutes: 15, url: 'https://www.youtube.com/watch?v=kcwXR5XmP2s' },
];

export const TED_MASTERY_C1_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: 'btWlBHE0pe4', title: 'How to Communicate Clearly — TED-Ed', titleAr: 'كيف تعبّر عن أفكارك المعقدة بوضوح وإقناع بالإنجليزية', estMinutes: 5, isHighYield: true, url: 'https://www.youtube.com/watch?v=btWlBHE0pe4&list=PLJicmE8fK0EiKm0PfjNhjcUCZdJgYun3I' },
  { index: 2, videoId: '1sOgYNgq88E', title: "What's the Best Way to Give a Presentation? — TED-Ed", titleAr: 'بناء وعرض المشاريع والأفكار أمام فريق أجنبي', estMinutes: 6, isHighYield: true, url: 'https://www.youtube.com/watch?v=1sOgYNgq88E&list=PLJicmE8fK0EiKm0PfjNhjcUCZdJgYun3I' },
  { index: 3, videoId: 'L8HdlknRkA4', title: 'Geoffrey Hinton: AI Risks & Future Conversations — TED', titleAr: 'حوار تقني متقدم C1 عن مستقبل الذكاء الاصطناعي ومخاطره', estMinutes: 18, isHighYield: true, url: 'https://www.youtube.com/watch?v=L8HdlknRkA4' },
  { index: 4, videoId: '39-b_QsTfjU', title: 'Critical Thinking & Media Literacy — TED Talk', titleAr: 'مناقشة فكرية ناضجة لتدريب الاستماع العالي C1', estMinutes: 12, url: 'https://www.youtube.com/watch?v=39-b_QsTfjU' },
  { index: 5, videoId: 'H14bBuluwB8', title: 'Grit: The Power of Passion and Perseverance — TED Talk', titleAr: 'أشهر محاضرة إلهامية على TED بنطق واضح ولغة C1 رصينة', estMinutes: 6, url: 'https://www.youtube.com/watch?v=H14bBuluwB8' },
];

export const ENGVID_C1_PRECISION_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: 'TO2CtYcFYWg', title: 'C1 Grammar Precision: Negative Inversion ("Never have I...")', titleAr: 'تراكيب القلب البلاغية المتقدمة في الخطاب الإنجليزي C1', estMinutes: 16, isHighYield: true, url: 'https://www.youtube.com/watch?v=TO2CtYcFYWg&list=PLs_glF4TIn5aIltRN_QbOQ3AT0kCBW0CZ' },
  { index: 2, videoId: 'PshkHp8dYE4', title: 'Professional Preposition Collocations (on board, in charge)', titleAr: 'التلازم اللفظي المهني للشركات والاجتماعات الرسمية', estMinutes: 18, isHighYield: true, url: 'https://www.youtube.com/watch?v=PshkHp8dYE4&list=PLs_glF4TIn5aIltRN_QbOQ3AT0kCBW0CZ' },
  { index: 3, videoId: 'MSYdI4sFlu8', title: 'Beginner -> Intermediate -> Advanced Connectors Upgrade', titleAr: 'ترقية ربط جملك من A2/B1 إلى مستوى C1 الاحترافي', estMinutes: 15, isHighYield: true, url: 'https://www.youtube.com/watch?v=MSYdI4sFlu8' },
];


// Live-verified 2026 YouTube Playlists across Work/Tech/AI/Trading, Listening & Foundation
export const BBC_ENGLISH_AT_WORK_EPISODES: PlaylistEpisode[] = [
  {
    "index": 1,
    "videoId": "Aj-EnsvU5Q0",
    "title": "Do you work in an English-speaking environment? English at Work is the series for you",
    "estMinutes": 4,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=Aj-EnsvU5Q0&list=PLcetZ6gSk969oGvAI0e4_PgVnlGbm64bp&index=1"
  },
  {
    "index": 2,
    "videoId": "KN2jyw6D1ak",
    "title": "How to prepare for an interview - 01 - English at Work has the answers",
    "estMinutes": 5,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=KN2jyw6D1ak&list=PLcetZ6gSk969oGvAI0e4_PgVnlGbm64bp&index=2"
  },
  {
    "index": 3,
    "videoId": "sj-dX3fZmq0",
    "title": "Answering interview questions - 02 - English at Work helps.",
    "estMinutes": 4,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=sj-dX3fZmq0&list=PLcetZ6gSk969oGvAI0e4_PgVnlGbm64bp&index=3"
  },
  {
    "index": 4,
    "videoId": "2zyca6fGo4A",
    "title": "Making suggestions is easy - 03 - English at Work shows you how",
    "estMinutes": 5,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=2zyca6fGo4A&list=PLcetZ6gSk969oGvAI0e4_PgVnlGbm64bp&index=4"
  },
  {
    "index": 5,
    "videoId": "1AmS9h8g3E4",
    "title": "Introduce yourself and make some friends - 04 - English at Work",
    "estMinutes": 4,
    "url": "https://www.youtube.com/watch?v=1AmS9h8g3E4&list=PLcetZ6gSk969oGvAI0e4_PgVnlGbm64bp&index=5"
  },
  {
    "index": 6,
    "videoId": "QWBwCoecvkM",
    "title": "Make polite requests - 05 - English at Work would like you to watch",
    "estMinutes": 4,
    "url": "https://www.youtube.com/watch?v=QWBwCoecvkM&list=PLcetZ6gSk969oGvAI0e4_PgVnlGbm64bp&index=6"
  },
  {
    "index": 7,
    "videoId": "NzYxS_Xy0oM",
    "title": "How to offer help - 06 - English at Work is here to help",
    "estMinutes": 4,
    "url": "https://www.youtube.com/watch?v=NzYxS_Xy0oM&list=PLcetZ6gSk969oGvAI0e4_PgVnlGbm64bp&index=7"
  },
  {
    "index": 8,
    "videoId": "qR34I4S9qUA",
    "title": "Saying you're sorry - 07 - English at Work shows you how to apologise",
    "estMinutes": 4,
    "url": "https://www.youtube.com/watch?v=qR34I4S9qUA&list=PLcetZ6gSk969oGvAI0e4_PgVnlGbm64bp&index=8"
  }
];

export const BBC_OFFICE_ENGLISH_EPISODES: PlaylistEpisode[] = [
  {
    "index": 1,
    "videoId": "k188_aGDklQ",
    "title": "Work emails: Office English episode 1",
    "estMinutes": 13,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=k188_aGDklQ&list=PLcetZ6gSk96-PF8EvW5280NI79fUWilWD&index=1"
  },
  {
    "index": 2,
    "videoId": "m2UD0-IC7iY",
    "title": "Meetings: Office English episode 2",
    "estMinutes": 10,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=m2UD0-IC7iY&list=PLcetZ6gSk96-PF8EvW5280NI79fUWilWD&index=2"
  },
  {
    "index": 3,
    "videoId": "7sDcsE_HsDw",
    "title": "Chasing people: Office English episode 3",
    "estMinutes": 12,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=7sDcsE_HsDw&list=PLcetZ6gSk96-PF8EvW5280NI79fUWilWD&index=3"
  },
  {
    "index": 4,
    "videoId": "umVkjRE73sE",
    "title": "Calls and instant messages: Office English episode 4",
    "estMinutes": 11,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=umVkjRE73sE&list=PLcetZ6gSk96-PF8EvW5280NI79fUWilWD&index=4"
  },
  {
    "index": 5,
    "videoId": "o295dPuPNGo",
    "title": "Dealing with mistakes: Office English episode 5",
    "estMinutes": 11,
    "url": "https://www.youtube.com/watch?v=o295dPuPNGo&list=PLcetZ6gSk96-PF8EvW5280NI79fUWilWD&index=5"
  },
  {
    "index": 6,
    "videoId": "AbnYjwQoIvU",
    "title": "Business events: Office English episode 6",
    "estMinutes": 12,
    "url": "https://www.youtube.com/watch?v=AbnYjwQoIvU&list=PLcetZ6gSk96-PF8EvW5280NI79fUWilWD&index=6"
  },
  {
    "index": 7,
    "videoId": "pFP1RW6R08w",
    "title": "Bad news: Office English episode 7",
    "estMinutes": 13,
    "url": "https://www.youtube.com/watch?v=pFP1RW6R08w&list=PLcetZ6gSk96-PF8EvW5280NI79fUWilWD&index=7"
  },
  {
    "index": 8,
    "videoId": "vvDYsMWkCog",
    "title": "Conflict: Office English episode 8",
    "estMinutes": 11,
    "url": "https://www.youtube.com/watch?v=vvDYsMWkCog&list=PLcetZ6gSk96-PF8EvW5280NI79fUWilWD&index=8"
  }
];

export const ENGLISH_FOR_IT_TECH_EPISODES: PlaylistEpisode[] = [
  {
    "index": 1,
    "videoId": "987EkZVmGEc",
    "title": "3 words you NEED to know for tech communication",
    "estMinutes": 4,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=987EkZVmGEc&list=PLJEIgjwNUwH8co8Scyxnh2vFy7mdbfBIT&index=1"
  },
  {
    "index": 2,
    "videoId": "OrVgim1flrc",
    "title": "Top 3 Phrases for Meetings and Business Communication",
    "estMinutes": 2,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=OrVgim1flrc&list=PLJEIgjwNUwH8co8Scyxnh2vFy7mdbfBIT&index=2"
  },
  {
    "index": 3,
    "videoId": "329gckRuY6g",
    "title": "Stop Saying *Postpone* (and what you should say instead)",
    "estMinutes": 5,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=329gckRuY6g&list=PLJEIgjwNUwH8co8Scyxnh2vFy7mdbfBIT&index=3"
  },
  {
    "index": 4,
    "videoId": "329e6lkjvag",
    "title": "4 Ways to Say *Open a Website*",
    "estMinutes": 4,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=329e6lkjvag&list=PLJEIgjwNUwH8co8Scyxnh2vFy7mdbfBIT&index=4"
  },
  {
    "index": 5,
    "videoId": "BjnttiF033s",
    "title": "Top 5 Phrasal Verbs for Fluent Communication in English",
    "estMinutes": 3,
    "url": "https://www.youtube.com/watch?v=BjnttiF033s&list=PLJEIgjwNUwH8co8Scyxnh2vFy7mdbfBIT&index=5"
  },
  {
    "index": 6,
    "videoId": "hnPwCbQRYjY",
    "title": "5 Phrases to Use Instead of \"What do you Think\"?",
    "estMinutes": 3,
    "url": "https://www.youtube.com/watch?v=hnPwCbQRYjY&list=PLJEIgjwNUwH8co8Scyxnh2vFy7mdbfBIT&index=6"
  },
  {
    "index": 7,
    "videoId": "LAQUQ-zjdws",
    "title": "3 Words You Probably Use Incorrectly",
    "estMinutes": 3,
    "url": "https://www.youtube.com/watch?v=LAQUQ-zjdws&list=PLJEIgjwNUwH8co8Scyxnh2vFy7mdbfBIT&index=7"
  },
  {
    "index": 8,
    "videoId": "yi-0pvsDLcM",
    "title": "5 Essential Phrases for Zoom Meetings",
    "estMinutes": 4,
    "url": "https://www.youtube.com/watch?v=yi-0pvsDLcM&list=PLJEIgjwNUwH8co8Scyxnh2vFy7mdbfBIT&index=8"
  }
];

export const ENGLISH_FOR_IT_SOFTSKILLS_EPISODES: PlaylistEpisode[] = [
  {
    "index": 1,
    "videoId": "KmLKazPdUns",
    "title": "5 Phrases For Active Listening // Learn To Converse Like A Native",
    "estMinutes": 4,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=KmLKazPdUns&list=PLJEIgjwNUwH9dW3dhVpIDwnP60T24Vf77&index=1"
  },
  {
    "index": 2,
    "videoId": "gu3yvuiERek",
    "title": "How to tell great stories // Storytelling for business and daily life",
    "estMinutes": 7,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=gu3yvuiERek&list=PLJEIgjwNUwH9dW3dhVpIDwnP60T24Vf77&index=2"
  },
  {
    "index": 3,
    "videoId": "o5GbgfiZSAA",
    "title": "Top Phrases for Agreeing and Disagreeing",
    "estMinutes": 7,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=o5GbgfiZSAA&list=PLJEIgjwNUwH9dW3dhVpIDwnP60T24Vf77&index=3"
  },
  {
    "index": 4,
    "videoId": "VZ-jrAy8mkE",
    "title": "How To Talk About Deadlines and Time Management // Top 5 Phrases",
    "estMinutes": 5,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=VZ-jrAy8mkE&list=PLJEIgjwNUwH9dW3dhVpIDwnP60T24Vf77&index=4"
  },
  {
    "index": 5,
    "videoId": "0KDc6fOxGyE",
    "title": "3 Polite English Phrases Everyone Needs To Know",
    "estMinutes": 1,
    "url": "https://www.youtube.com/watch?v=0KDc6fOxGyE&list=PLJEIgjwNUwH9dW3dhVpIDwnP60T24Vf77&index=5"
  },
  {
    "index": 6,
    "videoId": "wK9KuHQzd8Y",
    "title": "5 English Expressions You Will Hear Your Colleagues Say",
    "estMinutes": 5,
    "url": "https://www.youtube.com/watch?v=wK9KuHQzd8Y&list=PLJEIgjwNUwH9dW3dhVpIDwnP60T24Vf77&index=6"
  },
  {
    "index": 7,
    "videoId": "EfxL7HuffYw",
    "title": "5 Phrases For Tech Communication",
    "estMinutes": 5,
    "url": "https://www.youtube.com/watch?v=EfxL7HuffYw&list=PLJEIgjwNUwH9dW3dhVpIDwnP60T24Vf77&index=7"
  },
  {
    "index": 8,
    "videoId": "ULlsYMvYDFM",
    "title": "Want to grow in your career? You need SOFT SKILLS",
    "estMinutes": 7,
    "url": "https://www.youtube.com/watch?v=ULlsYMvYDFM&list=PLJEIgjwNUwH9dW3dhVpIDwnP60T24Vf77&index=8"
  }
];

export const LUCY_BUSINESS_ENGLISH_EPISODES: PlaylistEpisode[] = [
  {
    "index": 1,
    "videoId": "LrLJmLyWTbE",
    "title": "22 Business English Acronyms & Abbreviations You NEED",
    "estMinutes": 12,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=LrLJmLyWTbE&list=PLzMXToX8Kzqjbn3IlJjZEzqj8AsKe0jqB&index=1"
  },
  {
    "index": 2,
    "videoId": "QgjkjsqAzvo",
    "title": "SELF INTRODUCTION | How to Introduce Yourself in English | Tell Me About Yourself Interview Answer",
    "estMinutes": 17,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=QgjkjsqAzvo&list=PLzMXToX8Kzqjbn3IlJjZEzqj8AsKe0jqB&index=2"
  },
  {
    "index": 3,
    "videoId": "DLFPQb4cWuo",
    "title": "100 Common Business English Questions | How to Ask and Answer Questions Professionally in English",
    "estMinutes": 16,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=DLFPQb4cWuo&list=PLzMXToX8Kzqjbn3IlJjZEzqj8AsKe0jqB&index=3"
  },
  {
    "index": 4,
    "videoId": "owzPL9jaSU8",
    "title": "What English people SAY vs What English people MEAN! | Passive Aggressive Business English!",
    "estMinutes": 9,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=owzPL9jaSU8&list=PLzMXToX8Kzqjbn3IlJjZEzqj8AsKe0jqB&index=4"
  },
  {
    "index": 5,
    "videoId": "pfRw6wg-QqE",
    "title": "5 things you MUST KNOW to master Professional English | Business English",
    "estMinutes": 12,
    "url": "https://www.youtube.com/watch?v=pfRw6wg-QqE&list=PLzMXToX8Kzqjbn3IlJjZEzqj8AsKe0jqB&index=5"
  },
  {
    "index": 6,
    "videoId": "K7YCzpBA1Nw",
    "title": "If you know these 15 phrases, your professional English is EXCELLENT!",
    "estMinutes": 10,
    "url": "https://www.youtube.com/watch?v=K7YCzpBA1Nw&list=PLzMXToX8Kzqjbn3IlJjZEzqj8AsKe0jqB&index=6"
  },
  {
    "index": 7,
    "videoId": "hmhKtWZor7k",
    "title": "The 5 Business English Mistakes to AVOID! (Seriously!)",
    "estMinutes": 10,
    "url": "https://www.youtube.com/watch?v=hmhKtWZor7k&list=PLzMXToX8Kzqjbn3IlJjZEzqj8AsKe0jqB&index=7"
  },
  {
    "index": 8,
    "videoId": "Rxl9EDy2pxc",
    "title": "Business English Test: Can you pass it? (Listening + vocabulary exam)",
    "estMinutes": 8,
    "url": "https://www.youtube.com/watch?v=Rxl9EDy2pxc&list=PLzMXToX8Kzqjbn3IlJjZEzqj8AsKe0jqB&index=8"
  }
];

export const BEP_JOB_INTERVIEWS_EPISODES: PlaylistEpisode[] = [
  {
    "index": 1,
    "videoId": "AKUxbgjR9sg",
    "title": "English Interview Tips 1 | Job Interview in English Preparation",
    "estMinutes": 8,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=AKUxbgjR9sg&list=PLh0bLFae5jiqVXPHV9ijs-3z7QsSaXzUw&index=1"
  },
  {
    "index": 2,
    "videoId": "xk5rp4qCU8M",
    "title": "English Job Interview Tips and Tricks 2 - How to Answer Job Interview Questions in English",
    "estMinutes": 8,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=xk5rp4qCU8M&list=PLh0bLFae5jiqVXPHV9ijs-3z7QsSaXzUw&index=2"
  },
  {
    "index": 3,
    "videoId": "OGU7BeJ5bEs",
    "title": "English Job Interview Tips and Tricks 3 | English Job Interview Preparation",
    "estMinutes": 7,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=OGU7BeJ5bEs&list=PLh0bLFae5jiqVXPHV9ijs-3z7QsSaXzUw&index=3"
  }
];

export const ENGVID_BUSINESS_WORK_EPISODES: PlaylistEpisode[] = [
  {
    "index": 1,
    "videoId": "ZtKK8Hs5P98",
    "title": "2 Instant Upgrades for Your English | Speak English Powerfully",
    "estMinutes": 9,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=ZtKK8Hs5P98&list=PLs_glF4TIn5a_gCoap4RgS1pzj9DNyGtO&index=1"
  },
  {
    "index": 2,
    "videoId": "5JvxvKPHu0g",
    "title": "Working in English? Improve Your Writing!",
    "estMinutes": 17,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=5JvxvKPHu0g&list=PLs_glF4TIn5a_gCoap4RgS1pzj9DNyGtO&index=2"
  },
  {
    "index": 3,
    "videoId": "TWx2PfmC9qE",
    "title": "SPEAK ENGLISH POWERFULLY: Stop using these TWO words!",
    "estMinutes": 6,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=TWx2PfmC9qE&list=PLs_glF4TIn5a_gCoap4RgS1pzj9DNyGtO&index=3"
  },
  {
    "index": 4,
    "videoId": "284M8np140s",
    "title": "“Hello. How may I help you?” | Phone English for Professionals",
    "estMinutes": 12,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=284M8np140s&list=PLs_glF4TIn5a_gCoap4RgS1pzj9DNyGtO&index=4"
  },
  {
    "index": 5,
    "videoId": "NC0yFJ8UQ3k",
    "title": "How to Write a Professional Resume or CV: Similarities and Differences Explained",
    "estMinutes": 21,
    "url": "https://www.youtube.com/watch?v=NC0yFJ8UQ3k&list=PLs_glF4TIn5a_gCoap4RgS1pzj9DNyGtO&index=5"
  },
  {
    "index": 6,
    "videoId": "ygDR-FDDqrQ",
    "title": "Don't Use \"SAID\"! Use These 8 Specific English Verbs Instead",
    "estMinutes": 9,
    "url": "https://www.youtube.com/watch?v=ygDR-FDDqrQ&list=PLs_glF4TIn5a_gCoap4RgS1pzj9DNyGtO&index=6"
  },
  {
    "index": 7,
    "videoId": "U2PFFDUA4ic",
    "title": "Speak Confidently at Work: 8 Professional English Phrasal Verbs",
    "estMinutes": 11,
    "url": "https://www.youtube.com/watch?v=U2PFFDUA4ic&list=PLs_glF4TIn5a_gCoap4RgS1pzj9DNyGtO&index=7"
  },
  {
    "index": 8,
    "videoId": "xXiUzzkN8z0",
    "title": "5 English Expressions for Busy People",
    "estMinutes": 11,
    "url": "https://www.youtube.com/watch?v=xXiUzzkN8z0&list=PLs_glF4TIn5a_gCoap4RgS1pzj9DNyGtO&index=8"
  }
];

export const THREE_BLUE_ONE_BROWN_AI_EPISODES: PlaylistEpisode[] = [
  {
    "index": 1,
    "videoId": "aircAruvnKk",
    "title": "But what is a neural network? | Deep learning chapter 1",
    "estMinutes": 19,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=aircAruvnKk&list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi&index=1"
  },
  {
    "index": 2,
    "videoId": "IHZwWFHWa-w",
    "title": "Gradient descent, how neural networks learn | Deep Learning Chapter 2",
    "estMinutes": 21,
    "url": "https://www.youtube.com/watch?v=IHZwWFHWa-w&list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi&index=2"
  },
  {
    "index": 3,
    "videoId": "Ilg3gGewQ5U",
    "title": "Backpropagation, intuitively | Deep Learning Chapter 3",
    "estMinutes": 13,
    "url": "https://www.youtube.com/watch?v=Ilg3gGewQ5U&list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi&index=3"
  },
  {
    "index": 4,
    "videoId": "tIeHLnjs5U8",
    "title": "Backpropagation calculus | Deep Learning Chapter 4",
    "estMinutes": 10,
    "url": "https://www.youtube.com/watch?v=tIeHLnjs5U8&list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi&index=4"
  },
  {
    "index": 5,
    "videoId": "LPZh9BOjkQs",
    "title": "Large Language Models explained briefly",
    "estMinutes": 8,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=LPZh9BOjkQs&list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi&index=5"
  },
  {
    "index": 6,
    "videoId": "wjZofJX0v4M",
    "title": "Transformers, the tech behind LLMs | Deep Learning Chapter 5",
    "estMinutes": 27,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=wjZofJX0v4M&list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi&index=6"
  }
];

export const PLAIN_BAGEL_TRADING_EPISODES: PlaylistEpisode[] = [
  {
    "index": 1,
    "videoId": "J_389UPEf68",
    "title": "Welcome To The Plain Bagel",
    "estMinutes": 2,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=J_389UPEf68&list=PLD18sR-9Y-XHGlrT_3aKElcyzz9eTDGsy&index=1"
  },
  {
    "index": 2,
    "videoId": "I81xqr8HzBE",
    "title": "The Fundamentals | Why is Investing Important?",
    "estMinutes": 9,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=I81xqr8HzBE&list=PLD18sR-9Y-XHGlrT_3aKElcyzz9eTDGsy&index=2"
  },
  {
    "index": 3,
    "videoId": "V-fg5phkl1g",
    "title": "Bonds | Using Debt to Invest",
    "estMinutes": 7,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=V-fg5phkl1g&list=PLD18sR-9Y-XHGlrT_3aKElcyzz9eTDGsy&index=3"
  },
  {
    "index": 4,
    "videoId": "vZCGsi5pfso",
    "title": "Stocks | How Equity Earns You Money",
    "estMinutes": 8,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=vZCGsi5pfso&list=PLD18sR-9Y-XHGlrT_3aKElcyzz9eTDGsy&index=4"
  },
  {
    "index": 5,
    "videoId": "mtcBKGbyE70",
    "title": "Cash Equivalents & Alternatives | Non Traditional Investments",
    "estMinutes": 9,
    "url": "https://www.youtube.com/watch?v=mtcBKGbyE70&list=PLD18sR-9Y-XHGlrT_3aKElcyzz9eTDGsy&index=5"
  },
  {
    "index": 6,
    "videoId": "ICBgPBswovQ",
    "title": "Managed Solutions | Mutual Funds & More",
    "estMinutes": 9,
    "url": "https://www.youtube.com/watch?v=ICBgPBswovQ&list=PLD18sR-9Y-XHGlrT_3aKElcyzz9eTDGsy&index=6"
  }
];

export const NETWORKCHUCK_CCNA_EPISODES: PlaylistEpisode[] = [
  {
    "index": 1,
    "videoId": "S7MNX_UD7vY",
    "title": "FREE CCNA // What is a Network? // Day 0",
    "estMinutes": 11,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=S7MNX_UD7vY&list=PLIhvC56v63IJVXv0GJcl9vO5Z6znCVb1P&index=1"
  },
  {
    "index": 2,
    "videoId": "9eH16Fxeb9o",
    "title": "What is a SWITCH? // FREE CCNA // Day 1",
    "estMinutes": 23,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=9eH16Fxeb9o&list=PLIhvC56v63IJVXv0GJcl9vO5Z6znCVb1P&index=2"
  },
  {
    "index": 3,
    "videoId": "p9ScLm9S3B4",
    "title": "What is a ROUTER? // FREE CCNA // EP 2",
    "estMinutes": 22,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=p9ScLm9S3B4&list=PLIhvC56v63IJVXv0GJcl9vO5Z6znCVb1P&index=3"
  },
  {
    "index": 4,
    "videoId": "CRdL1PcherM",
    "title": "what is TCP/IP and OSI? // FREE CCNA // EP 3",
    "estMinutes": 12,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=CRdL1PcherM&list=PLIhvC56v63IJVXv0GJcl9vO5Z6znCVb1P&index=4"
  },
  {
    "index": 5,
    "videoId": "3kfO61Mensg",
    "title": "REAL LIFE example!! (TCP/IP and OSI layers) // FREE CCNA // EP 4",
    "estMinutes": 17,
    "url": "https://www.youtube.com/watch?v=3kfO61Mensg&list=PLIhvC56v63IJVXv0GJcl9vO5Z6znCVb1P&index=5"
  },
  {
    "index": 6,
    "videoId": "oIRkXulqJA4",
    "title": "how the OSI model works on YouTube (Application and Transport Layers) // FREE CCNA // EP 5",
    "estMinutes": 22,
    "url": "https://www.youtube.com/watch?v=oIRkXulqJA4&list=PLIhvC56v63IJVXv0GJcl9vO5Z6znCVb1P&index=6"
  }
];

export const BBC_REAL_EASY_ENGLISH_EPISODES: PlaylistEpisode[] = [
  {
    "index": 1,
    "videoId": "60DxmhYEyHI",
    "title": "Do you get embarrassed easily? | Improve your listening with Real Easy English",
    "estMinutes": 8,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=60DxmhYEyHI&list=PLcetZ6gSk96_IQnT7zKUjp7GtQeeGDI1a&index=1"
  },
  {
    "index": 2,
    "videoId": "Z6pHAPhiQqM",
    "title": "Do you like to relax in the countryside? | Improve your listening with Real Easy English",
    "estMinutes": 7,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=Z6pHAPhiQqM&list=PLcetZ6gSk96_IQnT7zKUjp7GtQeeGDI1a&index=2"
  },
  {
    "index": 3,
    "videoId": "z5H_dK2b7K0",
    "title": "Do you like weddings? | Improve your listening with Real Easy English",
    "estMinutes": 7,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=z5H_dK2b7K0&list=PLcetZ6gSk96_IQnT7zKUjp7GtQeeGDI1a&index=3"
  },
  {
    "index": 4,
    "videoId": "LMtpF7ZQqGA",
    "title": "Octopuses or dolphins? Which is your favourite? | Improve your listening with Real Easy English",
    "estMinutes": 5,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=LMtpF7ZQqGA&list=PLcetZ6gSk96_IQnT7zKUjp7GtQeeGDI1a&index=4"
  },
  {
    "index": 5,
    "videoId": "VFA53-P4yPo",
    "title": "Tips for feeling confident in job interviews | Improve your listening with Real Easy English",
    "estMinutes": 6,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=VFA53-P4yPo&list=PLcetZ6gSk96_IQnT7zKUjp7GtQeeGDI1a&index=5"
  },
  {
    "index": 6,
    "videoId": "KHimUkNBDiQ",
    "title": "What are your favourite famous sites? | Improve your listening with Real Easy English",
    "estMinutes": 7,
    "url": "https://www.youtube.com/watch?v=KHimUkNBDiQ&list=PLcetZ6gSk96_IQnT7zKUjp7GtQeeGDI1a&index=6"
  },
  {
    "index": 7,
    "videoId": "I4G9TjlbdtM",
    "title": "Films at home or at the cinema - which is better? | Improve your listening with Real Easy English",
    "estMinutes": 7,
    "url": "https://www.youtube.com/watch?v=I4G9TjlbdtM&list=PLcetZ6gSk96_IQnT7zKUjp7GtQeeGDI1a&index=7"
  },
  {
    "index": 8,
    "videoId": "0W6PymVdXVw",
    "title": "I enjoy flying but airports are stressful | Improve your listening with Real Easy English",
    "estMinutes": 6,
    "url": "https://www.youtube.com/watch?v=0W6PymVdXVw&list=PLcetZ6gSk96_IQnT7zKUjp7GtQeeGDI1a&index=8"
  }
];

export const LUCY_5DAY_SHADOWING_EPISODES: PlaylistEpisode[] = [
  {
    "index": 1,
    "videoId": "DZWsQyRDKJw",
    "title": "5-Day English Shadowing Challenge | Day 5: Review + Final Test",
    "estMinutes": 15,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=DZWsQyRDKJw&list=PLzMXToX8KzqiATq_p6P9jvR2kyQAnvBW7&index=1"
  },
  {
    "index": 2,
    "videoId": "UINkViUsX_Q",
    "title": "5-Day English Shadowing Challenge | Day 4: Conversation",
    "estMinutes": 15,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=UINkViUsX_Q&list=PLzMXToX8KzqiATq_p6P9jvR2kyQAnvBW7&index=2"
  },
  {
    "index": 3,
    "videoId": "o6caN1HSCng",
    "title": "5-Day English Shadowing Challenge | Day 3: Pronunciation",
    "estMinutes": 20,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=o6caN1HSCng&list=PLzMXToX8KzqiATq_p6P9jvR2kyQAnvBW7&index=3"
  },
  {
    "index": 4,
    "videoId": "pbWBnGycAOo",
    "title": "5-Day English Shadowing Challenge | Day 2: Grammar",
    "estMinutes": 16,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=pbWBnGycAOo&list=PLzMXToX8KzqiATq_p6P9jvR2kyQAnvBW7&index=4"
  },
  {
    "index": 5,
    "videoId": "YxKALSesXiE",
    "title": "5-Day English Shadowing Challenge | Day 1: Vocabulary",
    "estMinutes": 17,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=YxKALSesXiE&list=PLzMXToX8KzqiATq_p6P9jvR2kyQAnvBW7&index=5"
  }
];

export const VOA_ENGLISH_IN_A_MINUTE_EPISODES: PlaylistEpisode[] = [
  {
    "index": 1,
    "videoId": "J8EWSLZ36s0",
    "title": "English in a Minute: Dish It Out but Can't Take It",
    "estMinutes": 1,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=J8EWSLZ36s0&list=PLd9hCvj34W5hJZwjdghwQQi3XhpSZO9sx&index=1"
  },
  {
    "index": 2,
    "videoId": "gBYnewP1MmY",
    "title": "English in a Minute: Pie in the Sky",
    "estMinutes": 1,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=gBYnewP1MmY&list=PLd9hCvj34W5hJZwjdghwQQi3XhpSZO9sx&index=2"
  },
  {
    "index": 3,
    "videoId": "DLi2txV9IVc",
    "title": "English in a Minute: On the Ball",
    "estMinutes": 1,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=DLi2txV9IVc&list=PLd9hCvj34W5hJZwjdghwQQi3XhpSZO9sx&index=3"
  },
  {
    "index": 4,
    "videoId": "mqPgWweY1vA",
    "title": "English in a Minute: Hold Your Horses",
    "estMinutes": 1,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=mqPgWweY1vA&list=PLd9hCvj34W5hJZwjdghwQQi3XhpSZO9sx&index=4"
  },
  {
    "index": 5,
    "videoId": "oeIUhjCyNDM",
    "title": "English in a Minute: Strike a Chord",
    "estMinutes": 1,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=oeIUhjCyNDM&list=PLd9hCvj34W5hJZwjdghwQQi3XhpSZO9sx&index=5"
  },
  {
    "index": 6,
    "videoId": "b_ka3-253h0",
    "title": "English in a Minute: No Brainer",
    "estMinutes": 1,
    "url": "https://www.youtube.com/watch?v=b_ka3-253h0&list=PLd9hCvj34W5hJZwjdghwQQi3XhpSZO9sx&index=6"
  },
  {
    "index": 7,
    "videoId": "tyN89pAw_JU",
    "title": "English in a Minute: Stuck in a Rut",
    "estMinutes": 1,
    "url": "https://www.youtube.com/watch?v=tyN89pAw_JU&list=PLd9hCvj34W5hJZwjdghwQQi3XhpSZO9sx&index=7"
  },
  {
    "index": 8,
    "videoId": "BKNJxpdNAtY",
    "title": "English in a Minute: Break the News",
    "estMinutes": 1,
    "url": "https://www.youtube.com/watch?v=BKNJxpdNAtY&list=PLd9hCvj34W5hJZwjdghwQQi3XhpSZO9sx&index=8"
  }
];

export const BBC_ENGLISH_WE_SPEAK_EPISODES: PlaylistEpisode[] = [
  {
    "index": 1,
    "videoId": "EHLXowOB-QQ",
    "title": "What does 'big deal' mean?",
    "estMinutes": 3,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=EHLXowOB-QQ&list=PLcetZ6gSk96_sototkO7HFkGA8zL8H0lq&index=1"
  },
  {
    "index": 2,
    "videoId": "KZL4iPBSfEw",
    "title": "Oomph - The English We Speak",
    "estMinutes": 3,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=KZL4iPBSfEw&list=PLcetZ6gSk96_sototkO7HFkGA8zL8H0lq&index=2"
  },
  {
    "index": 3,
    "videoId": "HRjIzEmaKVs",
    "title": "What does 'small talk' mean?",
    "estMinutes": 3,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=HRjIzEmaKVs&list=PLcetZ6gSk96_sototkO7HFkGA8zL8H0lq&index=3"
  },
  {
    "index": 4,
    "videoId": "sOV0ztexBA0",
    "title": "What does 'lowkey' mean? The English We Speak",
    "estMinutes": 4,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=sOV0ztexBA0&list=PLcetZ6gSk96_sototkO7HFkGA8zL8H0lq&index=4"
  },
  {
    "index": 5,
    "videoId": "kKX0o58iJR8",
    "title": "What does 'like riding a bike' mean?",
    "estMinutes": 3,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=kKX0o58iJR8&list=PLcetZ6gSk96_sototkO7HFkGA8zL8H0lq&index=5"
  },
  {
    "index": 6,
    "videoId": "39A3og7enz8",
    "title": "What is a 'social media influencer'?",
    "estMinutes": 3,
    "url": "https://www.youtube.com/watch?v=39A3og7enz8&list=PLcetZ6gSk96_sototkO7HFkGA8zL8H0lq&index=6"
  },
  {
    "index": 7,
    "videoId": "7G09ElS_2-A",
    "title": "That'll teach you! : The English We Speak",
    "estMinutes": 3,
    "url": "https://www.youtube.com/watch?v=7G09ElS_2-A&list=PLcetZ6gSk96_sototkO7HFkGA8zL8H0lq&index=7"
  },
  {
    "index": 8,
    "videoId": "F2a9uPEGPKo",
    "title": "What does 'to play a blinder' mean?",
    "estMinutes": 3,
    "url": "https://www.youtube.com/watch?v=F2a9uPEGPKo&list=PLcetZ6gSk96_sototkO7HFkGA8zL8H0lq&index=8"
  }
];

export const ENGVID_BEGINNER_GRAMMAR_EPISODES: PlaylistEpisode[] = [
  {
    "index": 1,
    "videoId": "_mqQBMVvsqA",
    "title": "Emma’s Life Advice: Give Advice in English with “SHOULD”",
    "estMinutes": 13,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=_mqQBMVvsqA&list=PLs_glF4TIn5ZjELbt_an9eKO-YdBgub1k&index=1"
  },
  {
    "index": 2,
    "videoId": "-SEEl-jDNCk",
    "title": "“Emma’s friend” or “the friend of Emma”? | Easy English Grammar",
    "estMinutes": 15,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=-SEEl-jDNCk&list=PLs_glF4TIn5ZjELbt_an9eKO-YdBgub1k&index=2"
  },
  {
    "index": 3,
    "videoId": "9ECaFn1US5k",
    "title": "5 Confusing English Verbs: SAY, TELL, ASK, SPEAK, TALK",
    "estMinutes": 1,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=9ECaFn1US5k&list=PLs_glF4TIn5ZjELbt_an9eKO-YdBgub1k&index=3"
  },
  {
    "index": 4,
    "videoId": "ZyhKi0pRwEw",
    "title": "“MY” or “MINE”? “YOUR” or “YOURS”? | English Grammar – Possessive Pronouns & Adjectives",
    "estMinutes": 12,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=ZyhKi0pRwEw&list=PLs_glF4TIn5ZjELbt_an9eKO-YdBgub1k&index=4"
  },
  {
    "index": 5,
    "videoId": "Z4j5MZ3PblA",
    "title": "Learn English Adverbs FAST! (-ly, -ward, -wise, and more)",
    "estMinutes": 7,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=Z4j5MZ3PblA&list=PLs_glF4TIn5ZjELbt_an9eKO-YdBgub1k&index=5"
  },
  {
    "index": 6,
    "videoId": "32vMzgr8dUM",
    "title": "ENGLISH GRAMMAR CHALLENGE: AT, ON, or IN? | Prepositions",
    "estMinutes": 12,
    "url": "https://www.youtube.com/watch?v=32vMzgr8dUM&list=PLs_glF4TIn5ZjELbt_an9eKO-YdBgub1k&index=6"
  },
  {
    "index": 7,
    "videoId": "8qNYkYfQKZw",
    "title": "THIS or THAT? THESE or THOSE? Master English Demonstratives!",
    "estMinutes": 14,
    "url": "https://www.youtube.com/watch?v=8qNYkYfQKZw&list=PLs_glF4TIn5ZjELbt_an9eKO-YdBgub1k&index=7"
  },
  {
    "index": 8,
    "videoId": "vwPE6ak61RY",
    "title": "The TOP 5 English Mistakes I See",
    "estMinutes": 12,
    "url": "https://www.youtube.com/watch?v=vwPE6ak61RY&list=PLs_glF4TIn5ZjELbt_an9eKO-YdBgub1k&index=8"
  }
];

export const ENGVID_INTERMEDIATE_GRAMMAR_EPISODES: PlaylistEpisode[] = [
  {
    "index": 1,
    "videoId": "MSYdI4sFlu8",
    "title": "Beginner → Intermediate → Advanced: Upgrade Your English Sentences with “ALTHOUGH”",
    "estMinutes": 19,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=MSYdI4sFlu8&list=PLs_glF4TIn5YtumSFsPXjIrPMtcRxDJoP&index=1"
  },
  {
    "index": 2,
    "videoId": "qrlRhe9yn88",
    "title": "How to Ask English Questions Correctly",
    "estMinutes": 9,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=qrlRhe9yn88&list=PLs_glF4TIn5YtumSFsPXjIrPMtcRxDJoP&index=2"
  },
  {
    "index": 3,
    "videoId": "ee9MGLIBl-A",
    "title": "What Do Prepositions Actually Do? 3 Things You Need to Know",
    "estMinutes": 11,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=ee9MGLIBl-A&list=PLs_glF4TIn5YtumSFsPXjIrPMtcRxDJoP&index=3"
  },
  {
    "index": 4,
    "videoId": "PAUZdF8TGjY",
    "title": "Confusing English Grammar: “HAS BEEN” or “HAS GONE”?",
    "estMinutes": 7,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=PAUZdF8TGjY&list=PLs_glF4TIn5YtumSFsPXjIrPMtcRxDJoP&index=4"
  },
  {
    "index": 5,
    "videoId": "IA2jZAA7JjM",
    "title": "Master English Time: HAVE, HAVE HAD, HAD HAD, WILL HAVE HAD",
    "estMinutes": 13,
    "isHighYield": true,
    "url": "https://www.youtube.com/watch?v=IA2jZAA7JjM&list=PLs_glF4TIn5YtumSFsPXjIrPMtcRxDJoP&index=5"
  },
  {
    "index": 6,
    "videoId": "XiesATEtpUo",
    "title": "Ask Perfect English Questions | 20 Forms You Should Know",
    "estMinutes": 14,
    "url": "https://www.youtube.com/watch?v=XiesATEtpUo&list=PLs_glF4TIn5YtumSFsPXjIrPMtcRxDJoP&index=6"
  },
  {
    "index": 7,
    "videoId": "8gNzzogwFEY",
    "title": "Present Perfect? Past Simple? Avoid These 6 English Mistakes",
    "estMinutes": 8,
    "url": "https://www.youtube.com/watch?v=8gNzzogwFEY&list=PLs_glF4TIn5YtumSFsPXjIrPMtcRxDJoP&index=7"
  },
  {
    "index": 8,
    "videoId": "DsFT8exiG5o",
    "title": "Stop Confusing People: Use Question Words Properly in English",
    "estMinutes": 16,
    "url": "https://www.youtube.com/watch?v=DsFT8exiG5o&list=PLs_glF4TIn5YtumSFsPXjIrPMtcRxDJoP&index=8"
  }
];

// Verified YouTube Playlist: Droos Online (Ahmed Abu Zaid) Ordered English Course (PL5isa5XjlZ5qKX61YuOdq-aoFy3ZHF_hb)
export const DROOS_ONLINE_ORDERED_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: 'IUgA--KgtMc', title: 'كيف تعلم نفسك اللغة الإنجليزية وتتكلمها بطلاقة', titleAr: 'الحلقة ١: كيف تعلم نفسك الإنجليزية وتتكلمها بطلاقة', estMinutes: 13, isHighYield: true, url: 'https://www.youtube.com/watch?v=IUgA--KgtMc&list=PL5isa5XjlZ5qKX61YuOdq-aoFy3ZHF_hb&index=1' },
  { index: 2, videoId: 'i-KEpmUlMNU', title: 'أسهل طريقة لحفظ واكتساب كلمات جديدة في اللغة الإنجليزية', titleAr: 'الحلقة ٢: أسهل طريقة لحفظ واكتساب الكلمات بدون نسيان', estMinutes: 12, isHighYield: true, url: 'https://www.youtube.com/watch?v=i-KEpmUlMNU&list=PL5isa5XjlZ5qKX61YuOdq-aoFy3ZHF_hb&index=2' },
  { index: 3, videoId: '6aycYAFLB5k', title: 'أسهل طريقة لتعلم وإتقان قواعد اللغة الإنجليزية في 6 أيام فقط', titleAr: 'الحلقة ٣: خريطة إتقان القواعد ببساطة', estMinutes: 14, isHighYield: true, url: 'https://www.youtube.com/watch?v=6aycYAFLB5k&list=PL5isa5XjlZ5qKX61YuOdq-aoFy3ZHF_hb&index=3' },
  { index: 4, videoId: 'rlbFDiuwlF0', title: '1- شرح زمن المضارع البسيط Present Simple', titleAr: 'الحلقة ٤: شرح زمن المضارع البسيط (Present Simple)', estMinutes: 11, isHighYield: true, url: 'https://www.youtube.com/watch?v=rlbFDiuwlF0&list=PL5isa5XjlZ5qKX61YuOdq-aoFy3ZHF_hb&index=4' },
  { index: 5, videoId: '5TjpEcrNbCc', title: '2- شرح زمن الماضي البسيط Past Simple Tense', titleAr: 'الحلقة ٥: شرح زمن الماضي البسيط (Past Simple)', estMinutes: 11, isHighYield: true, url: 'https://www.youtube.com/watch?v=5TjpEcrNbCc&list=PL5isa5XjlZ5qKX61YuOdq-aoFy3ZHF_hb&index=5' },
  { index: 6, videoId: 'TDh-m2xLyg8', title: '3- شرح زمن المستقبل البسيط في اللغة الإنجليزية Future Simple Tense', titleAr: 'الحلقة ٦: شرح زمن المستقبل البسيط (Future Simple)', estMinutes: 9, url: 'https://www.youtube.com/watch?v=TDh-m2xLyg8&list=PL5isa5XjlZ5qKX61YuOdq-aoFy3ZHF_hb&index=6' },
];

// Verified YouTube Playlist: Learn English with Ehab (Ehab Rashwan) 5000 Words with Pronunciation (PLtRoCxMPVuee-Rm7ESN5Jxl4ruWRe6ukO)
export const EHAB_RASHWAN_5000_WORDS_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: 'tpBkAMRI9tw', title: 'تعلم 5000 كلمة وجملة إنجليزية من الصفر - نطق صحيح واستخدام عملي - الدرس 1', titleAr: 'الدرس ١: الكلمات الأولى بالنطق الصحيح للمتحدثين بالعربية', estMinutes: 14, isHighYield: true, url: 'https://www.youtube.com/watch?v=tpBkAMRI9tw&list=PLtRoCxMPVuee-Rm7ESN5Jxl4ruWRe6ukO&index=1' },
  { index: 2, videoId: 'h9zxQzKxl6w', title: 'تعلم 5000 كلمة وجملة إنجليزية من الصفر - نطق صحيح واستخدام عملي - الدرس 2', titleAr: 'الدرس ٢: مخارج الحروف وتطبيق الكلمات في جمل قصيرة', estMinutes: 14, isHighYield: true, url: 'https://www.youtube.com/watch?v=h9zxQzKxl6w&list=PLtRoCxMPVuee-Rm7ESN5Jxl4ruWRe6ukO&index=2' },
  { index: 3, videoId: 'nZx8FigvrPg', title: '5000 كلمة إنجليزية هامة في تعلم الإنجليزية - الدرس الثالث (3)', titleAr: 'الدرس ٣: كلمات يومية ونطق عملي واضح', estMinutes: 13, url: 'https://www.youtube.com/watch?v=nZx8FigvrPg&list=PLtRoCxMPVuee-Rm7ESN5Jxl4ruWRe6ukO&index=3' },
  { index: 4, videoId: 'RVBpHvm-Mok', title: '5000 كلمة إنجليزية هامة في تعلم الإنجليزية - الدرس الرابع (4)', titleAr: 'الدرس ٤: مفردات أساسية وتثبيت النطق', estMinutes: 13, url: 'https://www.youtube.com/watch?v=RVBpHvm-Mok&list=PLtRoCxMPVuee-Rm7ESN5Jxl4ruWRe6ukO&index=4' },
  { index: 5, videoId: 'CjpnKd2L6iw', title: '5000 كلمة إنجليزية هامة في تعلم الإنجليزية - الدرس الخامس (5)', titleAr: 'الدرس ٥: جمل قصيرة من الواقع اليومي', estMinutes: 12, url: 'https://www.youtube.com/watch?v=CjpnKd2L6iw&list=PLtRoCxMPVuee-Rm7ESN5Jxl4ruWRe6ukO&index=5' },
  { index: 6, videoId: 'R4F_HVyVVyg', title: '5000 كلمة إنجليزية هامة في تعلم الإنجليزية - الدرس السادس (6)', titleAr: 'الدرس ٦: مراجعة النطق الصحيح وبناء الجمل', estMinutes: 12, url: 'https://www.youtube.com/watch?v=R4F_HVyVVyg&list=PLtRoCxMPVuee-Rm7ESN5Jxl4ruWRe6ukO&index=6' },
];

// Verified YouTube Playlist: EnglishClass101 Must-Watch Beginner Lessons (PL5bLw9Uguvv3SUCYKA6S4-TRGHkPkfupJ)
export const ENGLISHCLASS101_BEGINNER_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: 'WCpPYQuHkyM', title: 'Learn the Top 25 Must-Know English Phrases!', titleAr: 'أهم ٢٥ عبارة أساسية للمبتدئين', estMinutes: 12, isHighYield: true, url: 'https://www.youtube.com/watch?v=WCpPYQuHkyM&list=PL5bLw9Uguvv3SUCYKA6S4-TRGHkPkfupJ&index=1' },
  { index: 2, videoId: 'juKd26qkNAw', title: 'Learn English in 30 Minutes - ALL the English Basics You Need', titleAr: 'كل الأساسيات البصرية للمبتدئين في ٣٠ دقيقة', estMinutes: 30, isHighYield: true, url: 'https://www.youtube.com/watch?v=juKd26qkNAw&list=PL5bLw9Uguvv3SUCYKA6S4-TRGHkPkfupJ&index=2' },
  { index: 3, videoId: 'PD68mKBSaHU', title: '25 Minutes of English Listening Comprehension for Absolute Beginners', titleAr: '٢٥ دقيقة استماع بصري للمبتدئين من الصفر', estMinutes: 25, isHighYield: true, url: 'https://www.youtube.com/watch?v=PD68mKBSaHU&list=PL5bLw9Uguvv3SUCYKA6S4-TRGHkPkfupJ&index=5' },
  { index: 4, videoId: 'RiGvfKmpsCI', title: 'Learn English in 90 Minutes - Visual Beginner Compilation', titleAr: 'مراجعة بصرية شاملة للمفردات والمحادثة البسيطة', estMinutes: 90, url: 'https://www.youtube.com/watch?v=RiGvfKmpsCI&list=PL5bLw9Uguvv3SUCYKA6S4-TRGHkPkfupJ&index=4' },
  { index: 5, videoId: 'QTJ02h7uiXs', title: 'Learn English in 3 Hours - ALL You Need to Master English Conversation', titleAr: 'مسار المحادثة البصرية المتدرجة للمبتدئين', estMinutes: 60, url: 'https://www.youtube.com/watch?v=QTJ02h7uiXs&list=PL5bLw9Uguvv3SUCYKA6S4-TRGHkPkfupJ&index=3' },
];

// Verified YouTube Playlist: EnglishClass101 Basic Vocabulary (PL5bLw9Uguvv3kSpd1tM79vb0DGAG67dab)
export const ENGLISHCLASS101_VOCAB_EPISODES: PlaylistEpisode[] = [
  { index: 1, videoId: 'nVph06CxohU', title: '40 English Words for Everyday Life - Basic Vocabulary #2', titleAr: 'المجموعة ١: كلمات يومية مصورة بالنطق البطيء', estMinutes: 6, isHighYield: true, url: 'https://www.youtube.com/watch?v=nVph06CxohU&list=PL5bLw9Uguvv3kSpd1tM79vb0DGAG67dab&index=2' },
  { index: 2, videoId: 'Am_mXyty_MM', title: '60 English Words for Everyday Life - Basic Vocabulary #3', titleAr: 'المجموعة ٢: مفردات البيت والأشياء المحيطة', estMinutes: 6, isHighYield: true, url: 'https://www.youtube.com/watch?v=Am_mXyty_MM&list=PL5bLw9Uguvv3kSpd1tM79vb0DGAG67dab&index=3' },
  { index: 3, videoId: 'mJCqlJHkG5s', title: '80 English Words for Everyday Life - Basic Vocabulary #4', titleAr: 'المجموعة ٣: أفعال يومية أساسية بالصورة والصوت', estMinutes: 6, url: 'https://www.youtube.com/watch?v=mJCqlJHkG5s&list=PL5bLw9Uguvv3kSpd1tM79vb0DGAG67dab&index=4' },
  { index: 4, videoId: 'FK9N6SNvPqE', title: '100 English Words for Everyday Life - Basic Vocabulary #5', titleAr: 'المجموعة ٤: ١٠٠ كلمة أساسية للمبتدئين', estMinutes: 7, url: 'https://www.youtube.com/watch?v=FK9N6SNvPqE&list=PL5bLw9Uguvv3kSpd1tM79vb0DGAG67dab&index=5' },
  { index: 5, videoId: 'JzTe8TZWJ10', title: '120 English Words for Everyday Life - Basic Vocabulary #6', titleAr: 'المجموعة ٥: ١٢٠ كلمة شائعة في الحياة اليومية', estMinutes: 7, url: 'https://www.youtube.com/watch?v=JzTe8TZWJ10&list=PL5bLw9Uguvv3kSpd1tM79vb0DGAG67dab&index=6' },
];

export const CURRICULUM_RESOURCES: VideoResource[] = [
  // =========================================================================
  // PHASE 1: A0 FROM ZERO (Days 1–3) — الحروف، الأصوات، الأرقام، التحيات، والضمائر
  // =========================================================================
  {
    id: 'res-zamerican-letters',
    kind: 'playlist',
    track: 'recommended',
    cefrLevel: 'A0',
    titleAr: 'كورس البداية من الصفر: الحروف، الكلمات الأولى، الأرقام والوقت — المستوى ١ (ZAmericanEnglish)',
    titleEn: 'English From Zero Level 1: First Words, Family, Numbers & Time — ZAmericanEnglish',
    channel: 'zAmericanEnglish',
    category: 'foundation',
    descriptionAr:
      'نقطة البداية الحقيقية من الصفر (A0): طريقة البداية الصحيحة، أهم الكلمات اليومية، العائلة، المنزل، الأرقام، والوقت خطوة بخطوة.',
    whyRecommendedAr:
      'يؤسس لك قاعدة A0 من الصفر قبل القواعد المعقدة حتى تفهم الأساسيات بثقة كاملة.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLp22-4PivYmIFAnru_L7fnMhSV5YffLTZ',
    playlistId: 'PLp22-4PivYmIFAnru_L7fnMhSV5YffLTZ',
    estMinutes: 60,
    episodes: ZAMERICAN_FROM_ZERO_EPISODES,
    defaultRange: {
      startEpisode: 1,
      endEpisode: 10,
      selectedEpisodes: [1, 3, 4, 9, 10],
    },
    recommendedEpisodes: [1, 3, 4, 7, 9, 10, 11, 13],
    dayHint: 1,
    slotHint: 'morning1',
    priority: 'critical',
    learningGoals: ['general_foundation', 'daily_fluency', 'listening_speaking', 'work_career'],
    bestForPlans: ['general_foundation', 'daily_fluency'],
    planPriorityByGoal: { daily_fluency: 96, general_foundation: 99, listening_speaking: 88, work_career: 65 },
    interviewTypes: ['general_foundation', 'daily_fluency', 'listening_speaking', 'work_career'],
    linkedQuizId: 'quiz-a0-alphabet-greetings',
    tags: ['A0 من الصفر', 'الحروف والأرقام', 'ZAmericanEnglish'],
  },
  {
    id: 'res-rachel-alphabet',
    kind: 'video',
    track: 'recommended',
    cefrLevel: 'A0',
    titleAr: 'نطق الحروف الأبجدية A–Z بوضوح تام بالأكسنت الأمريكي (Rachel’s English)',
    titleEn: 'How to Pronounce the English Alphabet A–Z — Rachel’s English',
    channel: "Rachel's English",
    category: 'phonetics',
    descriptionAr:
      'شرح عملي قصير (٨ دقائق) لحركة الفم واللسان عند نطق كل حرف من A إلى Z لتفادي الخلط المبكر بين الحروف المتشابهة.',
    whyRecommendedAr:
      'إتقان نطق أسماء الحروف الـ ٢٦ منذ اليوم الأول يساعدك في التهجئة وقراءة الكلمات الجديدة فوراً.',
    youtubeUrl: 'https://www.youtube.com/watch?v=LnXUl2e2Np0',
    videoId: 'LnXUl2e2Np0',
    durationSec: 494,
    estMinutes: 8,
    dayHint: 1,
    slotHint: 'morning2',
    priority: 'critical',
    learningGoals: ['listening_speaking', 'general_foundation', 'daily_fluency'],
    bestForPlans: ['listening_speaking', 'general_foundation'],
    planPriorityByGoal: { daily_fluency: 86, general_foundation: 92, listening_speaking: 95, work_career: 64 },
    interviewTypes: ['general_foundation', 'listening_speaking', 'daily_fluency'],
    linkedQuizId: 'quiz-a0-alphabet-greetings',
    tags: ['A0 الحروف', 'Rachel', 'نطق أمريكي'],
  },
  {
    id: 'res-zamerican-phonetics',
    kind: 'playlist',
    track: 'recommended',
    cefrLevel: 'A0',
    titleAr: 'كورس الصوتيات ونطق الحروف من الصفر — الحلقات ١–٤ (ZAmericanEnglish)',
    titleEn: 'Phonetics & Letter Sounds Mastery Level 1 (Ep 1–4) — ZAmericanEnglish',
    channel: 'zAmericanEnglish',
    category: 'phonetics',
    descriptionAr:
      'أقوى مرجع صوتيات للمتحدثين بالعربية يبدأ حرفياً من الصفر بنطق الحروف ومخارج الأصوات الأساسية (الحلقات ١–٤ أولاً، مع توفر ١٤ حلقة كاملة).',
    whyRecommendedAr:
      'ضبط مخارج الحروف والأصوات في الأيام الأولى يبني أساساً سليماً للنطق والاستماع طوال الرحلة.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc',
    playlistId: 'PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc',
    estMinutes: 52,
    episodes: ZAMERICAN_PHONETICS_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 4 },
    recommendedEpisodes: [1, 2, 3, 4, 5, 6, 9, 10],
    dayHint: 1,
    slotHint: 'evening1',
    priority: 'critical',
    learningGoals: ['general_foundation', 'listening_speaking', 'daily_fluency', 'work_career'],
    bestForPlans: ['general_foundation', 'listening_speaking'],
    planPriorityByGoal: { daily_fluency: 92, general_foundation: 97, listening_speaking: 95, work_career: 64 },
    interviewTypes: ['daily_fluency', 'general_foundation', 'listening_speaking', 'work_career'],
    linkedQuizId: 'quiz-a0-alphabet-greetings',
    tags: ['A0 صوتيات', 'مخارج الحروف', 'ZAmericanEnglish'],
  },
  {
    id: 'res-taleek-a0-foundations',
    kind: 'playlist',
    track: 'recommended',
    cefrLevel: 'A0',
    titleAr: 'كورس طليق التفاعلي من الصفر (A0–A1): دمج الحروف، الضمائر، a/an و Verb to Be',
    titleEn: 'Taleek Interactive Foundations from Zero (A0–A1) — Ibrahim Adel',
    channel: 'Taleek',
    category: 'foundation',
    descriptionAr:
      'دروس تفاعلية مركزة من إبراهيم عادل (طليق): الحروف التي تُنطق خطأ، دمج الحروف، أدوات a/an، أسماء الإشارة، الضمائر، وفعل الكينونة Verb to Be.',
    whyRecommendedAr:
      'حلقات قصيرة مركزة (٧–١٠ دقائق) تربط نطق الحروف بتكوين أول جملة صحيحة.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLhS8ZKlYBoc4lHm4aWCP5X6Qd33v0xiYe',
    playlistId: 'PLhS8ZKlYBoc4lHm4aWCP5X6Qd33v0xiYe',
    estMinutes: 50,
    episodes: TALEEK_A1_EPISODES,
    defaultRange: {
      startEpisode: 1,
      endEpisode: 14,
      selectedEpisodes: [1, 2, 5, 6, 8, 14],
    },
    recommendedEpisodes: [1, 2, 5, 6, 8, 13, 14, 15],
    dayHint: 2,
    slotHint: 'morning1',
    priority: 'critical',
    learningGoals: ['general_foundation', 'daily_fluency', 'listening_speaking'],
    bestForPlans: ['general_foundation', 'daily_fluency'],
    planPriorityByGoal: { daily_fluency: 91, general_foundation: 96, listening_speaking: 82, work_career: 62 },
    interviewTypes: ['general_foundation', 'daily_fluency', 'listening_speaking'],
    linkedQuizId: 'quiz-a0-numbers-polite',
    tags: ['A0 طليق', 'الضمائر', 'Verb to Be'],
  },
  {
    id: 'res-rachel-greetings',
    kind: 'video',
    track: 'recommended',
    cefrLevel: 'A0',
    titleAr: 'أول تحيات طبيعية بالإنجليزية: Hello و How are you? (Rachel’s English)',
    titleEn: 'How to Say HELLO! How are you? Greet Americans — Rachel’s English',
    channel: "Rachel's English",
    category: 'conversation',
    descriptionAr:
      'كيف تلقي التحية الأولى وترد ببساطة وطبيعية على سؤال How are you? بنبرة واضحة وسهلة.',
    whyRecommendedAr:
      'أول جمل يحتاجها أي متعلم في يومه الثاني: التحية، الشكر، والسؤال اللطيف عن الحال.',
    youtubeUrl: 'https://www.youtube.com/watch?v=orWL34vG3tY',
    videoId: 'orWL34vG3tY',
    durationSec: 569,
    estMinutes: 9,
    dayHint: 2,
    slotHint: 'morning2',
    priority: 'high',
    learningGoals: ['daily_fluency', 'listening_speaking', 'general_foundation'],
    bestForPlans: ['daily_fluency', 'listening_speaking'],
    planPriorityByGoal: { daily_fluency: 90, general_foundation: 82, listening_speaking: 89, work_career: 64 },
    interviewTypes: ['daily_fluency', 'listening_speaking'],
    linkedQuizId: 'quiz-a0-numbers-polite',
    tags: ['A0 تحيات', 'Rachel', 'مبتدئين'],
  },
  {
    id: 'res-zamerican-reading',
    kind: 'playlist',
    track: 'recommended',
    cefrLevel: 'A0',
    titleAr: 'كورس القراءة من الصفر: قصص إنجليزية قصيرة — المستوى ١ (ZAmericanEnglish)',
    titleEn: 'English Reading Course Level 1: Short Stories — ZAmericanEnglish',
    channel: 'zAmericanEnglish',
    category: 'foundation',
    descriptionAr:
      'قراءة قصص قصيرة جداً ومبسطة خطوة بخطوة لربط نطق الحروف والكلمات بفهم الجمل المكتوبة.',
    whyRecommendedAr:
      'يحوّل معرفتك بالحروف والأصوات في اليوم الثالث إلى قدرة حقيقية على القراءة والفهم.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLp22-4PivYmI4PahZ0eyFjcihT7_VAs79',
    playlistId: 'PLp22-4PivYmI4PahZ0eyFjcihT7_VAs79',
    estMinutes: 52,
    episodes: ZAMERICAN_READING_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 4 },
    recommendedEpisodes: [1, 2, 3, 4, 5, 6],
    dayHint: 3,
    slotHint: 'morning1',
    priority: 'critical',
    learningGoals: ['general_foundation', 'daily_fluency', 'listening_speaking'],
    bestForPlans: ['general_foundation'],
    planPriorityByGoal: { daily_fluency: 82, general_foundation: 96, listening_speaking: 74, work_career: 60 },
    interviewTypes: ['general_foundation', 'daily_fluency', 'listening_speaking'],
    linkedQuizId: 'quiz-a0-pronouns-to-be',
    tags: ['A0 قراءة', 'قصص قصيرة', 'ZAmericanEnglish'],
  },
  {
    id: 'res-vanessa-beginner',
    kind: 'video',
    track: 'recommended',
    cefrLevel: 'A0',
    titleAr: 'خارطة البداية الصحيحة للمبتدئين من الصفر (Speak English With Vanessa)',
    titleEn: 'How to Learn English: For Beginners! — Speak English With Vanessa',
    channel: 'Speak English With Vanessa',
    category: 'foundation',
    descriptionAr:
      'توجيهات بسيطة وواضحة للمبتدئين باللغة الإنجليزية المبسطة لكسر رهبة البداية وبناء عادة التحدث يومياً.',
    whyRecommendedAr:
      'تسمع لأول مرة شرحاً بطيئاً وودوداً بالإنجليزية الكاملة لتعتاد أذنك على المعلمة الأمريكية.',
    youtubeUrl: 'https://www.youtube.com/watch?v=AaRhgWg2R4o',
    videoId: 'AaRhgWg2R4o',
    durationSec: 686,
    estMinutes: 11,
    dayHint: 3,
    slotHint: 'evening1',
    priority: 'high',
    learningGoals: ['daily_fluency', 'listening_speaking', 'general_foundation'],
    bestForPlans: ['daily_fluency', 'listening_speaking'],
    planPriorityByGoal: { daily_fluency: 90, general_foundation: 84, listening_speaking: 88, work_career: 60 },
    interviewTypes: ['daily_fluency', 'listening_speaking', 'general_foundation'],
    linkedQuizId: 'quiz-a0-pronouns-to-be',
    tags: ['A0 البداية', 'Vanessa', 'مبتدئين'],
  },

  // =========================================================================
  // PHASE 2: A1 FOUNDATIONS (Days 4–10) — القواعد الأساسية + مراد من ٣ + الاستماع
  // =========================================================================
  {
    id: 'res-zamerican-grammar',
    kind: 'playlist',
    track: 'recommended',
    cefrLevel: 'A1',
    titleAr: 'كورس القواعد والأزمنة العملية (a/an/the، حروف الجر، المضارع) — ZAmericanEnglish',
    titleEn: 'Practical English Grammar & Tenses — ZAmericanEnglish',
    channel: 'zAmericanEnglish',
    category: 'grammar',
    descriptionAr:
      'تغطي الحلقات ١–٦ أدوات التعريف (a / an / the)، حروف الجر (in / on / at)، والمضارع البسيط والمستمر بأسلوب عملي سهل.',
    whyRecommendedAr:
      'ينقلك بسلاسة من جمل Verb to Be إلى تكوين جمل المضارع والأسئلة بدون ترجمة حرفية.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G',
    playlistId: 'PLp22-4PivYmLebd3vD0_WfIteVUlSA44G',
    estMinutes: 64,
    episodes: ZAMERICAN_GRAMMAR_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 6 },
    recommendedEpisodes: [1, 2, 3, 4, 6, 7, 10, 13],
    dayHint: 4,
    slotHint: 'morning1',
    priority: 'critical',
    learningGoals: ['general_foundation', 'daily_fluency', 'listening_speaking', 'work_career'],
    bestForPlans: ['general_foundation', 'daily_fluency'],
    planPriorityByGoal: { daily_fluency: 84, general_foundation: 96, listening_speaking: 76, work_career: 72 },
    interviewTypes: ['general_foundation', 'daily_fluency', 'listening_speaking', 'work_career'],
    linkedQuizId: 'quiz-day2-tenses-sentence-building',
    tags: ['A1 قواعد', 'a/an/the', 'ZAmericanEnglish'],
  },
  {
    id: 'res-murad-highyield',
    kind: 'playlist',
    track: 'recommended',
    cefrLevel: 'A1',
    titleAr: 'الحلقات المنتقاة عالية التأثير — كورس مراد المستوى الثاني (من الحلقة ٣)',
    titleEn: 'High-Yield Selected Episodes — Murad English Level 2 (From Ep 3)',
    channel: 'تعلم الانجليزية مع مراد English Language',
    category: 'foundation',
    descriptionAr:
      '١١ حلقة مركزة تبدأ من الحلقة ٣ حيث توقفت: المحادثة، المضارع المستمر، حفظ الكلمات، حروف الجر، الماضي، Are you vs Do you، والمستقبل.',
    whyRecommendedAr:
      'تكمل مسار مراد الذي بدأته مع استثمار الوقت في الحلقات الأعلى أثراً على الكلام اليومي.',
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
    dayHint: 6,
    slotHint: 'morning1',
    priority: 'critical',
    learningGoals: ['general_foundation', 'daily_fluency', 'listening_speaking', 'work_career'],
    bestForPlans: ['general_foundation', 'daily_fluency'],
    planPriorityByGoal: { daily_fluency: 88, general_foundation: 95, listening_speaking: 80, work_career: 70 },
    interviewTypes: ['general_foundation', 'daily_fluency', 'listening_speaking', 'work_career'],
    linkedQuizId: 'quiz-murad-l2-checkpoint',
    tags: ['A1-A2 مراد', 'حلقات منتقاة', 'من الحلقة 3'],
  },
  {
    id: 'res-vanessa-intro',
    kind: 'video',
    track: 'recommended',
    cefrLevel: 'A1',
    titleAr: 'التعريف بالنفس بطبيعية وثقة مع Vanessa (محادثات يومية واقعية)',
    titleEn: 'How to Introduce Yourself in English — Speak English With Vanessa',
    channel: 'Speak English With Vanessa',
    category: 'conversation',
    descriptionAr:
      'تعبيرات طبيعية وواضحة لتقديم نفسك، عملك، واهتماماتك وفتح حوار دافئ بالأكسنت الأمريكي.',
    whyRecommendedAr:
      'يُرسّخ جمل التعريف بالنفس من A0 إلى A1 بأسلوب المتحدثين الأصليين.',
    youtubeUrl: 'https://www.youtube.com/watch?v=N0hqwvMCvUk',
    videoId: 'N0hqwvMCvUk',
    estMinutes: 20,
    dayHint: 6,
    slotHint: 'evening1',
    priority: 'high',
    learningGoals: ['daily_fluency', 'listening_speaking', 'work_career'],
    bestForPlans: ['daily_fluency', 'listening_speaking'],
    planPriorityByGoal: { daily_fluency: 93, general_foundation: 78, listening_speaking: 86, work_career: 70 },
    interviewTypes: ['daily_fluency', 'listening_speaking'],
    linkedQuizId: 'quiz-day1-foundations-pronunciation',
    tags: ['A1 Vanessa', 'التعريف بالنفس', 'أكسنت أمريكي'],
  },
  {
    id: 'res-zamerican-listening',
    kind: 'playlist',
    track: 'recommended',
    cefrLevel: 'A1',
    titleAr: 'كورس تقوية الاستماع الأساسي — المستوى ١ (ZAmericanEnglish)',
    titleEn: 'Listening Mastery Course Level 1 — ZAmericanEnglish',
    channel: 'zAmericanEnglish',
    category: 'listening',
    descriptionAr:
      'تمارين عملية لتدريب الأذن على فهم الإنجليزية المنطوقة والتقاط الكلمات المربوطة في الجمل البسيطة.',
    whyRecommendedAr:
      'تدريب الأذن في مرحلة A1 يزيل صدمة السرعة عند سماع أي متحدث أجنبي.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ',
    playlistId: 'PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ',
    estMinutes: 62,
    episodes: ZAMERICAN_LISTENING_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 6 },
    recommendedEpisodes: [1, 2, 3, 4, 5, 6],
    dayHint: 8,
    slotHint: 'morning2',
    priority: 'critical',
    learningGoals: ['listening_speaking', 'general_foundation', 'daily_fluency'],
    bestForPlans: ['listening_speaking', 'general_foundation'],
    planPriorityByGoal: { daily_fluency: 85, general_foundation: 89, listening_speaking: 95, work_career: 65 },
    interviewTypes: ['listening_speaking', 'daily_fluency', 'general_foundation'],
    linkedQuizId: 'quiz-day4-listening-comprehension',
    tags: ['A1 استماع', 'تدريب الأذن', 'ZAmericanEnglish'],
  },
  {
    id: 'res-murad-prepositions',
    kind: 'video',
    track: 'recommended',
    cefrLevel: 'A1',
    titleAr: 'إزالة الخلط نهائياً في حروف الجر الأساسية (مراد — الحلقة ١٤)',
    titleEn: 'Essential English Prepositions (in, at, on, for) — Murad',
    channel: 'تعلم الانجليزية مع مراد English Language',
    category: 'grammar',
    descriptionAr:
      'شرح عملي يفرق بين in و on و at و for و since بأمثلة الحياة اليومية الشائعة.',
    whyRecommendedAr:
      'يصلح فوراً أشهر الأخطاء المتكررة عند المتعلمين العرب في الأوقات والأماكن.',
    youtubeUrl: 'https://www.youtube.com/watch?v=Hl8cwcdRgDA',
    videoId: 'Hl8cwcdRgDA',
    durationSec: 621,
    estMinutes: 10,
    dayHint: 9,
    slotHint: 'morning1',
    priority: 'high',
    learningGoals: ['general_foundation', 'daily_fluency'],
    bestForPlans: ['general_foundation'],
    planPriorityByGoal: { daily_fluency: 84, general_foundation: 94, listening_speaking: 72, work_career: 68 },
    interviewTypes: ['general_foundation', 'daily_fluency'],
    linkedQuizId: 'quiz-day5-grammar-prepositions-past',
    tags: ['A1 حروف الجر', 'مراد'],
  },

  // =========================================================================
  // PHASE 3: A2 DAILY CONVERSATION & PRONUNCIATION (Days 11–20)
  // =========================================================================
  {
    id: 'res-murad-past',
    kind: 'video',
    track: 'recommended',
    cefrLevel: 'A2',
    titleAr: 'سرد القصص والماضي البسيط بأسلوب لا يُنسى (مراد — الحلقة ١٣)',
    titleEn: 'Past Simple Storytelling Mastery — Murad',
    channel: 'تعلم الانجليزية مع مراد English Language',
    category: 'grammar',
    descriptionAr:
      'تبسيط زمن الماضي البسيط والأفعال الشاذة وكيفية حكي موقف حدث معك أمس أو الأسبوع الماضي بطلاقة.',
    whyRecommendedAr:
      'أكثر من نصف حديثنا اليومي يحكي عن مواقف في الماضي؛ إتقانه ينقل كلامك فوراً لمستوى A2.',
    youtubeUrl: 'https://www.youtube.com/watch?v=7vmHRUfMCeY',
    videoId: '7vmHRUfMCeY',
    durationSec: 862,
    estMinutes: 14,
    dayHint: 11,
    slotHint: 'morning1',
    priority: 'critical',
    learningGoals: ['general_foundation', 'daily_fluency', 'listening_speaking'],
    bestForPlans: ['general_foundation', 'daily_fluency'],
    planPriorityByGoal: { daily_fluency: 88, general_foundation: 94, listening_speaking: 78, work_career: 68 },
    interviewTypes: ['general_foundation', 'daily_fluency', 'listening_speaking'],
    linkedQuizId: 'quiz-day5-grammar-prepositions-past',
    tags: ['A2 الماضي البسيط', 'سرد القصص', 'مراد'],
  },
  {
    id: 'res-zamerican-conversation',
    kind: 'playlist',
    track: 'recommended',
    cefrLevel: 'A2',
    titleAr: 'كورس المحادثات اليومية والسفر والتسوق (ZAmericanEnglish — ٩ حلقات)',
    titleEn: 'Everyday Conversations: Travel & Shopping — ZAmericanEnglish',
    channel: 'zAmericanEnglish',
    category: 'conversation',
    descriptionAr:
      'مواقف حياتية حقيقية: في المطار، الطائرة، الجوازات، الاستقبال، الملابس والتسوق، والطقس.',
    whyRecommendedAr:
      'يمنحك حصيلة جمل فورية لكل مشوار يومي أو سفر دون تفكير في الترجمة.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLp22-4PivYmKp2aC7PI7K0POsf812xLBN',
    playlistId: 'PLp22-4PivYmKp2aC7PI7K0POsf812xLBN',
    estMinutes: 86,
    episodes: ZAMERICAN_CONVERSATION_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 6 },
    recommendedEpisodes: [1, 2, 3, 4, 5, 6],
    dayHint: 12,
    slotHint: 'morning2',
    priority: 'critical',
    learningGoals: ['daily_fluency', 'listening_speaking', 'general_foundation'],
    bestForPlans: ['daily_fluency'],
    planPriorityByGoal: { daily_fluency: 95, general_foundation: 84, listening_speaking: 86, work_career: 68 },
    interviewTypes: ['daily_fluency', 'listening_speaking', 'general_foundation'],
    linkedQuizId: 'quiz-zamerican-conversation-travel',
    tags: ['A2 محادثات يومية', 'سفر وتسوق', 'ZAmericanEnglish'],
  },
  {
    id: 'res-bbc-tim-pronunciation',
    kind: 'playlist',
    track: 'recommended',
    cefrLevel: 'A2',
    titleAr: "ورشة Tim لنطق المتحدثين الأصليين والربط الصوتي (BBC Tim's Pronunciation Workshop)",
    titleEn: "Tim's Pronunciation Workshop — BBC Learning English (15 Episodes)",
    channel: 'BBC Learning English',
    category: 'phonetics',
    descriptionAr:
      'حلقات قصيرة (٣–٤ دقائق للحلقة) تشرح كيف يربط البريطانيون الكلمات في الحديث السريع وأسرار الـ Schwa وإسقاط /t/ و /d/.',
    whyRecommendedAr:
      'يحل لغز "أفهم القواعد المكتوبة لكني لا أفهم كلام الأجانب السريع" عبر رؤية دمج الأصوات عملياً.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLcetZ6gSk96-ayXj5thbTpbh2vHWpP08o',
    playlistId: 'PLcetZ6gSk96-ayXj5thbTpbh2vHWpP08o',
    estMinutes: 27,
    episodes: BBC_TIM_PRONUNCIATION_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 8 },
    recommendedEpisodes: [1, 2, 3, 5, 6, 8, 9, 10],
    dayHint: 14,
    slotHint: 'morning1',
    priority: 'high',
    learningGoals: ['listening_speaking', 'daily_fluency', 'general_foundation'],
    bestForPlans: ['listening_speaking'],
    planPriorityByGoal: { daily_fluency: 84, general_foundation: 76, listening_speaking: 96, work_career: 72 },
    interviewTypes: ['listening_speaking', 'daily_fluency'],
    linkedQuizId: 'quiz-phonetics-mastery',
    tags: ['A2 BBC', 'Tim Workshop', 'نطق بريطاني'],
  },
  {
    id: 'res-cozy-shadowing',
    kind: 'video',
    track: 'recommended',
    cefrLevel: 'A2',
    titleAr: 'تمرين التظليل الصوتي العملي (Shadowing A2–B1 — English Cozy Chat)',
    titleEn: 'Interactive English Shadowing Practice A2–B1 — Cozy Chat',
    channel: 'English Cozy Chat',
    category: 'shadowing',
    descriptionAr:
      'حوارات طبيعية مخصصة للتكرار بصوت عالٍ مباشرة خلف المتحدث لضبط النبرة والسرعة وتقليل التردد.',
    whyRecommendedAr:
      'تطبيق Shadowing يكسر جمود الفك واللسان ويزيد سلاسة كلامك بشكل ملحوظ.',
    youtubeUrl: 'https://www.youtube.com/watch?v=4yLX8rwTqF8',
    videoId: '4yLX8rwTqF8',
    estMinutes: 25,
    dayHint: 15,
    slotHint: 'evening1',
    priority: 'high',
    learningGoals: ['listening_speaking', 'daily_fluency'],
    bestForPlans: ['listening_speaking', 'daily_fluency'],
    planPriorityByGoal: { daily_fluency: 88, general_foundation: 70, listening_speaking: 94, work_career: 66 },
    interviewTypes: ['listening_speaking', 'daily_fluency'],
    linkedQuizId: 'quiz-day6-shadowing-fluency',
    tags: ['A2 Shadowing', 'ترديد صوتي', 'طلاقة'],
  },
  {
    id: 'res-najim-shop',
    kind: 'video',
    track: 'recommended',
    cefrLevel: 'A2',
    titleAr: 'حوارات التسوق والخدمات اليومية بطبيعية (Najim talks English)',
    titleEn: 'Shopping & Everyday Polite Phrases — Najim',
    channel: 'Najim talks English',
    category: 'conversation',
    descriptionAr:
      'عبارات مهذبة لطلب المساعدة، السؤال عن السعر والمقاس، والتفاوض البسيط في المتاجر والمطاعم.',
    whyRecommendedAr:
      'مواقف متكررة جداً في الحياة والسفر تجعل كلامك يبدو واثقاً ومهذباً.',
    youtubeUrl: 'https://www.youtube.com/watch?v=JI_kkTPaOFI',
    videoId: 'JI_kkTPaOFI',
    estMinutes: 12,
    dayHint: 16,
    slotHint: 'morning1',
    priority: 'high',
    learningGoals: ['daily_fluency', 'listening_speaking'],
    bestForPlans: ['daily_fluency'],
    planPriorityByGoal: { daily_fluency: 91, general_foundation: 74, listening_speaking: 78, work_career: 60 },
    interviewTypes: ['daily_fluency'],
    linkedQuizId: 'quiz-day3-daily-conversations',
    tags: ['A2 تسوق', 'نجيم', 'مواقف'],
  },
  {
    id: 'res-vanessa-slow-conversation',
    kind: 'video',
    track: 'recommended',
    cefrLevel: 'A2',
    titleAr: 'تدريب الفهم والمحادثة الواضحة البطيئة (Speak English With Vanessa)',
    titleEn: 'Slow & Clear Everyday Conversation Practice — Vanessa',
    channel: 'Speak English With Vanessa',
    category: 'conversation',
    descriptionAr:
      'جلسة حديث ممتع وبسرعة مريحة لبناء الجمل الواقعية في التواصل مع الأصدقاء والجيران.',
    whyRecommendedAr:
      'سرعة واضحة تسمح لك بتقليد مخارج الحروف وتثبيت عبارات الرد اليومي.',
    youtubeUrl: 'https://www.youtube.com/watch?v=LMUUEQd6YFM',
    videoId: 'LMUUEQd6YFM',
    estMinutes: 22,
    dayHint: 17,
    slotHint: 'evening1',
    priority: 'high',
    learningGoals: ['daily_fluency', 'listening_speaking'],
    bestForPlans: ['daily_fluency', 'listening_speaking'],
    planPriorityByGoal: { daily_fluency: 93, general_foundation: 76, listening_speaking: 89, work_career: 62 },
    interviewTypes: ['daily_fluency', 'listening_speaking'],
    linkedQuizId: 'quiz-day3-daily-conversations',
    tags: ['A2 Vanessa', 'استماع ومحادثة'],
  },
  {
    id: 'res-murad-conversations',
    kind: 'video',
    track: 'recommended',
    cefrLevel: 'A2',
    titleAr: 'تجميع أهم وأقوى المحادثات الإنجليزية اليومية (تعلم مع مراد — ٤٥ دقيقة)',
    titleEn: 'Best English Conversations Compilation — Learn with Murad',
    channel: 'تعلم مع مراد',
    category: 'conversation',
    descriptionAr:
      'جلسة مركزة من ٤٥ دقيقة تجمع أهم الحوارات الواقعية التي يحتاجها المتحدث العربي في حياته اليومية.',
    whyRecommendedAr:
      'تجميع رائع للاستماع وتثبيت العبارات الجاهزة قبل الانتقال لمستوى B1.',
    youtubeUrl: 'https://www.youtube.com/watch?v=swyUsgPlVKk',
    videoId: 'swyUsgPlVKk',
    durationSec: 2718,
    estMinutes: 45,
    dayHint: 19,
    slotHint: 'evening1',
    priority: 'high',
    learningGoals: ['daily_fluency', 'general_foundation', 'listening_speaking'],
    bestForPlans: ['daily_fluency', 'general_foundation'],
    planPriorityByGoal: { daily_fluency: 90, general_foundation: 86, listening_speaking: 84, work_career: 65 },
    interviewTypes: ['daily_fluency', 'listening_speaking', 'general_foundation'],
    linkedQuizId: 'quiz-day4-listening-comprehension',
    tags: ['A2 مراد', 'تجميع محادثات', 'استماع'],
  },
  {
    id: 'res-bbc-confidence',
    kind: 'video',
    track: 'recommended',
    cefrLevel: 'B1',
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
    learningGoals: ['listening_speaking', 'daily_fluency', 'work_career'],
    bestForPlans: ['listening_speaking'],
    planPriorityByGoal: { daily_fluency: 86, general_foundation: 74, listening_speaking: 93, work_career: 78 },
    interviewTypes: ['listening_speaking', 'daily_fluency'],
    linkedQuizId: 'quiz-day4-listening-comprehension',
    tags: ['A2-B1 BBC', 'ثقة الاستماع'],
  },

  // =========================================================================
  // PHASE 4: B1 FLUENCY & GRADUATION (Days 21–28)
  // =========================================================================
  {
    id: 'res-bbc-6min-english',
    kind: 'playlist',
    track: 'recommended',
    cefrLevel: 'B1',
    titleAr: 'سلسلة BBC 6 Minute English — فهم الأخبار والآراء في ٦ دقائق',
    titleEn: 'BBC 6 Minute English — Authentic Listening & Vocabulary',
    channel: 'BBC Learning English',
    category: 'listening',
    descriptionAr:
      'حوارات حقيقية من BBC مدتها ٦ دقائق حول مواضيع الحياة والتقنية والصحة مع شرح مفردات جديدة في سياق طبيعي.',
    whyRecommendedAr:
      'تدرج ذكي لنقلك من مجرد فهم جمل معزولة إلى فهم نقاشات طويلة وتكوين رأي واضح بالإنجليزية B1.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt',
    playlistId: 'PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt',
    estMinutes: 37,
    episodes: BBC_6_MINUTE_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 6 },
    recommendedEpisodes: [1, 2, 3, 5, 6, 11],
    dayHint: 21,
    slotHint: 'morning2',
    priority: 'critical',
    learningGoals: ['listening_speaking', 'daily_fluency', 'general_foundation', 'work_career'],
    bestForPlans: ['listening_speaking', 'daily_fluency'],
    planPriorityByGoal: { daily_fluency: 88, general_foundation: 86, listening_speaking: 95, work_career: 82 },
    interviewTypes: ['listening_speaking', 'daily_fluency', 'general_foundation'],
    linkedQuizId: 'quiz-bbc-listening-connectors',
    tags: ['B1 BBC', '6 Minute English', 'استماع واقعي'],
  },
  {
    id: 'res-ahmad-yaghi-100h',
    kind: 'video',
    track: 'recommended',
    cefrLevel: 'B1',
    titleAr: 'مقاطع منتقاة من كورس الـ ١٠٠ ساعة (أحمد ياغي) — تحليل الجملة والتحدث',
    titleEn: '100-Hour Complete Course A0–B2 (Ahmad Yaghi) — Targeted Chunks',
    channel: 'تعلم الإنجليزية مع أحمد ياغي',
    category: 'foundation',
    descriptionAr:
      'الفيديو الشامل (~١٠٣ ساعات و٤٤ دقيقة) مقسم إلى ١٢ مقطعاً زمنياً عملياً (٢٣–٦٠ دقيقة) من الفهرس الحقيقي، مع تحكم كامل بمقاطع البداية والنهاية.',
    whyRecommendedAr:
      'بدل الغرق في ١٠٠ ساعة دفعة واحدة، تأخذ مقاطع مركزة من تحليل الجملة والتحدث A1–B1 لسد أي ثغرة متبقية.',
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
    dayHint: 22,
    slotHint: 'evening1',
    priority: 'high',
    learningGoals: ['general_foundation', 'daily_fluency', 'listening_speaking'],
    bestForPlans: ['general_foundation'],
    planPriorityByGoal: { daily_fluency: 82, general_foundation: 94, listening_speaking: 78, work_career: 66 },
    interviewTypes: ['general_foundation', 'daily_fluency', 'listening_speaking'],
    linkedQuizId: 'quiz-ahmad-yaghi-checkpoint',
    tags: ['100 ساعة', 'أحمد ياغي', 'تحليل الجملة', 'مقاطع زمنية'],
  },
  {
    id: 'res-vanessa-speakwithme',
    kind: 'video',
    track: 'recommended',
    cefrLevel: 'B1',
    titleAr: 'تكلم معي بطلاقة: تعبيرات يومية وسرد الخبرات (Speak English With Vanessa)',
    titleEn: 'Speak With Me — Everyday Fluency & Natural Phrasasing | Vanessa',
    channel: 'Speak English With Vanessa',
    category: 'shadowing',
    descriptionAr:
      'تدريب تفاعلي بمستوى B1 للرد بصوت عالٍ وبناء فقرات كاملة باستخدام Present Perfect وأدوات الربط الطبيعية.',
    whyRecommendedAr:
      'تتويج عملي لأسبوعك الرابع قبل التقييم النهائي مع المعلم الذكي AI.',
    youtubeUrl: 'https://www.youtube.com/watch?v=LdVSAmOZ2jg',
    videoId: 'LdVSAmOZ2jg',
    estMinutes: 25,
    dayHint: 24,
    slotHint: 'morning2',
    priority: 'critical',
    learningGoals: ['daily_fluency', 'listening_speaking'],
    bestForPlans: ['daily_fluency', 'listening_speaking'],
    planPriorityByGoal: { daily_fluency: 95, general_foundation: 76, listening_speaking: 89, work_career: 68 },
    interviewTypes: ['daily_fluency', 'listening_speaking'],
    linkedQuizId: 'quiz-present-perfect-fluency',
    tags: ['B1 Vanessa', 'طلاقة', 'الأسبوع الرابع'],
  },
  {
    id: 'res-najim-work',
    kind: 'video',
    track: 'recommended',
    cefrLevel: 'B1',
    titleAr: 'مواقف التواصل العملي وحل المشكلات اليومية بالإنجليزية (Najim B1/B2)',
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
    bestForPlans: ['daily_fluency', 'work_career'],
    planPriorityByGoal: { daily_fluency: 88, general_foundation: 68, listening_speaking: 76, work_career: 85 },
    interviewTypes: ['daily_fluency', 'work_career'],
    linkedQuizId: 'quiz-day7-comprehensive-ai-review',
    tags: ['B1 نجيم', 'مواقف عملية', 'لباقة'],
  },

  // =========================================================================
  // OPTIONAL TRACK — مسارات إضافية اختيارية (مراد L1/L2، قواعد L1، BBC 44 Sounds، والعمل)
  // =========================================================================
  {
    id: 'res-murad-l1-from-zero',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'A0',
    titleAr: 'اختياري (من الصفر): كورس مراد المستوى الأول كامل (١٥ حلقة — الحروف والألوان والأرقام)',
    titleEn: 'Murad Level 1 From Zero (15 Episodes: Alphabet, Colors, Numbers)',
    channel: 'تعلم الانجليزية مع مراد English Language',
    category: 'foundation',
    descriptionAr:
      'سلسلة مراد للمستوى الأول (الحروف كتابة ونطقاً، الكلمات، الأيام والشهور، الألوان، والأرقام) لمن يفضل شرح مراد من الحلقة ١.',
    whyRecommendedAr:
      'خيار إضافي ممتاز للمبتدئين من الصفر بجانب ZAmericanEnglish وطليق.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLWXso7v6nBWstedGsFnY3Ndkiqnmqp5vJ',
    playlistId: 'PLWXso7v6nBWstedGsFnY3Ndkiqnmqp5vJ',
    estMinutes: 131,
    episodes: MURAD_L1_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 8 },
    recommendedEpisodes: [3, 5, 9, 11, 12, 15],
    dayHint: 2,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['general_foundation'],
    bestForPlans: ['general_foundation'],
    planPriorityByGoal: { daily_fluency: 72, general_foundation: 91, listening_speaking: 66, work_career: 45 },
    interviewTypes: ['general_foundation'],
    linkedQuizId: 'quiz-a0-numbers-polite',
    tags: ['اختياري', 'مراد المستوى ١', 'من الصفر'],
  },
  {
    id: 'res-zamerican-grammar-l1',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'A1',
    titleAr: 'اختياري (تأسيس قواعد A0–A1): قواعد الإنجليزية من الأفلام — المستوى الأول',
    titleEn: 'English Grammar Level 1 From Movies — ZAmericanEnglish',
    channel: 'zAmericanEnglish',
    category: 'grammar',
    descriptionAr:
      'شرح a/an، أسماء الإشارة this/that/these/those، الأفعال المساعدة، تكوين السؤال، الصفات، والجمع من مشاهد الأفلام.',
    whyRecommendedAr:
      'دعم إضافي ممتع لترسيخ قواعد المستوى الأول بالصوت والصورة.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLp22-4PivYmLBmV2wctgqyyRlIs1MhmNr',
    playlistId: 'PLp22-4PivYmLBmV2wctgqyyRlIs1MhmNr',
    estMinutes: 80,
    episodes: ZAMERICAN_GRAMMAR_L1_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 6 },
    recommendedEpisodes: [1, 2, 4, 5, 6, 14],
    dayHint: 4,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['general_foundation', 'daily_fluency'],
    bestForPlans: ['general_foundation'],
    planPriorityByGoal: { daily_fluency: 78, general_foundation: 92, listening_speaking: 66, work_career: 55 },
    interviewTypes: ['general_foundation', 'daily_fluency'],
    linkedQuizId: 'quiz-a0-pronouns-to-be',
    tags: ['اختياري', 'قواعد من الأفلام', 'ZAmericanEnglish'],
  },
  {
    id: 'res-bbc-44-sounds',
    kind: 'video',
    track: 'optional',
    cefrLevel: 'A1',
    titleAr: 'اختياري (مرجع صوتي بريطاني): دليل نطق كل أصوات الإنجليزية الـ ٤٤ (BBC Box Set)',
    titleEn: 'Complete Guide to All 44 English Sounds — BBC Learning English',
    channel: 'BBC Learning English',
    category: 'phonetics',
    descriptionAr:
      'دليل شامل (٧٥ دقيقة) يشرح مخارج جميع الأصوات المتحركة والساكنة في الإنجليزية البريطانية.',
    whyRecommendedAr:
      'مرجع ممتاز للعودة إليه عند الحاجة لضبط أي صوت متحرك أو ساكن صعب.',
    youtubeUrl: 'https://www.youtube.com/watch?v=QxQUapA-2w4',
    videoId: 'QxQUapA-2w4',
    durationSec: 4543,
    estMinutes: 75,
    dayHint: 7,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['listening_speaking', 'general_foundation'],
    bestForPlans: ['listening_speaking'],
    planPriorityByGoal: { daily_fluency: 72, general_foundation: 78, listening_speaking: 90, work_career: 60 },
    interviewTypes: ['listening_speaking'],
    linkedQuizId: 'quiz-phonetics-mastery',
    tags: ['اختياري', 'BBC', '44 Sounds'],
  },
  {
    id: 'res-murad-l2-full',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'A1',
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
    dayHint: 5,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['general_foundation', 'daily_fluency', 'listening_speaking', 'work_career'],
    bestForPlans: ['general_foundation'],
    planPriorityByGoal: { daily_fluency: 66, general_foundation: 76, listening_speaking: 64, work_career: 50 },
    interviewTypes: ['general_foundation', 'daily_fluency', 'listening_speaking', 'work_career'],
    linkedQuizId: 'quiz-murad-l2-checkpoint',
    tags: ['مراد', '٤٠ حلقة', 'اختياري'],
  },
  {
    id: 'res-bbc-at-work',
    kind: 'video',
    track: 'optional',
    cefrLevel: 'A2',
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
    learningGoals: ['work_career', 'listening_speaking'],
    bestForPlans: ['work_career'],
    planPriorityByGoal: { daily_fluency: 70, general_foundation: 58, listening_speaking: 76, work_career: 90 },
    interviewTypes: ['work_career'],
    linkedQuizId: 'quiz-day7-comprehensive-ai-review',
    tags: ['اختياري', 'إنجليزية العمل', 'BBC'],
  },
  {
    id: 'res-sondos-interview',
    kind: 'video',
    track: 'optional',
    cefrLevel: 'B1',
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
    bestForPlans: ['work_career'],
    planPriorityByGoal: { daily_fluency: 56, general_foundation: 52, listening_speaking: 64, work_career: 89 },
    interviewTypes: ['work_career'],
    linkedQuizId: 'quiz-day7-comprehensive-ai-review',
    tags: ['اختياري', 'سندس', 'إنجليزية العمل'],
  },
  {
    id: 'res-taleek-vocab',
    kind: 'video',
    track: 'optional',
    cefrLevel: 'A2',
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
    learningGoals: ['work_career', 'general_foundation'],
    bestForPlans: ['work_career', 'general_foundation'],
    planPriorityByGoal: { daily_fluency: 68, general_foundation: 80, listening_speaking: 62, work_career: 86 },
    interviewTypes: ['work_career'],
    linkedQuizId: 'quiz-day2-tenses-sentence-building',
    tags: ['اختياري', 'مفردات', 'طليق'],
  },
  {
    id: 'res-work-percentages-english',
    kind: 'video',
    track: 'optional',
    cefrLevel: 'A2',
    titleAr: 'اختياري (شغلي والنسب %): قراءة وكتابة النسب المئوية والكسور والأرقام في العمل',
    titleEn: 'Say & Write Percentages, Decimals & Fractions in English — engVid',
    channel: 'Business English Benjamin · engVid',
    category: 'work_career',
    descriptionAr:
      'درس عملي يتناول قراءة وكتابة النسب المئوية والكسور العشرية والعملات والأرقام الكبيرة بدقة في بيئة الشغل.',
    whyRecommendedAr:
      'مورد عملي مخصص لمهارة النسب المئوية والتقارير المالية والتقنية دون تغيير مسار التأسيس من الصفر.',
    youtubeUrl: 'https://www.youtube.com/watch?v=CpKBwND4A1o',
    videoId: 'CpKBwND4A1o',
    estMinutes: 19,
    dayHint: 22,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['work_career'],
    bestForPlans: ['work_career'],
    planPriorityByGoal: { daily_fluency: 58, general_foundation: 68, listening_speaking: 64, work_career: 93 },
    interviewTypes: ['work_career'],
    linkedQuizId: 'quiz-work-percentages-numbers',
    tags: ['اختياري', 'نسب مئوية', 'أرقام', 'شغل'],
  },
  {
    id: 'res-work-numbers-lucy',
    kind: 'video',
    track: 'optional',
    cefrLevel: 'A1',
    titleAr: 'اختياري (الأرقام والنسب): نطق كل الأرقام والعلامات العشرية — English with Lucy',
    titleEn: 'How to Read All Numbers, Decimals & Fractions in English — Lucy',
    channel: 'English with Lucy',
    category: 'work_career',
    descriptionAr:
      'شرح واضح لنطق الأرقام الكبيرة، العلامات العشرية، الكسور، والتواريخ بالنطق البريطاني الواضح.',
    whyRecommendedAr:
      'يساعدك على التمييز الصوتي بين 15% و 50% وقراءة الأرقام العشرية في الجداول والشارتات.',
    youtubeUrl: 'https://www.youtube.com/watch?v=VYeBYn970a8',
    videoId: 'VYeBYn970a8',
    estMinutes: 20,
    dayHint: 23,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['work_career', 'general_foundation'],
    bestForPlans: ['work_career'],
    planPriorityByGoal: { daily_fluency: 66, general_foundation: 78, listening_speaking: 76, work_career: 90 },
    interviewTypes: ['work_career'],
    linkedQuizId: 'quiz-work-percentages-numbers',
    tags: ['اختياري', 'أرقام', 'نطق'],
  },
  {
    id: 'res-work-trading-english',
    kind: 'video',
    track: 'optional',
    cefrLevel: 'B1',
    titleAr: 'اختياري (التداول والأسواق): مفردات الأسواق والأسعار والعوائد بالإنجليزية — engVid',
    titleEn: 'Market & Trading English Vocabulary — engVid',
    channel: 'Adam’s English Lessons · engVid',
    category: 'work_career',
    descriptionAr:
      'يشرح المفردات الأساسية للأسواق المالية، الصعود والهبوط، العوائد، والمخاطر بأسلوب مبسط.',
    whyRecommendedAr:
      'يربط لغة التداول اليومية بالمصطلحات الإنجليزية الواضحة التي تحتاجها في تحليل الذهب XAUUSD.',
    youtubeUrl: 'https://www.youtube.com/watch?v=DBpV4XtWl1U',
    videoId: 'DBpV4XtWl1U',
    estMinutes: 14,
    dayHint: 24,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['work_career'],
    bestForPlans: ['work_career'],
    planPriorityByGoal: { daily_fluency: 56, general_foundation: 52, listening_speaking: 68, work_career: 92 },
    interviewTypes: ['work_career'],
    linkedQuizId: 'quiz-work-domains-terminology',
    tags: ['اختياري', 'تداول', 'XAUUSD', 'أسواق'],
  },
  {
    id: 'res-work-ai-tech-english',
    kind: 'video',
    track: 'optional',
    cefrLevel: 'B1',
    titleAr: 'اختياري (الذكاء الاصطناعي): مفردات الـ AI باللغة الإنجليزية — BBC 6 Minute English',
    titleEn: 'Artificial Intelligence English — BBC 6 Minute English',
    channel: 'BBC Learning English',
    category: 'work_career',
    descriptionAr:
      'حلقة قصيرة من BBC تستعرض قدرات الذكاء الاصطناعي وحدوده بمفردات واضحة مع نطق ممتاز.',
    whyRecommendedAr:
      'مدة مثالية (٦ دقائق) لاكتساب مصطلحات AI والنماذج أثناء الاستماع السريع.',
    youtubeUrl: 'https://www.youtube.com/watch?v=tyvMjvvrq74',
    videoId: 'tyvMjvvrq74',
    estMinutes: 6,
    dayHint: 25,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['work_career', 'listening_speaking'],
    bestForPlans: ['work_career'],
    planPriorityByGoal: { daily_fluency: 64, general_foundation: 56, listening_speaking: 76, work_career: 93 },
    interviewTypes: ['work_career'],
    linkedQuizId: 'quiz-work-domains-terminology',
    tags: ['اختياري', 'AI', 'BBC'],
  },
  {
    id: 'res-work-dev-networking-english',
    kind: 'video',
    track: 'optional',
    cefrLevel: 'B1',
    titleAr: 'اختياري (البرمجة والتطوير): ٢٠ مصطلحاً إنجليزياً للمبرمجين — Tech English',
    titleEn: '20 English Words Every Software Developer Should Know',
    channel: 'English For Tech Professionals',
    category: 'work_career',
    descriptionAr:
      'أهم المصطلحات الإنجليزية اليومية التي يتداولها المطورون في الكود، التوثيقات، وحل الأعطال.',
    whyRecommendedAr:
      'يفك شيفرة الكلمات المتكررة في Python و FastAPI و React و GitHub.',
    youtubeUrl: 'https://www.youtube.com/watch?v=fooBj0nkdak',
    videoId: 'fooBj0nkdak',
    estMinutes: 12,
    dayHint: 26,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['work_career'],
    bestForPlans: ['work_career'],
    planPriorityByGoal: { daily_fluency: 54, general_foundation: 50, listening_speaking: 70, work_career: 92 },
    interviewTypes: ['work_career'],
    linkedQuizId: 'quiz-work-domains-terminology',
    tags: ['اختياري', 'برمجة', 'API', 'شغل'],
  },
  {
    id: 'res-work-networking-terms',
    kind: 'video',
    track: 'optional',
    cefrLevel: 'B1',
    titleAr: 'اختياري (الشبكات والسيرفرات): شرح مصطلحات الشبكات بالإنجليزية في ٨ دقائق',
    titleEn: 'Every Networking Term Explained in 8 Minutes',
    channel: 'Explainify why',
    category: 'work_career',
    descriptionAr:
      'شرح سريع وواضح لأهم مصطلحات الشبكات، الـ IP، DNS، الجدران النارية، وحركة البيانات.',
    whyRecommendedAr:
      'ممتاز لفهم لغة Linux VPS و Nginx و Cloudflare و UFW بالإنجليزية.',
    youtubeUrl: 'https://www.youtube.com/watch?v=azT7hQaQZwA',
    videoId: 'azT7hQaQZwA',
    estMinutes: 8,
    dayHint: 27,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['work_career'],
    bestForPlans: ['work_career'],
    planPriorityByGoal: { daily_fluency: 52, general_foundation: 48, listening_speaking: 68, work_career: 91 },
    interviewTypes: ['work_career'],
    linkedQuizId: 'quiz-work-domains-terminology',
    tags: ['اختياري', 'شبكات', 'VPS', 'أمن'],
  },
  {
    id: 'res-voa-lets-learn-1',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'A0',
    nativeConversationTier: true,
    conversationStyleAr: 'حوار أمريكي بطيء للمبتدئين',
    titleAr: 'سلسلة VOA الرسمية للمبتدئين: Let\'s Learn English — المستوى الأول (A0–A1)',
    titleEn: "VOA Let's Learn English Level 1",
    channel: 'VOA Learning English',
    category: 'conversation',
    descriptionAr:
      'دروس أمريكية واضحة وبطيئة الإيقاع للمبتدئين مع أوراق عمل PDF ونصوص مسموعة.',
    whyRecommendedAr:
      'مصدر عالمي مجاني يختاره المعلم لتنويع الاستماع إلى متحدثين أصليين بمعدل سرعة مريح.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLd9hCvj34W5it4a-RMzhlwNJ-edf5HU3Q',
    playlistId: 'PLd9hCvj34W5it4a-RMzhlwNJ-edf5HU3Q',
    estMinutes: 45,
    episodes: [
      { index: 1, videoId: 'WR9_nsLyaEY', title: 'Lesson 1: Welcome!', titleAr: 'الدرس ١: الترحيب والتعريف', estMinutes: 6, isHighYield: true, url: 'https://www.youtube.com/watch?v=WR9_nsLyaEY&list=PLd9hCvj34W5it4a-RMzhlwNJ-edf5HU3Q&index=2' },
      { index: 2, videoId: '1-U7o9xjWQc', title: "Lesson 2: Hello, I'm Anna!", titleAr: 'الدرس ٢: أهلاً أنا آنا (تقديم النفس)', estMinutes: 6, isHighYield: true, url: 'https://www.youtube.com/watch?v=1-U7o9xjWQc&list=PLd9hCvj34W5it4a-RMzhlwNJ-edf5HU3Q&index=3' },
      { index: 3, videoId: 'IEA9LMy-N3M', title: "Lesson 3: I'm Here!", titleAr: 'الدرس ٣: التعبير عن المكان والسؤال المهذب', estMinutes: 6, url: 'https://www.youtube.com/watch?v=IEA9LMy-N3M&list=PLd9hCvj34W5it4a-RMzhlwNJ-edf5HU3Q&index=4' },
      { index: 4, videoId: 'Z5PF-vJdUdc', title: 'Lesson 4: What is it?', titleAr: 'الدرس ٤: السؤال عن الأشياء اليومية', estMinutes: 6, url: 'https://www.youtube.com/watch?v=Z5PF-vJdUdc&list=PLd9hCvj34W5it4a-RMzhlwNJ-edf5HU3Q&index=5' },
      { index: 5, videoId: 'lDaZB5BBw7M', title: 'Lesson 5: Where Are You?', titleAr: 'الدرس ٥: تحديد المواقع والأماكن', estMinutes: 6, url: 'https://www.youtube.com/watch?v=lDaZB5BBw7M&list=PLd9hCvj34W5it4a-RMzhlwNJ-edf5HU3Q&index=6' },
    ],
    defaultRange: { startEpisode: 1, endEpisode: 5 },
    dayHint: 5,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['general_foundation', 'listening_speaking', 'daily_fluency'],
    bestForPlans: ['general_foundation', 'listening_speaking'],
    planPriorityByGoal: { daily_fluency: 86, general_foundation: 91, listening_speaking: 89, work_career: 56 },
    interviewTypes: ['daily_fluency', 'listening_speaking'],
    linkedQuizId: 'quiz-day4-listening-comprehension',
    tags: ['VOA', 'A0-A1', 'أمريكي', 'مجاني'],
  },
  {
    id: 'res-voa-lets-learn-2',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'A2',
    nativeConversationTier: true,
    conversationStyleAr: 'حوارات مواقف يومية وعمل',
    titleAr: 'سلسلة VOA الرسمية للمستوى الثاني: Let\'s Learn English — Level 2 (A2)',
    titleEn: "VOA Let's Learn English Level 2",
    channel: 'VOA Learning English',
    category: 'listening',
    descriptionAr:
      'حلقات محادثة وقصص يومية للمستوى A2 مع نصوص وخطط دروس مجانية كاملة PDF.',
    whyRecommendedAr:
      'ممتاز لتعزيز الفهم السماعي في المواقف العملية اليومية والعمل.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLd9hCvj34W5hWkRym8sljiEvEBJ1JGIu5',
    playlistId: 'PLd9hCvj34W5hWkRym8sljiEvEBJ1JGIu5',
    estMinutes: 40,
    episodes: [
      { index: 1, videoId: '4XaAE5NRHVM', title: 'Level 2 Lesson 1: Budget Cuts', titleAr: 'الدرس ١: الحديث عن العمل والميزانية', estMinutes: 7, isHighYield: true, url: 'https://www.youtube.com/watch?v=4XaAE5NRHVM&list=PLd9hCvj34W5hWkRym8sljiEvEBJ1JGIu5&index=2' },
      { index: 2, videoId: 'xokbf-np33Q', title: 'Level 2 Lesson 2: The Interview', titleAr: 'الدرس ٢: مهارات الحوار في المقابلة', estMinutes: 7, isHighYield: true, url: 'https://www.youtube.com/watch?v=xokbf-np33Q&list=PLd9hCvj34W5hWkRym8sljiEvEBJ1JGIu5&index=3' },
      { index: 3, videoId: 'a7X5ftOnp74', title: 'Level 2 Lesson 3: He Said - She Said', titleAr: 'الدرس ٣: نقل الكلام وسرد الآراء', estMinutes: 7, url: 'https://www.youtube.com/watch?v=a7X5ftOnp74&list=PLd9hCvj34W5hWkRym8sljiEvEBJ1JGIu5&index=4' },
    ],
    defaultRange: { startEpisode: 1, endEpisode: 3 },
    dayHint: 14,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['daily_fluency', 'work_career', 'general_foundation'],
    bestForPlans: ['daily_fluency', 'work_career'],
    planPriorityByGoal: { daily_fluency: 88, general_foundation: 84, listening_speaking: 82, work_career: 84 },
    interviewTypes: ['daily_fluency', 'work_career'],
    linkedQuizId: 'quiz-bbc-listening-connectors',
    tags: ['VOA', 'A2', 'محادثة', 'مجاني'],
  },

  // =========================================================================
  // PROGRESSIVE FOREIGN NATIVE CONVERSATION LADDER (A1 -> A2 -> B1 -> B2 -> C1)
  // =========================================================================
  {
    id: 'res-easy-english-slow',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'A1',
    nativeConversationTier: true,
    conversationStyleAr: 'حوارات أجانب بطيئة في مواقف حقيقية',
    titleAr: 'محادثات الأجانب البطيئة في المطعم والمستشفى والمطار (Easy English A1)',
    titleEn: 'Slow Real-Life Foreign Dialogues — Easy English',
    channel: 'Easy English',
    category: 'conversation',
    descriptionAr:
      'الخطوة الأولى للاستماع إلى الأجانب وهم يتحدثون معاً في مواقف واقعية واضحة وبطيئة مع ترجمة إنجليزية نظيفة على الشاشة.',
    whyRecommendedAr:
      'جسر مثالي ينقلك من شرح القواعد العربي إلى متابعة حوار إنجليزي كامل بين أجنبيين دون ضياع.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLUiFeF9KuaPabTQ1HEZ3pvD-JkiiqZRu9',
    playlistId: 'PLUiFeF9KuaPabTQ1HEZ3pvD-JkiiqZRu9',
    estMinutes: 28,
    episodes: EASY_ENGLISH_SLOW_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 4 },
    recommendedEpisodes: [1, 2, 3, 4],
    dayHint: 8,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['listening_speaking', 'daily_fluency'],
    bestForPlans: ['listening_speaking', 'daily_fluency'],
    planPriorityByGoal: { daily_fluency: 92, general_foundation: 74, listening_speaking: 94, work_career: 56 },
    linkedQuizId: 'quiz-day3-daily-conversations',
    tags: ['A1 محادثات أجانب', 'Easy English', 'بطيء وواضح'],
  },
  {
    id: 'res-bbc-real-easy-conversations',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'A1',
    nativeConversationTier: true,
    conversationStyleAr: 'بودكاست BBC السهل بين متحدثين بريطانيين',
    titleAr: 'سلسلة BBC Easy English Conversations — حوارات يومية بين بريطانيين (A1)',
    titleEn: 'BBC Easy English Conversations — Natural Clear Dialogues',
    channel: 'BBC Learning English',
    category: 'conversation',
    descriptionAr:
      'حوارات قصيرة وودودة بين مذيعين بريطانيين عن التعارف والروتين اليومي ونهاية الأسبوع والمنزل بسرعة مناسبة جداً لـ A1.',
    whyRecommendedAr:
      'تُعوّد أذنك على التحاور الطبيعي بين شخصين بريطانيين دون كلمات معقدة.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLcetZ6gSk96_nT4udpbdVFMBgr-TVjkwW',
    playlistId: 'PLcetZ6gSk96_nT4udpbdVFMBgr-TVjkwW',
    estMinutes: 24,
    episodes: BBC_EASY_CONVERSATIONS_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 4 },
    recommendedEpisodes: [1, 2, 3, 4],
    dayHint: 9,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['listening_speaking', 'daily_fluency'],
    bestForPlans: ['listening_speaking', 'daily_fluency'],
    planPriorityByGoal: { daily_fluency: 89, general_foundation: 74, listening_speaking: 90, work_career: 58 },
    linkedQuizId: 'quiz-day4-listening-comprehension',
    tags: ['A1 BBC', 'محادثات بريطانية', 'استماع'],
  },
  {
    id: 'res-teacher-mike-speaking',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'A1',
    nativeConversationTier: true,
    conversationStyleAr: 'تكلم ورد بصوتك مع متحدث أمريكي',
    titleAr: 'تدرّب على الرد التفاعلي مع Teacher Mike — السياح والتسوق والعمل (A1)',
    titleEn: 'Real Speaking Practice with an American Teacher — Teacher Mike',
    channel: 'Teacher Mike English',
    category: 'conversation',
    descriptionAr:
      'جمل قصيرة ومتكررة مع فواصل زمنية مدروسة لترد بصوتك مباشرة على مواقف السفر والعمل.',
    whyRecommendedAr:
      'يكسر حاجز الصمت في مرحلة A1 بمشاركة صوتية حية مع معلم أمريكي.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PL12vocZurruLLCN8m0vKRt3XLzJ0_3Mac',
    playlistId: 'PL12vocZurruLLCN8m0vKRt3XLzJ0_3Mac',
    estMinutes: 36,
    episodes: TEACHER_MIKE_SPEAKING_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 4 },
    recommendedEpisodes: [1, 2, 3, 4],
    dayHint: 10,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['listening_speaking', 'daily_fluency'],
    bestForPlans: ['listening_speaking', 'daily_fluency'],
    planPriorityByGoal: { daily_fluency: 89, general_foundation: 72, listening_speaking: 90, work_career: 60 },
    linkedQuizId: 'quiz-day3-daily-conversations',
    tags: ['A1 تفاعلي', 'Teacher Mike', 'أمريكي'],
  },
  {
    id: 'res-vanessa-speaking-dialogues',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'A2',
    nativeConversationTier: true,
    conversationStyleAr: 'حوار أمريكي وتمرين إجابة فورية',
    titleAr: '٨ حوارات يومية وممارسة الكلام مع Vanessa — بدون ترجمة (A2)',
    titleEn: '8 Real-Life Conversations & Speak With Me — Speak English With Vanessa',
    channel: 'Speak English With Vanessa',
    category: 'conversation',
    descriptionAr:
      'حوارات واقعية في المدينة والمطعم والروتين اليومي مع وقفات تفاعلية تتيح لك الإجابة والتظليل الصوتي.',
    whyRecommendedAr:
      'يرفع سرعة استجابتك السمعية والشفهية في مرحلة A2 بأسلوب أمريكي لطيف وواضح.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLKWcPfZiScgC_6_u5kdcH6qg_YCyQoZ2e',
    playlistId: 'PLKWcPfZiScgC_6_u5kdcH6qg_YCyQoZ2e',
    estMinutes: 90,
    episodes: VANESSA_SPEAKING_DIALOGUES_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 5 },
    recommendedEpisodes: [1, 2, 3, 4, 5],
    dayHint: 15,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['daily_fluency', 'listening_speaking'],
    bestForPlans: ['daily_fluency', 'listening_speaking'],
    planPriorityByGoal: { daily_fluency: 95, general_foundation: 74, listening_speaking: 90, work_career: 62 },
    linkedQuizId: 'quiz-day6-shadowing-fluency',
    tags: ['A2 محادثات', 'Vanessa', 'تفاعل'],
  },
  {
    id: 'res-mmmenglish-small-talk',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'A2',
    nativeConversationTier: true,
    conversationStyleAr: 'الأحاديث الودية والاتصالات الهاتفية مع الأجانب',
    titleAr: 'فن المحادثات الجانبية Small Talk والمكالمات الهاتفية — mmmEnglish (A2)',
    titleEn: 'Small Talk & Real Phone Calls in English — mmmEnglish',
    channel: 'mmmEnglish',
    category: 'conversation',
    descriptionAr:
      'كيف تفتح حديثاً طبيعياً مع الأصدقاء وزملاء العمل وكيف تتصل بالبنك أو خدمة العملاء بالإنجليزية بدون خوف.',
    whyRecommendedAr:
      'يركز على مهارات التواصل الاجتماعي والهاتفي التي تصادفها يومياً في العمل والحياة.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLD_5T89Ssbn2FYBjfhCbtKJEcoML1pT91',
    playlistId: 'PLD_5T89Ssbn2FYBjfhCbtKJEcoML1pT91',
    estMinutes: 65,
    episodes: MMM_ENGLISH_SMALLTALK_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 5 },
    recommendedEpisodes: [1, 2, 3, 4, 5],
    dayHint: 17,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['daily_fluency', 'work_career', 'listening_speaking'],
    bestForPlans: ['daily_fluency', 'work_career'],
    planPriorityByGoal: { daily_fluency: 93, general_foundation: 68, listening_speaking: 86, work_career: 84 },
    linkedQuizId: 'quiz-day6-shadowing-fluency',
    tags: ['A2 Small Talk', 'mmmEnglish', 'مكالمات'],
  },
  {
    id: 'res-bob-canadian-field-trips',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'A2',
    nativeConversationTier: true,
    conversationStyleAr: 'حوارات ميدانية واقعية من الشارع الكندي',
    titleAr: 'جولات ميدانية وحوارات طبيعية مع معلم كندي — Bob the Canadian (A2)',
    titleEn: 'Field Trips & Unscripted Chats — Learn English with Bob the Canadian',
    channel: 'Learn English with Bob the Canadian',
    category: 'listening',
    descriptionAr:
      'مواقف حية مصوّرة من المولات والمطاعم مع ضيوف ناطقين أصليين وكيفية إيقاف الترجمة في الدماغ.',
    whyRecommendedAr:
      'يعرض لك إنجليزية أمريكا الشمالية وسط أجواء الشارع الحقيقية.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLQut38RVINERTw9It9-fkKY8jgNEJ5AHC',
    playlistId: 'PLQut38RVINERTw9It9-fkKY8jgNEJ5AHC',
    estMinutes: 48,
    episodes: BOB_CANADIAN_FIELDTRIPS_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 3 },
    recommendedEpisodes: [1, 2, 3],
    dayHint: 18,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['daily_fluency', 'listening_speaking'],
    bestForPlans: ['daily_fluency'],
    planPriorityByGoal: { daily_fluency: 90, general_foundation: 74, listening_speaking: 85, work_career: 56 },
    linkedQuizId: 'quiz-day3-daily-conversations',
    tags: ['A2 كندي', 'Bob the Canadian', 'ميداني'],
  },
  {
    id: 'res-easy-english-street',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'B1',
    nativeConversationTier: true,
    conversationStyleAr: 'مقابلات شارع عفوية وحوارات Zoom حقيقية',
    titleAr: 'حوارات الشارع البريطانية غير المكتوبة واجتماعات Zoom — Easy English (B1)',
    titleEn: 'Unscripted Brighton Street Interviews & Zoom Chats — Easy English',
    channel: 'Easy English',
    category: 'listening',
    descriptionAr:
      'أشخاص عاديون في الشارع البريطاني وفي اجتماعات فيديو يتحدثون بطبيعتهم مع وقفات وتردد طبيعي ونص إنجليزي دقيق.',
    whyRecommendedAr:
      'أقرب تجربة حقيقية لسماع ناس حقيقيين لا يمثّلون ولا يبطئون الكلام.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLUiFeF9KuaPZiJqP0dcYoCvZ3dgUYcts2',
    playlistId: 'PLUiFeF9KuaPZiJqP0dcYoCvZ3dgUYcts2',
    estMinutes: 54,
    episodes: EASY_ENGLISH_STREET_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 5 },
    recommendedEpisodes: [1, 2, 3, 4, 5],
    dayHint: 22,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['daily_fluency', 'listening_speaking', 'work_career'],
    bestForPlans: ['daily_fluency', 'listening_speaking'],
    planPriorityByGoal: { daily_fluency: 94, general_foundation: 66, listening_speaking: 93, work_career: 76 },
    linkedQuizId: 'quiz-bbc-listening-connectors',
    tags: ['B1 شارع حقيقي', 'Easy English', 'غير مكتوب'],
  },
  {
    id: 'res-teacher-mike-native-chats',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'B1',
    nativeConversationTier: true,
    conversationStyleAr: 'اسأل أمريكياً وبودكاست حوار بين معلمين',
    titleAr: 'سلسلة Ask an American وحوارات البودكاست — Teacher Mike (B1)',
    titleEn: 'Ask an American & Teacher Conversation Podcast — Teacher Mike',
    channel: 'Teacher Mike English',
    category: 'listening',
    descriptionAr:
      'حلقات عفوية بين أمريكيين من ولايات مختلفة (ميشيغان وواشنطن) وبودكاست حوارات طبيعية بطلاقة متوسطة.',
    whyRecommendedAr:
      'تدريب ممتاز على الحوار الحر وتبادل الآراء باللهجة الأمريكية الحقيقية.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PL12vocZurruIhJjaSfb2QbXtcA8zooi0f',
    playlistId: 'PL12vocZurruIhJjaSfb2QbXtcA8zooi0f',
    estMinutes: 78,
    episodes: TEACHER_MIKE_NATIVE_CHATS_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 4 },
    recommendedEpisodes: [1, 2, 3, 4],
    dayHint: 23,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['listening_speaking', 'daily_fluency'],
    bestForPlans: ['listening_speaking', 'daily_fluency'],
    planPriorityByGoal: { daily_fluency: 88, general_foundation: 66, listening_speaking: 90, work_career: 64 },
    linkedQuizId: 'quiz-bbc-listening-connectors',
    tags: ['B1 أمريكي', 'Ask an American', 'بودكاست'],
  },
  {
    id: 'res-reallife-native-fluency',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'B1',
    nativeConversationTier: true,
    conversationStyleAr: 'بودكاست التفكير بالإنجليزية واللهجات الأربعة',
    titleAr: 'فهم اللهجات الأربع (أمريكي/بريطاني/أسترالي) والتفكير بالإنجليزية — RealLife English (B1)',
    titleEn: 'Think in English & Understand 4 Native Accents — RealLife English',
    channel: 'RealLife English',
    category: 'listening',
    descriptionAr:
      'مناقشات حوارية لتعويد أذنك على التنوع الصوتي العالمي وكسر حاجز الترجمة الذهنية في محادثات العمل والحياة.',
    whyRecommendedAr:
      'يهيئك للتعامل مع أي عميل أو متحدث من أمريكا أو بريطانيا أو أستراليا بثقة.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PL2x4U6OI0-phlEwhuRMQxdDSr2eE0EM7E',
    playlistId: 'PL2x4U6OI0-phlEwhuRMQxdDSr2eE0EM7E',
    estMinutes: 76,
    episodes: REALLIFE_NATIVE_FLUENCY_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 4 },
    recommendedEpisodes: [1, 2, 3, 4],
    dayHint: 24,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['listening_speaking', 'work_career', 'daily_fluency'],
    bestForPlans: ['listening_speaking', 'work_career'],
    planPriorityByGoal: { daily_fluency: 86, general_foundation: 62, listening_speaking: 90, work_career: 85 },
    linkedQuizId: 'quiz-day7-comprehensive-ai-review',
    tags: ['B1 لهجات عالمية', 'RealLife', 'ثقة'],
  },
  {
    id: 'res-all-ears-english-b2',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'B2',
    nativeConversationTier: true,
    conversationStyleAr: 'بودكاست أمريكي سريع بين مضيفتين أصليتين',
    titleAr: 'بودكاست All Ears English — حوارات سريعة للعمل والمجتمع بالسرعة الطبيعية (B2)',
    titleEn: 'All Ears English Podcast — Native American Speed & Work Conversations',
    channel: 'All Ears English Podcast',
    category: 'listening',
    descriptionAr:
      'حلقات بودكاست حية بين أمريكيتين تناقشان فيهما التواصل مع الزملاء عن بُعد، إدارة الاختلاف بلباقة، وسرعة البديهة في الرد.',
    whyRecommendedAr:
      'أهم بوابة بعد B1 لسماع حوار ثنائي حقيقي بالسرعة الطبيعية ومصطلحات الشركات الأمريكية.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLMEF7db9xj-MFD7yRlBh2-gtZjOBKv9zg',
    playlistId: 'PLMEF7db9xj-MFD7yRlBh2-gtZjOBKv9zg',
    estMinutes: 90,
    episodes: ALL_EARS_ENGLISH_B2_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 6 },
    recommendedEpisodes: [1, 2, 3, 5, 6],
    dayHint: 26,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['work_career', 'daily_fluency', 'listening_speaking'],
    bestForPlans: ['work_career', 'daily_fluency', 'listening_speaking'],
    planPriorityByGoal: { daily_fluency: 92, general_foundation: 58, listening_speaking: 91, work_career: 92 },
    linkedQuizId: 'quiz-day7-comprehensive-ai-review',
    tags: ['B2 بودكاست', 'All Ears English', 'عمل وطلاقة'],
  },
  {
    id: 'res-easy-english-podcast-b2',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'B2',
    nativeConversationTier: true,
    conversationStyleAr: 'بودكاست تعبيرات الأجانب الحقيقية واللباقة',
    titleAr: 'بودكاست Easy English (#102–104) — تعبيرات الأجانب والأسلوب غير المباشر (B2)',
    titleEn: 'The Easy English Podcast — Native Expressions & Indirect Politeness',
    channel: 'Easy English',
    category: 'conversation',
    descriptionAr:
      'حوارات طبيعية مطوّلة حول كيفية الحديث بلباقة ودبلوماسية واستخدام الاصطلاحات الحقيقية التي لا تُدرّس في الكتب التقليدية.',
    whyRecommendedAr:
      'ينقل أسلوب كلامك من صحيح قواعدياً فقط إلى أسلوب أنيق يشبه المتحدثين الأصليين.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLUiFeF9KuaPYmR2weCDV2zCrrSEnP7p71',
    playlistId: 'PLUiFeF9KuaPYmR2weCDV2zCrrSEnP7p71',
    estMinutes: 53,
    episodes: EASY_ENGLISH_PODCAST_B2_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 3 },
    recommendedEpisodes: [1, 2, 3],
    dayHint: 26,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['daily_fluency', 'listening_speaking'],
    bestForPlans: ['daily_fluency', 'listening_speaking'],
    planPriorityByGoal: { daily_fluency: 92, general_foundation: 58, listening_speaking: 91, work_career: 74 },
    linkedQuizId: 'quiz-bbc-listening-connectors',
    tags: ['B2 بودكاست', 'اصطلاحات', 'Easy English'],
  },
  {
    id: 'res-vanessa-fast-native-b2',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'B2',
    nativeConversationTier: true,
    conversationStyleAr: 'فهم الكلام الأمريكي السريع وجلسات الانغماس الطويلة',
    titleAr: 'فهم الكلام السريع والـ Phrasal Verbs في المحادثات المتقدمة — Vanessa (B2)',
    titleEn: 'Understand FAST Native English & Connected Speech — Speak English With Vanessa',
    channel: 'Speak English With Vanessa',
    category: 'listening',
    descriptionAr:
      'تدريب عملي على فك تداخل الكلمات في الكلام الأمريكي السريع واستخدام الأفعال المركبة في محادثات العمل والحياة حتى ٩٠ دقيقة.',
    whyRecommendedAr:
      'يزيل صعوبة السرعة العالية ويدربك على الاستماع المستمر لفترات طويلة.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLKWcPfZiScgApTbS43FUY2Bl7Vatt1-r-',
    playlistId: 'PLKWcPfZiScgApTbS43FUY2Bl7Vatt1-r-',
    estMinutes: 164,
    episodes: VANESSA_FAST_NATIVE_B2_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 4 },
    recommendedEpisodes: [1, 2, 3],
    dayHint: 27,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['listening_speaking', 'daily_fluency', 'work_career'],
    bestForPlans: ['listening_speaking', 'daily_fluency'],
    planPriorityByGoal: { daily_fluency: 89, general_foundation: 58, listening_speaking: 92, work_career: 76 },
    linkedQuizId: 'quiz-day6-shadowing-fluency',
    tags: ['B2 كلام سريع', 'Vanessa', 'انغماس'],
  },
  {
    id: 'res-tv-series-podcasts-b2',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'B2',
    nativeConversationTier: true,
    conversationStyleAr: 'مقابلات مشاهير وبودكاست بالسرعة السينمائية',
    titleAr: 'فهم البودكاست والمقابلات الحقيقية والأفلام — Learn English With TV Series (B2)',
    titleEn: 'Real Celebrity Podcasts & Cinema Connected Speech Breakdown',
    channel: 'Learn English With TV Series',
    category: 'listening',
    descriptionAr:
      'تحليل مقاطع بودكاست ومقابلات حقيقية بكلامها السريع والاختصارات الواقعية لتفهم المتحدثين خارج بيئة الفصول.',
    whyRecommendedAr:
      'يعلمك النكات والاختصارات وسرعة الرد في المقابلات العامة دون التوقف عند الترجمة.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLlpAWCqcstzoaQQMEU2d5YnZ1FZ60mtoJ',
    playlistId: 'PLlpAWCqcstzoaQQMEU2d5YnZ1FZ60mtoJ',
    estMinutes: 74,
    episodes: TV_SERIES_PODCASTS_B2_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 4 },
    recommendedEpisodes: [1, 2, 3, 4],
    dayHint: 27,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['listening_speaking', 'daily_fluency'],
    bestForPlans: ['daily_fluency', 'listening_speaking'],
    planPriorityByGoal: { daily_fluency: 91, general_foundation: 56, listening_speaking: 92, work_career: 68 },
    linkedQuizId: 'quiz-day4-listening-comprehension',
    tags: ['B2 أفلام وبودكاست', 'TV Series', 'كلام متصل'],
  },
  {
    id: 'res-luke-podcast-c1',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'C1',
    nativeConversationTier: true,
    conversationStyleAr: 'حوارات بريطانية طويلة غير مكتوبة مع متحدثين أصليين',
    titleAr: "بودكاست Luke's ENGLISH — حوارات بريطانية عفوية مطوّلة كالمتحدث الأصلي (C1)",
    titleEn: "Luke's ENGLISH Podcast — Unscripted British Conversations (C1 Fluency)",
    channel: "Luke's ENGLISH Podcast",
    category: 'listening',
    descriptionAr:
      'حوارات بريطانية مفتوحة لمدة ٤٥–٦٠ دقيقة مع أصدقاء وضيوف بريطانيين في الشوارع والاستوديو — دعابة طبيعية وسرعة أصلية كاملة.',
    whyRecommendedAr:
      'أشهر بودكاست عالمي لبناء قدرة الاستماع والاستيعاب الكامل C1 للحوارات الجماعية غير المرتبة مسبقاً.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLAy2UiT23ET2qxEK51vtoEukfD_-oachg',
    playlistId: 'PLAy2UiT23ET2qxEK51vtoEukfD_-oachg',
    estMinutes: 260,
    episodes: LUKE_PODCAST_C1_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 6 },
    recommendedEpisodes: [1, 2, 3, 4],
    dayHint: 28,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['listening_speaking', 'daily_fluency'],
    bestForPlans: ['listening_speaking', 'daily_fluency'],
    planPriorityByGoal: { daily_fluency: 91, general_foundation: 54, listening_speaking: 91, work_career: 76 },
    linkedQuizId: 'quiz-day7-comprehensive-ai-review',
    tags: ['C1 إتقان', 'Luke Podcast', 'حوار بريطاني عفوي'],
  },
  {
    id: 'res-lucy-advanced-c1',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'C1',
    nativeConversationTier: true,
    conversationStyleAr: 'تعبيرات C1 المتقدمة وطلاقة التحدث الاحترافي',
    titleAr: 'مفردات وتعبيرات الطلاقة المتقدمة (C1–C2) مع English with Lucy',
    titleEn: 'Advanced C1–C2 Expressions, Verbs & Fluency Action Plan — English with Lucy',
    channel: 'English with Lucy',
    category: 'conversation',
    descriptionAr:
      'تعبيرات عالية الدقة وأفعال وصفية متقدمة ترفع مستواك في النقاشات المعقدة والمراسلات الرفيعة من B2 إلى C1.',
    whyRecommendedAr:
      'يستبدل الكلمات الأساسية البسيطة بصياغات ذكية يستخدمها المتحدثون المتعلمون.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLzMXToX8Kzqj3tX3m3vbIkrhyQzXFK3Mc',
    playlistId: 'PLzMXToX8Kzqj3tX3m3vbIkrhyQzXFK3Mc',
    estMinutes: 82,
    episodes: LUCY_ADVANCED_C1_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 5 },
    recommendedEpisodes: [1, 2, 3],
    dayHint: 28,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['daily_fluency', 'work_career'],
    bestForPlans: ['daily_fluency', 'work_career'],
    planPriorityByGoal: { daily_fluency: 90, general_foundation: 70, listening_speaking: 84, work_career: 86 },
    linkedQuizId: 'quiz-day7-comprehensive-ai-review',
    tags: ['C1 Lucy', 'تعبيرات متقدمة', 'طلاقة'],
  },
  {
    id: 'res-ted-mastery-c1',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'C1',
    nativeConversationTier: true,
    conversationStyleAr: 'محاضرات وحوارات فكرية وتقنية عالمية C1',
    titleAr: 'خطابات وحوارات TED & TED-Ed — التواصل الاحترافي والذكاء الاصطناعي (C1)',
    titleEn: 'TED & TED-Ed — Executive Communication & AI Debates (C1)',
    channel: 'TED & TED-Ed',
    category: 'work_career',
    descriptionAr:
      'محاضرات أصلية في الوضوح التواصلي وعرض المشاريع ونقاشات تقنية مثل مخاطر الذكاء الاصطناعي للتدرّب على مستوى C1 القيادي.',
    whyRecommendedAr:
      'يربط الطلاقة المتقدمة بمجالك العملي في التقنية والذكاء الاصطناعي وبناء الأفكار.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLJicmE8fK0EiKm0PfjNhjcUCZdJgYun3I',
    playlistId: 'PLJicmE8fK0EiKm0PfjNhjcUCZdJgYun3I',
    estMinutes: 47,
    episodes: TED_MASTERY_C1_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 5 },
    recommendedEpisodes: [1, 2, 3],
    dayHint: 28,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['work_career', 'listening_speaking', 'daily_fluency'],
    bestForPlans: ['work_career', 'listening_speaking'],
    planPriorityByGoal: { daily_fluency: 80, general_foundation: 62, listening_speaking: 88, work_career: 95 },
    linkedQuizId: 'quiz-work-domains-terminology',
    tags: ['C1 TED', 'ذكاء اصطناعي', 'عروض احترافية'],
  },
  {
    id: 'res-engvid-c1-precision',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'C1',
    nativeConversationTier: true,
    conversationStyleAr: 'الضبط الدقيق لتراكيب العمل المتقدمة C1',
    titleAr: 'إتقان التراكيب المتقدمة وأساليب العمل الاحترافية C1 — engVid',
    titleEn: 'C1 Advanced Grammar Inversion & Executive Collocations — engVid',
    channel: 'engVid',
    category: 'grammar',
    descriptionAr:
      'إتقان أساليب الصياغة القوية والتلازم اللفظي الاحترافي في الاجتماعات والتفاوض والتقارير C1.',
    whyRecommendedAr:
      'يصقل دقة لغتك إلى جانب طلاقة الاستماع والمحادثة لتصل لمستوى متقن وموثوق.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLs_glF4TIn5aIltRN_QbOQ3AT0kCBW0CZ',
    playlistId: 'PLs_glF4TIn5aIltRN_QbOQ3AT0kCBW0CZ',
    estMinutes: 49,
    episodes: ENGVID_C1_PRECISION_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 3 },
    recommendedEpisodes: [1, 2, 3],
    dayHint: 28,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['work_career', 'general_foundation'],
    bestForPlans: ['work_career', 'general_foundation'],
    planPriorityByGoal: { daily_fluency: 74, general_foundation: 90, listening_speaking: 68, work_career: 92 },
    linkedQuizId: 'quiz-work-domains-terminology',
    tags: ['C1 engVid', 'دقة متقدمة', 'أعمال'],
  },
  // =========================================================================
  // LIVE-VERIFIED 2026 PLAN-SPECIALIZED PLAYLISTS & CAREER TRACKS
  // =========================================================================
  {
    id: 'res-bbc-english-at-work',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'A2',
    nativeConversationTier: true,
    conversationStyleAr: "مسلسل حوارات مكتب ومقابلات BBC",
    titleAr: "مسلسل BBC English at Work — حوارات المكتب والمقابلات والمواقف الوظيفية (A2–B1)",
    titleEn: "BBC English at Work — Office Dialogues, Interviews & Workplace Communication",
    channel: "BBC Learning English",
    category: 'work_career',
    descriptionAr: "سلسلة درامية عملية من BBC تغطي الاستعداد لمقابلة العمل، الرد على الأسئلة، تقديم الاقتراحات، والتواصل المهذب في المكتب.",
    whyRecommendedAr: "أفضل بوابة A2–B1 لتعلم مواقف الشركات والردود اللطيفة داخل المكتب.",
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLcetZ6gSk969oGvAI0e4_PgVnlGbm64bp',
    playlistId: 'PLcetZ6gSk969oGvAI0e4_PgVnlGbm64bp',
    estMinutes: 26,
    episodes: BBC_ENGLISH_AT_WORK_EPISODES,
    defaultRange: {"startEpisode":1,"endEpisode":6},
    recommendedEpisodes: [1,2,3,4],
    dayHint: 13,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['work_career', 'daily_fluency', 'listening_speaking'],
    bestForPlans: ['work_career'],
    planPriorityByGoal: { daily_fluency: 78, general_foundation: 62, listening_speaking: 80, work_career: 96 },
    linkedQuizId: 'quiz-day7-comprehensive-ai-review',
    tags: ["A2 عمل","BBC English at Work","مقابلات"],
  },
  {
    id: 'res-bbc-office-english',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'B1',
    nativeConversationTier: true,
    conversationStyleAr: "اجتماعات وإيميلات ومكالمات العمل (BBC)",
    titleAr: "إنجليزية العمل والاجتماعات والإيميلات — BBC Learning English for Work (B1–B2)",
    titleEn: "Learning English for Work: Emails, Meetings & Conflict Resolution — BBC",
    channel: "BBC Learning English",
    category: 'work_career',
    descriptionAr: "دروس تطبيقية في كتابة إيميلات الشغل، إدارة الاجتماعات، المتابعة المهنية، وحل الخلافات في العمل.",
    whyRecommendedAr: "تغطي المواقف اليومية الحقيقية في الشركات العالمية والعمل عن بُعد.",
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLcetZ6gSk96-PF8EvW5280NI79fUWilWD',
    playlistId: 'PLcetZ6gSk96-PF8EvW5280NI79fUWilWD',
    estMinutes: 46,
    episodes: BBC_OFFICE_ENGLISH_EPISODES,
    defaultRange: {"startEpisode":1,"endEpisode":4},
    recommendedEpisodes: [1,2,3,4],
    dayHint: 21,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['work_career', 'listening_speaking'],
    bestForPlans: ['work_career'],
    planPriorityByGoal: { daily_fluency: 72, general_foundation: 60, listening_speaking: 84, work_career: 98 },
    linkedQuizId: 'quiz-day7-comprehensive-ai-review',
    tags: ["B1 عمل","إيميلات واجتماعات","BBC"],
  },
  {
    id: 'res-english-for-it-tech',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'B1',
    nativeConversationTier: true,
    conversationStyleAr: "لغة المطورين وفرق التقنية واجتماعات Zoom",
    titleAr: "إنجليزية المبرمجين والتقنية وفرق التطوير — English For IT (B1–B2)",
    titleEn: "Vocabulary & Zoom Meetings for Tech Professionals — English For IT",
    channel: "English For IT",
    category: 'work_career',
    descriptionAr: "مصطلحات التواصل التقني للمبرمجين، بدائل كلمات الاجتماعات الاحترافية، وأهم عبارات لقاءات Zoom والعمل البرمجي.",
    whyRecommendedAr: "مصمم مباشرة لمهندسي البرمجيات والمطورين لرفع طلاقة العمل التقني.",
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLJEIgjwNUwH8co8Scyxnh2vFy7mdbfBIT',
    playlistId: 'PLJEIgjwNUwH8co8Scyxnh2vFy7mdbfBIT',
    estMinutes: 21,
    episodes: ENGLISH_FOR_IT_TECH_EPISODES,
    defaultRange: {"startEpisode":1,"endEpisode":6},
    recommendedEpisodes: [1,2,3,4],
    dayHint: 22,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['work_career', 'listening_speaking'],
    bestForPlans: ['work_career'],
    planPriorityByGoal: { daily_fluency: 64, general_foundation: 55, listening_speaking: 78, work_career: 99 },
    linkedQuizId: 'quiz-work-domains-terminology',
    tags: ["B1 تقنية وبرمجة","English For IT","Zoom"],
  },
  {
    id: 'res-english-for-it-softskills',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'B2',
    nativeConversationTier: true,
    conversationStyleAr: "مهارات التواصل وإدارة المواعيد لفرق IT",
    titleAr: "مهارات التواصل وإدارة الوقت والاجتماعات في فرق التقنية — English For IT (B2)",
    titleEn: "Tech Communication, Deadlines & Soft Skills — English For IT",
    channel: "English For IT",
    category: 'work_career',
    descriptionAr: "عبارات الاستماع النشط، الموافقة والاختلاف بلباقة، الحديث عن الـ Deadlines، وبناء السرد المهني في التكنولوجيا.",
    whyRecommendedAr: "يحول لغتك التقنية إلى حضور قيادي مقنع داخل فرق التطوير والشركات.",
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLJEIgjwNUwH9dW3dhVpIDwnP60T24Vf77',
    playlistId: 'PLJEIgjwNUwH9dW3dhVpIDwnP60T24Vf77',
    estMinutes: 24,
    episodes: ENGLISH_FOR_IT_SOFTSKILLS_EPISODES,
    defaultRange: {"startEpisode":1,"endEpisode":5},
    recommendedEpisodes: [1,2,3,4],
    dayHint: 25,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['work_career', 'daily_fluency'],
    bestForPlans: ['work_career'],
    planPriorityByGoal: { daily_fluency: 74, general_foundation: 50, listening_speaking: 76, work_career: 95 },
    linkedQuizId: 'quiz-work-domains-terminology',
    tags: ["B2 قيادة وتقنية","Soft Skills","IT"],
  },
  {
    id: 'res-lucy-business-english',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'B2',
    nativeConversationTier: true,
    conversationStyleAr: "إنجليزية الأعمال البريطانية والمقابلات",
    titleAr: "إنجليزية الأعمال والمقابلات والاختصارات المهنية — English with Lucy (B2)",
    titleEn: "Business English, Interviews & Workplace Acronyms — English with Lucy",
    channel: "English with Lucy",
    category: 'work_career',
    descriptionAr: "٢٢ اختصاراً مهنياً أساسياً، صياغة إجابة Tell Me About Yourself، و١٠٠ سؤال متكرر في مقابلات العمل.",
    whyRecommendedAr: "يجمع لغة الشركات الراقية مع أسرار فهم المعاني الضمنية في الأعمال.",
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLzMXToX8Kzqjbn3IlJjZEzqj8AsKe0jqB',
    playlistId: 'PLzMXToX8Kzqjbn3IlJjZEzqj8AsKe0jqB',
    estMinutes: 54,
    episodes: LUCY_BUSINESS_ENGLISH_EPISODES,
    defaultRange: {"startEpisode":1,"endEpisode":4},
    recommendedEpisodes: [1,2,3,4],
    dayHint: 24,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['work_career'],
    bestForPlans: ['work_career'],
    planPriorityByGoal: { daily_fluency: 68, general_foundation: 52, listening_speaking: 72, work_career: 94 },
    linkedQuizId: 'quiz-day7-comprehensive-ai-review',
    tags: ["B2 أعمال","Lucy Business","مقابلات"],
  },
  {
    id: 'res-bep-job-interviews',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'B1',
    nativeConversationTier: true,
    conversationStyleAr: "استراتيجيات مقابلات العمل الإنجليزية",
    titleAr: "إتقان مقابلات العمل والردود الاحترافية — Business English Pod (B1–B2)",
    titleEn: "Job Interview English Tips & Answers — Business English Pod",
    channel: "Business English Pod",
    category: 'work_career',
    descriptionAr: "سلسلة مركزة في التحضير لمقابلات التوظيف الإنجليزية وكيفية هيكلة الإجابات المقنعة.",
    whyRecommendedAr: "جرعة عملية قصيرة تجهزك لأصعب أسئلة المقابلات بثقة وهدوء.",
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLh0bLFae5jiqVXPHV9ijs-3z7QsSaXzUw',
    playlistId: 'PLh0bLFae5jiqVXPHV9ijs-3z7QsSaXzUw',
    estMinutes: 23,
    episodes: BEP_JOB_INTERVIEWS_EPISODES,
    defaultRange: {"startEpisode":1,"endEpisode":3},
    recommendedEpisodes: [1,2,3],
    dayHint: 26,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['work_career'],
    bestForPlans: ['work_career'],
    planPriorityByGoal: { daily_fluency: 60, general_foundation: 48, listening_speaking: 70, work_career: 93 },
    linkedQuizId: 'quiz-day7-comprehensive-ai-review',
    tags: ["B1 مقابلات","Business English Pod","توظيف"],
  },
  {
    id: 'res-engvid-business-work',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'B1',
    nativeConversationTier: false,
    conversationStyleAr: "كتابة مهنية وسير ذاتية ومكالمات عمل",
    titleAr: "مراسلات العمل والمكالمات الهاتفية وأفعال المهنة — engVid Business (B1–B2)",
    titleEn: "Learn Business English: Writing, Calls & Phrasal Verbs — engVid",
    channel: "engVid",
    category: 'work_career',
    descriptionAr: "تحسين كتابة العمل، لغة الهاتف الاحترافية، بناء الـ CV/Resume، وأفعال العمل المركبة من أساتذة engVid.",
    whyRecommendedAr: "مناسب لمن يريد ترقية مراسلاته المكتوبة وسيرته الذاتية مع التطبيق الشفهي.",
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLs_glF4TIn5a_gCoap4RgS1pzj9DNyGtO',
    playlistId: 'PLs_glF4TIn5a_gCoap4RgS1pzj9DNyGtO',
    estMinutes: 44,
    episodes: ENGVID_BUSINESS_WORK_EPISODES,
    defaultRange: {"startEpisode":1,"endEpisode":4},
    recommendedEpisodes: [1,2,3,4],
    dayHint: 20,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['work_career', 'general_foundation'],
    bestForPlans: ['work_career', 'general_foundation'],
    planPriorityByGoal: { daily_fluency: 62, general_foundation: 72, listening_speaking: 66, work_career: 92 },
    linkedQuizId: 'quiz-work-domains-terminology',
    tags: ["B1 كتابة عمل","engVid","Resume"],
  },
  {
    id: 'res-3b1b-ai-llms',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'C1',
    nativeConversationTier: true,
    conversationStyleAr: "محاضرات الذكاء الاصطناعي والـ LLMs بإنجليزية دقيقة",
    titleAr: "الذكاء الاصطناعي والنماذج اللغوية الكبيرة (LLMs) بالإنجليزية الواضحة — 3Blue1Brown (B2–C1)",
    titleEn: "Neural Networks, Transformers & LLMs Explained — 3Blue1Brown",
    channel: "3Blue1Brown",
    category: 'work_career',
    descriptionAr: "أشهر سلسلة بصرية عالمية لشرح الشبكات العصبية والـ Transformers والـ Large Language Models بإنجليزية واضحة وأنيقة.",
    whyRecommendedAr: "مثالي لمهندسي الذكاء الاصطناعي لاكتساب المصطلحات الدقيقة وفهم الشروح الهندسية الأصلية.",
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi',
    playlistId: 'PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi',
    estMinutes: 54,
    episodes: THREE_BLUE_ONE_BROWN_AI_EPISODES,
    defaultRange: {"startEpisode":1,"endEpisode":6,"selectedEpisodes":[1,5,6]},
    recommendedEpisodes: [1,5,6],
    dayHint: 27,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['work_career', 'listening_speaking'],
    bestForPlans: ['work_career'],
    planPriorityByGoal: { daily_fluency: 60, general_foundation: 45, listening_speaking: 78, work_career: 96 },
    linkedQuizId: 'quiz-work-domains-terminology',
    tags: ["C1 AI و LLMs","3Blue1Brown","هندسة"],
  },
  {
    id: 'res-plain-bagel-trading-finance',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'B2',
    nativeConversationTier: true,
    conversationStyleAr: "لغة الأسواق المالية والاستثمار والتداول",
    titleAr: "أساسيات الاستثمار والأسواق والأسهم والسندات بالإنجليزية — The Plain Bagel (B2)",
    titleEn: "Markets, Stocks, Bonds & Financial Fundamentals — The Plain Bagel",
    channel: "The Plain Bagel",
    category: 'work_career',
    descriptionAr: "شرح إنجليزي واضح لأساسيات الأسواق المالية، الأسهم، السندات، والسيولة والأصول الاستثمارية.",
    whyRecommendedAr: "يبني مفرداتك التحليلية للأسواق والتداول والتمويل بأسلوب علمي موثوق.",
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLD18sR-9Y-XHGlrT_3aKElcyzz9eTDGsy',
    playlistId: 'PLD18sR-9Y-XHGlrT_3aKElcyzz9eTDGsy',
    estMinutes: 26,
    episodes: PLAIN_BAGEL_TRADING_EPISODES,
    defaultRange: {"startEpisode":1,"endEpisode":4},
    recommendedEpisodes: [1,2,3,4],
    dayHint: 24,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['work_career'],
    bestForPlans: ['work_career'],
    planPriorityByGoal: { daily_fluency: 55, general_foundation: 45, listening_speaking: 70, work_career: 94 },
    linkedQuizId: 'quiz-work-domains-terminology',
    tags: ["B2 تداول وأسواق","Plain Bagel","مالية"],
  },
  {
    id: 'res-networkchuck-networking-ccna',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'B1',
    nativeConversationTier: true,
    conversationStyleAr: "شبكات وخوادم و TCP/IP بأسلوب عملي حي",
    titleAr: "إنجليزية الشبكات والخوادم و TCP/IP من الصفر حتى الاحتراف — NetworkChuck (B1–B2)",
    titleEn: "Networking, Switches, Routers & TCP/IP in Clear English — NetworkChuck",
    channel: "NetworkChuck",
    category: 'work_career',
    descriptionAr: "دروس شيقة بالإنجليزية في أساسيات الشبكات، السويتشات، الراوترات، وطبقات TCP/IP و OSI.",
    whyRecommendedAr: "ممتاز لفهم الشرح التقني الحي للشبكات والسيرفرات بلغة مهندسي البنية التحتية.",
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLIhvC56v63IJVXv0GJcl9vO5Z6znCVb1P',
    playlistId: 'PLIhvC56v63IJVXv0GJcl9vO5Z6znCVb1P',
    estMinutes: 68,
    episodes: NETWORKCHUCK_CCNA_EPISODES,
    defaultRange: {"startEpisode":1,"endEpisode":4},
    recommendedEpisodes: [1,2,3,4],
    dayHint: 23,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['work_career'],
    bestForPlans: ['work_career'],
    planPriorityByGoal: { daily_fluency: 50, general_foundation: 45, listening_speaking: 72, work_career: 92 },
    linkedQuizId: 'quiz-work-domains-terminology',
    tags: ["B1 شبكات","NetworkChuck","CCNA"],
  },
  {
    id: 'res-bbc-real-easy-english',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'A1',
    nativeConversationTier: true,
    conversationStyleAr: "حوارات بريطانية لطيفة ومريحة السرعة",
    titleAr: "سلسلة BBC Real Easy English — حوارات بريطانية لطيفة ومبسطة (A1–A2)",
    titleEn: "BBC Real Easy English — Clear Natural Conversations",
    channel: "BBC Learning English",
    category: 'listening',
    descriptionAr: "سلسلة BBC الحديثة للمبتدئين الصاعدين A1–A2: حوارات طبيعية مريحة حول المواقف اليومية والمقابلات والسفر.",
    whyRecommendedAr: "تدرّب أذنك على حوارين حقيقيين بين بريطانيين بدون سرعة مربكة.",
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLcetZ6gSk96_IQnT7zKUjp7GtQeeGDI1a',
    playlistId: 'PLcetZ6gSk96_IQnT7zKUjp7GtQeeGDI1a',
    estMinutes: 33,
    episodes: BBC_REAL_EASY_ENGLISH_EPISODES,
    defaultRange: {"startEpisode":1,"endEpisode":5},
    recommendedEpisodes: [1,2,3,4,5],
    dayHint: 7,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['listening_speaking', 'daily_fluency'],
    bestForPlans: ['listening_speaking', 'daily_fluency'],
    planPriorityByGoal: { daily_fluency: 92, general_foundation: 75, listening_speaking: 96, work_career: 50 },
    linkedQuizId: 'quiz-day4-listening-comprehension',
    tags: ["A1 استماع","BBC Real Easy","حوارات"],
  },
  {
    id: 'res-lucy-5day-shadowing',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'A2',
    nativeConversationTier: true,
    conversationStyleAr: "تحدي التظليل الصوتي المكثف (٥ أيام)",
    titleAr: "تحدي التظليل الصوتي في ٥ أيام — English with Lucy (A2–B1)",
    titleEn: "5-Day English Shadowing Challenge — English with Lucy",
    channel: "English with Lucy",
    category: 'shadowing',
    descriptionAr: "تحدي عملي لمدة ٥ أيام لتدريب اللسان والأذن على المفردات والقواعد والنطق والمحادثة بأسلوب Shadowing.",
    whyRecommendedAr: "أسرع تدريب يومي مركز لتحويل المفردات المخزنة إلى نطق انسيابي.",
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLzMXToX8KzqiATq_p6P9jvR2kyQAnvBW7',
    playlistId: 'PLzMXToX8KzqiATq_p6P9jvR2kyQAnvBW7',
    estMinutes: 83,
    episodes: LUCY_5DAY_SHADOWING_EPISODES,
    defaultRange: {"startEpisode":1,"endEpisode":5},
    recommendedEpisodes: [1,2,3,4,5],
    dayHint: 14,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['listening_speaking', 'daily_fluency'],
    bestForPlans: ['listening_speaking', 'daily_fluency'],
    planPriorityByGoal: { daily_fluency: 88, general_foundation: 70, listening_speaking: 97, work_career: 65 },
    linkedQuizId: 'quiz-day6-shadowing-fluency',
    tags: ["A2 Shadowing","Lucy","نطق واستماع"],
  },
  {
    id: 'res-voa-english-in-a-minute',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'A2',
    nativeConversationTier: true,
    conversationStyleAr: "تعبيرات أمريكية في ٦٠ ثانية",
    titleAr: "تعبيرات أمريكية في دقيقة واحدة — VOA English in a Minute (A2–B1)",
    titleEn: "English in a Minute — Everyday American Idioms (VOA)",
    channel: "VOA Learning English",
    category: 'conversation',
    descriptionAr: "مقاطع دقيقة واحدة تشرح أشهر التعبيرات والاصطلاحات الأمريكية المستخدمة يومياً في الحياة والعمل.",
    whyRecommendedAr: "مثالية للاستماع اليومي السريع وتثبيت تعبيرات مثل on the ball و no brainer.",
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLd9hCvj34W5hJZwjdghwQQi3XhpSZO9sx',
    playlistId: 'PLd9hCvj34W5hJZwjdghwQQi3XhpSZO9sx',
    estMinutes: 8,
    episodes: VOA_ENGLISH_IN_A_MINUTE_EPISODES,
    defaultRange: {"startEpisode":1,"endEpisode":8},
    recommendedEpisodes: [1,2,3,4,5],
    dayHint: 15,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['daily_fluency', 'listening_speaking'],
    bestForPlans: ['daily_fluency', 'listening_speaking'],
    planPriorityByGoal: { daily_fluency: 92, general_foundation: 72, listening_speaking: 90, work_career: 68 },
    linkedQuizId: 'quiz-day3-daily-conversations',
    tags: ["A2 تعبيرات أمريكية","VOA","دقيقة واحدة"],
  },
  {
    id: 'res-bbc-english-we-speak',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'B1',
    nativeConversationTier: true,
    conversationStyleAr: "تعبيرات الشارع البريطاني في ٣ دقائق",
    titleAr: "تعبيرات الشارع البريطاني اليومية في ٣ دقائق — BBC The English We Speak (B1–B2)",
    titleEn: "The English We Speak — Real Everyday Idioms & Slang (BBC)",
    channel: "BBC Learning English",
    category: 'conversation',
    descriptionAr: "حلقات قصيرة ممتعة من BBC تشرح التعبيرات الشائعة والحديثة مثل small talk و lowkey في سياق حوار حي.",
    whyRecommendedAr: "تزيل الغموض عن التعبيرات الاصطلاحية المتكررة في البودكاست والمحادثات.",
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLcetZ6gSk96_sototkO7HFkGA8zL8H0lq',
    playlistId: 'PLcetZ6gSk96_sototkO7HFkGA8zL8H0lq',
    estMinutes: 19,
    episodes: BBC_ENGLISH_WE_SPEAK_EPISODES,
    defaultRange: {"startEpisode":1,"endEpisode":6},
    recommendedEpisodes: [1,2,3,4,5],
    dayHint: 19,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['daily_fluency', 'listening_speaking'],
    bestForPlans: ['daily_fluency', 'listening_speaking'],
    planPriorityByGoal: { daily_fluency: 94, general_foundation: 68, listening_speaking: 92, work_career: 70 },
    linkedQuizId: 'quiz-bbc-listening-connectors',
    tags: ["B1 اصطلاحات","BBC","تحدث طبيعي"],
  },
  {
    id: 'res-engvid-beginner-grammar',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'A1',
    nativeConversationTier: false,
    conversationStyleAr: "شرح قواعد بالسبورة الإنجليزية البسيطة",
    titleAr: "قواعد الإنجليزية التأسيسية بالسبورة الواضحة — engVid Beginners (A1–A2)",
    titleEn: "English Grammar for Beginners — engVid",
    channel: "engVid",
    category: 'grammar',
    descriptionAr: "تأسيس قواعد A1–A2 بالإنجليزية المبسطة: استخدام should، ضمائر الملكية، حروف الجر، وأسماء الإشارة والأخطاء الخمسة الأشهر.",
    whyRecommendedAr: "يربط مرحلة التأسيس بالاستماع المباشر لشرح القواعد بالإنجليزية الواضحة.",
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLs_glF4TIn5ZjELbt_an9eKO-YdBgub1k',
    playlistId: 'PLs_glF4TIn5ZjELbt_an9eKO-YdBgub1k',
    estMinutes: 48,
    episodes: ENGVID_BEGINNER_GRAMMAR_EPISODES,
    defaultRange: {"startEpisode":1,"endEpisode":5},
    recommendedEpisodes: [1,2,3,4,5],
    dayHint: 6,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['general_foundation'],
    bestForPlans: ['general_foundation'],
    planPriorityByGoal: { daily_fluency: 72, general_foundation: 95, listening_speaking: 60, work_career: 55 },
    linkedQuizId: 'quiz-day2-tenses-sentence-building',
    tags: ["A1 قواعد","engVid","تأسيس"],
  },
  {
    id: 'res-engvid-intermediate-grammar',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'B1',
    nativeConversationTier: false,
    conversationStyleAr: "أدوات الربط والأزمنة والأسئلة المتوسطة",
    titleAr: "قواعد المستوى المتوسط والربط والأسئلة المتقدمة — engVid Intermediate (B1)",
    titleEn: "English Grammar: Intermediate Tenses, Questions & Connectors — engVid",
    channel: "engVid",
    category: 'grammar',
    descriptionAr: "ترقية جملك من المبتدئ للمتوسط B1 عبر أدوات الربط (although)، تصريفات التام، وتصحيح أخطاء Past Simple vs Present Perfect.",
    whyRecommendedAr: "يبني دقة قواعدية قوية للمستوى المتوسط قبل الانطلاق للعمل والطلاقة.",
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLs_glF4TIn5YtumSFsPXjIrPMtcRxDJoP',
    playlistId: 'PLs_glF4TIn5YtumSFsPXjIrPMtcRxDJoP',
    estMinutes: 59,
    episodes: ENGVID_INTERMEDIATE_GRAMMAR_EPISODES,
    defaultRange: {"startEpisode":1,"endEpisode":5},
    recommendedEpisodes: [1,2,3,4,5],
    dayHint: 21,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['general_foundation', 'work_career'],
    bestForPlans: ['general_foundation', 'work_career'],
    planPriorityByGoal: { daily_fluency: 74, general_foundation: 94, listening_speaking: 65, work_career: 78 },
    linkedQuizId: 'quiz-present-perfect-fluency',
    tags: ["B1 قواعد","engVid","أزمنة وربط"],
  },
  {
    id: 'res-career-it-words-az',
    kind: 'video',
    track: 'optional',
    cefrLevel: 'A1',
    nativeConversationTier: false,
    conversationStyleAr: "مفردات IT وبيئة العمل للمبتدئين",
    titleAr: "٢٠ مصطلحاً إنجليزياً أساسياً للمبرمجين وبيئة العمل (A1–A2)",
    titleEn: "Learn 20 IT & Professional English Words in 5 Minutes — Part 1",
    channel: "devkamalhossen",
    category: 'work_career',
    descriptionAr: "مدخل سريع وبسيط (٥ دقائق) لأهم الكلمات الإنجليزية في مجال البرمجة والمكتب للمبتدئين.",
    whyRecommendedAr: "يتيح لمتعلم A1 في مسار العمل اكتساب مفردات IT فوراً بلا تعقيد.",
    youtubeUrl: 'https://www.youtube.com/watch?v=WtRmNxF5sNI',
    videoId: 'WtRmNxF5sNI',
    estMinutes: 5,
    dayHint: 8,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['work_career'],
    bestForPlans: ['work_career'],
    planPriorityByGoal: { daily_fluency: 52, general_foundation: 65, listening_speaking: 60, work_career: 90 },
    linkedQuizId: 'quiz-work-domains-terminology',
    tags: ["A1 تقنية","مفردات IT","عمل"],
  },
  {
    id: 'res-career-voa-tech',
    kind: 'video',
    track: 'optional',
    cefrLevel: 'A2',
    nativeConversationTier: true,
    conversationStyleAr: "تقرير تقني أمريكي واضح ومبسط",
    titleAr: "تقرير التكنولوجيا المبسط: هل تدوم البطاريات للأبد؟ — VOA Tech (A2)",
    titleEn: "The Technology Report: Can Batteries Last Forever? — VOA Learning English",
    channel: "VOA Learning English",
    category: 'work_career',
    descriptionAr: "تقرير تقني قصير ومسموع بإنجليزية أمريكية واضحة لتعويد الأذن على أخبار العلوم والتقنية.",
    whyRecommendedAr: "يربط الاستماع المريح بمفردات التقنية والابتكار في مستوى A2.",
    youtubeUrl: 'https://www.youtube.com/watch?v=ojJXzZkW6kA',
    videoId: 'ojJXzZkW6kA',
    estMinutes: 3,
    dayHint: 14,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['work_career', 'listening_speaking'],
    bestForPlans: ['work_career'],
    planPriorityByGoal: { daily_fluency: 72, general_foundation: 68, listening_speaking: 82, work_career: 89 },
    linkedQuizId: 'quiz-work-domains-terminology',
    tags: ["A2 تكنولوجيا","VOA Tech","استماع"],
  },
  {
    id: 'res-career-stock-market',
    kind: 'video',
    track: 'optional',
    cefrLevel: 'A2',
    nativeConversationTier: true,
    conversationStyleAr: "شرح بصري واضح لآلية عمل الأسواق",
    titleAr: "كيف تعمل الأسواق المالية والأسهم بإنجليزية واضحة — TED-Ed (A2–B1)",
    titleEn: "How does the stock market work? — Oliver Elfenbaum (TED-Ed)",
    channel: "TED-Ed",
    category: 'work_career',
    descriptionAr: "شرح رسومي قصير وممتع لمفاهيم الأسهم، الشركات، العرض والطلب، وحركة الأسعار.",
    whyRecommendedAr: "مدخل بصري سريع وممتاز لمفردات الأسواق والتداول بالإنجليزية.",
    youtubeUrl: 'https://www.youtube.com/watch?v=p7HKvqRI_Bo',
    videoId: 'p7HKvqRI_Bo',
    estMinutes: 5,
    dayHint: 16,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['work_career', 'listening_speaking'],
    bestForPlans: ['work_career'],
    planPriorityByGoal: { daily_fluency: 70, general_foundation: 64, listening_speaking: 80, work_career: 90 },
    linkedQuizId: 'quiz-work-domains-terminology',
    tags: ["A2 أسواق وتداول","TED-Ed","مالية"],
  },
  {
    id: 'res-career-standup-dev',
    kind: 'video',
    track: 'optional',
    cefrLevel: 'B1',
    nativeConversationTier: true,
    conversationStyleAr: "محاكاة اجتماع Stand-up يومي للمطورين",
    titleAr: "إنجليزية المطورين: اجتماع Stand-up اليومي الحقيقي — EnglishNotNull (B1)",
    titleEn: "English for Developers: Real Daily Stand-up Meeting | Listening Practice",
    channel: "EnglishNotNull",
    category: 'work_career',
    descriptionAr: "مثال عملي واقعي لاجتماع فريق برمجة يومي: ماذا أنجزت أمس، خطتك اليوم، والعوائق التقنية (Blockers).",
    whyRecommendedAr: "تدريب مباشر على أشهر اجتماع يومي في شركات التطوير والعمل عن بُعد.",
    youtubeUrl: 'https://www.youtube.com/watch?v=MsxcpZr1LpM',
    videoId: 'MsxcpZr1LpM',
    estMinutes: 7,
    dayHint: 22,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['work_career', 'listening_speaking'],
    bestForPlans: ['work_career'],
    planPriorityByGoal: { daily_fluency: 62, general_foundation: 54, listening_speaking: 78, work_career: 95 },
    linkedQuizId: 'quiz-work-domains-terminology',
    tags: ["B1 برمجة","Stand-up","اجتماعات"],
  },
  {
    id: 'res-career-finance-equity',
    kind: 'video',
    track: 'optional',
    cefrLevel: 'B1',
    nativeConversationTier: false,
    conversationStyleAr: "مصطلحات الأصول والأسهم والسيولة والتمويل",
    titleAr: "مفردات التمويل والأسواق والأصول والسيولة — engVid (B1)",
    titleEn: "English Vocabulary for Personal Finances: Assets, Equity & Collateral — engVid",
    channel: "Adam’s English Lessons · engVid",
    category: 'work_career',
    descriptionAr: "شرح مفصل وواضح لمصطلحات الأصول والالتزامات والملكية والضمانات والسيولة في الأسواق.",
    whyRecommendedAr: "أساسي لقراءة الأخبار المالية وتحليل الأسواق وفهم تقارير التداول بدقة.",
    youtubeUrl: 'https://www.youtube.com/watch?v=bM9XlH_bCRQ',
    videoId: 'bM9XlH_bCRQ',
    estMinutes: 16,
    dayHint: 23,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['work_career'],
    bestForPlans: ['work_career'],
    planPriorityByGoal: { daily_fluency: 52, general_foundation: 64, listening_speaking: 62, work_career: 92 },
    linkedQuizId: 'quiz-work-domains-terminology',
    tags: ["B1 مالية وتداول","engVid","أصول"],
  },
  {
    id: 'res-career-startup-finance',
    kind: 'video',
    track: 'optional',
    cefrLevel: 'B1',
    nativeConversationTier: true,
    conversationStyleAr: "مصطلحات تمويل الشركات والشركات الناشئة",
    titleAr: "إنجليزية المال والأعمال والشركات الناشئة — Business English Pod (B1)",
    titleEn: "Financial English VV 51: Company Finance & Startups — Business English Pod",
    channel: "Business English Pod",
    category: 'work_career',
    descriptionAr: "تطبيق عملي في سياق العمل على عبارات رأس المال، الاستثمار، والنمو المالي للشركات.",
    whyRecommendedAr: "يربط لغة الأعمال بالتحدث المهني في الاجتماعات والتقارير.",
    youtubeUrl: 'https://www.youtube.com/watch?v=yc_kH_bEUPk',
    videoId: 'yc_kH_bEUPk',
    estMinutes: 9,
    dayHint: 24,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['work_career'],
    bestForPlans: ['work_career'],
    planPriorityByGoal: { daily_fluency: 56, general_foundation: 52, listening_speaking: 70, work_career: 91 },
    linkedQuizId: 'quiz-work-domains-terminology',
    tags: ["B1 مالية","Startups","BEP"],
  },
  {
    id: 'res-career-tech-vocab-native',
    kind: 'video',
    track: 'optional',
    cefrLevel: 'B2',
    nativeConversationTier: true,
    conversationStyleAr: "مفردات تكنولوجية متقدمة بلكنة بريطانية واضحة",
    titleAr: "مفردات التكنولوجيا المتقدمة والتحدث عنها بطلاقة — English Like A Native (B2)",
    titleEn: "Speaking Advanced English Vocabulary For Technology — English Like A Native",
    channel: "English Like A Native",
    category: 'work_career',
    descriptionAr: "تعبيرات حديثة ومتقنة لمناقشة التطور التقني والأتمتة والأمن الرقمي في الحوارات الاحترافية.",
    whyRecommendedAr: "ينقل مفرداتك التقنية من مستوى التلميذ إلى لغة المحترفين المتقدمة B2.",
    youtubeUrl: 'https://www.youtube.com/watch?v=PAjXvjQDYcE',
    videoId: 'PAjXvjQDYcE',
    estMinutes: 16,
    dayHint: 26,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['work_career', 'listening_speaking'],
    bestForPlans: ['work_career'],
    planPriorityByGoal: { daily_fluency: 70, general_foundation: 60, listening_speaking: 80, work_career: 93 },
    linkedQuizId: 'quiz-work-domains-terminology',
    tags: ["B2 تقنية","مفردات متقدمة","نطق بريطاني"],
  },
  {
    id: 'res-career-finance-conv',
    kind: 'video',
    track: 'optional',
    cefrLevel: 'B2',
    nativeConversationTier: true,
    conversationStyleAr: "محادثة عمل ومالية مطوّلة بمستوى المحترفين",
    titleAr: "محادثات الأعمال والمالية المتكاملة: تحدث كمحترف (B2)",
    titleEn: "Business English Conversation in Finance: Speak Like a Professional",
    channel: "Business English Learning",
    category: 'work_career',
    descriptionAr: "جلسة محادثة عملية كاملة (٥٨ دقيقة) لمواقف الاجتماعات المالية، التفاوض، والتقارير.",
    whyRecommendedAr: "ممتاز للتمرين المتواصل على حوارات المال والشركات بمرونة وثقة.",
    youtubeUrl: 'https://www.youtube.com/watch?v=VXSAsrh7hcI',
    videoId: 'VXSAsrh7hcI',
    estMinutes: 58,
    dayHint: 27,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['work_career', 'listening_speaking'],
    bestForPlans: ['work_career'],
    planPriorityByGoal: { daily_fluency: 64, general_foundation: 50, listening_speaking: 76, work_career: 91 },
    linkedQuizId: 'quiz-work-domains-terminology',
    tags: ["B2 مالية وأعمال","محادثة عمل","احتراف"],
  },
  // =========================================================================
  // VERIFIED ARABIC & VISUAL BEGINNER CHANNELS (Droos Online, Ehab Rashwan, EnglishClass101)
  // =========================================================================
  {
    id: 'res-droos-online-ordered',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'A0',
    nativeConversationTier: false,
    conversationStyleAr: 'شرح عربي مشوّق لقواعد ومفاتيح التأسيس',
    titleAr: 'ترتيب كورس الإنجليزية من الصفر والأزمنة — دروس أونلاين (أحمد أبو زيد)',
    titleEn: 'Ordered Beginner English Course & Tenses — Droos Online (Ahmed Abu Zaid)',
    channel: 'Droos Online',
    category: 'foundation',
    descriptionAr:
      'قائمة التشغيل الرسمية المرتبة من أحمد أبو زيد (دروس أونلاين): كيف تتعلم ذاتياً، أسهل طريقة لحفظ الكلمات، وخريطة الأزمنة للمبتدئين.',
    whyRecommendedAr:
      'أسلوب مشوق ومبسّط باللغة العربية يزيل الرهبة عن المبتدئين في الأسابيع الأولى.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PL5isa5XjlZ5qKX61YuOdq-aoFy3ZHF_hb',
    playlistId: 'PL5isa5XjlZ5qKX61YuOdq-aoFy3ZHF_hb',
    estMinutes: 72,
    episodes: DROOS_ONLINE_ORDERED_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 6 },
    recommendedEpisodes: [1, 2, 3, 4],
    dayHint: 3,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['general_foundation', 'daily_fluency', 'listening_speaking'],
    bestForPlans: ['general_foundation', 'daily_fluency'],
    planPriorityByGoal: { daily_fluency: 87, general_foundation: 95, listening_speaking: 76, work_career: 60 },
    linkedQuizId: 'quiz-a0-alphabet-greetings',
    tags: ['A0 من الصفر', 'Droos Online', 'دروس أونلاين'],
  },
  {
    id: 'res-ehab-rashwan-5000',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'A0',
    nativeConversationTier: false,
    conversationStyleAr: 'تصحيح نطق المتحدثين بالعربية وكلمات من الصفر',
    titleAr: 'تأسيس النطق وأهم الكلمات اليومية من الصفر — إيهاب رشوان (Learn English with Ehab)',
    titleEn: 'Zero-Beginner Core Words & Arabic Pronunciation Fixes — Ehab Rashwan',
    channel: 'Learn English with Ehab',
    category: 'phonetics',
    descriptionAr:
      'دروس عملية من إيهاب رشوان لتصحيح أخطاء النطق الشائعة عند المتحدثين بالعربية وربط الكلمات الأولى بنطقها الصحيح داخل جمل قصيرة.',
    whyRecommendedAr:
      'يعالج مخارج الحروف الصعبة (P/B, TH, V/F) من الدرس الأول حتى تنطق بثقة.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PLtRoCxMPVuee-Rm7ESN5Jxl4ruWRe6ukO',
    playlistId: 'PLtRoCxMPVuee-Rm7ESN5Jxl4ruWRe6ukO',
    estMinutes: 78,
    episodes: EHAB_RASHWAN_5000_WORDS_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 6 },
    recommendedEpisodes: [1, 2, 3],
    dayHint: 2,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['general_foundation', 'listening_speaking', 'daily_fluency'],
    bestForPlans: ['general_foundation', 'listening_speaking'],
    planPriorityByGoal: { daily_fluency: 85, general_foundation: 93, listening_speaking: 91, work_career: 60 },
    linkedQuizId: 'quiz-a0-numbers-polite',
    tags: ['A0 نطق', 'Ehab Rashwan', 'إيهاب رشوان'],
  },
  {
    id: 'res-ehab-rashwan-a0-lesson1',
    kind: 'video',
    track: 'optional',
    cefrLevel: 'A0',
    nativeConversationTier: false,
    conversationStyleAr: 'درس مبتدئين من الصفر بالنطق العربي-الإنجليزي',
    titleAr: 'تعلم الإنجليزية من الصفر للمبتدئين: الدرس ١ (١٢ مكاناً أساسياً) — إيهاب رشوان',
    titleEn: 'English From Zero Lesson 1: 12 Essential Places — Learn English with Ehab',
    channel: 'Learn English with Ehab',
    category: 'foundation',
    descriptionAr:
      'درس تطبيقي مريح للمبتدئين من الصفر يعلمك نطق واستخدام ١٢ كلمة يومية للأماكن الأساسية بوضوح وبطء.',
    whyRecommendedAr:
      'بداية لطيفة وسهلة للمستوى A0 لربط النطق الصحيح بكلمات الحياة اليومية.',
    youtubeUrl: 'https://www.youtube.com/watch?v=1t31E22L0E8',
    videoId: '1t31E22L0E8',
    estMinutes: 14,
    dayHint: 2,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['general_foundation', 'daily_fluency', 'listening_speaking'],
    bestForPlans: ['general_foundation'],
    planPriorityByGoal: { daily_fluency: 84, general_foundation: 92, listening_speaking: 85, work_career: 56 },
    linkedQuizId: 'quiz-a0-numbers-polite',
    tags: ['A0 مبتدئين', 'إيهاب رشوان', 'مفردات'],
  },
  {
    id: 'res-englishclass101-basics',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'A0',
    nativeConversationTier: true,
    conversationStyleAr: 'دروس بصرية منظمة مع الكلمات على الشاشة',
    titleAr: 'أهم الأساسيات البصرية للمبتدئين من الصفر — EnglishClass101 (A0–A1)',
    titleEn: 'Absolute Beginner Visual Basics & Top 25 Phrases — EnglishClass101',
    channel: 'EnglishClass101',
    category: 'listening',
    descriptionAr:
      'سلسلة بصرية مصممة للمبتدئين: ٢٥ عبارة أساسية، ٣٠ دقيقة أساسيات الإنجليزية، و٢٥ دقيقة استماع للمبتدئين من الصفر مع ظهور الكلمات على الشاشة.',
    whyRecommendedAr:
      'تعرض الكلمة والنطق والموقف معاً فتناسب المبتدئ A0 الذي يحتاج ربط الصوت بالشكل.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PL5bLw9Uguvv3SUCYKA6S4-TRGHkPkfupJ',
    playlistId: 'PL5bLw9Uguvv3SUCYKA6S4-TRGHkPkfupJ',
    estMinutes: 67,
    episodes: ENGLISHCLASS101_BEGINNER_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 3 },
    recommendedEpisodes: [1, 2, 3],
    dayHint: 4,
    slotHint: 'evening2',
    priority: 'high',
    learningGoals: ['general_foundation', 'listening_speaking', 'daily_fluency'],
    bestForPlans: ['general_foundation', 'listening_speaking'],
    planPriorityByGoal: { daily_fluency: 88, general_foundation: 91, listening_speaking: 90, work_career: 64 },
    linkedQuizId: 'quiz-a0-pronouns-to-be',
    tags: ['A0 بصري', 'EnglishClass101', 'استماع للمبتدئين'],
  },
  {
    id: 'res-englishclass101-7h',
    kind: 'video',
    track: 'optional',
    cefrLevel: 'A0',
    nativeConversationTier: true,
    conversationStyleAr: 'مرجع بصري شامل للمبتدئين من الصفر',
    titleAr: 'كل ما يحتاجه المبتدئ من الصفر: أساسيات وكلمات ومواقف — EnglishClass101',
    titleEn: 'ALL English Absolute Beginners Need — EnglishClass101',
    channel: 'EnglishClass101',
    category: 'foundation',
    descriptionAr:
      'دورة بصرية متكاملة للمبتدئين من الصفر تضم القراءة الأساسية والتحيات والأرقام والأسئلة اليومية ببطء ووضوح.',
    whyRecommendedAr:
      'مصدر مرجعي غني بالصور والنصوص الظاهرة للمبتدئ من الصفر A0–A1.',
    youtubeUrl: 'https://www.youtube.com/watch?v=lgJI47ctzZM',
    videoId: 'lgJI47ctzZM',
    estMinutes: 60,
    dayHint: 5,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['general_foundation', 'listening_speaking', 'daily_fluency'],
    bestForPlans: ['general_foundation'],
    planPriorityByGoal: { daily_fluency: 82, general_foundation: 90, listening_speaking: 86, work_career: 58 },
    linkedQuizId: 'quiz-a0-pronouns-to-be',
    tags: ['A0 من الصفر', 'EnglishClass101', 'دورة كاملة'],
  },
  {
    id: 'res-englishclass101-vocab',
    kind: 'playlist',
    track: 'optional',
    cefrLevel: 'A1',
    nativeConversationTier: true,
    conversationStyleAr: 'مفردات يومية مصورة بالنطق البطيء',
    titleAr: 'مفردات الحياة اليومية المصورة خطوة بخطوة — EnglishClass101 Basic Vocabulary (A1)',
    titleEn: 'Basic English Vocabulary for Everyday Life — EnglishClass101',
    channel: 'EnglishClass101',
    category: 'foundation',
    descriptionAr:
      'حلقات قصيرة (٦ دقائق) تقدم أهم الكلمات اليومية بالصورة والنطق الأمريكي البطيء مع التهجئة.',
    whyRecommendedAr:
      'بناء حصيلة كلمات أساسية يومية بصوت واضح ومريح بدون تعقيد قواعدي.',
    youtubeUrl: 'https://www.youtube.com/playlist?list=PL5bLw9Uguvv3kSpd1tM79vb0DGAG67dab',
    playlistId: 'PL5bLw9Uguvv3kSpd1tM79vb0DGAG67dab',
    estMinutes: 32,
    episodes: ENGLISHCLASS101_VOCAB_EPISODES,
    defaultRange: { startEpisode: 1, endEpisode: 5 },
    recommendedEpisodes: [1, 2, 3, 4],
    dayHint: 6,
    slotHint: 'evening2',
    priority: 'normal',
    learningGoals: ['general_foundation', 'daily_fluency', 'listening_speaking'],
    bestForPlans: ['general_foundation'],
    planPriorityByGoal: { daily_fluency: 85, general_foundation: 91, listening_speaking: 88, work_career: 60 },
    linkedQuizId: 'quiz-day1-foundations-pronunciation',
    tags: ['A1 مفردات', 'EnglishClass101', 'بصري'],
  },
];

export interface FluencyTierDescriptor {
  level: CefrLevel;
  titleAr: string;
  subtitleAr: string;
  goalAr: string;
  conversationProtocolAr: string;
  accentStyleAr: string;
  recommendedResourceIds: string[];
}

export const FLUENCY_PROGRESSION_TIERS: FluencyTierDescriptor[] = [
  {
    level: 'A0',
    titleAr: 'A0 · التأسيس من الصفر المطلق',
    subtitleAr: 'الحروف + الصوتيات + التحيات الأولى',
    goalAr: 'نطق الحروف الـ ٢٦ بوضوح وفهم التراكيب الأولى بدون ترجمة حرفية.',
    conversationProtocolAr: 'اسمع المقاطع العربية-الإنجليزية وكرّر جملة قصيرة من ٣ كلمات في المكالمة الحية.',
    accentStyleAr: 'شرح عربي مبسّط + نطق أمريكي واضح (ZAmerican, Rachel, VOA L1)',
    recommendedResourceIds: ['res-zamerican-letters', 'res-rachel-alphabet', 'res-voa-lets-learn-1'],
  },
  {
    level: 'A1',
    titleAr: 'A1 · أول حوارات واقعية مع الأجانب',
    subtitleAr: 'المطعم + المطار + التعارف اليومي',
    goalAr: 'فهم الأجانب عندما يتحدثون ببطء والرد بجمل كاملة عن يومك وعملك.',
    conversationProtocolAr: 'شاهد Easy English Slow و BBC Easy Conversations مع إيقاف كل دقيقة لتكرار الرد بصوتك.',
    accentStyleAr: 'حوار أجنبي بطيء بترجمة إنجليزية (Easy English, BBC Easy, Teacher Mike)',
    recommendedResourceIds: ['res-easy-english-slow', 'res-bbc-real-easy-conversations', 'res-teacher-mike-speaking'],
  },
  {
    level: 'A2',
    titleAr: 'A2 · التواصل اليومي والمكالمات الودية',
    subtitleAr: 'Small Talk + مواقف العمل والسفر',
    goalAr: 'فتح محادثة طبيعية مع أجنبي وسرد أحداث الماضي والمستقبل بثقة.',
    conversationProtocolAr: 'مارس التوقف والرد التفاعلي (Speak With Me) والتظليل الصوتي خلف Vanessa و mmmEnglish.',
    accentStyleAr: 'محادثة أصلية مريحة السرعة (Vanessa, mmmEnglish, Bob the Canadian)',
    recommendedResourceIds: ['res-vanessa-speaking-dialogues', 'res-mmmenglish-small-talk', 'res-bob-canadian-field-trips'],
  },
  {
    level: 'B1',
    titleAr: 'B1 · حوارات الشارع والاجتماعات الطبيعية',
    subtitleAr: 'مقابلات غير مكتوبة + لهجات متعددة',
    goalAr: 'فهم المتحدثين غير الممثلين في الشارع والاجتماعات وتكوين رأي واضح.',
    conversationProtocolAr: 'استمع لـ Easy English Street Interviews و BBC 6 Min بدون قراءة النص أولاً ثم أعده مع النص.',
    accentStyleAr: 'سرعة طبيعية حية واللهجات الأربع (Easy English Street, BBC 6 Min, RealLife)',
    recommendedResourceIds: ['res-easy-english-street', 'res-bbc-6min-english', 'res-reallife-native-fluency'],
  },
  {
    level: 'B2',
    titleAr: 'B2 · البودكاست السريع وحوارات العمل الدولية',
    subtitleAr: 'حوارات ثنائية سريعة + مقابلات + كلام متصل',
    goalAr: 'فهم الكلام المتصل السريع والاصطلاحات اليومية وإدارة نقاش عمل مع أجانب.',
    conversationProtocolAr: 'استمع لبودكاست All Ears English و Vanessa Fast على سرعة ١x ولخّص الفكرة بصوتك في المكالمة.',
    accentStyleAr: 'سرعة أصلية كاملة وحوارات عمل (All Ears English, Easy English Podcast, TV Series)',
    recommendedResourceIds: ['res-all-ears-english-b2', 'res-easy-english-podcast-b2', 'res-vanessa-fast-native-b2', 'res-tv-series-podcasts-b2'],
  },
  {
    level: 'C1',
    titleAr: 'C1 · الإتقان والطلاقة الكاملة كالمتحدث الأصلي',
    subtitleAr: 'بودكاست مطوّل غير مقيد + خطابات TED + تعبيرات عليا',
    goalAr: 'التحدث بتلقائية تامة ومواكبة النقاشات الجماعية والمناظرات والتقنية بدون مجهود ذهني.',
    conversationProtocolAr: 'انغماس في Luke’s ENGLISH Podcast و TED والتحدث المرتجل ١٠ دقائق متواصلة مع المعلم.',
    accentStyleAr: 'حوارات جماعية غير مكتوبة + خطابات قيادية (Luke Podcast, Lucy C1, TED, engVid)',
    recommendedResourceIds: ['res-luke-podcast-c1', 'res-lucy-advanced-c1', 'res-ted-mastery-c1', 'res-engvid-c1-precision'],
  },
];

/** Infers canonical CEFR tier for any curriculum or custom video resource. */
export function resolveVideoCefrLevel(resource: VideoResource): CefrLevel {
  if (resource.cefrLevel) return resource.cefrLevel;
  const hay = `${resource.id} ${resource.titleEn ?? ''} ${resource.titleAr} ${(resource.tags ?? []).join(' ')}`.toUpperCase();
  if (hay.includes('C1')) return 'C1';
  if (hay.includes('B2')) return 'B2';
  if (hay.includes('B1')) return 'B1';
  if (hay.includes('A2')) return 'A2';
  if (hay.includes('A1')) return 'A1';
  return 'A0';
}

export const RECOMMENDED_RESOURCES: VideoResource[] = CURRICULUM_RESOURCES.filter(
  (r) => r.track !== 'optional' && r.track !== 'custom',
);

export const OPTIONAL_RESOURCES: VideoResource[] = CURRICULUM_RESOURCES.filter(
  (r) => r.track === 'optional',
);

export const DEFAULT_ACTIVE_TRACK_IDS: string[] = RECOMMENDED_RESOURCES.map((r) => r.id);

export const DEFAULT_PLAYLIST_LIMITS: Record<string, EpisodeRange> = {
  'res-zamerican-letters': {
    startEpisode: 1,
    endEpisode: 10,
    selectedEpisodes: [1, 3, 4, 9, 10],
  },
  'res-zamerican-phonetics': { startEpisode: 1, endEpisode: 4 },
  'res-taleek-a0-foundations': {
    startEpisode: 1,
    endEpisode: 14,
    selectedEpisodes: [1, 2, 5, 6, 8, 14],
  },
  'res-zamerican-reading': { startEpisode: 1, endEpisode: 4 },
  'res-zamerican-grammar': { startEpisode: 1, endEpisode: 6 },
  'res-murad-highyield': {
    startEpisode: 3,
    endEpisode: 33,
    selectedEpisodes: [3, 4, 5, 6, 9, 10, 12, 14, 19, 20, 33],
  },
  'res-zamerican-listening': { startEpisode: 1, endEpisode: 6 },
  'res-zamerican-conversation': { startEpisode: 1, endEpisode: 6 },
  'res-bbc-tim-pronunciation': { startEpisode: 1, endEpisode: 8 },
  'res-bbc-6min-english': { startEpisode: 1, endEpisode: 6 },
  'res-murad-l1-from-zero': { startEpisode: 1, endEpisode: 8 },
  'res-zamerican-grammar-l1': { startEpisode: 1, endEpisode: 6 },
  'res-murad-l2-full': { startEpisode: 3, endEpisode: 10 },
  'res-bbc-english-at-work': {"startEpisode":1,"endEpisode":6},
  'res-bbc-office-english': {"startEpisode":1,"endEpisode":4},
  'res-english-for-it-tech': {"startEpisode":1,"endEpisode":6},
  'res-english-for-it-softskills': {"startEpisode":1,"endEpisode":5},
  'res-lucy-business-english': {"startEpisode":1,"endEpisode":4},
  'res-bep-job-interviews': {"startEpisode":1,"endEpisode":3},
  'res-engvid-business-work': {"startEpisode":1,"endEpisode":4},
  'res-3b1b-ai-llms': {"startEpisode":1,"endEpisode":6,"selectedEpisodes":[1,5,6]},
  'res-plain-bagel-trading-finance': {"startEpisode":1,"endEpisode":4},
  'res-networkchuck-networking-ccna': {"startEpisode":1,"endEpisode":4},
  'res-bbc-real-easy-english': {"startEpisode":1,"endEpisode":5},
  'res-lucy-5day-shadowing': {"startEpisode":1,"endEpisode":5},
  'res-voa-english-in-a-minute': {"startEpisode":1,"endEpisode":8},
  'res-bbc-english-we-speak': {"startEpisode":1,"endEpisode":6},
  'res-engvid-beginner-grammar': {"startEpisode":1,"endEpisode":5},
  'res-engvid-intermediate-grammar': {"startEpisode":1,"endEpisode":5},
  'res-droos-online-ordered': { startEpisode: 1, endEpisode: 6 },
  'res-ehab-rashwan-5000': { startEpisode: 1, endEpisode: 6 },
  'res-englishclass101-basics': { startEpisode: 1, endEpisode: 3 },
  'res-englishclass101-vocab': { startEpisode: 1, endEpisode: 5 },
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
    descriptionAr: 'تدرج هادئ من الصفر A0 إلى B1 في ٤ أسابيع بدون ضغط.',
  },
  balanced: {
    id: 'balanced',
    labelAr: 'متوازن مثالي (٢٨ يوم · ٣ ساعات/يوم) — موصى به',
    subtitleAr: 'خطة معلمك الشخصي من A0 إلى B1',
    daysCount: 28,
    dailyHours: 3,
    descriptionAr: 'تدرج مدروس لـ ٤ أسابيع: حروف وأصوات A0، تأسيس A1، محادثات A2، وطلاقة B1.',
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
    labelAr: 'الطلاقة والمحادثة اليومية (من الصفر حتى B1)',
    shortAr: 'محادثة وطلاقة',
    descriptionAr: 'انطلاق من الحروف والتحيات A0 وصولاً للتحدث التلقائي في المواقف اليومية والسفر.',
  },
  general_foundation: {
    labelAr: 'تأسيس شامل من الصفر (حروف + صوتيات + قواعد + قراءة)',
    shortAr: 'تأسيس من الصفر',
    descriptionAr: 'بناء قاعدة متينة من الأبجدية A0 والضمائر وحتى الأزمنة والمحادثات المتقدمة.',
  },
  listening_speaking: {
    labelAr: 'الاستماع السريع والنطق الصحيح',
    shortAr: 'استماع ونطق',
    descriptionAr: 'تدريب الأذن على سرعة المتحدثين الأصليين وتحسين النطق عبر الصوتيات والتظليل (Shadowing).',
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
    labelAr: 'من الصفر إلى الأساسيات — A0 → A1',
    descriptionAr: 'الحروف A–Z، الأرقام، التحيات الأولى، الضمائر، Verb to Be، والمحادثات البسيطة.',
  },
  'A2-B1': {
    labelAr: 'مبتدئ صاعد — A0 → B1 (متدرج)',
    descriptionAr: 'يبدأ معك من الصفر A0 ويتدرج نحو الأزمنة، السرد بالماضي، والاستماع الطبيعي.',
  },
  'B1-B2': {
    labelAr: 'متوسط متقدم — B1 إلى B2',
    descriptionAr: 'تعميق الطلاقة، حوارات الأجانب بالسرعة الطبيعية، والتعبير المهني الواثق.',
  },
  'B2-C1': {
    labelAr: 'طلاقة كاملة ومتقنة — B2 إلى C1',
    descriptionAr: 'فهم البودكاست الحر غير المكتوب، الحوارات الجماعية، وخطابات TED والعمل الاحترافي.',
  },
};

export const DEFAULT_USER_SETTINGS: UserSettings = {
  userName: 'حسام',
  studentName: 'حسام',
  currentLevel: 'A1-A2',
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
    voicePreference: 'female',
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
    labelAr: 'التأسيس والصوتيات',
    subtitleAr: 'الدرس المتدرج + القاعدة الأساسية',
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
  // Week 1: Days 1–3 Strictly A0 From Zero -> Days 4–7 A0/A1 Foundations
  { dayIndex: 1, weekNumber: 1, titleAr: 'اليوم ١ (A0) — الحروف الإنجليزية A–Z، المتحرك والساكن، وأول تحية', goalAr: 'معرفة نطق كل الحروف الـ ٢٦ وبداية الترحيب وتقديم اسمك.', focusBadgeAr: 'A0 من الصفر · الحروف', quizId: 'quiz-a0-alphabet-greetings', lessonId: 'lesson-1-alphabet-greetings' },
  { dayIndex: 2, weekNumber: 1, titleAr: 'اليوم ٢ (A0) — الأرقام ١–٢٠، الألوان، وعبارات اللطف والاعتذار', goalAr: 'عدّ الأرقام ونطق الألوان واستخدام Please / Thank you / Excuse me.', focusBadgeAr: 'A0 من الصفر · الكلمات', quizId: 'quiz-a0-numbers-polite', lessonId: 'lesson-2-numbers-polite' },
  { dayIndex: 3, weekNumber: 1, titleAr: 'اليوم ٣ (A0) — ضمائر الفاعل وفعل الكينونة (I am / You are / He is)', goalAr: 'بناء أول جمل اسمية صحيحة وقراءة أول نصوص قصيرة من الصفر.', focusBadgeAr: 'A0 من الصفر · الضمائر', quizId: 'quiz-a0-pronouns-to-be', lessonId: 'lesson-3-pronouns-to-be' },
  { dayIndex: 4, weekNumber: 1, titleAr: 'اليوم ٤ (A0→A1) — أدوات التعريف (a / an / the) والأشياء اليومية', goalAr: 'التمييز الدقيق بين a و an و the ووصف ما حولك بوضوح.', focusBadgeAr: 'A0→A1 · التأسيس', quizId: 'quiz-day1-foundations-pronunciation', lessonId: 'lesson-4-articles-objects' },
  { dayIndex: 5, weekNumber: 1, titleAr: 'اليوم ٥ (A1) — المضارع البسيط للروتين والأسئلة بـ Do/Does مقابل Are', goalAr: 'فهم متى تستخدم Do you ومتى تستخدم Are you في الكلام اليومي.', focusBadgeAr: 'A1 · المضارع والأسئلة', quizId: 'quiz-day2-tenses-sentence-building', lessonId: 'lesson-5-present-questions' },
  { dayIndex: 6, weekNumber: 1, titleAr: 'اليوم ٦ (A1) — إنقاذ حروف الجر (in / on / at) وكورس مراد (من الحلقة ٣)', goalAr: 'ربط دروس مراد من الحلقة ٣ مع التعريف بالنفس بطبيعية مع Vanessa.', focusBadgeAr: 'A1 · مراد و Vanessa', quizId: 'quiz-day1-foundations-pronunciation', lessonId: 'lesson-6-prepositions-rescue' },
  { dayIndex: 7, weekNumber: 1, titleAr: 'اليوم ٧ (A1) — مراجعة الأسبوع الأول + اختبار الصوتيات ومخارج الحروف', goalAr: 'تثبيت الحروف، الضمائر، P/B و TH في محادثة قصيرة مع المعلم AI.', focusBadgeAr: 'تقييم الأسبوع ١', quizId: 'quiz-phonetics-mastery', lessonId: 'lesson-6-prepositions-rescue' },

  // Week 2: Days 8–10 A1 Listening & Consolidation -> Days 11–14 A2 Past Simple & BBC Tim
  { dayIndex: 8, weekNumber: 2, titleAr: 'اليوم ٨ (A1) — أساسيات الاستماع (Listening L1) والحديث عن العائلة والمدينة', goalAr: 'تدريب الأذن على الكلام الطبيعي ووصف عائلتك ومدينتك.', focusBadgeAr: 'A1 · الاستماع', quizId: 'quiz-day4-listening-comprehension', lessonId: 'lesson-7-listening-family-city' },
  { dayIndex: 9, weekNumber: 2, titleAr: 'اليوم ٩ (A1) — المضارع المستمر (-ing) وإتقان حروف الجر (in / on / at / for)', goalAr: 'وصف ما يحدث الآن وتصحيح أخطاء حروف الجر العربية الشائعة.', focusBadgeAr: 'A1 · التراكيب', quizId: 'quiz-day5-grammar-prepositions-past', lessonId: 'lesson-6-prepositions-rescue' },
  { dayIndex: 10, weekNumber: 2, titleAr: 'اليوم ١٠ (A1) — تقييم A1 عبر حلقات مراد الأساسية وبناء الجمل اليومية', goalAr: 'حوار متكامل حول يومك وعائلتك قبل الانتقال إلى مستوى A2.', focusBadgeAr: 'A1 · تقييم مراد', quizId: 'quiz-murad-l2-checkpoint', lessonId: 'lesson-7-listening-family-city' },
  { dayIndex: 11, weekNumber: 2, titleAr: 'اليوم ١١ (A2) — الماضي البسيط (Past Simple) وسرد قصص يومك', goalAr: 'إتقان الأفعال الشاذة وصيغة السؤال والنفي بـ did عند حكي أمس.', focusBadgeAr: 'A2 · الماضي البسيط', quizId: 'quiz-day5-grammar-prepositions-past', lessonId: 'lesson-8-past-simple' },
  { dayIndex: 12, weekNumber: 2, titleAr: 'اليوم ١٢ (A2) — محادثات السفر والمطار اليومية (ZAmerican Conversation)', goalAr: 'الرد بثقة في المطار، الطائرة، الجوازات، واستقبال المسافرين.', focusBadgeAr: 'A2 · سفر ومحادثة', quizId: 'quiz-zamerican-conversation-travel', lessonId: 'lesson-9-daily-errands' },
  { dayIndex: 13, weekNumber: 2, titleAr: 'اليوم ١٣ (A2) — المشاوير اليومية: المقهى، التسوق، والطلب بأسلوب مهذب', goalAr: 'استبدال الأوامر المباشرة بـ Could I have و I would like بلباقة.', focusBadgeAr: 'A2 · مواقف يومية', quizId: 'quiz-day3-daily-conversations', lessonId: 'lesson-9-daily-errands' },
  { dayIndex: 14, weekNumber: 2, titleAr: 'اليوم ١٤ (A2) — ورشة BBC Tim للربط الصوتي + تقييم الأسبوع الثاني', goalAr: 'كسر حاجز السرعة بفهم دمج الأصوات والـ Schwa وإسقاط T/D.', focusBadgeAr: 'تقييم الأسبوع ٢ · BBC', quizId: 'quiz-phonetics-mastery', lessonId: 'lesson-8-past-simple' },

  // Week 3: Days 15–20 A2 Shadowing & Future -> Day 21 B1 BBC 6 Minute
  { dayIndex: 15, weekNumber: 3, titleAr: 'اليوم ١٥ (A2) — التظليل الصوتي العملي (Cozy Chat Shadowing A2–B1)', goalAr: 'ترديد حوارات طبيعية بنفس الإيقاع والنبرة لتقليل التردد.', focusBadgeAr: 'A2 · Shadowing', quizId: 'quiz-day6-shadowing-fluency', lessonId: 'lesson-9-daily-errands' },
  { dayIndex: 16, weekNumber: 3, titleAr: 'اليوم ١٦ (A2) — الخطط المستقبلية (Will vs Going to) ومواقف المتجر (Najim)', goalAr: 'التمييز الدقيق بين القرار اللحظي والخطة المسبقة وطلب الخدمات.', focusBadgeAr: 'A2 · المستقبل', quizId: 'quiz-day2-tenses-sentence-building', lessonId: 'lesson-10-future-plans' },
  { dayIndex: 17, weekNumber: 3, titleAr: 'اليوم ١٧ (A2) — محادثة واضحة بطيئة (Vanessa) + تحدي الثنائيات الصوتية', goalAr: 'تقليد مخارج الحروف في سرعة مريحة وتثبيت الإملاء السمعي.', focusBadgeAr: 'A2 · نطق واستماع', quizId: 'quiz-day3-daily-conversations', lessonId: 'lesson-9-daily-errands' },
  { dayIndex: 18, weekNumber: 3, titleAr: 'اليوم ١٨ (A2) — أدوات الاستفهام وسؤال المتابعة لإبقاء أي حوار حياً', goalAr: 'استخدام Could you tell me... والأسئلة غير المباشرة بأناقة.', focusBadgeAr: 'A2 · تواصل ذكي', quizId: 'quiz-day6-shadowing-fluency', lessonId: 'lesson-10-future-plans' },
  { dayIndex: 19, weekNumber: 3, titleAr: 'اليوم ١٩ (A2→B1) — تجميع المحادثات اليومية المكثف (مراد) + أدوات الربط', goalAr: 'تثبيت عشرات القوالب اليومية والانتقال لبناء فقرات مترابطة.', focusBadgeAr: 'A2→B1 · محادثات', quizId: 'quiz-day4-listening-comprehension', lessonId: 'lesson-11-opinions-connectors' },
  { dayIndex: 20, weekNumber: 3, titleAr: 'اليوم ٢٠ (A2→B1) — تقنيات فهم الكلام السريع وعدم الارتباك (BBC)', goalAr: 'كيف تستمر في الكلام بذكاء وتطلب التوضيح حتى لو فاتتك كلمة.', focusBadgeAr: 'A2→B1 · استماع سريع', quizId: 'quiz-day4-listening-comprehension', lessonId: 'lesson-11-opinions-connectors' },
  { dayIndex: 21, weekNumber: 3, titleAr: 'اليوم ٢١ (B1) — سلسلة BBC 6 Minute English وإبداء الرأي (In my opinion / However)', goalAr: 'فهم حوارات واقعية في ٦ دقائق والتعبير عن رأيك بأدوات ربط B1.', focusBadgeAr: 'B1 · BBC 6m', quizId: 'quiz-bbc-listening-connectors', lessonId: 'lesson-11-opinions-connectors' },

  // Week 4: Days 22–28 B1 Fluency, Ahmad Yaghi, Vanessa & Graduation
  { dayIndex: 22, weekNumber: 4, titleAr: 'اليوم ٢٢ (B1) — مقاطع كورس ١٠٠ ساعة (أحمد ياغي) + تحليل الجملة', goalAr: 'ضبط ترتيب الجمل المعقدة وظروف التكرار والتطبيق المباشر.', focusBadgeAr: 'B1 · أحمد ياغي', quizId: 'quiz-ahmad-yaghi-checkpoint', lessonId: 'lesson-11-opinions-connectors' },
  { dayIndex: 23, weekNumber: 4, titleAr: 'اليوم ٢٣ (B1) — الأفعال الناقصة للقدرة والنصيحة (Can / Could / Should / Must)', goalAr: 'صياغة الاقتراحات والنصائح المهذبة في المواقف اليومية والعمل.', focusBadgeAr: 'B1 · تراكيب متقدمة', quizId: 'quiz-day6-shadowing-fluency', lessonId: 'lesson-11-opinions-connectors' },
  { dayIndex: 24, weekNumber: 4, titleAr: 'اليوم ٢٤ (B1) — المضارع التام (Present Perfect) وترديد Vanessa Speak With Me', goalAr: 'التمييز الحاسم بين I have done و I did في الحديث عن الخبرات.', focusBadgeAr: 'B1 · إتقان الخبرات', quizId: 'quiz-present-perfect-fluency', lessonId: 'lesson-12-present-perfect-fluency' },
  { dayIndex: 25, weekNumber: 4, titleAr: 'اليوم ٢٥ (B1) — التعامل الذكي مع المواقف الصعبة وسوء الفهم (Najim B1/B2)', goalAr: 'الاعتذار اللبق وتوضيح قصدك ببدائل ذكية (Paraphrasing).', focusBadgeAr: 'B1 · مواقف ذكية', quizId: 'quiz-day7-comprehensive-ai-review', lessonId: 'lesson-12-present-perfect-fluency' },
  { dayIndex: 26, weekNumber: 4, titleAr: 'اليوم ٢٦ (B1) — ماراثون تمثيل الأدوار (Roleplay): سفر، مطعم، وتعارف', goalAr: '٣ جلسات تمثيل أدوار حية بالصوت والميكروفون مع المعلم AI.', focusBadgeAr: 'B1 · تمثيل أدوار', quizId: 'quiz-zamerican-conversation-travel', lessonId: 'lesson-9-daily-errands' },
  { dayIndex: 27, weekNumber: 4, titleAr: 'اليوم ٢٧ (B1) — مراجعة الأخطاء الشائعة وتلميع النطق بصوت المعلمة', goalAr: 'مراجعة الكلمات والأصوات السابقة وتحقيق دقة عالية في المختبر الصوتي.', focusBadgeAr: 'B1 · مراجعة شاملة', quizId: 'quiz-phonetics-mastery', lessonId: 'lesson-1-alphabet-greetings' },
  { dayIndex: 28, weekNumber: 4, titleAr:'اليوم ٢٨ (B1) — التخرج والتقييم الشامل + خطة الانطلاق نحو B2', goalAr:'محادثة مفتوحة ١٠ دقائق بالصوت مع AI + الاختبار الختامي الشامل.', focusBadgeAr:'يوم التخرج B1', quizId:'quiz-day7-comprehensive-ai-review', lessonId:'lesson-12-present-perfect-fluency'},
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
  { id: 'prac-d1-a0-letters', dayIndex: 1, slot: 'evening1', titleAr: 'الخطوة ١ (A0): نطق الحروف A–Z، المتحرك والساكن، وأول تحية', titleEn: 'Step 1 (A0): Alphabet A–Z & First Greetings', descriptionAr: 'اضغط على لوحة الحروف A–Z، اسمع النطق الأمريكي والبريطاني بصوت المعلمة، وعرّف عن اسمك.', priority: 'critical', estMinutes: 20, linkedQuizId: 'quiz-a0-alphabet-greetings' },
  { id: 'prac-d2-a0-numbers', dayIndex: 2, slot: 'evening1', titleAr: 'الخطوة ٢ (A0): الأرقام ١–٢٠، الألوان، وعبارات اللطف والاعتذار', titleEn: 'Step 2 (A0): Numbers, Colors & Polite Words', descriptionAr: 'تدرب على نطق الأرقام والألوان وكتابة جمل بسيطة فيها Please و Thank you و Excuse me.', priority: 'critical', estMinutes: 20, linkedQuizId: 'quiz-a0-numbers-polite' },
  { id: 'prac-d3-a0-pronouns', dayIndex: 3, slot: 'evening1', titleAr: 'الخطوة ٣ (A0): الضمائر وفعل الكينونة (I am / You are / He is)', titleEn: 'Step 3 (A0): Pronouns & Verb to Be Drill', descriptionAr: 'كوّن ٤ جمل عنك وعن أصدقائك باستخدام am/is/are وتدرّب على الإملاء الصوتي.', priority: 'critical', estMinutes: 20, linkedQuizId: 'quiz-a0-pronouns-to-be' },
  { id: 'prac-d4-a0-articles', dayIndex: 4, slot: 'evening1', titleAr: 'الخطوة ٤ (A0): أدوات النكرة والمعرفة (a / an / the) والمفرد والجمع', titleEn: 'Step 4 (A0): Articles a/an/the & Everyday Objects', descriptionAr: 'طبّق قاعدة a قبل الساكن و an قبل المتحرك على ١٠ كلمات يومية مسموعة.', priority: 'critical', estMinutes: 20, linkedQuizId: 'quiz-day1-foundations-pronunciation' },
  { id: 'prac-d5-present-q', dayIndex: 5, slot: 'evening1', titleAr: 'الخطوة ٥ (A1): المضارع البسيط وتكوين السؤال بـ Do / Are', titleEn: 'Step 5 (A1): Do you vs Are you Speaking Drill', descriptionAr: 'حول ٥ جمل إلى أسئلة صحيحة بصوت مسموع واختبر سمعك في تمرين الإملاء.', priority: 'critical', estMinutes: 25, linkedQuizId: 'quiz-day2-tenses-sentence-building' },
  { id: 'prac-d6-ai-intro', dayIndex: 6, slot: 'evening2', titleAr: 'دردشة تعارف ودية مع المعلم الذكي AI (٦ رسائل)', titleEn: 'Friendly First Chat with AI Tutor', descriptionAr: 'تحدث مع المعلم الذكي كصديق جديد: اسمك، مدينتك، هوايتك، واسمع رده بالصوت.', priority: 'critical', estMinutes: 25, linkedQuizId: 'quiz-day1-foundations-pronunciation' },
  { id: 'prac-d7-review-w1', dayIndex: 7, slot: 'morning2', titleAr: 'مراجعة بطاقات الأسبوع الأول وتثبيت الصوتيات الأساسية (P/B و TH)', titleEn: 'Week 1 Audio Flashcards & Phonetics Review', descriptionAr: 'راجع كافة مفردات A0/A1 في مختبر الأصوات حتى تتقنها جميعاً.', priority: 'critical', estMinutes: 25, linkedQuizId: 'quiz-phonetics-mastery' },

  { id: 'prac-d8-family-listening', dayIndex: 8, slot: 'evening1', titleAr: 'الخطوة ٧ (A1): الحديث عن العائلة والمدينة وتدريب الأذن', titleEn: 'Step 7 (A1): Listening & Talking About Family/City', descriptionAr: 'صف عائلتك ومدينتك في ٤ جمل مسموعة واستمع لتمرين الإملاء بالسرعة البطيئة 0.7x.', priority: 'critical', estMinutes: 25, linkedQuizId: 'quiz-day4-listening-comprehension' },
  { id: 'prac-d9-preps', dayIndex: 9, slot: 'evening1', titleAr: 'الخطوة ٦ (A1): إتقان in/on/at/for وتصحيح الأخطاء الشائعة مع AI', titleEn: 'Step 6 (A1): Prepositions Rescue with AI', descriptionAr: 'استخدم المعلم الذكي AI لتصحيح ٤ جمل عن مدينتك ووقتك باستخدام حروف الجر السليمة.', priority: 'critical', estMinutes: 20, linkedQuizId: 'quiz-day5-grammar-prepositions-past' },
  { id: 'prac-d10-murad-check', dayIndex: 10, slot: 'morning2', titleAr: 'تطبيق حلقات مراد المنتقاة + تلخيص ٤ جمل بالصوت', titleEn: 'Murad Level 2 High-Yield Speaking Drill', descriptionAr: 'استخدم الكلمات والتراكيب من حلقات مراد في حوار حي مع المعلم الذكي.', priority: 'high', estMinutes: 20, linkedQuizId: 'quiz-murad-l2-checkpoint' },
  { id: 'prac-d11-past', dayIndex: 11, slot: 'evening1', titleAr: 'الخطوة ٨ (A2): احكِ يومك أمس بالماضي البسيط مع الميكروفون', titleEn: 'Step 8 (A2): Tell Yesterday’s Story Aloud', descriptionAr: 'تحدث ٣٠ ثانية متصلة عن أمسك باستخدام الأفعال الشاذة وتأكد من النفي الصحيح بـ didn’t.', priority: 'critical', estMinutes: 25, linkedQuizId: 'quiz-day5-grammar-prepositions-past' },
  { id: 'prac-d12-travel-drill', dayIndex: 12, slot: 'evening1', titleAr: 'تمثيل حوار المطار والجوازات بصوت مسموع', titleEn: 'Airport & Passport Dialogue Drill', descriptionAr: 'طبّق عبارات السفر والمدة باستخدام for مع المعلم الذكي.', priority: 'high', estMinutes: 20, linkedQuizId: 'quiz-zamerican-conversation-travel' },
  { id: 'prac-d13-errands', dayIndex: 13, slot: 'evening1', titleAr: 'الخطوة ٩ (A2): تمثيل موقف المقهى والسوبرماركت مع AI', titleEn: 'Step 9 (A2): Café & Shopping Roleplay', descriptionAr: 'افتح وضع تمثيل الأدوار في المعلم الذكي واطلب قهوتك وحسابك بأسلوب مهذب.', priority: 'critical', estMinutes: 25, linkedQuizId: 'quiz-day3-daily-conversations' },
  { id: 'prac-d14-review-w2', dayIndex: 14, slot: 'morning2', titleAr: 'ورشة الربط الصوتي (BBC Tim) + مراجعة الأسبوع الثاني', titleEn: 'Connected Speech & Week 2 Checkpoint', descriptionAr: 'قلّد نطق Tim في عبارات مثل was/were و what are you going to do في مختبر الأصوات.', priority: 'critical', estMinutes: 25, linkedQuizId: 'quiz-phonetics-mastery' },

  { id: 'prac-d15-shadow', dayIndex: 15, slot: 'morning2', titleAr: 'تظليل صوتي ١٥ دقيقة متواصلة مع تسجيل صوتك (Shadowing)', titleEn: '15-Minute Unstopped Shadowing', descriptionAr: 'كرر وراء Cozy Chat دون توقف للترجمة حتى تشعر بانسيابية الكلام.', priority: 'high', estMinutes: 20, linkedQuizId: 'quiz-day6-shadowing-fluency' },
  { id: 'prac-d16-future', dayIndex: 16, slot: 'evening1', titleAr: 'الخطوة ١٠ (A2): خططك للأسبوع والشهر القادم (going to / will)', titleEn: 'Step 10 (A2): Talking About Future Plans', descriptionAr: 'تحدث عن ٣ أهداف تنوي تحقيقها واستخدم going to مقابل قرارات will اللحظية.', priority: 'critical', estMinutes: 25, linkedQuizId: 'quiz-day2-tenses-sentence-building' },
  { id: 'prac-d17-minimal', dayIndex: 17, slot: 'morning2', titleAr: 'تحدي الثنائيات الصوتية (/ɪ/ vs /iː/ و /ɜːr/ vs /ɔː/)', titleEn: 'Phonetic Contrast Mic Check', descriptionAr: 'سجّل live/leave و work/walk في مختبر الأصوات وحقق دقة أعلى من ٨٠٪.', priority: 'high', estMinutes: 20, linkedQuizId: 'quiz-day3-daily-conversations' },
  { id: 'prac-d18-questions', dayIndex: 18, slot: 'evening1', titleAr: 'الطلب بأسلوب غير مباشر وتوليد أسئلة متابعة في الحوار', titleEn: 'Polite Indirect & Follow-Up Questions', descriptionAr: 'استبدل الأسئلة المباشرة الحادة بأسئلة يومية راقية مثل Could you tell me where...?', priority: 'normal', estMinutes: 20, linkedQuizId: 'quiz-day6-shadowing-fluency' },
  { id: 'prac-d19-listening-notes', dayIndex: 19, slot: 'morning2', titleAr: 'استخلاص ١٠ تعبيرات محادثة من تجميعة مراد ونطقها بصوت مسموع', titleEn: '10 Everyday Expressions Capture', descriptionAr: 'احفظ النطق الطبيعي والتنغيم لـ ١٠ تعبيرات جديدة واختبرها مع AI.', priority: 'normal', estMinutes: 20, linkedQuizId: 'quiz-day4-listening-comprehension' },
  { id: 'prac-d20-paraphrase', dayIndex: 20, slot: 'evening1', titleAr: 'تمرين "الالتفاف الذكي" (Paraphrasing) عند نسيان كلمة إنجليزية', titleEn: 'Smart Paraphrasing Fluency Game', descriptionAr: 'اشرح ٥ أشياء بكلمات بسيطة بديلة بدون التوقف أو التحويل للعربية.', priority: 'high', estMinutes: 20, linkedQuizId: 'quiz-day4-listening-comprehension' },
  { id: 'prac-d21-opinions', dayIndex: 21, slot: 'evening1', titleAr: 'الخطوة ١١ (B1): عبّر عن رأيك واربط أفكارك بـ BBC Vocabulary', titleEn: 'Step 11 (B1): Opinions & Natural Connectors', descriptionAr: 'ناقش فكرة من حلقة BBC 6 Minute English مستخدماً In my opinion و However.', priority: 'critical', estMinutes: 25, linkedQuizId: 'quiz-bbc-listening-connectors' },

  { id: 'prac-d22-ay-practice', dayIndex: 22, slot: 'morning2', titleAr: 'تطبيق مقطع أحمد ياغي وتحدي ١٠ دقائق حديث متصل', titleEn: 'Ahmad Yaghi Chunk & 10-Min Conversation', descriptionAr: 'أنهِ مقطع أحمد ياغي المختار وطبق أهم ٥ جمل منه في حوار مع المعلم الذكي.', priority: 'critical', estMinutes: 25, linkedQuizId: 'quiz-ahmad-yaghi-checkpoint' },
  { id: 'prac-d23-modals', dayIndex: 23, slot: 'evening1', titleAr: 'تقديم ٥ نصائح باللغة الإنجليزية باستخدام Should / Could / Must', titleEn: 'Giving Advice with Modals', descriptionAr: 'اكتب وانطق ٥ نصائح عملية بصيغ مهذبة ثم اسمع تصحيح AI.', priority: 'high', estMinutes: 20, linkedQuizId: 'quiz-day6-shadowing-fluency' },
  { id: 'prac-d24-perfect', dayIndex: 24, slot: 'evening1', titleAr: 'الخطوة ١٢ (B1): الحديث عن خبراتك وإنجازاتك بـ Present Perfect', titleEn: 'Step 12 (B1): Life Experiences with Present Perfect', descriptionAr: 'تحدث عما جربته في حياتك (I have learned / I have visited) ومتى حدث (Past Simple).', priority: 'critical', estMinutes: 25, linkedQuizId: 'quiz-present-perfect-fluency' },
  { id: 'prac-d25-problems', dayIndex: 25, slot: 'morning2', titleAr: 'تمثيل موقف حل مشكلة وتوضيح سوء فهم مع المعلم الذكي', titleEn: 'Handling Misunderstandings Roleplay', descriptionAr: 'جرّب عبارات I think there was a small misunderstanding و Could we double-check this?', priority: 'high', estMinutes: 20, linkedQuizId: 'quiz-day7-comprehensive-ai-review' },
  { id: 'prac-d26-roleplay-marathon', dayIndex: 26, slot: 'evening1', titleAr: 'ماراثون ٣ سيناريوهات حية بالصوت مع المعلم الذكي AI', titleEn: '3-Scenario Real-Life Roleplay Marathon', descriptionAr: 'فندق + تسوق + لقاء تعارف جديد بسرعة كلام طبيعية.', priority: 'critical', estMinutes: 30, linkedQuizId: 'quiz-zamerican-conversation-travel' },
  { id: 'prac-d27-polish', dayIndex: 27, slot: 'evening1', titleAr: 'المراجعة الذكية النهائية لأصعب الصوتيات والكلمات المعلّمة', titleEn: 'Smart Pronunciation & Vocab Polish', descriptionAr: 'أعد اختبار البطاقات التي واجهت فيها صعوبة وحقق ٩٠٪+ في مختبر الأصوات.', priority: 'critical', estMinutes: 25, linkedQuizId: 'quiz-phonetics-mastery' },
  { id: 'prac-d28-graduation', dayIndex: 28, slot: 'evening1', titleAr: 'جلسة التخرج مع المعلم الشخصي AI وتحديد مسار B1–B2 التالي', titleEn: 'Academy Graduation Conversation with AI Coach', descriptionAr: 'محادثة مفتوحة كاملة مع معلمك الشخصي لتقييم قفزتك من A0 إلى B1.', priority: 'critical', estMinutes: 30, linkedQuizId: 'quiz-day7-comprehensive-ai-review' },
];

export const RECOMMENDED_PLAN_RATIONALE = {
  headlineAr: 'منهجية معلمك الشخصي (٤ أسابيع — من الصفر A0 حتى طلاقة B1)',
  summaryAr:
    'خطة متدرجة لـ ٢٨ يوماً تبدأ حرفياً من الصفر (الحروف A–Z والأرقام والتحيات والضمائر في الأيام ١–٣)، ثم تبني التأسيس A1، ثم المحادثات والماضي A2، وصولاً إلى الطلاقة الواقعية B1 عبر فيديوهات يوتيوب موثقة ١٠٠٪ وتدريب ذكي بصوت المعلمة.',
  pointsAr: [
    {
      titleAr: 'بداية حقيقية من الصفر A0 (الأيام ١–٣)',
      detailAr:
        'حروف الأبجدية ومخارج الصوت الأساسية مع ZAmericanEnglish و Rachel و طليق قبل الانتقال إلى القواعد والجمل.',
    },
    {
      titleAr: 'مسار متسلسل مقفل بالتحقق الذكي (A0 → A1 → A2 → B1)',
      detailAr:
        'كل خطوة تُفتح بعد إتقان التمارين والتأكد من إجابتك مع الذكاء الاصطناعي لضمان الفهم الحقيقي.',
    },
    {
      titleAr: 'جدولة مرنة تناسب وقتك (خفيف / متوازن ٢٨ يوم / مكثف ٧ أيام)',
      detailAr:
        'ترحيل تلقائي ذكي إذا تأخرت، مع مزامنة سحابية عبر Supabase وحفظ دائم لتقدمك.',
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
  options?: {
    episode?: PlaylistEpisode;
    startSec?: number;
    endSec?: number;
    enableJsApi?: boolean;
    origin?: string;
    autoplay?: boolean;
  },
): string {
  const jsApiSuffix = `${
    options?.enableJsApi
      ? `&enablejsapi=1${options.origin ? `&origin=${encodeURIComponent(options.origin)}` : ''}`
      : ''
  }${options?.autoplay ? '&autoplay=1' : ''}`;
  if (resource.kind === 'playlist') {
    const ep =
      options?.episode ?? getSelectedEpisodes(resource)[0] ?? resource.episodes?.[0];
    if (ep) {
      return resource.playlistId
        ? `https://www.youtube.com/embed/${ep.videoId}?list=${resource.playlistId}&rel=0${jsApiSuffix}`
        : `https://www.youtube.com/embed/${ep.videoId}?rel=0${jsApiSuffix}`;
    }
    if (resource.playlistId) {
      return `https://www.youtube.com/embed/videoseries?list=${resource.playlistId}&rel=0${jsApiSuffix}`;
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
  if (options?.enableJsApi) {
    params.set('enablejsapi', '1');
    if (options.origin) {
      params.set('origin', options.origin);
    }
  }
  if (options?.autoplay) {
    params.set('autoplay', '1');
  }
  return `https://www.youtube.com/embed/${vid}?${params.toString()}`;
}

// =========================================================================
// V2 MULTI-VIDEO BUNDLES & INTERACTIVE EDPUZZLE-STYLE CHECKPOINTS
// =========================================================================

export type VideoBundleRole =
  | 'foundation_ar'
  | 'native_technique'
  | 'dialogue_immersion';

export interface LessonVideoBundleItem {
  id: string;
  role: VideoBundleRole;
  titleAr: string;
  titleEn: string;
  channel: string;
  accentLabelAr: string;
  youtubeUrl: string;
  videoId: string;
  playlistId?: string;
  episodeIndex?: number;
  startSec?: number;
  endSec?: number;
  estMinutes: number;
  linkedResourceId?: string;
  focusSummaryAr: string;
}

export interface VideoCheckpointItem {
  id: string;
  /** Matches either a LessonVideoBundleItem.videoId or 0-based bundle index */
  videoIdOrIndex: string | number;
  timeSec: number;
  promptEn: string;
  options: string[];
  correctIndex: number;
  explanationEn: string;
  explanationAr: string;
  focusNoteAr?: string;
  keyPhraseEn?: string;
  keyPhraseMeaningAr?: string;
  checkpointMode?: 'mcq' | 'written' | 'oral' | 'bilingual_bridge';
  acceptedAnswers?: string[];
}

export interface HeaVideoTelemetryPayload {
  source: 'youtube_studio' | 'lesson_modal';
  resourceId?: string;
  lessonId?: string;
  videoId?: string;
  titleAr: string;
  titleEn?: string;
  currentTimeSec: number;
  durationSec: number;
  isPlaying: boolean;
  playbackRate: number;
  checkpoints?: VideoCheckpointItem[];
  passedCheckpointIds?: string[];
}

export interface HeaVideoControlPayload {
  action: 'pause' | 'play' | 'seek' | 'rate' | 'seek_delta';
  seconds?: number;
  rate?: number;
  reasonAr?: string;
  allowIntroSkip?: boolean;
}

export interface HeaVideoGuardAlertPayload {
  kind: 'skip_blocked' | 'speed_blocked' | 'intro_skipped';
  safeTimeSec?: number;
  introBoundarySec?: number;
  blockedRate?: number;
  messageAr: string;
  speakEn: string;
}

export interface HeaStudentActionPayload {
  type:
    | 'quiz_passed'
    | 'quiz_retry'
    | 'challenge_completed'
    | 'typing_completed'
    | 'pronunciation_checked'
    | 'lesson_completed'
    | 'workbook_drilled'
    | 'video_watched'
    | 'general';
  labelAr: string;
  detailAr: string;
  scorePct?: number;
  passed?: boolean;
  phraseEn?: string;
  coachingTipAr?: string;
}

export type HeaSiteActionType =
  | 'navigate_tab'
  | 'open_studio_tab'
  | 'open_today_lesson'
  | 'open_lesson'
  | 'play_video'
  | 'video_theater'
  | 'lesson_stage'
  | 'browser_action'
  | 'open_live_voice'
  | 'open_fsrs_review'
  | 'toggle_theme'
  | 'start_tour'
  | 'switch_role'
  | 'navigate_teacher_tab'
  | 'video_control';

export interface HeaSiteCommandPayload {
  action: HeaSiteActionType;
  tab?:
    | 'today'
    | 'studio'
    | 'typing'
    | 'profile'
    | 'quiz'
    | 'phonetics'
    | 'work'
    | 'ai'
    | 'lessons'
    | 'timeline';
  studioTab?: 'videos' | 'challenges' | 'books';
  theme?: 'light' | 'dark';
  teacherTab?: 'videos' | 'assessments' | 'timeline' | 'directive' | 'chat_reports';
  lessonId?: string;
  lessonStep?: 1 | 2 | 3 | 4;
  videoQuery?: string;
  resourceId?: string;
  autoplay?: boolean;
  theaterOpen?: boolean;
  browserOp?: 'back' | 'forward' | 'scroll_down' | 'scroll_up';
  videoControl?: HeaVideoControlPayload;
  focusTargetSelector?: string;
}

export function resolveVideoIntroBoundarySec(
  durationSec: number,
  checkpoints?: Array<{ timeSec: number }>,
  startSec = 0,
): number {
  const safeStart = Math.max(0, Math.floor(startSec));
  const estDuration = durationSec > 0 ? durationSec : 600;
  let introLen = Math.min(45, Math.max(25, Math.floor(estDuration * 0.08)));

  if (checkpoints && checkpoints.length > 0) {
    const firstRelevant = [...checkpoints]
      .map((c) => c.timeSec)
      .filter((t) => Number.isFinite(t) && t > safeStart + 10)
      .sort((a, b) => a - b)[0];
    if (typeof firstRelevant === 'number' && firstRelevant - safeStart <= 60) {
      introLen = Math.max(20, Math.min(introLen, Math.floor(firstRelevant - safeStart - 4)));
    }
  }
  return safeStart + introLen;
}

export function evaluateVideoPlaybackGuard(input: {
  currentTimeSec: number;
  maxWatchedSec: number;
  playbackRate: number;
  introBoundarySec: number;
  toleranceSec?: number;
}): {
  skipBlocked: boolean;
  safeSeekSec: number;
  speedBlocked: boolean;
  correctedRate: number;
  inIntro: boolean;
  messageAr?: string;
} {
  const tolerance = input.toleranceSec ?? 12;
  const currentSec = Math.max(0, input.currentTimeSec);
  const maxWatched = Math.max(0, input.maxWatchedSec);
  const introEnd = Math.max(0, input.introBoundarySec);
  const inIntro = currentSec <= introEnd;

  const speedBlocked =
    Number.isFinite(input.playbackRate) && input.playbackRate > 1.02;
  const allowedFrontier = Math.max(introEnd, maxWatched) + tolerance;
  const skipBlocked = currentSec > allowedFrontier;
  const safeSeekSec = Math.max(0, Math.floor(maxWatched));

  let messageAr: string | undefined;
  if (speedBlocked) {
    messageAr =
      'ممنوع تسريع الفيديو فوق 1x حتى لا تفوتك أي معلومة أو مخارج الحروف — أرجعت السرعة إلى 1x.';
  } else if (skipBlocked) {
    const safeMin = String(Math.floor(safeSeekSec / 60)).padStart(2, '0');
    const safeSec = String(safeSeekSec % 60).padStart(2, '0');
    messageAr = `ممنوع تقديم الشرح الأساسي حتى تستوعب كل فكرة! مسموح تخطي المقدمة فقط (أول ${introEnd} ثانية) — أرجعتك إلى ${safeMin}:${safeSec}.`;
  }

  return {
    skipBlocked,
    safeSeekSec,
    speedBlocked,
    correctedRate: 1,
    inIntro,
    messageAr,
  };
}

export function emitNahoolVideoGuardAlert(
  detail: HeaVideoGuardAlertPayload,
): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<HeaVideoGuardAlertPayload>('hea:video-guard-alert', {
      detail,
    }),
  );
}

export function emitNahoolStudentAction(
  detail: HeaStudentActionPayload,
): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<HeaStudentActionPayload>('hea:student-action', {
      detail,
    }),
  );
}

export function buildYouTubeEmbedAtTimeUrl(
  videoId: string,
  startSec?: number,
  endSec?: number,
  autoplay?: boolean,
): string {
  const params = new URLSearchParams({ rel: '0', enablejsapi: '1' });
  if (
    typeof window !== 'undefined' &&
    window.location?.origin?.startsWith('http')
  ) {
    params.set('origin', window.location.origin);
  }
  if (typeof startSec === 'number' && startSec > 0) {
    params.set('start', String(Math.floor(startSec)));
  }
  if (typeof endSec === 'number' && endSec > (startSec ?? 0)) {
    params.set('end', String(Math.floor(endSec)));
  }
  if (autoplay) {
    params.set('autoplay', '1');
  }
  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
}

export const LESSON_VIDEO_BUNDLES: Record<string, LessonVideoBundleItem[]> = {
  'lesson-1-alphabet-greetings': [
    {
      id: 'vb-l1-phonetics',
      role: 'foundation_ar',
      titleAr: 'الصوتيات الحلقة ١: النطق الصحيح للحروف الإنجليزية من الصفر',
      titleEn: 'Phonetics Level 1 Ep 1: Core Letter Articulation — ZAmericanEnglish',
      channel: 'zAmericanEnglish',
      accentLabelAr: 'صوتيات عربي-إنجليزي (A0)',
      youtubeUrl:
        'https://www.youtube.com/watch?v=804e5iDYzSc&list=PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc&index=1',
      videoId: '804e5iDYzSc',
      playlistId: 'PLp22-4PivYmIiXGqtQMrfE_tzmqE6r7Tc',
      episodeIndex: 1,
      estMinutes: 14,
      linkedResourceId: 'res-zamerican-phonetics',
      focusSummaryAr: 'تطبيق صوت كل حرف من A إلى Z داخل كلمات حقيقية بدل حفظ اسمه فقط.',
    },
    {
      id: 'vb-l1-rachel',
      role: 'native_technique',
      titleAr: 'نطق الحروف الأبجدية A–Z بحركة الفم الصحيحة بالأكسنت الأمريكي',
      titleEn: "How to Pronounce the English Alphabet A–Z — Rachel's English",
      channel: "Rachel's English",
      accentLabelAr: 'نطق أمريكي أصلي',
      youtubeUrl: 'https://www.youtube.com/watch?v=LnXUl2e2Np0',
      videoId: 'LnXUl2e2Np0',
      estMinutes: 8,
      linkedResourceId: 'res-rachel-alphabet',
      focusSummaryAr:
        'مشاهدة حركة الشفتين واللسان لتمييز B/P و C/S و Z بوضوح تام.',
    },
    {
      id: 'vb-l1-greetings',
      role: 'dialogue_immersion',
      titleAr: 'أول تحية يومية بالإنجليزية (Hello! How are you?) بنطق طبيعي',
      titleEn: "How to Say HELLO & How are you Naturally — Rachel's English",
      channel: "Rachel's English",
      accentLabelAr: 'محادثة تحية أمريكية واضحة',
      youtubeUrl: 'https://www.youtube.com/watch?v=orWL34vG3tY',
      videoId: 'orWL34vG3tY',
      estMinutes: 9,
      linkedResourceId: 'res-rachel-greetings',
      focusSummaryAr: 'الرد الطبيعي الهادئ على تحية البداية في أول محادثة إنجليزية.',
    },
    {
      id: 'vb-l1-taleek-letters',
      role: 'foundation_ar',
      titleAr: 'الحروف التي تُنطق خطأ للمبتدئين من الصفر — طليق',
      titleEn: 'Commonly Mispronounced Alphabet Letters (A0) — Taleek',
      channel: 'Taleek',
      accentLabelAr: 'شرح عربي تفاعلي (٧ د)',
      youtubeUrl:
        'https://www.youtube.com/watch?v=QUoGh3DXMiY&list=PLhS8ZKlYBoc4lHm4aWCP5X6Qd33v0xiYe&index=1',
      videoId: 'QUoGh3DXMiY',
      playlistId: 'PLhS8ZKlYBoc4lHm4aWCP5X6Qd33v0xiYe',
      episodeIndex: 1,
      estMinutes: 7,
      linkedResourceId: 'res-taleek-a0-foundations',
      focusSummaryAr: 'إصلاح نطق الحروف التي يخطئ فيها المبتدئون منذ اليوم الأول.',
    },
  ],
  'lesson-2-numbers-polite': [
    {
      id: 'vb-l2-zamerican-numbers',
      role: 'foundation_ar',
      titleAr: 'الشرح التأسيسي: الأرقام الإنجليزية من 0 حتى 100 ونطقها الصحيح',
      titleEn: 'English Numbers 0 to 100 Explained — ZAmericanEnglish',
      channel: 'zAmericanEnglish',
      accentLabelAr: 'شرح عربي من الصفر',
      youtubeUrl:
        'https://www.youtube.com/watch?v=pI3CrFMsduY&list=PLp22-4PivYmIFAnru_L7fnMhSV5YffLTZ&index=9',
      videoId: 'pI3CrFMsduY',
      playlistId: 'PLp22-4PivYmIFAnru_L7fnMhSV5YffLTZ',
      episodeIndex: 9,
      estMinutes: 14,
      linkedResourceId: 'res-zamerican-letters',
      focusSummaryAr: 'التمييز الدقيق في النبرة بين 13–19 (-teen) و 30–90 (-ty).',
    },
    {
      id: 'vb-l2-colors-numbers-slow',
      role: 'dialogue_immersion',
      titleAr: 'الأرقام والألوان وعبارات اللطف بالاستماع البطيء للمبتدئين',
      titleEn: 'Numbers, Colors & Polite Basics (Slow Beginner Listening)',
      channel: 'Tiu An Beyond',
      accentLabelAr: 'استماع بطيء وواضح A0–A1',
      youtubeUrl: 'https://www.youtube.com/watch?v=K7W6aCn-i9A',
      videoId: 'K7W6aCn-i9A',
      estMinutes: 9,
      linkedResourceId: 'res-rachel-greetings',
      focusSummaryAr: 'سماع الأرقام والألوان الأساسية وعبارات Please و Thank you ببطء تام.',
    },
    {
      id: 'vb-l2-rachel-greetings',
      role: 'native_technique',
      titleAr: 'عبارات التحية المهذبة والرد الطبيعي (Hello! How are you?)',
      titleEn: "Polite Everyday Greetings: Hello & How are you? — Rachel's English",
      channel: "Rachel's English",
      accentLabelAr: 'محادثة أمريكية طبيعية',
      youtubeUrl: 'https://www.youtube.com/watch?v=orWL34vG3tY',
      videoId: 'orWL34vG3tY',
      estMinutes: 9,
      linkedResourceId: 'res-rachel-greetings',
      focusSummaryAr: 'استخدام نبرة لطيفة وطبيعية في التحية والشكر والطلب المهذب.',
    },
    {
      id: 'vb-l2-murad-numbers',
      role: 'foundation_ar',
      titleAr: 'الأرقام الإنجليزية ببساطة للمبتدئين — مراد (الحلقة ١٢)',
      titleEn: 'Beginner English Numbers (Level 1 Ep 12) — Murad English',
      channel: 'تعلم الانجليزية مع مراد English Language',
      accentLabelAr: 'شرح عربي سريع (٧ د)',
      youtubeUrl:
        'https://www.youtube.com/watch?v=5tu0Qz53c0U&list=PLWXso7v6nBWstedGsFnY3Ndkiqnmqp5vJ&index=12',
      videoId: '5tu0Qz53c0U',
      playlistId: 'PLWXso7v6nBWstedGsFnY3Ndkiqnmqp5vJ',
      episodeIndex: 12,
      estMinutes: 7,
      linkedResourceId: 'res-murad-l1-from-zero',
      focusSummaryAr: 'مراجعة سريعة وواضحة لنطق الأرقام الأولى للمبتدئين.',
    },
  ],
  'lesson-3-pronouns-to-be': [
    {
      id: 'vb-l3-taleek-pronouns',
      role: 'foundation_ar',
      titleAr: 'الشرح التأسيسي: ضمائر الفاعل كاملة بطريقة تفاعلية (طليق)',
      titleEn: 'Subject Pronouns Interactive Lesson — Taleek',
      channel: 'Taleek',
      accentLabelAr: 'شرح عربي تفاعلي',
      youtubeUrl:
        'https://www.youtube.com/watch?v=2pRs3o-EDZs&list=PLhS8ZKlYBoc4lHm4aWCP5X6Qd33v0xiYe&index=8',
      videoId: '2pRs3o-EDZs',
      playlistId: 'PLhS8ZKlYBoc4lHm4aWCP5X6Qd33v0xiYe',
      episodeIndex: 8,
      estMinutes: 8,
      linkedResourceId: 'res-taleek-a0-foundations',
      focusSummaryAr: 'ضبط الضمائر السبعة (I, You, He, She, It, We, They) بلا خلط.',
    },
    {
      id: 'vb-l3-taleek-tobe',
      role: 'foundation_ar',
      titleAr: 'تطبيق Verb to Be لوصف الأشخاص والأشياء — طليق',
      titleEn: 'Using Verb to Be to Describe Things — Taleek',
      channel: 'Taleek',
      accentLabelAr: 'شرح عربي تفاعلي',
      youtubeUrl:
        'https://www.youtube.com/watch?v=q-UWTTeYd80&list=PLhS8ZKlYBoc4lHm4aWCP5X6Qd33v0xiYe&index=14',
      videoId: 'q-UWTTeYd80',
      playlistId: 'PLhS8ZKlYBoc4lHm4aWCP5X6Qd33v0xiYe',
      episodeIndex: 14,
      estMinutes: 10,
      linkedResourceId: 'res-taleek-a0-foundations',
      focusSummaryAr: 'منع خطأ حذف am / is / are من الجمل الاسمية والوصفية.',
    },
    {
      id: 'vb-l3-cambridge-tobe',
      role: 'native_technique',
      titleAr: 'استخدام فعل الكينونة (am / is / are) بوضوح — Cambridge English',
      titleEn: "How to Use the Verb 'to be' Clearly — Learn English with Cambridge",
      channel: 'Learn English with Cambridge',
      accentLabelAr: 'شرح أجنبي أكاديمي واضح',
      youtubeUrl: 'https://www.youtube.com/watch?v=c4oQGTNitZE',
      videoId: 'c4oQGTNitZE',
      estMinutes: 6,
      linkedResourceId: 'res-engvid-beginner-grammar',
      focusSummaryAr: 'فهم بناء الإثبات والنفي والسؤال بفعل الكينونة مع الضمائر السبعة.',
    },
    {
      id: 'vb-l3-oxford-tobe',
      role: 'native_technique',
      titleAr: 'تطبيقات Verb to Be في 5 مستويات متدرجة — Oxford Online English',
      titleEn: 'Using the Verb Be Correctly — Oxford Online English',
      channel: 'Oxford Online English',
      accentLabelAr: 'تدريب عملي واضح',
      youtubeUrl: 'https://www.youtube.com/watch?v=rrSl1bQcnoI',
      videoId: 'rrSl1bQcnoI',
      estMinutes: 10,
      linkedResourceId: 'res-engvid-beginner-grammar',
      focusSummaryAr: 'تثبيت I am / You are / She is داخل جمل تواصل يومي.',
    },
    {
      id: 'vb-l3-voa-anna',
      role: 'dialogue_immersion',
      titleAr: "حوار واقعي بطيء وواضح: Hello, I'm Anna! — VOA Learning English",
      titleEn: "Let's Learn English Level 1 Ep 2: Hello, I'm Anna! — VOA",
      channel: 'VOA Learning English',
      accentLabelAr: 'حوار أمريكي بطيء (A0-A1)',
      youtubeUrl:
        'https://www.youtube.com/watch?v=1-U7o9xjWQc&list=PLd9hCvj34W5it4a-RMzhlwNJ-edf5HU3Q&index=3',
      videoId: '1-U7o9xjWQc',
      playlistId: 'PLd9hCvj34W5it4a-RMzhlwNJ-edf5HU3Q',
      episodeIndex: 2,
      estMinutes: 6,
      linkedResourceId: 'res-voa-lets-learn-1',
      focusSummaryAr: "سماع اختصارات I'm و She's و Are you في موقف تعارف حقيقي.",
    },
  ],
  'lesson-4-articles-objects': [
    {
      id: 'vb-l4-zamerican-articles',
      role: 'foundation_ar',
      titleAr: 'الشرح التأسيسي: الفرق الدقيق بين a و an و the (الجزء ١)',
      titleEn: 'Articles a, an, and the Explained Clearly — ZAmericanEnglish',
      channel: 'zAmericanEnglish',
      accentLabelAr: 'شرح عربي تأسيسي',
      youtubeUrl:
        'https://www.youtube.com/watch?v=26qCP6YLfiA&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=1',
      videoId: '26qCP6YLfiA',
      playlistId: 'PLp22-4PivYmLebd3vD0_WfIteVUlSA44G',
      episodeIndex: 1,
      estMinutes: 11,
      linkedResourceId: 'res-zamerican-grammar',
      focusSummaryAr: 'قاعدة الصوت لا الحرف المكتوب مع an hour و a university.',
    },
    {
      id: 'vb-l4-bbc-objects',
      role: 'dialogue_immersion',
      titleAr: '١٠ كلمات وأدوات يومية أساسية بالأمثلة المرئية — BBC Learning English',
      titleEn: 'Everyday Objects: 10 Easy English Words — BBC Learning English',
      channel: 'BBC Learning English',
      accentLabelAr: 'مرئي بريطاني مبسّط جداً',
      youtubeUrl: 'https://www.youtube.com/watch?v=5oEhOwtp_nU',
      videoId: '5oEhOwtp_nU',
      estMinutes: 5,
      linkedResourceId: 'res-bbc-tim-pronunciation',
      focusSummaryAr: 'حفظ مفردات الأشياء اليومية وربطها مباشرة بأدوات النكرة a و an.',
    },
    {
      id: 'vb-l4-engvid-articles',
      role: 'native_technique',
      titleAr: 'شرح واضح ومباشر لاستخدام A / AN / THE دون تعقيد — engVid',
      titleEn: 'English Grammar Articles: How to Use A, AN, THE — James (engVid)',
      channel: 'ENGLISH with James · engVid',
      accentLabelAr: 'شرح سبورة أمريكي واضح',
      youtubeUrl: 'https://www.youtube.com/watch?v=8CiA9BCRPBk',
      videoId: '8CiA9BCRPBk',
      estMinutes: 10,
      linkedResourceId: 'res-engvid-beginner-grammar',
      focusSummaryAr: 'قواعد سريعة للتمييز بين العام والخاص ومتى لا نضع أي أداة.',
    },
    {
      id: 'vb-l4-bbc-articles',
      role: 'native_technique',
      titleAr: 'أدوات التعريف والتنكير في 6 دقائق مع اختبار — BBC Grammar',
      titleEn: 'Articles (a, an, the) in 6 Minutes — BBC Learning English',
      channel: 'BBC Learning English',
      accentLabelAr: 'ملخص بريطاني ٦ دقائق',
      youtubeUrl: 'https://www.youtube.com/watch?v=ryRu8zFCKZE',
      videoId: 'ryRu8zFCKZE',
      estMinutes: 6,
      linkedResourceId: 'res-bbc-real-easy-conversations',
      focusSummaryAr: 'مراجعة سريعة لقواعد a / an / the في الجمل اليومية.',
    },
    {
      id: 'vb-l4-taleek-aan',
      role: 'foundation_ar',
      titleAr: 'تدريب تفاعلي على استعمال a و an — طليق',
      titleEn: 'Interactive Practice with Articles a & an — Taleek',
      channel: 'Taleek',
      accentLabelAr: 'تدريب تفاعلي عربي',
      youtubeUrl:
        'https://www.youtube.com/watch?v=GAh_afFjZmM&list=PLhS8ZKlYBoc4lHm4aWCP5X6Qd33v0xiYe&index=5',
      videoId: 'GAh_afFjZmM',
      playlistId: 'PLhS8ZKlYBoc4lHm4aWCP5X6Qd33v0xiYe',
      episodeIndex: 5,
      estMinutes: 8,
      linkedResourceId: 'res-taleek-a0-foundations',
      focusSummaryAr: 'تطبيق فوري على الأشياء اليومية والمفرد والجمع.',
    },
  ],
  'lesson-5-present-questions': [
    {
      id: 'vb-l5-murad-doyou',
      role: 'foundation_ar',
      titleAr: 'الشرح التأسيسي: الفرق الحاسم بين Are you و Do you (مراد — ح١٩)',
      titleEn: 'Are you vs Do you Masterclass (Ep 19) — Murad English',
      channel: 'تعلم الانجليزية مع مراد English Language',
      accentLabelAr: 'شرح عربي عملي',
      youtubeUrl:
        'https://www.youtube.com/watch?v=sxM4hWf9N88&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=19',
      videoId: 'sxM4hWf9N88',
      playlistId: 'PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1',
      episodeIndex: 19,
      estMinutes: 28,
      linkedResourceId: 'res-murad-highyield',
      focusSummaryAr: 'إنهاء الخلط بين سؤال الفعل (Do you) وسؤال الصفة/المكان (Are you).',
    },
    {
      id: 'vb-l5-zamerican-present',
      role: 'foundation_ar',
      titleAr: 'المضارع البسيط للروتين والعادات اليومية — ZAmericanEnglish',
      titleEn: 'Present Simple Tense for Daily Habits — ZAmericanEnglish',
      channel: 'zAmericanEnglish',
      accentLabelAr: 'شرح عربي شامل',
      youtubeUrl:
        'https://www.youtube.com/watch?v=7vhocM2c54I&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=4',
      videoId: '7vhocM2c54I',
      playlistId: 'PLp22-4PivYmLebd3vD0_WfIteVUlSA44G',
      episodeIndex: 4,
      estMinutes: 18,
      linkedResourceId: 'res-zamerican-grammar',
      focusSummaryAr: 'متى نضيف s للفعل مع He/She/It وكيف ننفي بـ doesn’t.',
    },
    {
      id: 'vb-l5-bbc-routine',
      role: 'dialogue_immersion',
      titleAr: 'كيف تتحدث عن روتينك اليومي بسهولة — BBC Easy Conversations',
      titleEn: 'How to Talk About Your Daily Routine — BBC Easy English',
      channel: 'BBC Learning English',
      accentLabelAr: 'محادثة سهلة بالروتين اليومي',
      youtubeUrl: 'https://www.youtube.com/watch?v=bq6GBbh3uhU',
      videoId: 'bq6GBbh3uhU',
      estMinutes: 6,
      linkedResourceId: 'res-bbc-real-easy-conversations',
      focusSummaryAr: 'التعبير الطبيعي عن الاستيقاظ والعمل والدراسة في المضارع البسيط.',
    },
    {
      id: 'vb-l5-voa-welcome',
      role: 'dialogue_immersion',
      titleAr: 'حوار يومي بأسئلة المضارع البسيط — VOA Welcome!',
      titleEn: "Let's Learn English Level 1 Ep 1: Welcome! — VOA",
      channel: 'VOA Learning English',
      accentLabelAr: 'حوار أمريكي واقعي',
      youtubeUrl:
        'https://www.youtube.com/watch?v=WR9_nsLyaEY&list=PLd9hCvj34W5it4a-RMzhlwNJ-edf5HU3Q&index=2',
      videoId: 'WR9_nsLyaEY',
      playlistId: 'PLd9hCvj34W5it4a-RMzhlwNJ-edf5HU3Q',
      episodeIndex: 1,
      estMinutes: 6,
      linkedResourceId: 'res-voa-lets-learn-1',
      focusSummaryAr: 'سماع أسئلة الروتين والعمل في حوار أمريكي واضح السرعة.',
    },
  ],
  'lesson-6-prepositions-rescue': [
    {
      id: 'vb-l6-murad-preps',
      role: 'foundation_ar',
      titleAr: 'الشرح التأسيسي: أروع درس لحروف الجر (in / at / on / for) — مراد',
      titleEn: 'Prepositions in, on, at & for Rescue — Murad English',
      channel: 'تعلم الانجليزية مع مراد English Language',
      accentLabelAr: 'شرح عربي مركز',
      youtubeUrl: 'https://www.youtube.com/watch?v=Hl8cwcdRgDA',
      videoId: 'Hl8cwcdRgDA',
      estMinutes: 10,
      linkedResourceId: 'res-murad-prepositions',
      focusSummaryAr: 'حفظ حروف جر الوقت والمكان بدون ترجمة عربية حرفية.',
    },
    {
      id: 'vb-l6-zamerican-preps',
      role: 'foundation_ar',
      titleAr: 'شرح هرم حروف الجر in - on - at بأمثلة الأفلام — ZAmericanEnglish',
      titleEn: 'Prepositions in, on, at from Movies — ZAmericanEnglish',
      channel: 'zAmericanEnglish',
      accentLabelAr: 'شرح عربي من الأفلام',
      youtubeUrl:
        'https://www.youtube.com/watch?v=Q8gMUILX6xk&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=3',
      videoId: 'Q8gMUILX6xk',
      playlistId: 'PLp22-4PivYmLebd3vD0_WfIteVUlSA44G',
      episodeIndex: 3,
      estMinutes: 9,
      linkedResourceId: 'res-zamerican-grammar',
      focusSummaryAr: 'مقارنة سمعية وبصرية سريعة بين at للساعة و on لليوم و in للمدينة.',
    },
    {
      id: 'vb-l6-vanessa-intro',
      role: 'dialogue_immersion',
      titleAr: 'التعريف بالنفس والاهتمامات بثقة مع Vanessa',
      titleEn: 'How to Introduce Yourself Naturally — Speak English With Vanessa',
      channel: 'Speak English With Vanessa',
      accentLabelAr: 'محادثة أمريكية طبيعية',
      youtubeUrl: 'https://www.youtube.com/watch?v=N0hqwvMCvUk',
      videoId: 'N0hqwvMCvUk',
      estMinutes: 20,
      linkedResourceId: 'res-vanessa-intro',
      focusSummaryAr: 'استخدام in / at / interested in / good at أثناء التعريف بالنفس.',
    },
  ],
  'lesson-7-listening-family-city': [
    {
      id: 'vb-l7-zamerican-listening',
      role: 'foundation_ar',
      titleAr: 'الشرح التأسيسي: كورس تقوية الاستماع للمبتدئين (الحلقة ١)',
      titleEn: 'Listening Mastery Course Ep 1 — ZAmericanEnglish',
      channel: 'zAmericanEnglish',
      accentLabelAr: 'تدريب استماع عربي-إنجليزي',
      youtubeUrl:
        'https://www.youtube.com/watch?v=FoxJ1JzYnbs&list=PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ&index=2',
      videoId: 'FoxJ1JzYnbs',
      playlistId: 'PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ',
      episodeIndex: 2,
      estMinutes: 11,
      linkedResourceId: 'res-zamerican-listening',
      focusSummaryAr: 'تكتيك التقاط الكلمات المفتاحية دون توقف عند كل كلمة جديدة.',
    },
    {
      id: 'vb-l7-zamerican-family',
      role: 'foundation_ar',
      titleAr: 'مفردات العائلة والتعبير عن الأقارب والبيت — ZAmericanEnglish',
      titleEn: 'Family & Home Vocabulary From Zero — ZAmericanEnglish',
      channel: 'zAmericanEnglish',
      accentLabelAr: 'مفردات تأسيسية',
      youtubeUrl:
        'https://www.youtube.com/watch?v=S_deJPyvtfo&list=PLp22-4PivYmIFAnru_L7fnMhSV5YffLTZ&index=3',
      videoId: 'S_deJPyvtfo',
      playlistId: 'PLp22-4PivYmIFAnru_L7fnMhSV5YffLTZ',
      episodeIndex: 3,
      estMinutes: 12,
      linkedResourceId: 'res-zamerican-letters',
      focusSummaryAr: 'وصف أفراد الأسرة ومكان السكن بجمل سليمة.',
    },
    {
      id: 'vb-l7-bbc-schwa',
      role: 'native_technique',
      titleAr: 'سر فهم الكلام السريع: صوت Schwa (/ə/) — BBC Tim Workshop',
      titleEn: "Tim's Pronunciation Workshop: The Schwa (/ə/) — BBC Learning English",
      channel: 'BBC Learning English',
      accentLabelAr: 'ورشة نطق بريطانية',
      youtubeUrl:
        'https://www.youtube.com/watch?v=KwDJnXt3ZVQ&list=PLcetZ6gSk96-ayXj5thbTpbh2vHWpP08o&index=2',
      videoId: 'KwDJnXt3ZVQ',
      playlistId: 'PLcetZ6gSk96-ayXj5thbTpbh2vHWpP08o',
      episodeIndex: 2,
      estMinutes: 3,
      linkedResourceId: 'res-bbc-tim-pronunciation',
      focusSummaryAr: 'كيف تختصر الكلمات الصغيرة في النطق السريع فلا تفوتك أثناء السماع.',
    },
  ],
  'lesson-8-past-simple': [
    {
      id: 'vb-l8-murad-past',
      role: 'foundation_ar',
      titleAr: 'الشرح التأسيسي: التحدث عن الماضي بشكل لم تعرفه من قبل — مراد',
      titleEn: 'Past Simple Storytelling Mastery — Murad English',
      channel: 'تعلم الانجليزية مع مراد English Language',
      accentLabelAr: 'شرح عربي مبهر',
      youtubeUrl: 'https://www.youtube.com/watch?v=7vmHRUfMCeY',
      videoId: '7vmHRUfMCeY',
      estMinutes: 14,
      linkedResourceId: 'res-murad-past',
      focusSummaryAr: 'تحويل الأفعال الشاذة وسرد أحداث أمس بسهولة تامة.',
    },
    {
      id: 'vb-l8-zamerican-past',
      role: 'foundation_ar',
      titleAr: 'زمن الماضي البسيط والنفي بـ didn’t — ZAmericanEnglish',
      titleEn: 'Simple Past Tense & Negative Form — ZAmericanEnglish',
      channel: 'zAmericanEnglish',
      accentLabelAr: 'قواعد عربي-إنجليزي',
      youtubeUrl:
        'https://www.youtube.com/watch?v=oSNLR7zep_E&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=7',
      videoId: 'oSNLR7zep_E',
      playlistId: 'PLp22-4PivYmLebd3vD0_WfIteVUlSA44G',
      episodeIndex: 7,
      estMinutes: 8,
      linkedResourceId: 'res-zamerican-grammar',
      focusSummaryAr: 'تثبيت قاعدة عودة الفعل للمصدر بعد did و didn’t.',
    },
    {
      id: 'vb-l8-bbc-was-were',
      role: 'native_technique',
      titleAr: "كيف ينطق الأجانب 'was' و 'were' في القصص — BBC Tim Workshop",
      titleEn: "Tim's Pronunciation Workshop: 'was' and 'were' — BBC Learning English",
      channel: 'BBC Learning English',
      accentLabelAr: 'نطق بريطاني طبيعي',
      youtubeUrl:
        'https://www.youtube.com/watch?v=psI7E_J1zPo&list=PLcetZ6gSk96-ayXj5thbTpbh2vHWpP08o&index=1',
      videoId: 'psI7E_J1zPo',
      playlistId: 'PLcetZ6gSk96-ayXj5thbTpbh2vHWpP08o',
      episodeIndex: 1,
      estMinutes: 3,
      linkedResourceId: 'res-bbc-tim-pronunciation',
      focusSummaryAr: 'تمييز النطق الضعيف والقوي لأفعال الماضي was/were.',
    },
  ],
  'lesson-9-daily-errands': [
    {
      id: 'vb-l9-zamerican-shopping',
      role: 'foundation_ar',
      titleAr: 'الشرح التأسيسي: محادثة الملابس والتسوق في الحياة اليومية',
      titleEn: 'Shopping & Everyday Errands Dialogue — ZAmericanEnglish',
      channel: 'zAmericanEnglish',
      accentLabelAr: 'محادثة مشروحة بالعربية',
      youtubeUrl:
        'https://www.youtube.com/watch?v=TrKt19UuJJc&list=PLp22-4PivYmKp2aC7PI7K0POsf812xLBN&index=5',
      videoId: 'TrKt19UuJJc',
      playlistId: 'PLp22-4PivYmKp2aC7PI7K0POsf812xLBN',
      episodeIndex: 5,
      estMinutes: 15,
      linkedResourceId: 'res-zamerican-conversation',
      focusSummaryAr: 'عبارات السؤال عن المقاس والسعر والدفع في المتاجر.',
    },
    {
      id: 'vb-l9-vanessa-slow',
      role: 'dialogue_immersion',
      titleAr: 'تدريب الفهم والمحادثة اليومية البطيئة مع Vanessa',
      titleEn: 'Slow & Clear Everyday Conversation Practice — Speak English With Vanessa',
      channel: 'Speak English With Vanessa',
      accentLabelAr: 'حوار أمريكي واضح',
      youtubeUrl: 'https://www.youtube.com/watch?v=LMUUEQd6YFM',
      videoId: 'LMUUEQd6YFM',
      estMinutes: 22,
      linkedResourceId: 'res-vanessa-slow-conversation',
      focusSummaryAr: 'استخدام الطلب اللطيف Could I have و I would like في حوار طبيعي.',
    },
    {
      id: 'vb-l9-bbc-wouldyou',
      role: 'native_technique',
      titleAr: "نطق 'Would you...?' بسلاسة كالمتحدث الأصلي — BBC Tim Workshop",
      titleEn: "Tim's Pronunciation Workshop: 'Would you...?' — BBC Learning English",
      channel: 'BBC Learning English',
      accentLabelAr: 'تكنيك نطق بريطاني',
      youtubeUrl:
        'https://www.youtube.com/watch?v=3rXlFsd-yUA&list=PLcetZ6gSk96-ayXj5thbTpbh2vHWpP08o&index=8',
      videoId: '3rXlFsd-yUA',
      playlistId: 'PLcetZ6gSk96-ayXj5thbTpbh2vHWpP08o',
      episodeIndex: 8,
      estMinutes: 3,
      linkedResourceId: 'res-bbc-tim-pronunciation',
      focusSummaryAr: 'فهم دمج would + you إلى /wʊdʒuː/ عند الطلب المهذب.',
    },
  ],
  'lesson-10-future-plans': [
    {
      id: 'vb-l10-zamerican-future',
      role: 'foundation_ar',
      titleAr: 'الشرح التأسيسي: المستقبل البسيط والفرق بين will و going to',
      titleEn: 'Future Simple: Will vs Going to — ZAmericanEnglish',
      channel: 'zAmericanEnglish',
      accentLabelAr: 'شرح عربي تأسيسي',
      youtubeUrl:
        'https://www.youtube.com/watch?v=PRp7qezu02A&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=13',
      videoId: 'PRp7qezu02A',
      playlistId: 'PLp22-4PivYmLebd3vD0_WfIteVUlSA44G',
      episodeIndex: 13,
      estMinutes: 10,
      linkedResourceId: 'res-zamerican-grammar',
      focusSummaryAr: 'متى نستخدم going to للخطة المسبقة و will للقرار الفوري.',
    },
    {
      id: 'vb-l10-murad-will',
      role: 'foundation_ar',
      titleAr: "احترف التحدث عن المستقبل (I'll / I won't) — مراد الحلقة ٢٠",
      titleEn: "Future Fluency with I'll & I won't (Ep 20) — Murad English",
      channel: 'تعلم الانجليزية مع مراد English Language',
      accentLabelAr: 'شرح عربي تطبيقي',
      youtubeUrl:
        'https://www.youtube.com/watch?v=9DPNNgWs28s&list=PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1&index=20',
      videoId: '9DPNNgWs28s',
      playlistId: 'PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1',
      episodeIndex: 20,
      estMinutes: 13,
      linkedResourceId: 'res-murad-highyield',
      focusSummaryAr: 'تطبيق عملي على الوعود والقرارات اللحظية في الحوار اليومي.',
    },
    {
      id: 'vb-l10-bbc-linking',
      role: 'native_technique',
      titleAr: 'ربط السواكن بالمتحركات في المستقبل السريع — BBC Tim Workshop',
      titleEn: "Tim's Pronunciation Workshop: Consonant-Vowel Linking — BBC",
      channel: 'BBC Learning English',
      accentLabelAr: 'ورشة ربط صوتي',
      youtubeUrl:
        'https://www.youtube.com/watch?v=mV_CEIroJs8&list=PLcetZ6gSk96-ayXj5thbTpbh2vHWpP08o&index=5',
      videoId: 'mV_CEIroJs8',
      playlistId: 'PLcetZ6gSk96-ayXj5thbTpbh2vHWpP08o',
      episodeIndex: 5,
      estMinutes: 3,
      linkedResourceId: 'res-bbc-tim-pronunciation',
      focusSummaryAr: 'ربط الجمل المستقبلية بسلاسة دون تقطيع الكلمات.',
    },
  ],
  'lesson-11-opinions-connectors': [
    {
      id: 'vb-l11-murad-connectors',
      role: 'foundation_ar',
      titleAr: 'ربط الجمل الإنجليزية باحتراف للمبتدئين والمتوسطين — مراد (ح٥٨)',
      titleEn: 'How to Connect English Sentences Naturally (Ep 58) — Murad English',
      channel: 'تعلم الانجليزية مع مراد English Language',
      accentLabelAr: 'شرح عربي واضح ومباشر (١٤ د)',
      youtubeUrl: 'https://www.youtube.com/watch?v=Vv8X6aedUAo',
      videoId: 'Vv8X6aedUAo',
      estMinutes: 14,
      linkedResourceId: 'res-murad-highyield',
      focusSummaryAr: 'تعلّم استخدام الروابط الأساسية لدمج أفكارك في جمل متماسكة بدون تعقيد.',
    },
    {
      id: 'vb-l11-bbc-contrast',
      role: 'native_technique',
      titleAr: 'الروابط المنطقية والتناقض (However / Although) باحتراف — BBC Masterclass',
      titleEn: 'Linking Words of Contrast (However & Although) — BBC Learning English',
      channel: 'BBC Learning English',
      accentLabelAr: 'شرح قواعد B1 واضح ومباشر',
      youtubeUrl: 'https://www.youtube.com/watch?v=M_2N2Ts8DxQ',
      videoId: 'M_2N2Ts8DxQ',
      estMinutes: 6,
      linkedResourceId: 'res-bbc-6min-english',
      focusSummaryAr: 'الربط السلس بين الأفكار المتقابلة باستخدام however و although دون إطالة.',
    },
    {
      id: 'vb-l11-engvid-opinion',
      role: 'foundation_ar',
      titleAr: 'كيف تعبر عن رأيك بوضوح (In my opinion / I think) — engVid',
      titleEn: 'How to Express Your Opinion Naturally — Rebecca (engVid)',
      channel: 'Learn English with Rebecca · engVid',
      accentLabelAr: 'تراكيب إبداء الرأي (١٠ د)',
      youtubeUrl: 'https://www.youtube.com/watch?v=GnzXc66n0T0',
      videoId: 'GnzXc66n0T0',
      estMinutes: 10,
      linkedResourceId: 'res-engvid-intermediate-grammar',
      focusSummaryAr: 'تنوع عبارات إبداء الرأي بثقة بدل تكرار I think فقط.',
    },
    {
      id: 'vb-l11-engvid-talk-opinions',
      role: 'native_technique',
      titleAr: 'تطوير الحوار عند مناقشة الآراء والاتفاق أو الاختلاف — engVid',
      titleEn: 'Improve Conversations: How to Talk About Opinions — Emma (engVid)',
      channel: 'English with Emma · engVid',
      accentLabelAr: 'مهارات المحادثة B1',
      youtubeUrl: 'https://www.youtube.com/watch?v=CVCGEJvTays',
      videoId: 'CVCGEJvTays',
      estMinutes: 11,
      linkedResourceId: 'res-engvid-intermediate-grammar',
      focusSummaryAr: 'أساليب طرح السؤال عن الرأي والرد المهذب بالأسباب.',
    },
    {
      id: 'vb-l11-bbc-6min',
      role: 'dialogue_immersion',
      titleAr: 'نقاش واقعي في ٦ دقائق: هل تطبيقات اللغة وحدها كافية؟ — BBC 6 Minute English',
      titleEn: 'Can apps teach you a language? — BBC 6 Minute English',
      channel: 'BBC Learning English',
      accentLabelAr: 'نقاش بريطاني B1',
      youtubeUrl:
        'https://www.youtube.com/watch?v=-XcALxwXJVY&list=PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt&index=11',
      videoId: '-XcALxwXJVY',
      playlistId: 'PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt',
      episodeIndex: 11,
      estMinutes: 6,
      linkedResourceId: 'res-bbc-6min-english',
      focusSummaryAr: 'ملاحظة استخدام In my opinion و However داخل نقاش أصلي.',
    },
    {
      id: 'vb-l11-bbc-confidence',
      role: 'native_technique',
      titleAr: 'تكتيكات فهم المتحدثين السريعين وطلب التوضيح بثقة — BBC',
      titleEn: 'Understand Fast Speakers & Build Confidence — BBC Learning English',
      channel: 'BBC Learning English',
      accentLabelAr: 'استراتيجيات استماع B1',
      youtubeUrl: 'https://www.youtube.com/watch?v=VFA53-P4yPo',
      videoId: 'VFA53-P4yPo',
      estMinutes: 12,
      linkedResourceId: 'res-bbc-confidence',
      focusSummaryAr: 'كيف تطلب التوضيح بلطف وتتابع الحوار بثبات.',
    },
  ],
  'lesson-12-present-perfect-fluency': [
    {
      id: 'vb-l12-zamerican-perfect',
      role: 'foundation_ar',
      titleAr: 'الشرح التأسيسي: زمن المضارع التام (Present Perfect) — ZAmericanEnglish',
      titleEn: 'Present Perfect Tense Explained — ZAmericanEnglish',
      channel: 'zAmericanEnglish',
      accentLabelAr: 'شرح عربي تأسيسي',
      youtubeUrl:
        'https://www.youtube.com/watch?v=_eeFz69Z3JE&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=10',
      videoId: '_eeFz69Z3JE',
      playlistId: 'PLp22-4PivYmLebd3vD0_WfIteVUlSA44G',
      episodeIndex: 10,
      estMinutes: 7,
      linkedResourceId: 'res-zamerican-grammar',
      focusSummaryAr: 'استخدام have/has + V3 للحديث عن الخبرات والإنجازات المستمرة.',
    },
    {
      id: 'vb-l12-zamerican-vs-past',
      role: 'foundation_ar',
      titleAr: 'الفرق الحاسم بين المضارع التام والماضي البسيط — ZAmericanEnglish',
      titleEn: 'Present Perfect vs Past Simple — ZAmericanEnglish',
      channel: 'zAmericanEnglish',
      accentLabelAr: 'مقارنة دقيقة بالعربية',
      youtubeUrl:
        'https://www.youtube.com/watch?v=pULndA3TeWw&list=PLp22-4PivYmLebd3vD0_WfIteVUlSA44G&index=11',
      videoId: 'pULndA3TeWw',
      playlistId: 'PLp22-4PivYmLebd3vD0_WfIteVUlSA44G',
      episodeIndex: 11,
      estMinutes: 11,
      linkedResourceId: 'res-zamerican-grammar',
      focusSummaryAr: 'متى تجبرك yesterday و last week على الماضي البسيط.',
    },
    {
      id: 'vb-l12-vanessa-speakwithme',
      role: 'dialogue_immersion',
      titleAr: 'تكلم معي بطلاقة B1 وسرد الخبرات مع Vanessa',
      titleEn: 'Speak With Me: Everyday Fluency & Experiences — Speak English With Vanessa',
      channel: 'Speak English With Vanessa',
      accentLabelAr: 'حوار وتظليل B1 أمريكي',
      youtubeUrl: 'https://www.youtube.com/watch?v=LdVSAmOZ2jg',
      videoId: 'LdVSAmOZ2jg',
      estMinutes: 25,
      linkedResourceId: 'res-vanessa-speakwithme',
      focusSummaryAr: 'ممارسة جمل التخرج وتثبيت الإيقاع المتصل للحديث.',
    },
    {
      id: 'vb-l12-engvid-work',
      role: 'native_technique',
      titleAr: 'تطبيق عملي للعمل: قراءة النسب المئوية والكسور والأرقام — engVid',
      titleEn: 'Say & Write Percentages, Decimals & Work Figures — engVid',
      channel: 'Business English Benjamin · engVid',
      accentLabelAr: 'إنجليزية العمل والأرقام',
      youtubeUrl: 'https://www.youtube.com/watch?v=CpKBwND4A1o',
      videoId: 'CpKBwND4A1o',
      estMinutes: 19,
      linkedResourceId: 'res-work-percentages-english',
      focusSummaryAr: 'ربط طلاقة التخرج B1 بأرقام الشغل والنسب المئوية بدقة.',
    },
  ],
};

export function getLessonVideoBundle(lessonId: string): LessonVideoBundleItem[] {
  return LESSON_VIDEO_BUNDLES[lessonId] ?? [];
}
