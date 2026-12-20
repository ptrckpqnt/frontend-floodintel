import { useLayoutEffect } from 'react';

export default function useThemeColor(color) {
  useLayoutEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!meta || !color) return;
    const previous = meta.content;
    meta.content = color;
    return () => { meta.content = previous; };
  }, [color]);
}
