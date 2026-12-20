import React, { useRef, useState } from 'react';
import AccountAvatar from './AccountAvatar';
import useThemeColor from '../useThemeColor';
import EditAccountProfile from './EditAccountProfile';
import SignOutDialog from './SignOutDialog';
import { Icon } from './WorkspaceSidebar';

export default function WorkspaceProfile({ account, onSignOut, onAccountUpdated, avatarLetters, assignmentLabel = 'Barangay Assignment', compact = false, readOnly = false, fieldReporter = false, mobileReporter = false }) {
  const [editingPage, setEditingPage] = useState(false);
  useThemeColor(mobileReporter ? (editingPage ? '#ffffff' : '#0644ba') : null);
  const editButton = useRef(null);
  const confirmation = useRef(null);
  const editDialog = useRef(null);
  const [editVersion, setEditVersion] = useState(0);
  const [saved, setSaved] = useState(false);

  function openEditor() {
    setSaved(false);
    if (mobileReporter) {
      setEditingPage(true);
      window.scrollTo(0, 0);
      return;
    }
    editDialog.current.showModal();
  }

  function returnToProfile() {
    setEditingPage(false);
    window.scrollTo(0, 0);
    requestAnimationFrame(() => editButton.current?.focus({ preventScroll: true }));
  }

  function saveProfile(nextAccount) {
    onAccountUpdated(nextAccount);
    if (editingPage) returnToProfile();
    else editDialog.current.close();
    setSaved(true);
  }

  if (editingPage) return <EditAccountProfile account={account} onSaved={saveProfile}
    onCancel={returnToProfile} fieldReporter page />;

  return <section className={`reporter-inner reporter-profile${compact ? ' workspace-profile-compact' : ''}`} aria-label={`${account.role} profile`}>
    <div className="reporter-profile-identity">
      <div className="reporter-profile-heading">
        <AccountAvatar account={account} className="reporter-profile-avatar" letters={avatarLetters} />
        {mobileReporter ? <>
          <div className="reporter-profile-summary">
            <h1>{account.fullName}</h1>
            <p>{account.role} · {account.barangay}</p>
          </div>
          {!readOnly && <button type="button" ref={editButton} className="reporter-profile-pencil" aria-label="Edit Profile"
            onClick={openEditor}><Icon name="edit" /></button>}
        </> : <h1>{account.fullName}</h1>}
      </div>
      <div className="reporter-profile-actions">
        {!readOnly && !mobileReporter && <button className="secondary reporter-edit-profile-button" type="button" onClick={openEditor}>Edit Profile</button>}
        {onSignOut && <button className="reporter-profile-logout" type="button" onClick={() => confirmation.current.showModal()}>
          {mobileReporter ? <><Icon name="logout" /> Sign Out</> : 'Log Out'}
        </button>}
      </div>
    </div>
    {saved && <p className="reporter-profile-saved" role="status">Profile updated.</p>}
    <section className="reporter-card reporter-profile-card" aria-labelledby="profile-professional-heading">
      <h2 id="profile-professional-heading">Professional Information</h2>
      <dl className="reporter-profile-fields">
        <div><Icon name="pin" /><div><dt>{assignmentLabel}</dt><dd>{account.barangay}</dd></div></div>
        <div><Icon name="profile" /><div><dt>Role</dt><dd>{account.role}</dd></div></div>
      </dl>
    </section>
    <section className="reporter-card reporter-profile-card" aria-labelledby="profile-account-heading">
      <h2 id="profile-account-heading">Account Information</h2>
      <dl className="reporter-profile-fields">
        <div><Icon name="phone" /><div><dt>{mobileReporter ? 'Mobile Number' : 'Registered Mobile Number'}</dt><dd>{account.phone}</dd></div></div>
        <div><Icon name="mail" /><div><dt>{mobileReporter ? 'Email Address' : 'Registered Email'}</dt><dd>{account.email}</dd></div></div>
      </dl>
    </section>
    {onSignOut && <SignOutDialog dialogRef={confirmation} onSignOut={onSignOut} />}
    {!readOnly && <dialog ref={editDialog} className="reporter-edit-dialog" aria-labelledby="reporter-edit-title"
      onClose={() => setEditVersion((previous) => previous + 1)}>
      <EditAccountProfile key={editVersion} account={account} fieldReporter={fieldReporter} onSaved={saveProfile}
        onCancel={() => editDialog.current.close()} />
    </dialog>}
  </section>;
}
