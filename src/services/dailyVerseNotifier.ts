import { VERSE_OF_THE_DAY_POOL } from '../data/curatedContent';
import type { BibleTranslation, VerseNotificationPayload } from '../types/holyWord';

export interface DailyVerseChoice {
  reference: string;
  abbrev: string;
  chapter: number;
  verse: number;
  kjv: string;
  bbe: string;
  tgl: string;
}

const EXTRA_RANDOM_VERSES: DailyVerseChoice[] = [
  {
    reference: 'Genesis 1:1',
    abbrev: 'gn',
    chapter: 1,
    verse: 1,
    kjv: 'In the beginning God created the heaven and the earth.',
    bbe: 'At the first God made the heaven and the earth.',
    tgl: 'Noong simula nilikha ng Diyos ang langit at ang lupa.',
  },
  {
    reference: 'Joshua 1:9',
    abbrev: 'js',
    chapter: 1,
    verse: 9,
    kjv: 'Have not I commanded thee? Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest.',
    bbe: 'Have I not given you your orders? Take heart and be strong; have no fear and do not be troubled; for the Lord your God is with you wherever you go,',
    tgl: 'Hindi ba iniutos ko sa iyo? Maging malakas at matapang! Huwag matakot. Huwag matakot. Kasama mo si Yahweh na iyong Diyos saan ka man pupunta.',
  },
  {
    reference: 'Psalm 46:1',
    abbrev: 'sl',
    chapter: 46,
    verse: 1,
    kjv: 'God is our refuge and strength, a very present help in trouble.',
    bbe: 'God is our harbour and our strength, a very present help in trouble.',
    tgl: 'Ang Diyos ang ating kublihan at kalakasan, ang handang tumulong kapag may kaguluhan.',
  },
  {
    reference: 'Psalm 91:1',
    abbrev: 'sl',
    chapter: 91,
    verse: 1,
    kjv: 'He that dwelleth in the secret place of the most High shall abide under the shadow of the Almighty.',
    bbe: 'Happy is he whose resting-place is in the secret of the Lord, and under the shade of the wings of the Most High;',
    tgl: 'Siya na nananahan sa kanlungan ng Kataas-taasan ay mananatili sa lilim ng Makapangyarihan sa lahat.',
  },
  {
    reference: 'Proverbs 3:5',
    abbrev: 'pv',
    chapter: 3,
    verse: 5,
    kjv: 'Trust in the LORD with all thine heart; and lean not unto thine own understanding.',
    bbe: 'Put all your hope in God, not looking to your reason for support.',
    tgl: 'Magtiwala kay Yahweh ng buong puso at huwag umasa sa sarili mong pang-unawa;',
  },
  {
    reference: 'Isaiah 41:10',
    abbrev: 'is',
    chapter: 41,
    verse: 10,
    kjv: 'Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee; yea, I will uphold thee with the right hand of my righteousness.',
    bbe: 'Have no fear, for I am with you; do not be looking about in trouble, for I am your God; I will give you strength, yes, I will be your helper; yes, my true right hand will be your support.',
    tgl: 'Huwag kang matakot, sapagkat ako ay kasama mo. Huwag kang mabalisa, sapagkat ako ang iyong Diyos. Pagtitibayin kita, at tutulungan kita, at aalalayan kita sa pamamagitan ng aking kanang kamay ng aking marapat na tagumpay.',
  },
  {
    reference: 'Jeremiah 29:11',
    abbrev: 'jr',
    chapter: 29,
    verse: 11,
    kjv: 'For I know the thoughts that I think toward you, saith the LORD , thoughts of peace, and not of evil, to give you an expected end.',
    bbe: 'For I am conscious of my thoughts about you, says the Lord, thoughts of peace and not of evil, to give you hope at the end.',
    tgl: 'Sapagkat ako mismo ang nakakaalam ng mga plano na mayroon ako para sa inyo, mga plano para sa kapayapaan at hindi para sa sakuna, upang bigyan kayo ng isang kinabukasan at pag-asa. Ito ang pahayag ni Yahweh.',
  },
  {
    reference: 'Matthew 11:28',
    abbrev: 'mt',
    chapter: 11,
    verse: 28,
    kjv: 'Come unto me, all ye that labour and are heavy laden, and I will give you rest.',
    bbe: 'Come to me, all you who are troubled and weighted down with care, and I will give you rest.',
    tgl: 'Lumapit kayo sa akin, kayong lahat na nahihirapan at lubhang nabibigatan at bibigyan ko kayo ng kapahingahan.',
  },
  {
    reference: 'John 3:16',
    abbrev: 'jo',
    chapter: 3,
    verse: 16,
    kjv: 'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.',
    bbe: 'For God had such love for the world that he gave his only Son, so that whoever has faith in him may not come to destruction but have eternal life.',
    tgl: 'Dahil labis na inibig ng Diyos ang sangkatauhan, ibinigay niya ang kaniyang natatangi at nag-iisang Anak upang ang sinumang manalig sa kaniya ay hindi mamatay ngunit magkakaroon ng buhay na walang hanggan.',
  },
  {
    reference: 'Philippians 4:13',
    abbrev: 'fp',
    chapter: 4,
    verse: 13,
    kjv: 'I can do all things through Christ which strengtheneth me.',
    bbe: 'I am able to do all things through him who gives me strength.',
    tgl: 'Magagawa ko ang lahat ng mga bagay sa pamamagitan niya na nagpapalakas sa akin.',
  },
  {
    reference: '2 Timothy 1:7',
    abbrev: '2tm',
    chapter: 1,
    verse: 7,
    kjv: 'For God hath not given us the spirit of fear; but of power, and of love, and of a sound mind.',
    bbe: 'For God did not give us a spirit of fear, but of power and of love and of self-control.',
    tgl: 'Sapagkat hindi tayo binigyan ng Diyos ng espiritu ng pagkatakot, kundi ng kapangyarihan, pag-ibig at disiplina.',
  },
];

// Merge the Verse-of-the-Day pool and extra verified verses without duplicate references
const COMBINED_MAP = new Map<string, DailyVerseChoice>();
for (const item of [...VERSE_OF_THE_DAY_POOL, ...EXTRA_RANDOM_VERSES]) {
  if (!COMBINED_MAP.has(item.reference)) {
    COMBINED_MAP.set(item.reference, item);
  }
}

export const RANDOM_DAILY_VERSE_POOL: DailyVerseChoice[] = Array.from(COMBINED_MAP.values());

export function pickRandomDailyVerse(excludeReference?: string): DailyVerseChoice {
  const candidates =
    excludeReference && RANDOM_DAILY_VERSE_POOL.length > 1
      ? RANDOM_DAILY_VERSE_POOL.filter((v) => v.reference !== excludeReference)
      : RANDOM_DAILY_VERSE_POOL;
  const idx = Math.floor(Math.random() * candidates.length);
  return candidates[idx];
}

export async function requestNativeNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'default') {
    try {
      return await Notification.requestPermission();
    } catch {
      return Notification.permission;
    }
  }
  return Notification.permission;
}

export async function dispatchVerseNotification(
  verse: DailyVerseChoice,
  translation: BibleTranslation,
  options?: { askPermission?: boolean }
): Promise<{ nativeSent: boolean; payload: VerseNotificationPayload }> {
  const text = verse[translation];
  const payload: VerseNotificationPayload = {
    id: Date.now(),
    reference: verse.reference,
    abbrev: verse.abbrev,
    chapter: verse.chapter,
    verse: verse.verse,
    translation,
    text,
    sentAt: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
  };

  let nativeSent = false;
  if (typeof window !== 'undefined' && 'Notification' in window) {
    let permission = Notification.permission;
    if (permission === 'default' && options?.askPermission) {
      permission = await Notification.requestPermission().catch(() => Notification.permission);
    }

    if (permission === 'granted') {
      const title = `HOLY WORD · ${verse.reference}`;
      const body = `"${text}" (${translation.toUpperCase()})`;
      try {
        if ('serviceWorker' in navigator) {
          const registration = await navigator.serviceWorker.getRegistration();
          if (registration && 'showNotification' in registration) {
            await registration.showNotification(title, {
              body,
              icon: '/pwa-192x192.png',
              tag: `holy-word-daily-${verse.reference}`,
            });
            nativeSent = true;
          }
        }
        if (!nativeSent) {
          new Notification(title, {
            body,
            icon: '/pwa-192x192.png',
            tag: `holy-word-daily-${verse.reference}`,
          });
          nativeSent = true;
        }
      } catch {
        nativeSent = false;
      }
    }
  }

  return { nativeSent, payload };
}
