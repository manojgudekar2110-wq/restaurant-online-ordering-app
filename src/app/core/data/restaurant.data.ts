export interface OpeningHours {
  days: string;
  time: string;
  dayOfWeek: string[];
  opens: string;
  closes: string;
}

export interface RestaurantInfo {
  name: string;
  kitchenName: string;
  address: {
    street: string;
    landmark: string;
    area: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  phone: string;
  phoneHref: string;
  email: string;
  hours: OpeningHours[];
}

export const RESTAURANT: RestaurantInfo = {
  name: 'CraveBite',
  kitchenName: 'CraveBite Kitchen',
  address: {
    street: 'Shop 4, Ground Floor, Lane 6, North Main Road',
    landmark: 'Next to the Lane 6 bus stop',
    area: 'Koregaon Park',
    city: 'Pune',
    state: 'Maharashtra',
    postalCode: '411001',
    country: 'India',
  },
  phone: '+91 98765 43210',
  phoneHref: 'tel:+919876543210',
  email: 'hello@cravebite.example',
  hours: [
    {
      days: 'Mon – Fri',
      time: '11:00 am – 11:00 pm',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '11:00',
      closes: '23:00',
    },
    {
      days: 'Sat – Sun',
      time: '10:00 am – 11:30 pm',
      dayOfWeek: ['Saturday', 'Sunday'],
      opens: '10:00',
      closes: '23:30',
    },
  ],
};

const { address } = RESTAURANT;

export const RESTAURANT_ADDRESS_LINES: readonly string[] = [
  address.street,
  `${address.area}, ${address.city} ${address.postalCode}`,
  `${address.state}, ${address.country}`,
];

export const RESTAURANT_FULL_ADDRESS = [RESTAURANT.kitchenName, ...RESTAURANT_ADDRESS_LINES].join(', ');

export const RESTAURANT_SHORT_LOCATION = `${address.area}, ${address.city}`;

export const RESTAURANT_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(RESTAURANT_FULL_ADDRESS)}`;
