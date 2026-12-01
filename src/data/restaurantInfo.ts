export interface OpeningHoursRow {
  days: string;
  hours: string;
}

/**
 * Real restaurant details, taken from rayalaseemaruchuluusa.net/contact.php (Dec 2026).
 * Edit here only; every section of the site reads from this object.
 */

/** Opening hours per weekday, index 0 = Sunday … 6 = Saturday. `null` = closed. */
const WEEKLY_HOURS: readonly (string | null)[] = [
  '8 AM – 10 PM', // Sunday
  null, // Monday (closed)
  '11 AM – 10 PM', // Tuesday
  '11 AM – 10 PM', // Wednesday
  '11 AM – 10 PM', // Thursday
  '11 AM – 10:30 PM', // Friday
  '8 AM – 10:30 PM', // Saturday
];

const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** The restaurant is in Frisco, TX, so "today" is worked out in US Central time. */
const RESTAURANT_TIME_ZONE = 'America/Chicago';

export const RESTAURANT_INFO = {
  name: 'Rayalaseema Ruchulu',
  tagline: 'Authentic Telugu Cuisine',
  hours: 'Tue–Fri from 11 AM · Sat–Sun from 8 AM · Mon closed',
  hoursTable: [
    { days: 'Tue – Thu', hours: '11:00 AM – 10:00 PM' },
    { days: 'Friday', hours: '11:00 AM – 10:30 PM' },
    { days: 'Saturday', hours: '8:00 AM – 10:30 PM' },
    { days: 'Sunday', hours: '8:00 AM – 10:00 PM' },
    { days: 'Monday', hours: 'Closed' },
  ] as readonly OpeningHoursRow[],
  address: '14339 Eldorado Pkwy #160, Frisco, TX 75035',
  mapsUrl:
    'https://www.google.com/maps/place/Rayalaseema+Ruchulu/@33.1737767,-96.752086,15z/data=!4m6!3m5!1s0x864c3f9ee0cc57cf:0x7760ea641dfd4b3a!8m2!3d33.1737767!4d-96.752086!16s%2Fg%2F11vb1y3x7s',
  mapEmbedQuery: 'Rayalaseema Ruchulu, 14339 Eldorado Pkwy #160, Frisco, TX 75035',
  phone: '(972) 704-3192',
  phoneHref: 'tel:+19727043192',
  email: 'rayalaseemaruchulufrisco@gmail.com',
  emailHref: 'mailto:rayalaseemaruchulufrisco@gmail.com',
  facebookUrl: 'https://www.facebook.com/rayalaseemaruchulufrisco',
  instagramUrl: 'https://instagram.com/rayalaseemaruchulufrisco',
  /** The restaurant's real online ordering page (Square). */
  orderOnlineUrl: 'https://rayalaseemaruchulu-indiancuisine.square.site/',
} as const;

/** Today's hours in Frisco, e.g. "Open today 11 AM – 10 PM" or "Closed today (Monday)". */
export function getTodayHoursLabel(now: Date = new Date()): string {
  let weekdayIndex = now.getDay();
  try {
    const name = new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      timeZone: RESTAURANT_TIME_ZONE,
    }).format(now);
    const found = WEEKDAY_NAMES.indexOf(name);
    if (found >= 0) weekdayIndex = found;
  } catch {
    // Fall back to the visitor's local weekday if time zones are unavailable.
  }
  const hours = WEEKLY_HOURS[weekdayIndex];
  return hours ? `Open today ${hours}` : `Closed today (${WEEKDAY_NAMES[weekdayIndex]})`;
}
