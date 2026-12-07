import { RESTAURANT, RESTAURANT_MAPS_URL } from '../data/restaurant.data';

const SCRIPT_ID = 'restaurant-structured-data';

/**
 * Adds schema.org Restaurant JSON-LD (address, phone, hours) to <head>, generated from the
 * same RESTAURANT config the UI uses, so search engines and maps see one consistent address.
 */
export function addRestaurantStructuredData(doc: Document): void {
  if (doc.getElementById(SCRIPT_ID)) return;

  const { address } = RESTAURANT;
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: RESTAURANT.name,
    url: doc.location.origin,
    telephone: RESTAURANT.phone,
    email: RESTAURANT.email,
    servesCuisine: ['Pizza', 'Burgers', 'Pasta', 'Desserts'],
    priceRange: '₹₹',
    hasMap: RESTAURANT_MAPS_URL,
    address: {
      '@type': 'PostalAddress',
      streetAddress: address.street,
      addressLocality: `${address.area}, ${address.city}`,
      addressRegion: address.state,
      postalCode: address.postalCode,
      addressCountry: 'IN',
    },
    openingHoursSpecification: RESTAURANT.hours.map((slot) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: slot.dayOfWeek,
      opens: slot.opens,
      closes: slot.closes,
    })),
  };

  const script = doc.createElement('script');
  script.id = SCRIPT_ID;
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(data);
  doc.head.appendChild(script);
}
