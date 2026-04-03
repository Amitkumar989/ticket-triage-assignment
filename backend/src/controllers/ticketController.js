const { processTicket, getRecentTickets } = require('../services/ticketService');

/**
 * POST /tickets/analyze
 * Validates input and returns classification result.
 */
async function analyzeTicket(req, res, next) {
  try {
    const { message } = req.body;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({ error: 'Message is required and cannot be empty.' });
    }

    if (message.length > 5000) {
      return res.status(400).json({ error: 'Message must not exceed 5000 characters.' });
    }

    const result = await processTicket(message.trim());
    return res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /tickets
 * Returns recent tickets.
 */
async function getTickets(req, res, next) {
  try {
    const tickets = await getRecentTickets();
    return res.status(200).json(tickets);
  } catch (err) {
    next(err);
  }
}

module.exports = { analyzeTicket, getTickets };
