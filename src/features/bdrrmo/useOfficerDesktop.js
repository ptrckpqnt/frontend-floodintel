import { useSyncExternalStore } from 'react';

const desktopQuery = '(min-width: 900px)';

function subscribe(onChange) {
  const query = window.matchMedia(desktopQuery);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function isDesktop() {
  return window.matchMedia(desktopQuery).matches;
}

export default function useOfficerDesktop() {
  return useSyncExternalStore(subscribe, isDesktop);
}
