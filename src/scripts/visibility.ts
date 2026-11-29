export function createVisibilityTransition(
  container: HTMLElement,
  items: HTMLElement[],
  reducedMotion: MediaQueryList,
  focusFallback?: () => HTMLElement | null,
) {
  let animations: Animation[] = [];
  let generation = 0;
  let targetVisible = new Set(items);

  const finish = () => {
    generation += 1;
    animations.forEach((animation) => animation.cancel());
    animations = [];
    items.forEach((item) => {
      item.hidden = !targetVisible.has(item);
      item.inert = item.hidden;
    });
    container.style.removeProperty('overflow');
  };

  window.addEventListener('resize', () => {
    if (animations.length) finish();
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches && animations.length) finish();
  });

  return (visible: Set<HTMLElement>, animate = false) => {
    const startHeight = container.getBoundingClientRect().height;
    generation += 1;
    const currentGeneration = generation;
    animations.forEach((animation) => animation.cancel());
    animations = [];
    container.style.removeProperty('overflow');
    targetVisible = visible;

    if (items.some((item) => !visible.has(item) && item.contains(document.activeElement))) {
      focusFallback?.()?.focus({ preventScroll: true });
    }

    const previouslyVisible = new Set(items.filter((item) => !item.hidden));
    items.forEach((item) => {
      item.hidden = !visible.has(item);
      item.inert = item.hidden;
    });
    const endHeight = container.getBoundingClientRect().height;
    const entering = items.filter((item) => visible.has(item) && !previouslyVisible.has(item));
    const leaving = items.filter((item) => !visible.has(item) && previouslyVisible.has(item));

    if (!animate || reducedMotion.matches || (!entering.length && !leaving.length)) return;

    leaving.forEach((item) => {
      item.hidden = false;
    });
    container.style.overflow = 'clip';
    const heightAnimation = container.animate(
      [{ height: `${startHeight}px` }, { height: `${endHeight}px` }],
      { duration: 520, easing: 'cubic-bezier(.22, 1, .36, 1)' },
    );
    animations = [heightAnimation];

    entering.forEach((item, index) => {
      animations.push(
        item.animate(
          [
            { opacity: 0, transform: 'translateY(12px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          { duration: 380, delay: Math.min(index, 3) * 35, easing: 'ease-out', fill: 'backwards' },
        ),
      );
    });
    leaving.forEach((item) => {
      animations.push(
        item.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: 'forwards' }),
      );
    });

    heightAnimation.onfinish = () => {
      if (generation !== currentGeneration) return;
      leaving.forEach((item) => {
        item.hidden = true;
      });
      animations.forEach((animation) => animation.cancel());
      animations = [];
      container.style.removeProperty('overflow');
    };
  };
}
