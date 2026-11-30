// Model answer for the "write your own tests" exercise (UI).
// Copy into cypress/e2e/ to make it part of the pipeline.
describe('Booking a trip (UI)', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('books Amsterdam → Utrecht for 4 passengers with group discount', () => {
    cy.contains('[data-cy=trip-row]', 'T100').find('[data-cy=book-button]').click();
    cy.get('[data-cy=passenger-name]').type('Merlin');
    cy.get('[data-cy=passenger-count]').clear().type('4');
    cy.get('[data-cy=confirm-booking]').click();

    cy.get('[data-cy=booking-confirmation]')
      .should('be.visible')
      .and('contain', 'Booking B')
      .and('contain', 'Total: €34.20');
  });

  it('shows an error when the passenger name is empty', () => {
    cy.contains('[data-cy=trip-row]', 'T100').find('[data-cy=book-button]').click();
    cy.get('[data-cy=confirm-booking]').click();
    cy.get('[data-cy=error-message]').should('be.visible').and('contain', 'passengerName');
    cy.get('[data-cy=booking-confirmation]').should('not.be.visible');
  });
});
