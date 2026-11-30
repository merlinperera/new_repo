// In-memory data store. Data resets every time the server restarts.
import { calculateTotal } from './pricing.js';

const trips = [
  { id: 'T100', from: 'Amsterdam', to: 'Utrecht', departure: '08:15', unitPrice: 9.5 },
  { id: 'T101', from: 'Amsterdam', to: 'Rotterdam', departure: '09:02', unitPrice: 18.4 },
  { id: 'T102', from: 'Utrecht', to: 'Eindhoven', departure: '10:30', unitPrice: 16.8 },
  { id: 'T103', from: 'Rotterdam', to: 'Den Haag', departure: '11:45', unitPrice: 5.6 },
  { id: 'T104', from: 'Den Haag', to: 'Amsterdam', departure: '13:20', unitPrice: 12.3 },
];

const bookings = new Map();
let nextBookingNumber = 1001;

export function listTrips({ from, to } = {}) {
  const matches = (value, filter) => !filter || value.toLowerCase() === String(filter).toLowerCase();
  return trips.filter((t) => matches(t.from, from) && matches(t.to, to));
}

export function findTrip(id) {
  return trips.find((t) => t.id === id);
}

export function createBooking({ tripId, passengerName, passengers }) {
  const trip = findTrip(tripId);
  const booking = {
    id: `B${nextBookingNumber++}`,
    tripId,
    passengerName: passengerName.trim(),
    passengers,
    totalPrice: calculateTotal(trip.unitPrice, passengers),
    status: 'CONFIRMED',
  };
  bookings.set(booking.id, booking);
  return booking;
}

export function getBooking(id) {
  return bookings.get(id);
}
