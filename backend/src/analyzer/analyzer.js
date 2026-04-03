const keywordsConfig = require('../config/keywords.json');

/**
 * Analyzes a support ticket message and returns classification results.
 * Pure function — no DB calls, no Express imports.
 *
 * @param {string} message - The ticket message to analyze
 * @returns {{ category: string, priority: string, urgency: boolean, keywords: string[], confidence: number, securityEscalated: boolean }}
 */
function analyzeTicket(message) {
  const lowerMessage = (message || '').toLowerCase();
  const tokens = lowerMessage.split(/\s+/).filter(Boolean);

  // --- Category matching ---
  const categoryScores = {};
  const categoryMatchedKeywords = {};

  for (const [category, keywords] of Object.entries(keywordsConfig.categories)) {
    categoryScores[category] = 0;
    categoryMatchedKeywords[category] = [];

    for (const keyword of keywords) {
      if (lowerMessage.includes(keyword)) {
        categoryScores[category]++;
        categoryMatchedKeywords[category].push(keyword);
      }
    }
  }

  // Find the category with the most keyword hits
  let bestCategory = 'Other';
  let bestScore = 0;
  let matchedKeywords = [];

  for (const [category, score] of Object.entries(categoryScores)) {
    if (score > bestScore) {
      bestScore = score;
      bestCategory = category;
      matchedKeywords = categoryMatchedKeywords[category];
    }
  }

  // --- Urgency detection ---
  let urgency = false;
  for (const keyword of keywordsConfig.urgency_keywords) {
    if (lowerMessage.includes(keyword)) {
      urgency = true;
      break;
    }
  }

  // --- Priority assignment ---
  let priority = 'P2'; // default
  let priorityAssigned = false;

  for (const level of ['P0', 'P1', 'P2', 'P3']) {
    if (priorityAssigned) break;
    for (const signal of keywordsConfig.priority_signals[level]) {
      if (lowerMessage.includes(signal)) {
        priority = level;
        priorityAssigned = true;
        break;
      }
    }
  }

  // --- Security escalation custom rule ---
  let securityEscalated = false;
  if (bestCategory === 'Security') {
    priority = 'P0';
    urgency = true;
    securityEscalated = true;
  }

  // --- Confidence score ---
  const totalCategoryKeywords = bestCategory !== 'Other'
    ? keywordsConfig.categories[bestCategory].length
    : 1;

  let confidence = Math.min(
    matchedKeywords.length / Math.max(totalCategoryKeywords * 0.4, 1),
    1.0
  );

  if (urgency) {
    confidence = Math.min(confidence + 0.15, 1.0);
  }

  // Round to 2 decimal places for cleanliness
  confidence = Math.round(confidence * 100) / 100;

  return {
    category: bestCategory,
    priority,
    urgency,
    keywords: matchedKeywords,
    confidence,
    securityEscalated,
  };
}

module.exports = { analyzeTicket };
