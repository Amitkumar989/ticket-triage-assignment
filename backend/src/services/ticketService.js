const { analyzeTicket } = require('../analyzer/analyzer');
const Ticket = require('../models/Ticket');

/**
 * Runs the analyzer on a message and saves the result to MongoDB.
 * @param {string} message
 * @returns {Promise<Object>} The saved ticket document
 */
async function processTicket(message) {
  const analysis = analyzeTicket(message);

  const ticket = new Ticket({
    message,
    ...analysis,
  });

  const saved = await ticket.save();
  return saved;
}

/**
 * Returns the 20 most recent tickets, sorted by createdAt descending.
 * @returns {Promise<Object[]>}
 */
async function getRecentTickets() {
  return Ticket.find().sort({ createdAt: -1 }).limit(20);
}

module.exports = { processTicket, getRecentTickets };
