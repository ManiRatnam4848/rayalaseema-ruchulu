export interface OpeningHoursRow {
  days: string;
  hours: string;
}

/**
 * Real restaurant details, taken from rayalaseemaruchuluusa.net/contact.php (Dec 2026).
 * Edit here only; every section of the site reads from this object.
 */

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
