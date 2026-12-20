import React, { useEffect, useRef, useState } from 'react';
import useDesktop from '../bdrrmo/useOfficerDesktop';
import useThemeColor from '../../useThemeColor';
import useInboxScrollbar from '../bdrrmo/useInboxScrollbar';
import '../bdrrmo/officer.css';
import WorkspaceSidebar, { Icon } from '../../components/WorkspaceSidebar';
import WorkspaceHeader from '../../components/WorkspaceHeader';
import WorkspaceProfile from '../../components/WorkspaceProfile';
import WorkspaceAccountMenu from '../../components/WorkspaceAccountMenu';
import SignOutDialog from '../../components/SignOutDialog';
import MdrrmoHotlineLink from '../../components/MdrrmoHotlineLink';
import ReportDetails from '../flood-reports/ReportDetails';
import QueueSyncNotice from '../flood-reports/QueueSyncNotice';
import { RecentReports, ReportHistoryCard } from '../flood-reports/ReportCards';
import { pendingSync, reportStatuses } from '../flood-reports/reportData';

const desktopNavigation = [['home', 'Home'], ['reports', 'My Reports'], ['submit', 'Submit']];
const mobileNavigation = [...desktopNavigation, ['profile', 'Profile']];

function ReportHistory({ reports, onBack, selected, fromHome, onSelect, reporter, desktop }) {
  const results = useRef(null);
  const listScrollbar = useInboxScrollbar(desktop);
  const detailScrollbar = useInboxScrollbar(desktop);
  const [sort, setSort] = useState('newest');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const query = search.trim().toLowerCase();
  const backToHistory = selected && !fromHome;
  const backLabel = backToHistory ? 'Back to Report History' : 'Back to Home';
  const visibleReports = reports.filter((report) =>
    (!status || report.status === status) &&
    (desktop ? report.location : `${report.location} ${reporter.fullName}`).toLowerCase().includes(query));
  if (desktop) {
    visibleReports.sort((a, b) => (sort === 'oldest' ? 1 : -1) * ((a.submittedAt ?? 0) - (b.submittedAt ?? 0)));
  }
  const current = desktop ? visibleReports.find(report => report.id === selected?.id) ?? visibleReports[0] : null;

  useEffect(() => {
    if (desktop) results.current.scrollTop = 0;
  }, [desktop, query, status, sort]);

  useEffect(() => {
    if (desktop && selected) results.current.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' });
  }, [desktop, selected?.id]);

  const reportList = <div ref={results} className={desktop ? 'reporter-history-results officer-scrollbar' : 'reporter-history-results'}
    {...(desktop ? listScrollbar : {})}>
    <ul className="reporter-history-list" aria-label="My reports">
      {visibleReports.map(report => <li key={report.id}>
        <ReportHistoryCard report={report} onSelect={() => onSelect(report)} current={report.id === current?.id} />
      </li>)}
    </ul>
    <p className="reporter-history-count" role="status">
      {visibleReports.length ? `Showing ${visibleReports.length} of ${reports.length} ${reports.length === 1 ? 'report' : 'reports'}`
        : reports.length ? 'No reports match your search or filter.' : 'No reports yet.'}
    </p>
  </div>;

  const statusFilter = <select aria-label="Report status" value={status} onChange={event => {
    setStatus(event.target.value);
    if (desktop) onSelect(null);
  }}>
    <option value="">All Reports</option>
    {Object.keys(reportStatuses).map(value => <option key={value}>{value}</option>)}
  </select>;

  if (desktop) return <section className="officer-inbox officer-split-view reporter-history" aria-labelledby="report-history-title">
    <header className="reporter-history-header officer-inbox-header">
      <h1 id="report-history-title" tabIndex={-1}>My Reports</h1>
      <p>View your submitted and offline reports</p>
    </header>
    <div className="officer-inbox-body officer-split-body">
      <div className="officer-inbox-list-pane">
        <div className="reporter-history-controls officer-inbox-controls" role="group" aria-label="Search, filter, and sort reports">
          <label className="reporter-history-search field-focus-group">
            <Icon name="search" />
            <input type="search" aria-label="Search by location" placeholder="Search by location…" value={search}
              onChange={event => { setSearch(event.target.value); onSelect(null); }} />
          </label>
          {statusFilter}
          <select aria-label="Sort reports" value={sort} onChange={event => { setSort(event.target.value); onSelect(null); }}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>
        {reportList}
      </div>
      {current ? <section key={current.id} className="officer-review-panel" aria-labelledby="my-report-title">
        <header className="reporter-history-header officer-review-header">
          <div className="officer-review-heading">
            <h2 id="my-report-title">Report Details</h2>
            <p>Report #{current.id}</p>
          </div>
        </header>
        <div className="officer-review-scroll officer-scrollbar" tabIndex={0} {...detailScrollbar}>
          <ReportDetails report={current} photoInLocation />
        </div>
      </section> : <div className="officer-review-empty"><Icon name="reports" /><p>No reports to display.</p></div>}
    </div>
  </section>;

  return <section className="reporter-history" aria-labelledby="report-history-title">
    <header className={`reporter-history-header${selected ? '' : ' reporter-history-header-list'}`}>
      <div className="reporter-history-heading">
        <button className={`reporter-text-button reporter-history-back${backToHistory ? '' : ' reporter-back-home'}`}
          type="button" aria-label={backLabel} onClick={() => backToHistory ? onSelect(null) : onBack()}>
          <span className="reporter-back-icon" aria-hidden="true" />
          <span className="reporter-back-label">{backLabel}</span>
        </button>
        <div>
          <div className="workspace-title-row">
            <h1 id="report-history-title" tabIndex="-1">{selected ? 'Report Details' : 'Report History'}</h1>
          </div>
          <p>{selected ? `Report ID: ${selected.id}` : 'View your submitted and offline reports'}</p>
        </div>
      </div>
      {!selected && <div className="reporter-history-controls" role="group" aria-label="Filter reports">
        <label className="reporter-history-search field-focus-group">
          <Icon name="search" />
          <input type="search" aria-label="Search by location or reporter" placeholder="Search by location or reporter…"
            value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
        <label className="reporter-history-filter">
          <Icon name="filter" />
          {statusFilter}
        </label>
      </div>}
    </header>
    {selected ? (
      <ReportDetails key={selected.id} report={selected} />
    ) : reportList}
  </section>;
}

function ReporterHome({ reports, navigate, mobileCapture, onSelectReport, reporter }) {
  const submittedReports = reports.filter(({ status }) => status !== pendingSync);
  const stats = [
    ['Total Submitted', submittedReports.length, 'reports'],
    ['Accepted', reports.filter(({ status }) => status === 'Accepted').length, 'accepted'],
    ['Awaiting Review', reports.filter(({ status }) => status === 'Awaiting Review').length, 'waiting'],
    ['This Week', submittedReports.filter(({ submittedAt }) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      today.setDate(today.getDate() - (today.getDay() + 6) % 7);
      return submittedAt >= today.getTime();
    }).length, 'calendar'],
  ];
  return <>
    <WorkspaceHeader account={reporter} />
    <div className="reporter-home-body">
      <dl className="reporter-stats">
        {stats.map(([label, value, icon]) => <div className={`reporter-stat reporter-stat-${icon}`} key={label}>
          <div><dt>{label}</dt><dd>{value}</dd></div><Icon name={icon} />
        </div>)}
      </dl>
      <div className="reporter-home-columns">
        <button className="reporter-primary" type="button" onClick={() => navigate('submit')}>
          <Icon name={mobileCapture ? 'camera' : 'submit'} /> {mobileCapture ? 'Take Report Photo' : 'New Flood Report'}
        </button>
        <section className="reporter-card">
          <div className="reporter-card-heading">
            <h2>Recent Reports</h2>
            <button className="reporter-text-button reporter-view-all" type="button" onClick={() => navigate('reports')}>View All Reports</button>
          </div>
          <RecentReports reports={reports.slice(0, 5)} onSelect={onSelectReport} />
        </section>
        <aside className="reporter-hotline">
          <Icon name="alert" />
          <div><h2>Emergency Hotline</h2><p>Life-threatening situations: MDRRMO <MdrrmoHotlineLink /></p></div>
        </aside>
      </div>
    </div>
  </>;
}

export default function ReporterWorkspace({ onSignOut, renderReportForm, reporter, onReporterUpdated, reports, onSubmitReport, online, queueSync }) {
  const [screen, setScreen] = useState('home');
  const desktop = useDesktop();
  useThemeColor(desktop || screen === 'profile' ? null : screen === 'home' ? '#0644ba' : '#ffffff');
  const [selectedReport, setSelectedReport] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [photoError, setPhotoError] = useState('');
  const photoPicker = useRef(null);
  const signOutConfirmation = useRef(null);
  const mobileCapture = typeof navigator !== 'undefined' && (
    navigator.userAgentData?.mobile === true ||
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
  );

  function openPhotoPicker() {
    const input = photoPicker.current;
    input.value = '';
    input.click();
  }

  function choosePhoto(image) {
    if (!image) return;
    if (!image.type.startsWith('image/')) {
      setPhotoError('Choose an image for the report.');
      return;
    }
    setPhotoError('');
    setPhoto({ file: image, capturedAt: new Date().toISOString() });
  }

  function navigate(next) {
    setSelectedReport(null);
    if (next !== screen) {
      setPhoto(null);
      setPhotoError('');
      setScreen(next);
      window.scrollTo(0, 0);
    }
    if (next === 'submit' && mobileCapture) openPhotoPicker();
  }

  function selectReport(report) {
    const opening = screen !== 'reports';
    if (opening) navigate('reports');
    setSelectedReport(report ? { id: report.id, fromHome: screen === 'home' } : null);
    if (!opening && desktop) return;
    window.scrollTo(0, 0);
    window.requestAnimationFrame(() => document.getElementById('report-history-title')?.focus());
  }

  return <div className={`reporter-workspace field-reporter-workspace${screen === 'submit' ? ' reporter-workspace-submitting' : ''}`}>
    <input ref={photoPicker} type="file" accept="image/*" capture={mobileCapture ? 'environment' : undefined}
      hidden onChange={(event) => choosePhoto(event.target.files[0])} />
    <WorkspaceSidebar account={reporter} navigation={desktop ? desktopNavigation : mobileNavigation} screen={screen} navigate={navigate}
      accountMenu={desktop ? <WorkspaceAccountMenu account={reporter} screen={screen} onNavigate={navigate}
        onSignOut={() => signOutConfirmation.current.showModal()} /> : undefined}
      mobileSubmitLabel={mobileCapture ? 'Take Photo' : 'New Report'} />
    <main className={desktop && screen === 'reports' ? 'reporter-main my-reports-main' : 'reporter-main'}>
      <QueueSyncNotice {...queueSync} />
      {screen === 'home' && <ReporterHome reports={reports} navigate={navigate} mobileCapture={mobileCapture}
        onSelectReport={selectReport} reporter={reporter} />}
      {screen === 'reports' && <ReportHistory desktop={desktop} reports={reports} onBack={() => navigate('home')}
        selected={reports.find(({ id }) => id === selectedReport?.id)} fromHome={selectedReport?.fromHome} onSelect={selectReport}
        reporter={reporter} />}
      {screen === 'submit' && renderReportForm({
        onSubmitted: onSubmitReport, onBack: () => navigate('home'), photo, photoError, online,
        isPendingReport: (id) => reports.find((report) => report.id === id)?.status === pendingSync,
        onViewReport: (id) => selectReport(reports.find((report) => report.id === id)),
        mobileCapture, onChoosePhoto: openPhotoPicker, onDropPhoto: choosePhoto,
        onClearPhoto: () => { setPhoto(null); setPhotoError(''); },
      })}
      {screen === 'profile' && <div className="officer-profile-screen">
        {desktop && <header className="reporter-history-header officer-profile-header">
          <h1>Profile</h1>
        </header>}
        <WorkspaceProfile account={reporter} compact={desktop} fieldReporter mobileReporter={!desktop} avatarLetters={2}
          onSignOut={desktop ? undefined : onSignOut} onAccountUpdated={onReporterUpdated} />
      </div>}
    </main>
    {desktop && <SignOutDialog dialogRef={signOutConfirmation} onSignOut={onSignOut} />}
  </div>;
}
