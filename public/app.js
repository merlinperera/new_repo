// Browser code: talks to the REST API with fetch().
const tripList = document.getElementById('trip-list');
const bookingPanel = document.getElementById('booking-panel');
const errorMessage = document.getElementById('error-message');
const confirmation = document.getElementById('booking-confirmation');
let selectedTripId = null;

function formatEuro(amount) {
  return `€${amount.toFixed(2)}`;
}

async function loadTrips(from) {
  const query = from ? `?from=${encodeURIComponent(from)}` : '';
  const response = await fetch(`/api/trips${query}`);
  const trips = await response.json();
  tripList.innerHTML = '';
  for (const trip of trips) {
    const row = document.createElement('tr');
    row.dataset.cy = 'trip-row';
    row.innerHTML = `
      <td>${trip.id}</td>
      <td>${trip.from} → ${trip.to}</td>
      <td>${trip.departure}</td>
      <td>${formatEuro(trip.unitPrice)}</td>
      <td><button type="button" data-cy="book-button">Book</button></td>`;
    row.querySelector('button').addEventListener('click', () => selectTrip(trip));
    tripList.appendChild(row);
  }
}

function selectTrip(trip) {
  selectedTripId = trip.id;
  document.getElementById('selected-trip').textContent = `${trip.id} ${trip.from} → ${trip.to}`;
  errorMessage.hidden = true;
  confirmation.hidden = true;
  bookingPanel.hidden = false;
}

document.getElementById('search-form').addEventListener('submit', (event) => {
  event.preventDefault();
  loadTrips(document.getElementById('from-filter').value.trim());
});

document.getElementById('booking-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  errorMessage.hidden = true;
  confirmation.hidden = true;

  const response = await fetch('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      tripId: selectedTripId,
      passengerName: document.getElementById('passenger-name').value,
      passengers: Number(document.getElementById('passenger-count').value),
    }),
  });
  const body = await response.json();

  if (!response.ok) {
    errorMessage.textContent = body.error;
    errorMessage.hidden = false;
    return;
  }
  confirmation.textContent = `Booking ${body.id} confirmed for ${body.passengerName} (${body.passengers} passenger(s)). Total: ${formatEuro(body.totalPrice)}`;
  confirmation.hidden = false;
});

loadTrips();
