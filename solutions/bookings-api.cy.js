// Model answer for the "write your own tests" exercise (API).
// Copy into cypress/e2e/ to make it part of the pipeline.
describe('Bookings (API)', () => {
  it('creates a booking and reads it back', () => {
    cy.request('POST', '/api/bookings', {
      tripId: 'T100',
      passengerName: 'Merlin',
      passengers: 4,
    }).then((created) => {
      expect(created.status).to.eq(201);
      expect(created.body.totalPrice).to.eq(34.2);
      expect(created.body.status).to.eq('CONFIRMED');

      // Chain: use the id from the first response in the next request.
      cy.request(`/api/bookings/${created.body.id}`).then((fetched) => {
        expect(fetched.status).to.eq(200);
        expect(fetched.body).to.deep.equal(created.body);
      });
    });
  });

  it('rejects 0 passengers with 400', () => {
    cy.request({
      method: 'POST',
      url: '/api/bookings',
      body: { tripId: 'T100', passengerName: 'Merlin', passengers: 0 },
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(400);
      expect(response.body.error).to.be.a('string');
    });
  });

  it('returns 404 for a trip that does not exist', () => {
    cy.request({
      method: 'POST',
      url: '/api/bookings',
      body: { tripId: 'T999', passengerName: 'Merlin', passengers: 1 },
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(404);
      expect(response.body.error).to.eq('Trip not found');
    });
  });
});
