// UI test: the home page lists trips and can filter them.
describe('Trip list (UI)', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('shows all 5 trips', () => {
    cy.get('[data-cy=trip-row]').should('have.length', 5);
  });

  it('filters trips by departure station', () => {
    cy.get('[data-cy=from-filter]').type('Amsterdam');
    cy.get('[data-cy=search-button]').click();
    cy.get('[data-cy=trip-row]').should('have.length', 2);
    cy.get('[data-cy=trip-row]').each((row) => {
      expect(row.text()).to.contain('Amsterdam →');
    });
  });
});
