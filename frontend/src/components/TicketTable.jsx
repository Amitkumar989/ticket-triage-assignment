import { useEffect, useState } from 'react';

const API_URL = 'http://localhost:8000';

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

export default function TicketTable({ refreshKey }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTickets = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/tickets`);
      if (!res.ok) throw new Error('Failed to fetch tickets');
      const data = await res.json();
      setTickets(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [refreshKey]);

  const truncate = (str, len = 60) =>
    str && str.length > len ? str.slice(0, len) + '…' : str;

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="card" id="ticket-table-section">
      <h2 className="card__title">
        <span className="card__title-icon">📋</span>
        Recent Tickets
      </h2>

      {error && (
        <div className="ticket-form__error" role="alert">
          ⚠️ {error}
        </div>
      )}

      {loading ? (
        <div className="ticket-table-wrapper">
          {[...Array(5)].map((_, i) => (
            <div className="skeleton-row" key={i}>
              <div className="skeleton skeleton-cell" />
              <div className="skeleton skeleton-cell" />
              <div className="skeleton skeleton-cell" />
              <div className="skeleton skeleton-cell" />
              <div className="skeleton skeleton-cell" />
              <div className="skeleton skeleton-cell" />
            </div>
          ))}
        </div>
      ) : tickets.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon">📭</div>
          <div className="empty-state__text">No tickets yet</div>
          <div className="empty-state__subtext">Submit a ticket above to get started</div>
        </div>
      ) : (
        <div className="ticket-table-wrapper">
          <table className="ticket-table" id="tickets-table">
            <thead>
              <tr>
                <th>Message</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Urgency</th>
                <th>Confidence</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t._id}>
                  <td className="ticket-table__message" title={t.message}>
                    {truncate(t.message)}
                  </td>
                  <td>
                    <span className={`badge ${CATEGORY_BADGE_MAP[t.category] || 'badge--other'}`}>
                      {t.category}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${PRIORITY_BADGE_MAP[t.priority] || 'badge--p2'}`}>
                      {t.priority}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${t.urgency ? 'badge--urgent' : 'badge--not-urgent'}`}>
                      {t.urgency ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td>
                    {Math.round((t.confidence || 0) * 100)}%
                  </td>
                  <td className="ticket-table__date">
                    {formatDate(t.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
