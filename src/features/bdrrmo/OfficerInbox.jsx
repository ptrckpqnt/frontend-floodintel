import React, { useEffect, useRef, useState } from 'react';
import { Icon } from '../../components/WorkspaceSidebar';
import { ReportHistoryCard } from '../flood-reports/ReportCards';
import { pendingSync, reportStatuses } from '../flood-reports/reportData';
import OfficerReportReview from './OfficerReportReview';
import useInboxScrollbar from './useInboxScrollbar';
import useOfficerDesktop from './useOfficerDesktop';

export default function OfficerInbox({ reports, account, status, onStatusChange, selected, onSelect, onDecision, connection }) {
  const desktop = useOfficerDesktop();
  const listScrollbar = useInboxScrollbar(desktop);
  const [search, setSearch] = useState('');
  const sortKey = `floodintel.officerInboxSort.${account.id}`;
  const [sort, setSort] = useState(() => {
    try {
      return localStorage.getItem(sortKey) === 'oldest' ? 'oldest' : 'newest';
    } catch {
      return 'newest';
    }
  });
  const results = useRef(null);
  const searchField = useRef(null);
  const query = search.trim().toLowerCase();
  const visibleReports = reports
    .filter((report) => (!status || report.status === status) &&
      `${report.location} ${report.reporter.fullName}`.toLowerCase().includes(query))
    .sort((a, b) => sort === 'oldest'
      ? (a.submittedAt ?? 0) - (b.submittedAt ?? 0)
      : (b.submittedAt ?? 0) - (a.submittedAt ?? 0));
  const review = desktop ? visibleReports.find(({ id }) => id === selected?.id) ?? visibleReports[0] : selected;

  useEffect(() => {
    results.current.scrollTop = 0;
  }, [query, sort, status]);

  function changeSort(nextSort) {
    setSort(nextSort);
    onSelect(null);
    try {
      localStorage.setItem(sortKey, nextSort);
    } catch {
      // The preference remains available while the Inbox is open.
    }
  }

  function closeReview() {
    const selectedRow = results.current.querySelector('[aria-current="true"]');
    onSelect(null);
    requestAnimationFrame(() => {
      const target = selectedRow?.isConnected ? selectedRow : searchField.current;
      target?.focus();
    });
  }

  return <section className={`officer-inbox officer-split-view reporter-history${review ? ' officer-inbox-reviewing' : ''}`} aria-labelledby="officer-inbox-title">
    <header className="reporter-history-header officer-inbox-header">
      <div className="workspace-title-row">
        <h1 id="officer-inbox-title">Barangay Inbox</h1>
        {connection}
      </div>
      <p>Flood reports from Brgy. {account.barangay}</p>
    </header>
    <div className="officer-inbox-body officer-split-body">
      <div className="officer-inbox-list-pane">
        <div className="reporter-history-controls officer-inbox-controls" role="group" aria-label="Search, filter, and sort reports">
          <label className="reporter-history-search field-focus-group">
            <Icon name="search" />
            <input ref={searchField} type="search" aria-label="Search by location or reporter" placeholder="Search by location or reporter…"
              value={search} onChange={(event) => {
                setSearch(event.target.value);
                onSelect(null);
              }} />
          </label>
          <select aria-label="Report status" value={status} onChange={(event) => {
            onStatusChange(event.target.value);
            onSelect(null);
          }}>
            <option value="">All Reports</option>
            {Object.keys(reportStatuses).filter((value) => value !== pendingSync).map((value) => <option key={value}>{value}</option>)}
          </select>
          <select aria-label="Sort reports" value={sort} onChange={(event) => changeSort(event.target.value)}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>
        <div className="reporter-history-results officer-scrollbar" ref={results} {...listScrollbar}>
          <ul className="reporter-history-list" aria-label="Flood reports">
            {visibleReports.map((report) => <li key={report.id}>
              <ReportHistoryCard report={report} onSelect={() => onSelect(report)} current={report.id === review?.id} showReporter />
            </li>)}
          </ul>
          <p className="reporter-history-count" role="status">
            {visibleReports.length ? `Showing ${visibleReports.length} of ${reports.length} reports` : 'No reports match your search or filter.'}
          </p>
        </div>
      </div>
      {review ? <OfficerReportReview key={review.id} report={review} onBack={desktop ? undefined : closeReview}
        onDecision={onDecision} focusOnOpen={review.id === selected?.id} desktop={desktop} connection={desktop ? undefined : connection} />
        : <div className="officer-review-empty">
          <Icon name="reports" />
          <p>No reports to display.</p>
        </div>}
    </div>
  </section>;
}
