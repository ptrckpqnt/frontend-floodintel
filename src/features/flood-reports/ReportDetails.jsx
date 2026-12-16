import React, { useEffect, useId, useRef, useState } from 'react';
import { Icon } from '../../components/WorkspaceSidebar';
import { pendingSync, reportStatuses } from './reportData';
import { sampleFloodPhotoUrl } from './sampleFloodPhotos';

const fullReportDate = new Intl.DateTimeFormat('en-PH', {
  dateStyle: 'full', timeStyle: 'short',
});

function DetailField({ label, children }) {
  return <div><dt>{label}</dt><dd>{children ?? 'Not recorded'}</dd></div>;
}

function ReportPhotoPreview({ src, alt }) {
  const dialog = useRef(null);
  const titleId = useId();

  return <div className="reporter-photo-slot">
    <button type="button" className="reporter-photo-thumbnail" aria-label="View photo evidence" aria-haspopup="dialog"
      onClick={() => dialog.current.showModal()}>
      <img src={src} alt="" />
      <span><Icon name="search" /></span>
    </button>
    <dialog ref={dialog} className="reporter-photo-dialog" aria-labelledby={titleId}>
      <header>
        <h2 id={titleId}>Photo Evidence</h2>
        <button type="button" className="reporter-text-button reporter-photo-close" aria-label="Close photo"
          onClick={() => dialog.current.close()}><Icon name="close" /></button>
      </header>
      <img className="reporter-detail-photo" src={src} alt={alt} />
    </dialog>
  </div>;
}

export default function ReportDetails({ report, allowCall = false, showStatus = true, photoInLocation = false, showMapLink = true, onLocate }) {
  const reporter = report.reporter;
  const [photoUrl, setPhotoUrl] = useState('');
  const samplePhoto = !report.photo && report.isSample;
  const photoSource = samplePhoto ? sampleFloodPhotoUrl(report.id) : report.photo && photoUrl;
  const photoAlt = samplePhoto ? 'Illustrative flood photo for this sample report' : 'Submitted flood evidence';
  const coordinates = Number.isFinite(report.latitude) && Number.isFinite(report.longitude)
    ? `${report.latitude}, ${report.longitude}` : null;
  const status = reportStatuses[report.status];
  const submitted = report.submittedAt ? fullReportDate.format(report.submittedAt) : report.dateLabel;
  const yesNo = (value) => value == null ? null : value ? 'Yes' : 'No';

  useEffect(() => {
    if (!report.photo) return;
    const url = URL.createObjectURL(report.photo);
    setPhotoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [report.photo]);

  return <div className="reporter-detail-content">
    {showStatus && <section className="reporter-detail-status" data-tone={status?.tone}>
      {status && <Icon name={status.icon} />}
      <div><h2>Status: {report.status}</h2>
        {status && <p>{report.reviewNote || status.explanation}</p>}
        {report.isSample && <p>Sample incident and measurements.</p>}
      </div>
    </section>}
    <div className="reporter-detail-grid">
      {!photoInLocation && <section className="reporter-card reporter-detail-card">
        <h2>Photo Evidence</h2>
        {photoSource && <img className="reporter-detail-photo" src={photoSource} alt={photoAlt} />}
        {!photoSource && !report.photo && <p>No photo attached.</p>}
        {!showStatus && report.isSample && <p>Sample incident and measurements.</p>}
      </section>}
      <section className="reporter-card reporter-detail-card">
        <div className="reporter-card-heading">
          <h2><Icon name="pin" /> Location</h2>
          {showMapLink && coordinates && (onLocate
            ? <button type="button" className="reporter-map-link municipal-locate-button" onClick={onLocate}>View on map</button>
            : <a className="reporter-map-link" target="_blank" rel="noopener noreferrer"
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(coordinates)}`}>Open Maps</a>)}
        </div>
        <div className={photoInLocation && photoSource ? 'reporter-location-with-photo' : undefined}>
          <dl>
            <DetailField label="Primary Location">{report.location}</DetailField>
            <DetailField label="Specific Location / Landmark">{report.landmark || null}</DetailField>
            <DetailField label="Coordinates">{coordinates && <code>{coordinates}</code>}</DetailField>
          </dl>
          {photoInLocation && photoSource && <ReportPhotoPreview src={photoSource} alt={photoAlt} />}
        </div>
        {photoInLocation && !photoSource && !report.photo && <p>No photo attached.</p>}
      </section>
      <section className="reporter-card reporter-detail-card">
        <h2>Flood Information</h2>
        <dl className="reporter-flood-values">
          <DetailField label="Flood Level">{report.waterLevel}</DetailField>
          <DetailField label="Water Flow">{report.waterFlow}</DetailField>
          <DetailField label="Affected Families">{report.estimatedAffectedFamilies}</DetailField>
          <DetailField label="Description">{report.description}</DetailField>
        </dl>
      </section>
      <section className="reporter-card reporter-detail-card">
        <h2><Icon name="alert" /> Response Assessment</h2>
        <dl className="reporter-response-values">
          <DetailField label="Evacuation Needed">{yesNo(report.evacuationNeeded)}</DetailField>
          <DetailField label="Accessible by Boat">{yesNo(report.accessibleByRescueBoat)}</DetailField>
          <DetailField label="Vulnerable Residents">{report.vulnerableResidents}</DetailField>
        </dl>
      </section>
      <section className="reporter-card reporter-detail-card">
        <div className="reporter-card-heading">
          <h2><Icon name="profile" /> Reporter Information</h2>
          {allowCall && reporter.phone && <a className="reporter-map-link" href={`tel:${reporter.phone}`}>Call</a>}
        </div>
        <dl>
          <DetailField label="Name">{reporter.fullName}</DetailField>
          <DetailField label="Barangay">{reporter.barangay}</DetailField>
          <DetailField label="Registered Mobile Number">{reporter.phone}</DetailField>
        </dl>
      </section>
    </div>
    <footer className="reporter-card reporter-detail-date"><Icon name="calendar" /> {report.status === pendingSync ? 'Saved on' : 'Submitted on'} {submitted}</footer>
  </div>;
}
