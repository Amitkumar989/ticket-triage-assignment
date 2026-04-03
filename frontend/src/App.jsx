import { useState } from 'react';
import TicketForm from './components/TicketForm';
import ResultPanel from './components/ResultPanel';
import TicketTable from './components/TicketTable';

export default function App() {
  const [result, setResult] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSuccess = (data) => {
    setResult(data);
    setRefreshKey((k) => k + 1); // trigger table refresh
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <span className="app-header__icon" role="img" aria-label="AI">🤖</span>
        <h1 className="app-header__title">AI Ticket Triage</h1>
        <p className="app-header__subtitle">
          Intelligent support ticket classification — automatically categorize, prioritize, and route tickets in real time.
        </p>
      </header>

      {/* Form + Result Grid */}
      <div className="main-grid">
        <TicketForm onSuccess={handleSuccess} />
        <ResultPanel result={result} />
      </div>

      {/* Ticket History Table */}
      <TicketTable refreshKey={refreshKey} />
    </div>
  );
}
