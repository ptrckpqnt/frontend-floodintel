import React from 'react';
import AccountAvatar from './AccountAvatar';

const icons = {
  edit: 'M4 20l1-5L17 3a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L9 19z M15 5l4 4',
  menu: 'M4 6h16M4 12h16M4 18h16',
  back: 'M19 12H5m6-6-6 6 6 6',
  close: 'M6 6l12 12M18 6 6 18',
  map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15',
  priority: 'M4 20V4m0 1h15l-3 4 3 4H4',
  sidebarCollapse: 'M3 4h18v16H3z M9 4v16 M16 8l-4 4 4 4',
  sidebarExpand: 'M3 4h18v16H3z M9 4v16 M12 8l4 4-4 4',
  logout: 'M11 4H4v16h7 M9 12h12 M17 8l4 4-4 4',
  inbox: 'M3 13l3-7h12l3 7v6H3z M3 13h5l2 3h4l2-3h5',
  team: 'M15 20v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M17 4a4 4 0 0 1 0 8 M17 14a4 4 0 0 1 4 4v2',
  send: 'M22 2 9 15 M22 2l-7 20-6-7-7-6z',
  home: 'M3 10 12 3l9 7v10H3z M9 20v-7h6v7',
  reports: 'M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6 M9 16h6',
  submit: 'M12 8v8 M8 12h8 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  camera: 'M21 14v5H3V8h4l2-3h6l2 3h1 M15 13a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M21 3v8 M17 7h8',
  profile: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  phone: 'M4 4h4l2 5-2 2a13 13 0 0 0 5 5l2-2 5 2v4C12 22 2 12 4 4Z',
  mail: 'M3 5h18v14H3z M3 6l9 7 9-7',
  accepted: 'm3 17 6-6 4 4 8-8 M15 7h6v6',
  waiting: 'M12 6v6l4 2 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  calendar: 'M4 5h16v16H4z M4 10h16 M8 3v4 M16 3v4',
  pin: 'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0 M14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  alert: 'M12 3 2 21h20z M12 9v4 M12 17h.01',
  search: 'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0 M14.5 14.5 21 21',
  filter: 'M3 4h18l-7 8v6l-4 2v-8z',
  chevron: 'm10 6 6 6-6 6',
};

export function Icon({ name }) {
  return <svg viewBox="0 0 26 24" fill="none" stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[name]} /></svg>;
}

export function WorkspaceBrand({ collapsed = false, onToggle, sidebarId }) {
  return <div className="reporter-brand">
        <span className="reporter-brand-logo" aria-hidden={!collapsed} role={collapsed ? 'img' : undefined}
          aria-label={collapsed ? 'FloodIntel' : undefined}>
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <path fill="#073263" d="M4 15C4 9 8 4 14 4h15c-1 4-3 6-7 6h-8c-4 0-7 2-10 5Z" />
            <path fill="#008de9" d="M4 24c0-7 5-12 11-12h11c-1 4-3 6-7 6h-6c-3 0-6 2-9 6Z" />
            <path fill="#0056ae" d="M4 26c0-4 3-7 8-8v5c0 4-3 7-8 7Z" />
          </svg>
        </span>
        {!collapsed && <strong className="reporter-brand-name">FloodIntel</strong>}
        {onToggle && !collapsed && <button type="button" className="municipal-sidebar-toggle" aria-expanded="true" aria-controls={sidebarId}
          aria-label="Collapse sidebar" onClick={onToggle}>
          <Icon name="sidebarCollapse" />
        </button>}
      </div>;
}

export default function WorkspaceSidebar({ account, avatarLetters, navigation, screen, navigate, mobileSubmitLabel, accountMenu, subnavigation, id, collapsed = false, onToggle, showBrand = true, showNavigationTitles = false }) {
  return <aside className="reporter-sidebar" id={id}>
      {showBrand && <WorkspaceBrand collapsed={collapsed} onToggle={onToggle} sidebarId={id} />}
      <nav className="reporter-nav" aria-label={account.role}>
        {collapsed && onToggle && <button type="button" aria-label="Expand sidebar" title="Expand sidebar"
          aria-expanded="false" aria-controls={id} onClick={onToggle}>
          <span className="reporter-nav-icon"><Icon name="sidebarExpand" /></span>
        </button>}
        {navigation.map(([id, label]) => {
          const submenu = subnavigation?.[id];
          const item = <button key={id} type="button" className={`reporter-nav-${id}`}
            title={showNavigationTitles ? label : undefined}
            aria-expanded={submenu?.expanded} aria-controls={submenu?.controls}
            aria-current={screen === id ? 'page' : undefined} onClick={submenu?.onToggle ?? (() => navigate(id))}>
            <span className="reporter-nav-icon"><Icon name={id} />{id === 'submit' && mobileSubmitLabel && <Icon name="camera" />}</span>
            <span className="reporter-nav-label">{id === 'submit' ? mobileSubmitLabel : label}</span>
            {submenu && !collapsed && <span className="reporter-nav-chevron" aria-hidden="true"><Icon name="chevron" /></span>}
          </button>;
          return submenu ? <div className="reporter-nav-section" key={id}>
            {item}
            {submenu.content}
          </div> : item;
        })}
      </nav>
      {accountMenu ?? <div className="reporter-sidebar-account">
        <AccountAvatar account={account} className="reporter-sidebar-initial" letters={avatarLetters} />
        <div><strong>{account.fullName}</strong><small>{account.role}</small></div>
      </div>}
    </aside>;
}
