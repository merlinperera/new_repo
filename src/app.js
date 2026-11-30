// The Express application: REST API + the web page in public/.
import express from 'express';
import { fileURLToPath } from 'node:url';
import { listTrips, findTrip, createBooking, getBooking } from './store.js';

const publicDir = fileURLToPath(new URL('../public', import.meta.url));

// Returns an error message, or null when the booking request is valid.
export function validateBooking(body) {
  const { tripId, passengerName, passengers } = body ?? {};
  if (typeof tripId !== 'string' || tripId.trim() === '') {
    return 'tripId is required';
  }
  if (typeof passengerName !== 'string' || passengerName.trim() === '') {
    return 'passengerName is required';
  }
  if (passengerName.length > 100) {
    return 'passengerName must be 100 characters or fewer';
  }
  if (!Number.isInteger(passengers) || passengers < 1 || passengers > 9) {
    return 'passengers must be a whole number from 1 to 9';
  }
  return null;
}

export function createApp() {
  const app = express();
  app.use(express.json());
  app.use(express.static(publicDir));

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // Which version of the code is running? Render sets RENDER_GIT_COMMIT.
  app.get('/api/version', (req, res) => {
    res.json({ commit: process.env.RENDER_GIT_COMMIT || 'local' });
  });

  app.get('/api/trips', (req, res) => {
    res.json(listTrips({ from: req.query.from, to: req.query.to }));
  });

  app.post('/api/bookings', (req, res) => {
    const error = validateBooking(req.body);
    if (error) {
      return res.status(400).json({ error });
    }
    if (!findTrip(req.body.tripId)) {
      return res.status(404).json({ error: 'Trip not found' });
    }
    res.status(201).json(createBooking(req.body));
  });

  app.get('/api/bookings/:id', (req, res) => {
    const booking = getBooking(req.params.id);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    res.json(booking);
  });

  // Malformed JSON and other unexpected errors.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const status = err.status && err.status < 500 ? err.status : 500;
    res.status(status).json({ error: status === 400 ? 'Request body is not valid JSON' : 'Something went wrong' });
  });

  return app;
}
