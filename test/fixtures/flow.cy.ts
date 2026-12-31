describe('flow', () => {
  it('waits', async () => {
    const button = cy.get('button');
    cy.wait(500);
    button.click().should('be.visible').click();
  });
});
