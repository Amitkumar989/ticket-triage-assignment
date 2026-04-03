const express = require('express');
const router = express.Router();
const { analyzeTicket, getTickets } = require('../controllers/ticketController');

router.post('/analyze', analyzeTicket);
router.get('/', getTickets);

module.exports = router;
