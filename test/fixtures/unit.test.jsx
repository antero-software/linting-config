describe('plain js test', () => {
  xit('is skipped', () => {
    expect(true);
    jest.fn();
    cy.visit('/');
  });
});
