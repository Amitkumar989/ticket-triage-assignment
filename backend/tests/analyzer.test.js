const { analyzeTicket } = require('../src/analyzer/analyzer');

describe('analyzeTicket', () => {
  test('Billing message → category "Billing"', () => {
    const result = analyzeTicket('I was overcharged on my invoice and need a refund for the payment.');
    expect(result.category).toBe('Billing');
  });

  test('Technical message → category "Technical"', () => {
    const result = analyzeTicket('The app keeps crashing with a 500 error and the page is not working.');
    expect(result.category).toBe('Technical');
  });

  test('Account message → category "Account"', () => {
    const result = analyzeTicket('I cannot login to my account and my password reset is not sending.');
    expect(result.category).toBe('Account');
  });

  test('Feature Request message → category "Feature Request"', () => {
    const result = analyzeTicket('It would be great if you could add support for dark mode as an enhancement.');
    expect(result.category).toBe('Feature Request');
  });

  test('Urgency keyword → urgency true', () => {
    const result = analyzeTicket('This is urgent, the system is down and we are blocked.');
    expect(result.urgency).toBe(true);
  });

  test('No urgency keyword → urgency false', () => {
    const result = analyzeTicket('I have a suggestion for a new feature improvement.');
    expect(result.urgency).toBe(false);
  });

  test('Security message → priority P0 and securityEscalated true', () => {
    const result = analyzeTicket('We detected a breach and unauthorized access to our data, possible phishing attack.');
    expect(result.category).toBe('Security');
    expect(result.priority).toBe('P0');
    expect(result.securityEscalated).toBe(true);
    expect(result.urgency).toBe(true);
  });

  test('Empty-ish message → category "Other" and low confidence', () => {
    const result = analyzeTicket('hello');
    expect(result.category).toBe('Other');
    expect(result.confidence).toBeLessThanOrEqual(0.15);
  });

  test('Completely empty message → category "Other"', () => {
    const result = analyzeTicket('');
    expect(result.category).toBe('Other');
    expect(result.confidence).toBe(0);
  });

  test('Null/undefined message → category "Other"', () => {
    const result = analyzeTicket(null);
    expect(result.category).toBe('Other');
  });

  test('Confidence score is between 0 and 1', () => {
    const messages = [
      'I need a refund for the overcharged invoice payment billing subscription receipt cost plan charge',
      'bug error crash broken not working',
      'hello there',
      '',
      'urgent breach hack attack unauthorized suspicious vulnerability phishing malware stolen compromised',
    ];

    messages.forEach((msg) => {
      const result = analyzeTicket(msg);
      expect(result.confidence).toBeGreaterThanOrEqual(0);
      expect(result.confidence).toBeLessThanOrEqual(1);
    });
  });

  test('Priority is one of P0/P1/P2/P3', () => {
    const messages = [
      'There is an outage affecting all users',
      'The app is not working and keeps crashing',
      'I see a slow timeout error',
      'I suggest a feature improvement',
      'Hello world',
    ];

    messages.forEach((msg) => {
      const result = analyzeTicket(msg);
      expect(['P0', 'P1', 'P2', 'P3']).toContain(result.priority);
    });
  });

  test('Return object has all expected keys', () => {
    const result = analyzeTicket('test message');
    expect(result).toHaveProperty('category');
    expect(result).toHaveProperty('priority');
    expect(result).toHaveProperty('urgency');
    expect(result).toHaveProperty('keywords');
    expect(result).toHaveProperty('confidence');
    expect(result).toHaveProperty('securityEscalated');
  });

  test('Keywords array contains matched keywords', () => {
    const result = analyzeTicket('I need a refund because I was overcharged on the invoice.');
    expect(result.keywords).toContain('refund');
    expect(result.keywords).toContain('overcharged');
    expect(result.keywords).toContain('invoice');
  });

  test('Urgency boosts confidence by 0.15', () => {
    const withoutUrgency = analyzeTicket('I see a bug in the system');
    const withUrgency = analyzeTicket('I see a bug in the system urgent');
    // With urgency should be higher (up to 0.15 more)
    expect(withUrgency.confidence).toBeGreaterThan(withoutUrgency.confidence);
  });
});
