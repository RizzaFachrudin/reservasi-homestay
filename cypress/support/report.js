import './e2e';

// Use this support file only for runs that collect evidence for the report.
afterEach(function () {
  if (this.currentTest?.state === 'passed') {
    const title = this.currentTest.title
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .slice(0, 160);
    cy.screenshot(`PASS--${title}`, { capture: 'runner', overwrite: true });
  }
});

after(() => {
  cy.screenshot('SUMMARY', { capture: 'runner', overwrite: true });
});
