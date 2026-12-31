const wait = (ms = 500) => cy.wait(ms);

const waitFor = ({ ms = 500 }) => cy.wait(ms);

const DELAY = 100;

it('waits', async () => {
  wait();
  waitFor({});
  cy.wait(DELAY);
  cy.get('a').click().click();
  cy.get('a').then((link) => link.click());
});
