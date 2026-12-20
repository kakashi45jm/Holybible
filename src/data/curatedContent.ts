import type { DevotionalEntry } from '../types/holyWord';
import curatedTopicsData from './curatedTopics.json';

export interface CuratedTopic {
  id: string;
  title: string;
  category?: string;
  subtitle: string;
  passages: Array<{
    ref: string;
    abbrev: string;
    chapter: number;
    verse: number;
    text: string;
  }>;
}

export const HERO_MORNING_IMAGE = '/src/assets/images/hero_morning_devotional_1797170544433.jpg';
export const EVENING_PRAYER_IMAGE = '/src/assets/images/evening_prayer_backdrop_1797170545596.jpg';
export const VERSE_LINEN_IMAGE = '/src/assets/images/verse_share_linen_1797170545934.jpg';

export const VERSE_OF_THE_DAY_POOL: Array<{
  reference: string;
  abbrev: string;
  chapter: number;
  verse: number;
  kjv: string;
  bbe: string;
  tgl: string;
}> = [
  {
    reference: 'Psalm 119:105',
    abbrev: 'sl',
    chapter: 119,
    verse: 105,
    kjv: 'Thy word is a lamp unto my feet, and a light unto my path.',
    bbe: 'Your word is a light for my feet, ever shining on my way.',
    tgl: 'Ang salita mo ay ilawan ng aking mga paa at liwanag para sa aking landas.',
  },
  {
    reference: 'John 14:27',
    abbrev: 'jo',
    chapter: 14,
    verse: 27,
    kjv: 'Peace I leave with you, my peace I give unto you: not as the world giveth, give I unto you. Let not your heart be troubled, neither let it be afraid.',
    bbe: 'May peace be with you; my peace I give to you: I give it not as the world gives. Let not your heart be troubled; let it be without fear.',
    tgl: 'Kapayapaan ang iiwan ko sa inyo; ibinibigay ko ang aking kapayapaan sa inyo. Hindi ko ito ibinibigay katulad ng pagbibigay ng mundo. Huwag hayaang mabalisa ang inyong puso, at huwag ito hayaang matakot.',
  },
  {
    reference: 'Philippians 4:6-7',
    abbrev: 'fp',
    chapter: 4,
    verse: 6,
    kjv: 'Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God.',
    bbe: 'Have no care about anything; but in everything, with prayer and praise, let your requests be made known to God.',
    tgl: 'Huwag mabalisa tungkol sa anumang bagay. Sa halip, hayaan ninyong malaman ng Panginoon ang inyong mga kahilingan sa lahat ng bagay sa pamamagitan ng panalanging may pasasalamat.',
  },
  {
    reference: 'Isaiah 40:31',
    abbrev: 'is',
    chapter: 40,
    verse: 31,
    kjv: 'But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.',
    bbe: 'But those who are waiting for the Lord will have new strength; they will get wings like eagles: running, they will not be tired, and walking, they will have no weariness.',
    tgl: 'pero silang naghihintay kay Yahweh ay panunumbalikin ang kanilang kalakasan; pumailanglang sila ng may pakpak tulad ng mga agila; sila ay tatakbo at hindi manghihina; sila ay maglalakad at hindi mahihimatay.',
  },
  {
    reference: 'Psalm 23:1',
    abbrev: 'sl',
    chapter: 23,
    verse: 1,
    kjv: 'The LORD is my shepherd; I shall not want.',
    bbe: 'The Lord takes care of me as his sheep; I will not be without any good thing.',
    tgl: 'Si Yahweh ang aking pastol; hindi ako magkukulang.',
  },
  {
    reference: 'Romans 8:28',
    abbrev: 'rm',
    chapter: 8,
    verse: 28,
    kjv: 'And we know that all things work together for good to them that love God, to them who are the called according to his purpose.',
    bbe: 'And we are conscious that all things are working together for good to those who have love for God, and have been marked out by his purpose.',
    tgl: 'Nalalaman natin na sa mga nagmamahal sa Diyos, sa lahat ng bagay gumagawa siya para sa ikabubuti, ng mga tinawag ayon sa kaniyang layunin.',
  },
  {
    reference: 'Lamentations 3:22-23',
    abbrev: 'lm',
    chapter: 3,
    verse: 22,
    kjv: 'It is of the LORD’s mercies that we are not consumed, because his compassions fail not. They are new every morning: great is thy faithfulness.',
    bbe: 'It is because of the Lord’s mercy that we have not come to destruction, because his mercies have no end. They are new every morning; great is your good faith.',
    tgl: 'Ito ay sa pamamagitan ng katapatan sa kasunduan ni Yahweh kaya hindi tayo nalipol, sapagkat ang kaniyang mga kilos ng kahabagan ay hindi nagwakas.',
  },
];

export const FEATURED_VERSES = [
  {
    label: 'Morning Stillness',
    reference: 'Psalm 46:10',
    abbrev: 'sl',
    chapter: 46,
    verse: 10,
    text: 'Be still, and know that I am God: I will be exalted among the heathen, I will be exalted in the earth.',
    tgl: 'Tumahimik kayo at kilalanin ninyo na ako ay Diyos; itatanghal ako sa ginta ng mga bansa; itatanghal ako sa mundo.',
  },
  {
    label: 'Courage & Presence',
    reference: 'Joshua 1:9',
    abbrev: 'js',
    chapter: 1,
    verse: 9,
    text: 'Have not I commanded thee? Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest.',
    tgl: 'Hindi ba iniutos ko sa iyo? Maging malakas at matapang! Huwag matakot. Huwag matakot. Kasama mo si Yahweh na iyong Diyos saan ka man pupunta.',
  },
  {
    label: 'Grace & Rest',
    reference: 'Matthew 11:28',
    abbrev: 'mt',
    chapter: 11,
    verse: 28,
    text: 'Come unto me, all ye that labour and are heavy laden, and I will give you rest.',
    tgl: 'Lumapit kayo sa akin, kayong lahat na nahihirapan at lubhang nabibigatan at bibigyan ko kayo ng kapahingahan.',
  },
];

const DEVOTIONAL_TEMPLATES: Omit<DevotionalEntry, 'dateKey'>[] = [
  {
    title: 'A Lamp for Today’s Step',
    theme: 'Guidance & Trust',
    reference: 'Psalm 119:105',
    abbrev: 'sl',
    chapter: 119,
    verse: 105,
    verseText: 'Thy word is a lamp unto my feet, and a light unto my path.',
    reflection:
      'In the ancient world, an oil lamp held in hand illuminated just enough ground for the next few steps—rarely the entire road to the horizon. God’s Word meets us in the same gentle way. Rather than answering every question about next year at once, Scripture illuminates the step right in front of us with clarity, wisdom, and peace. When we walk faithfully in the light we have been given today, tomorrow’s path unfolds in His timing.',
    morningPrayer:
      'Heavenly Father, thank You for the quiet gift of a new morning. Let Your Word be the steady light before my feet today. Guard my thoughts from hurry, give me wisdom in every conversation, and help me walk in step with Your Spirit. Amen.',
    eveningPrayer:
      'Lord Jesus, as the day settles into stillness, I place every unfinished task and unspoken concern into Your hands. Thank You for every mercy shown to me today, seen and unseen. Grant peaceful rest and renew my heart for tomorrow. Amen.',
    reflectionPrompt: 'Where do you need clarity for just the next step today rather than the whole journey?',
  },
  {
    title: 'Peace Beyond Understanding',
    theme: 'Peace & Steadiness',
    reference: 'John 14:27',
    abbrev: 'jo',
    chapter: 14,
    verse: 27,
    verseText: 'Peace I leave with you, my peace I give unto you: not as the world giveth, give I unto you. Let not your heart be troubled, neither let it be afraid.',
    reflection:
      'Jesus spoke these words to His disciples on the night before the cross—a night filled with uncertainty and sorrow. The peace He offers is not the fragile calm of favorable circumstances; it is His own rooted presence inside the storm. When anxiety whispers that everything depends on your control, Christ invites you to receive a peace that cannot be shaken by shifting headlines or changing plans.',
    morningPrayer:
      'Prince of Peace, quiet the noise within my mind before this day begins. Anchor my heart in Your unchanging love, and let Your gentleness shape how I respond to pressures and people today. Amen.',
    eveningPrayer:
      'Faithful God, forgive me for the moments I carried worries You never asked me to hold. Wrap my home and loved ones in Your peace tonight, and let my soul rest safely in Your care. Amen.',
    reflectionPrompt: 'Which worry can you consciously surrender in prayer right now?',
  },
  {
    title: 'Strength Renewed in Waiting',
    theme: 'Renewal & Endurance',
    reference: 'Isaiah 40:31',
    abbrev: 'is',
    chapter: 40,
    verse: 31,
    verseText: 'But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.',
    reflection:
      'Waiting in Scripture is never passive idleness; it is active expectation directed toward God. Notice the progression in Isaiah’s promise: soaring like eagles in moments of inspiration, running in seasons of urgency, and walking steadily through ordinary days without fainting. True spiritual endurance is forged in quiet dependence on the Lord who never grows weary.',
    morningPrayer:
      'Lord, my strength runs thin when I rely on my own reserves. Teach me to wait on You in quiet confidence today. Renew my energy, sharpen my focus, and sustain me through every responsibility. Amen.',
    eveningPrayer:
      'Gracious Father, thank You for carrying me through the hours of this day. Wash away fatigue from body and spirit, and restore my strength as I sleep under Your watchful care. Amen.',
    reflectionPrompt: 'How can you pause for five unhurried minutes today to wait on God in silence?',
  },
  {
    title: 'New Mercies Every Dawn',
    theme: 'Grace & Faithfulness',
    reference: 'Lamentations 3:22-23',
    abbrev: 'lm',
    chapter: 3,
    verse: 22,
    verseText: 'It is of the LORD’s mercies that we are not consumed, because his compassions fail not. They are new every morning: great is thy faithfulness.',
    reflection:
      'Written amid grief and upheaval, this confession stands as one of Scripture’s brightest anchors. God does not recycle yesterday’s grace; He brings fresh compassions to meet the exact weight of today. Regardless of yesterday’s missteps or weariness, this morning opens with a clean page of divine mercy and faithfulness.',
    morningPrayer:
      'Merciful Father, I receive Your fresh compassion for today. Help me walk forward without condemnation, extending the same grace and patience to others that You freely give to me. Amen.',
    eveningPrayer:
      'Lord of all faithfulness, thank You that Your compassions never run dry. Keep watch over those who feel weary tonight, and let tomorrow dawn with renewed hope in You. Amen.',
    reflectionPrompt: 'In what area of your life do you need to receive God’s fresh mercy today?',
  },
];

export function getDevotionalForDate(dateKey: string): DevotionalEntry {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) % 997;
  }
  const tpl = DEVOTIONAL_TEMPLATES[hash % DEVOTIONAL_TEMPLATES.length];
  return {
    ...tpl,
    dateKey,
  };
}

export function getVerseOfTheDay(dateKey: string) {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 17 + dateKey.charCodeAt(i)) % 991;
  }
  return VERSE_OF_THE_DAY_POOL[hash % VERSE_OF_THE_DAY_POOL.length];
}

export const CURATED_TOPICS: CuratedTopic[] = curatedTopicsData as CuratedTopic[];

