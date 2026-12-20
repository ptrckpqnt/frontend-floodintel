import React, { useEffect, useRef } from 'react';
import AccountAvatar from './AccountAvatar';
import { Icon } from './WorkspaceSidebar';
import './workspace-account-menu.css';

export default function WorkspaceAccountMenu({ account, teamLabel, screen, onNavigate, onSignOut }) {
  const menu = useRef(null);
  const trigger = useRef(null);
  const actions = [
    ...(teamLabel ? [['team', teamLabel, () => onNavigate('team')]] : []),
    ['profile', 'Profile', () => onNavigate('profile')],
    ['logout', 'Sign Out', onSignOut],
  ];

  useEffect(() => {
    function dismiss(event) {
      if (menu.current?.open && !menu.current.contains(event.target)) menu.current.open = false;
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, []);

  return <details className="workspace-account-menu" ref={menu}
    onBlur={(event) => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
    }}
    onKeyDown={(event) => {
      if (event.key === 'Escape' && menu.current.open) {
        menu.current.open = false;
        trigger.current.focus();
      }
    }}>
    <summary className="workspace-account-trigger" ref={trigger} aria-label="Account options">
      <AccountAvatar account={account} className="workspace-account-avatar" letters={2} />
      <span className="workspace-account-identity"><strong>{account.fullName}</strong><small>{account.role}</small></span>
      <span className="workspace-account-chevron" aria-hidden="true"><Icon name="chevron" /></span>
    </summary>
    <div className="workspace-account-actions">
      {actions.map(([icon, label, action]) => <button key={icon} type="button" aria-label={label} title={label}
        aria-current={screen === icon ? 'page' : undefined} aria-haspopup={icon === 'logout' ? 'dialog' : undefined}
        onClick={() => {
          menu.current.open = false;
          trigger.current.focus();
          action();
        }}>
        <Icon name={icon} /><span>{label}</span>
      </button>)}
    </div>
  </details>;
}
