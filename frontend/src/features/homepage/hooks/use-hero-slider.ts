'use client';
import { useCallback, useEffect, useState } from 'react';
export function useHeroSlider(count: number, interval = 6500) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(true);
  const goTo = useCallback(
    (value: number) => setIndex((value + count) % count),
    [count],
  );
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(query.matches);
    const visibility = () => setVisible(document.visibilityState === 'visible');
    update();
    visibility();
    query.addEventListener('change', update);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      query.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);
  useEffect(() => {
    if (count < 2 || paused || hovered || focused || !visible || reducedMotion)
      return;
    const timer = window.setTimeout(() => goTo(index + 1), interval);
    return () => window.clearTimeout(timer);
  }, [
    count,
    index,
    paused,
    hovered,
    focused,
    visible,
    reducedMotion,
    interval,
    goTo,
  ]);
  return {
    index,
    goTo,
    paused,
    setPaused,
    setHovered,
    setFocused,
    reducedMotion,
  };
}
