import { useEffect, useRef, useState } from 'react';

export default function useInboxScrollbar(enabled) {
  const [active, setActive] = useState(false);
  const hideTimer = useRef(null);

  useEffect(() => () => clearTimeout(hideTimer.current), []);

  function showScrollbar() {
    if (!enabled) return;
    setActive(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setActive(false), 1100);
  }

  return {
    'data-scrollbar-active': active || undefined,
    onScroll: showScrollbar,
    onPointerEnter: showScrollbar,
    onFocus: showScrollbar,
  };
}
