// API test: no browser page needed, Cypress calls the REST API directly.
describe('Health and trips (API)', () => {
  it('GET /api/health returns status ok', () => {
    cy.request('/api/health').then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.deep.equal({ status: 'ok' });
    });
  });

  it('GET /api/trips returns 5 trips with prices', () => {
    cy.request('/api/trips').then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.have.length(5);
      response.body.forEach((trip) => {
        expect(trip.unitPrice).to.be.a('number');
      });
    });
  });
});
