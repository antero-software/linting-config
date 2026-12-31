describe('flow', () => {
  it('waits', () => {
    cy.wait(500);
    before(() => Cypress.log({}));
    jest.fn();
  });
});
