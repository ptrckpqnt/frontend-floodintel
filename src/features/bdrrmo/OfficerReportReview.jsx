import React, { useEffect, useRef, useState } from 'react';
import ReportDetails from '../flood-reports/ReportDetails';
import { ReportStatus } from '../flood-reports/ReportCards';
import useInboxScrollbar from './useInboxScrollbar';

export default function OfficerReportReview({ report, onBack, onDecision, focusOnOpen, desktop, connection }) {
  const reviewScrollbar = useInboxScrollbar(desktop);
  const [note, setNote] = useState('');
  const [error, setError] = useState(false);
  const noteField = useRef(null);
  const heading = useRef(null);
  const scrollContent = useRef(null);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState('');

  useEffect(() => {
    scrollContent.current.scrollTop = 0;
    if (focusOnOpen) {
      window.scrollTo(0, 0);
      heading.current.focus({ preventScroll: true });
    }
  }, [focusOnOpen, report.status]);

  async function decide(status) {
    if (saving) return;
    if (status === 'Needs Correction' && !note.trim()) {
      setError(true);
      noteField.current.focus();
      return;
    }
    setSaving(true);
    setFailure('');
    try {
      await onDecision(report.id, status, note.trim());
    } catch (cause) {
      setFailure(cause.message);
    } finally {
      setSaving(false);
    }
  }

  return <section className="officer-review-panel" aria-labelledby="officer-review-title">
    <header className="reporter-history-header officer-review-header">
      {onBack && <button type="button" className="reporter-text-button officer-review-back" onClick={onBack} aria-label="Back to Barangay Inbox">
        <span className="reporter-back-icon" aria-hidden="true" />
      </button>}
      <div className="officer-review-heading">
        <div className="workspace-title-row">
          <h2 id="officer-review-title" ref={heading} tabIndex={-1}>Report Details</h2>
          {connection}
        </div>
        <p>Report #{report.id}</p>
      </div>
      <ReportStatus status={report.status} />
    </header>
    <div className="officer-review-scroll officer-scrollbar" ref={scrollContent} {...reviewScrollbar}>
      <ReportDetails report={report} allowCall showStatus={false} photoInLocation />
      {(report.reviewNote || report.status === 'Awaiting Review' || failure) && <div className="reporter-home-body officer-review-actions">
        {report.reviewNote && <section className="reporter-card officer-review-note">
          <h2>Note to Reporter</h2>
          <p>{report.reviewNote}</p>
        </section>}
        {report.status === 'Awaiting Review' && <section className="reporter-card officer-decision">
          <h2>Your Decision</h2>
          <p>Accept if the report is ready for a SitRep, or return it with a note to the reporter.</p>
          <label htmlFor="officer-review-note">Note to Reporter <small>(required if returning)</small></label>
          <textarea id="officer-review-note" ref={noteField} rows={3} value={note}
            aria-invalid={error || undefined} aria-describedby={error ? 'officer-review-error' : undefined}
            placeholder="Add a note for the reporter"
            onChange={(event) => { setNote(event.target.value); setError(false); }} />
          {error && <p className="error" id="officer-review-error" role="alert">Add a note before returning this report.</p>}
          <div className="officer-decision-actions">
            <button type="button" className="officer-return" disabled={saving} onClick={() => decide('Needs Correction')}>Return</button>
            <button type="button" className="officer-accept" disabled={saving} onClick={() => decide('Accepted')}>Accept</button>
          </div>
        </section>}
        {failure && <p className="error" role="alert">{failure}</p>}
      </div>}
    </div>
  </section>;
}
