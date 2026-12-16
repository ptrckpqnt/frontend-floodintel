import React, { useId } from 'react';

export default function SignOutDialog({ dialogRef, onSignOut }) {
  const titleId = useId();
  const descriptionId = useId();

  return <dialog ref={dialogRef} className="reporter-logout-dialog" aria-labelledby={titleId} aria-describedby={descriptionId}>
    <h2 id={titleId}>Are you sure you want to sign out?</h2>
    <p id={descriptionId}>You will need to sign in again to access your workspace.</p>
    <button type="button" className="reporter-profile-logout" onClick={onSignOut}>Sign Out</button>
    <button type="button" className="reporter-logout-cancel" ref={(button) => {
      if (button) button.autofocus = true;
    }} onClick={() => dialogRef.current.close()}>Cancel</button>
  </dialog>;
}
