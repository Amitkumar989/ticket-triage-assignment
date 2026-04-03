import { useState } from 'react';

const API_URL = 'http://localhost:8000';

export default function TicketForm({ onSuccess }) {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const charCount = message.length;
  const charClass =
    charCount > 5000
      ? 'ticket-form__char-count ticket-form__char-count--error'
      : charCount > 4500
        ? 'ticket-form__char-count ticket-form__char-count--warn'
        : 'ticket-form__char-count';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmed = message.trim();
    if (!trimmed) {
      setError('Please enter a ticket message.');
      return;
    }
    if (trimmed.length > 5000) {
      setError('Message must not exceed 5000 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/tickets/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Server error (${res.status})`);
      }

      const result = await res.json();
      setMessage('');
      onSuccess(result);
    } catch (err) {
      setError(err.message || 'Failed to analyze ticket. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2 className="card__title">
        <span className="card__title-icon">📝</span>
        Submit Ticket
      </h2>

      <form onSubmit={handleSubmit}>
        <textarea
          id="ticket-message-input"
          className="ticket-form__textarea"
          placeholder="Describe your issue..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          disabled={loading}
          maxLength={5100}
        />

        <div className={charClass}>
          {charCount.toLocaleString()} / 5,000
        </div>

        <button
          id="ticket-submit-btn"
          type="submit"
          className="ticket-form__submit"
          disabled={loading || !message.trim()}
        >
          {loading ? (
            <>
              <span className="spinner" />
              Analyzing...
            </>
          ) : (
            '🔍  Analyze Ticket'
          )}
        </button>

        {error && (
          <div className="ticket-form__error" role="alert" id="ticket-form-error">
            ⚠️ {error}
          </div>
        )}
      </form>
    </div>
  );
}
