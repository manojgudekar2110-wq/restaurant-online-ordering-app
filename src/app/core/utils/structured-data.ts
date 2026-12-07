import { RESTAURANT, RESTAURANT_MAPS_URL } from '../data/restaurant.data';

const SCRIPT_ID = 'restaurant-structured-data';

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
