import React, { useRef, useState } from 'react';
import PasswordInput from './PasswordInput';
import { Icon } from './WorkspaceSidebar';
import { updateAccountProfile } from '../features/auth/authService';

export default function EditAccountProfile({ account, onSaved, onCancel, fieldReporter = false, page = false }) {
  const [changingPassword, setChangingPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const errorMessage = useRef(null);

  async function save(event) {
    event.preventDefault();
    if (saving) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setSaving(true);
    setError('');
    try {
      onSaved(await updateAccountProfile(account.id, values));
    } catch (cause) {
      setError(cause.message);
      requestAnimationFrame(() => errorMessage.current?.focus());
    } finally {
      setSaving(false);
    }
  }

  return <form className={page ? 'reporter-edit-form profile-edit-page' : 'reporter-edit-form'} onSubmit={save} aria-busy={saving}
    onKeyDown={(event) => { if (saving && event.key === 'Escape') event.preventDefault(); }}>
    {page ? <header>
      <button type="button" aria-label="Back to Profile" disabled={saving} onClick={onCancel}><Icon name="back" /></button>
      <h1 id="reporter-edit-title" tabIndex={-1} autoFocus>Edit Profile</h1>
    </header> : <h2 id="reporter-edit-title">Edit Profile</h2>}
    <div className="profile-edit-fields">
    <fieldset disabled={saving}>
      {page && <legend>Personal Information</legend>}
      <div>
        <label htmlFor="reporter-edit-name">Full Name</label>
        <input id="reporter-edit-name" name="fullName" autoComplete="name" defaultValue={account.fullName} required />
      </div>
      <div>
        <label htmlFor="reporter-edit-email">{fieldReporter ? 'Email Address' : 'Registered Email'}</label>
        <input id="reporter-edit-email" name="email" type="email" autoComplete="email" defaultValue={account.email} required />
      </div>
      <div>
        <label htmlFor="reporter-edit-phone">{fieldReporter ? 'Mobile Number' : 'Registered Mobile Number'}</label>
        <input id="reporter-edit-phone" name="phone" type="tel" autoComplete="tel" defaultValue={account.phone} required />
      </div>
    </fieldset>
    {fieldReporter && <button type="button" className="profile-password-toggle" disabled={saving}
      aria-expanded={changingPassword} onClick={() => setChangingPassword(open => !open)}>
      Change Password <Icon name="chevron" />
    </button>}
    {(!fieldReporter || changingPassword) && <fieldset disabled={saving} className="reporter-edit-password" aria-label="Change Password">
      {!fieldReporter && <legend>Change Password</legend>}
      <p>Leave these fields blank to keep your current password.</p>
      <div>
        <label htmlFor="reporter-edit-current">Current Password</label>
        <PasswordInput id="reporter-edit-current" name="currentPassword" autoComplete="current-password" />
      </div>
      <div>
        <label htmlFor="reporter-edit-new">New Password</label>
        <PasswordInput id="reporter-edit-new" name="newPassword" autoComplete="new-password" minLength={6} />
      </div>
      <div>
        <label htmlFor="reporter-edit-confirm">Confirm New Password</label>
        <PasswordInput id="reporter-edit-confirm" name="confirmPassword" autoComplete="new-password" />
      </div>
    </fieldset>}
    {error && <p className="error summary" role="alert" tabIndex="-1" ref={errorMessage}>{error}</p>}
    </div>
    <div className="reporter-edit-actions">
      {!page && <button className="secondary" type="button" disabled={saving} onClick={onCancel}>Cancel</button>}
      <button className="reporter-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</button>
    </div>
  </form>;
}
