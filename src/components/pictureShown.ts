/**
 * Put on a picture that stands in for a live graphic, so pictureShown() can learn when the browser has it on
 * the screen. React's types don't know the attribute, so it is spread: `<img {...TIMED_PICTURE} />`.
 */
export const TIMED_PICTURE = {elementtiming: 'first-picture'};

/** How long a start waits for the page to go quiet once the picture is on screen. */
const QUIET_WAIT_MS = 2000;

/**
 * Resolves once a picture is on the screen and the page has had a quiet moment. A graphic's package is a
 * large script, and some set up WebGL: started with the page, it held the screen back, and the picture, the
 * page's largest paint, appeared long after it was ready. The picture needs TIMED_PICTURE.
 */
export async function pictureShown(picture: HTMLImageElement): Promise<void> {
  const loaded = await picture.decode().then(
    () => true,
    // A picture that can't load is never shown, and must not keep the graphic from starting.
    () => false,
  );
  if (loaded && PerformanceObserver.supportedEntryTypes.includes('element')) {
    // Chromium reports the moment the picture reached the screen. A frame can be drawn well before it is shown.
    await new Promise<void>((resolve) => {
      const observer = new PerformanceObserver((list) => {
        if (!list.getEntries().some((entry) => (entry as PerformanceEntry & {element?: Element | null}).element === picture))
          return;
        observer.disconnect();
        resolve();
      });
      observer.observe({type: 'element', buffered: true});
    });
  } else {
    // Other browsers: two frames on, the first one with the picture has been handed over.
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  }
  await new Promise<void>((resolve) => {
    // Safari has no requestIdleCallback.
    if (typeof window.requestIdleCallback === 'function')
      window.requestIdleCallback(() => resolve(), {timeout: QUIET_WAIT_MS});
    else window.setTimeout(resolve, 0);
  });
}
