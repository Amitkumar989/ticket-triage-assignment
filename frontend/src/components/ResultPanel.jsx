const CATEGORY_BADGE_MAP = {
  Billing: 'badge--billing',
  Technical: 'badge--technical',
  Account: 'badge--account',
  'Feature Request': 'badge--feature-request',
  Security: 'badge--security',
  Other: 'badge--other',
};

const PRIORITY_BADGE_MAP = {
  P0: 'badge--p0',
  P1: 'badge--p1',
  P2: 'badge--p2',
  P3: 'badge--p3',
};

export default function ResultPanel({ result }) {
  if (!result) return null;

  const { category, priority, urgency, confidence, keywords, securityEscalated } = result;
  const confidencePercent = Math.round((confidence || 0) * 100);

  return (
    <div className="card result-panel" id="result-panel">
      <h2 className="card__title">
        <span className="card__title-icon">📊</span>
        Analysis Result
      </h2>

      {securityEscalated && (
        <div className="result-panel__security-banner" id="security-banner" role="alert">
          🚨 Security Escalation — This ticket has been flagged as P0 critical and requires immediate human review.
        </div>
      )}

      <div className="result-panel__grid">
        {/* Category */}
        <div className="result-panel__item" id="result-category">
          <div className="result-panel__label">Category</div>
          <div className="result-panel__value">
            <span className={`badge ${CATEGORY_BADGE_MAP[category] || 'badge--other'}`}>
              {category}
            </span>
          </div>
        </div>

        {/* Priority */}
        <div className="result-panel__item" id="result-priority">
          <div className="result-panel__label">Priority</div>
          <div className="result-panel__value">
            <span className={`badge ${PRIORITY_BADGE_MAP[priority] || 'badge--p2'}`}>
              {priority}
            </span>
          </div>
        </div>

        {/* Urgency */}
        <div className="result-panel__item" id="result-urgency">
          <div className="result-panel__label">Urgency</div>
          <div className="result-panel__value">
            <span className={`badge ${urgency ? 'badge--urgent' : 'badge--not-urgent'}`}>
              {urgency ? '🔴 Yes' : '🟢 No'}
            </span>
          </div>
        </div>

        {/* Confidence */}
        <div className="result-panel__item" id="result-confidence">
          <div className="result-panel__label">Confidence</div>
          <div className="confidence-bar">
            <div className="confidence-bar__track">
              <div
                className="confidence-bar__fill"
                style={{ width: `${confidencePercent}%` }}
              />
            </div>
            <span className="confidence-bar__value">{confidencePercent}%</span>
          </div>
        </div>

        {/* Keywords */}
        <div className="result-panel__item result-panel__keywords" id="result-keywords">
          <div className="result-panel__label">Matched Keywords</div>
          <div className="result-panel__keyword-list">
            {keywords && keywords.length > 0 ? (
              keywords.map((kw, i) => (
                <span key={i} className="keyword-chip">
                  {kw}
                </span>
              ))
            ) : (
              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                No keywords matched
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
