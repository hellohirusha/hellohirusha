const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let target = window.scrollY;
let position = window.scrollY;
let frame = 0;
let previousTime = 0;

const stopScrolling = () => {
  cancelAnimationFrame(frame);
  frame = 0;
  previousTime = 0;
  target = window.scrollY;
  position = target;
};

const scrollFrame = (time: number) => {
  const elapsed = previousTime ? Math.min(time - previousTime, 40) : 16;
  previousTime = time;
  const maximum = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  target = Math.max(0, Math.min(target, maximum));
  const distance = target - position;

  if (Math.abs(distance) < 0.75) {
    window.scrollTo({ top: target, behavior: 'instant' });
    stopScrolling();
    return;
  }

  position += distance * (1 - Math.exp(-elapsed / 95));
  window.scrollTo({ top: position, behavior: 'instant' });
  frame = requestAnimationFrame(scrollFrame);
};

const canScrollWithin = (element: EventTarget | null, delta: number) => {
  let current = element instanceof Element ? element : null;
  while (current && current !== document.body && current !== document.documentElement) {
    if (current instanceof HTMLElement) {
      const overflow = getComputedStyle(current).overflowY;
      if (/(auto|scroll)/.test(overflow) && current.scrollHeight > current.clientHeight) {
        const remaining = current.scrollHeight - current.clientHeight - current.scrollTop;
        if ((delta < 0 && current.scrollTop > 0) || (delta > 0 && remaining > 1)) return true;
      }
    }
    current = current.parentElement;
  }
  return false;
};

window.addEventListener(
  'wheel',
  (event) => {
    if (
      reducedMotion.matches ||
      event.defaultPrevented ||
      !event.cancelable ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      Math.abs(event.deltaX) >= Math.abs(event.deltaY) ||
      canScrollWithin(event.target, event.deltaY)
    )
      return;

    const scale =
      event.deltaMode === WheelEvent.DOM_DELTA_LINE
        ? 16
        : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
          ? window.innerHeight
          : 1;
    const maximum = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    if (!frame) {
      target = window.scrollY;
      position = target;
    }
    target = Math.max(0, Math.min(maximum, target + event.deltaY * scale));
    event.preventDefault();
    if (!frame) frame = requestAnimationFrame(scrollFrame);
  },
  { passive: false },
);

window.addEventListener('touchstart', stopScrolling, { passive: true });
window.addEventListener('pointerdown', stopScrolling, { passive: true });
window.addEventListener('keydown', stopScrolling);
reducedMotion.addEventListener('change', stopScrolling);

let navigating = false;
document.addEventListener('click', (event) => {
  if (
    reducedMotion.matches ||
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    !(event.target instanceof Element)
  )
    return;

  const link = event.target.closest<HTMLAnchorElement>('a[href]');
  if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
  const destination = new URL(link.href, window.location.href);
  if (destination.origin !== window.location.origin) return;
  if (destination.pathname === location.pathname && destination.search === location.search) return;

  event.preventDefault();
  if (navigating) return;
  navigating = true;
  stopScrolling();
  document.documentElement.classList.add('page-leaving');
  window.setTimeout(() => location.assign(destination.href), 260);
});

window.addEventListener('pageshow', () => {
  navigating = false;
  document.documentElement.classList.remove('page-leaving');
});
