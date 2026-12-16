import React, { useRef, useState } from 'react';
import { Icon } from '../../components/WorkspaceSidebar';
import { summarizeReports } from './sitRepSummary';
import useInboxScrollbar from './useInboxScrollbar';
import useOfficerDesktop from './useOfficerDesktop';
import './sit-reps.css';

const dateFormat = new Intl.DateTimeFormat('en-PH', {
  dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Manila',
});

function SitRepHeader({ title, subtitle, onBack, onCreate, connection }) {
  return <header className="reporter-history-header sitrep-header">
    <div className="sitrep-heading">
      {onBack && <button type="button" className="reporter-text-button officer-review-back" aria-label="Back to Situation Reports" onClick={onBack}>
        <span className="reporter-back-icon" aria-hidden="true" />
      </button>}
      <div className="sitrep-title">
        <div className="workspace-title-row"><h1>{title}</h1>{connection}</div>
        <p>{subtitle}</p>
      </div>
    </div>
    {onCreate && <button type="button" className="reporter-primary" onClick={onCreate}><Icon name="submit" /> Create New SitRep</button>}
  </header>;
}

function SitRepDetails({ report, desktop = false, includedReports = [] }) {
  const scrollbar = useInboxScrollbar(desktop);

  return <article className={desktop ? 'officer-review-panel sitrep-detail-panel' : 'reporter-card sitrep-card'}
    id={desktop ? 'sitrep-detail-panel' : undefined} aria-labelledby={desktop ? 'sitrep-detail-title' : undefined}>
    <header className={desktop ? 'reporter-history-header officer-review-header' : 'reporter-card-heading'}>
      <h2 id={desktop ? 'sitrep-detail-title' : undefined}>SitRep #{report.reference}</h2>
      <span className="reporter-status" data-tone={report.queued ? 'waiting' : 'sent'}>{report.queued ? 'Pending sync' : 'Endorsed'}</span>
    </header>
    <div className={desktop ? 'officer-review-scroll officer-scrollbar sitrep-card sitrep-detail-content' : undefined} {...scrollbar}>
      <p className="sitrep-meta"><Icon name="calendar" /> {dateFormat.format(report.createdAt)}</p>
      <dl className="sitrep-metrics">
        <div><dt>Reports</dt><dd>{report.reportCount}</dd></div>
        <div><dt>{desktop ? 'Affected families' : 'Families'}</dt><dd>{report.families}</dd></div>
        {desktop ? <div><dt>Worst flood level</dt><dd>{report.worstLevel || 'Not recorded'}</dd></div>
          : <div><dt>Status</dt><dd>{report.queued ? 'Saved offline' : 'Endorsed in demo'}</dd></div>}
      </dl>
      {!desktop && <p className="sitrep-meta"><Icon name="inbox" /> Worst level <strong>{report.worstLevel}</strong></p>}
      {report.evacuationNeeded && <p className="sitrep-meta sitrep-flag"><Icon name="alert" /> Evacuation needed</p>}
      {report.evacuationStatus && <p className="sitrep-meta">Evacuation status <strong>{report.evacuationStatus}</strong></p>}
      {desktop && report.vulnerableResidents && <p className="sitrep-meta sitrep-flag"><Icon name="alert" /> Vulnerable residents reported</p>}
      <div className="sitrep-narrative"><small>Officer’s Narrative</small><div>{report.narrative}</div></div>
      <p className="sitrep-meta sitrep-byline"><Icon name="pin" /> Brgy. {report.barangay} · {report.author}</p>
      {includedReports.length > 0 && <section className="sitrep-included">
        <h3>Included Flood Reports</h3>
        <ul>
          {includedReports.map((entry) => <li key={entry.id}>
            <strong>{entry.location}</strong>
            <small>{[entry.waterLevel, entry.reporter.fullName, entry.dateLabel].filter(Boolean).join(' · ')}</small>
          </li>)}
        </ul>
      </section>}
    </div>
  </article>;
}

export function SitRepList({ sitReps, reports, barangay, onCreate, message, connection }) {
  const desktop = useOfficerDesktop();
  const scrollbar = useInboxScrollbar(desktop);
  const [selectedId, setSelectedId] = useState(null);
  const selected = sitReps.find(({ id }) => id === selectedId) ?? sitReps[0];

  return <section className="officer-split-view" aria-label="Situation Reports">
    <SitRepHeader title="Situation Reports" subtitle={`Queued and endorsed SitReps · Brgy. ${barangay}`}
      onCreate={onCreate} connection={connection} />
    {desktop && selected ? <div className="officer-split-body">
      <div className="sitrep-list-scroll officer-scrollbar" {...scrollbar}>
        {message && <p className="sitrep-message" role="status">{message}</p>}
        <ul className="reporter-history-list sitrep-rows" aria-label="Endorsed situation reports">
          {sitReps.map((report) => <li key={report.id}>
            <button type="button" className="reporter-history-row sitrep-row" aria-controls="sitrep-detail-panel"
              aria-current={report.id === selected.id || undefined} onClick={() => setSelectedId(report.id)}>
              <span className="sitrep-row-text">
                <strong>SitRep #{report.reference}</strong>
                <small>{dateFormat.format(report.createdAt)}</small>
                <small>{report.reportCount} {report.reportCount === 1 ? 'report' : 'reports'} · {report.families} affected {report.families === 1 ? 'family' : 'families'}</small>
                {report.queued && <small>Pending sync</small>}
                {report.evacuationNeeded && <small className="sitrep-row-alert">Evacuation needed</small>}
              </span>
              <Icon name="chevron" />
            </button>
          </li>)}
        </ul>
      </div>
      <SitRepDetails key={selected.id} report={selected} desktop
        includedReports={reports.filter(({ id }) => selected.reportIds?.includes(id))} />
    </div> : <div className="reporter-home-body">
      {message && <p className="sitrep-message" role="status">{message}</p>}
      {selected ? <div className="sitrep-list">
        {sitReps.map((report) => <SitRepDetails key={report.id} report={report} />)}
      </div> : <p>No situation reports yet.</p>}
    </div>}
  </section>;
}

export function NewSitRep({ reports, account, onBack, onEndorse, connection, online }) {
  const [selectedIds, setSelectedIds] = useState(() => reports.slice(0, 1).map(({ id }) => id));
  const [familyOverride, setFamilyOverride] = useState('');
  const [evacuationStatus, setEvacuationStatus] = useState('');
  const [narrative, setNarrative] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const submissionId = useRef(null);
  const selected = reports.filter(({ id }) => selectedIds.includes(id));
  const summary = summarizeReports(selected);
  const families = familyOverride === '' ? summary.families : Number(familyOverride);
  const narrativeLength = narrative.trim().length;

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    if (!selected.length || narrativeLength < 20 || !Number.isSafeInteger(families) || families < 0) {
      setError('Select at least one report, enter a valid family total, and write a narrative of at least 20 characters.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      submissionId.current ??= crypto.randomUUID();
      await onEndorse(submissionId.current, selected.map(({ id }) => id), {
        ...summary, families, evacuationStatus: evacuationStatus.trim(), narrative: narrative.trim(),
      });
    } catch (failure) {
      setError(failure.message);
      setSaving(false);
    }
  }

  return <>
    <SitRepHeader title="New Situation Report" subtitle={`Brgy. ${account.barangay}`} onBack={onBack} connection={connection} />
    <form className="reporter-home-body sitrep-form" onSubmit={submit}>
      <section className="reporter-card sitrep-picker">
        <h2><Icon name="reports" /> Step 1 — Select Reports to Include</h2>
        <p role="status">{selected.length} of {reports.length} accepted reports selected</p>
        {!reports.length && <p>Accept a report in the Inbox before creating a SitRep.</p>}
        <ul className="sitrep-options">
          {reports.map((report) => <li key={report.id} data-selected={selectedIds.includes(report.id)}>
            <div className="sitrep-option">
              <label>
                <input type="checkbox" checked={selectedIds.includes(report.id)}
                  onChange={(event) => {
                    const checked = event.target.checked;
                    setSelectedIds((current) => checked ? [...current, report.id] : current.filter((id) => id !== report.id));
                  }} />
                <span><strong>{report.location}</strong><small>{report.waterLevel} · {report.reporter.fullName}</small></span>
              </label>
            </div>
            <details>
              <summary aria-label={`Details for ${report.location}`}><Icon name="chevron" /></summary>
              <div>Flow: {report.waterFlow ?? 'Not recorded'}</div>
              <div>Families: {report.estimatedAffectedFamilies ?? 'Not recorded'}</div>
              <div>Evacuation: {report.evacuationNeeded ? 'Yes' : 'No'}</div>
              {report.description && <div>{report.description}</div>}
            </details>
          </li>)}
        </ul>
      </section>
      <section className="reporter-card sitrep-summary">
        <h2><Icon name="inbox" /> Step 2 — Consolidated Summary</h2>
        <p>Calculated from selected reports. Edit the family total if needed.</p>
        <dl className="sitrep-metrics">
          <div><dt>Reports Included</dt><dd>{summary.reportCount}</dd></div>
          <div><dt>Worst Flood Level</dt><dd>{summary.worstLevel || 'None selected'}</dd></div>
        </dl>
        <label htmlFor="sitrep-families">Total Affected Families</label>
        <input id="sitrep-families" type="number" min="0" step="1" value={familyOverride}
          placeholder={`${summary.families} (auto-calculated)`} onChange={(event) => setFamilyOverride(event.target.value)} />
        <label htmlFor="sitrep-evacuation">Evacuation Status</label>
        <input id="sitrep-evacuation" value={evacuationStatus} onChange={(event) => setEvacuationStatus(event.target.value)}
          placeholder="e.g., Waiting for response" />
        <div className="sitrep-flags">
          {summary.evacuationNeeded && <span>Evacuation Needed</span>}
          {summary.vulnerableResidents && <span>Vulnerable Residents</span>}
        </div>
      </section>
      <section className="reporter-card sitrep-compose">
        <h2><Icon name="pin" /> Step 3 — Officer’s Narrative</h2>
        <p>Describe the overall situation for the MDRRMO command center.</p>
        <textarea id="sitrep-narrative" aria-label="Officer’s narrative" aria-describedby="sitrep-narrative-count" rows={6}
          value={narrative} onChange={(event) => setNarrative(event.target.value)}
          placeholder="Describe the flooded areas, changes in conditions, and immediate response needs." required minLength={20} />
        <small id="sitrep-narrative-count">{narrativeLength} characters (min. 20)</small>
        <div className="sitrep-preview">
          <h3>SitRep Preview</h3>
          <p>From: {account.fullName} · {account.role}, Brgy. {account.barangay}</p>
          <p>Reports: {summary.reportCount} included</p>
          <p>Families: {families} affected</p>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="reporter-primary sitrep-endorse" disabled={!selected.length || saving}>
          <Icon name="send" /> {saving ? 'Saving…' : online ? 'Endorse to MDRRMO' : 'Queue endorsement'}
        </button>
        <small>{online ? 'Demo only. Endorsements are saved in this browser.' : 'Saved on this device and endorsed in the demo when you reconnect.'}</small>
      </section>
    </form>
  </>;
}
