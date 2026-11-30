import {useEffect, useState, type ComponentProps} from 'react';
import type OGrafExample from './index';
import type {Show} from './index';
import {FEED_EVENT, type FeedNews} from './weatherNews';
import styles from './weather.module.css';

const clock = (at: number) => new Date(at).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});

/** Says the forecast is the real one, and when this browser fetched it. */
function LiveForecast() {
  const [at, setAt] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const hear = (event: Event) => {
      const news = (event as CustomEvent<FeedNews>).detail;
      if ('at' in news) setAt(news.at);
      setFailed('failed' in news);
    };
    window.addEventListener(FEED_EVENT, hear);
    return () => window.removeEventListener(FEED_EVENT, hear);
  }, []);
  let text;
  if (at === null && failed) text = <>Open-Meteo didn't answer, so this is a saved forecast. Trying again in a minute.</>;
  else if (at === null) text = <>Fetching today's real forecast now.</>;
  else
    text = (
      <>
        Today's real forecast, fetched by your browser at {clock(at)}, and again every 15 minutes
        {failed ? ". The last try didn't get through" : ''}.
      </>
    );
  return (
    <>
      {LIVE}
      {text}
    </>
  );
}

const LIVE = (
  <span className={styles.live}>
    <span className={styles.dot} aria-hidden="true" />
    Live
  </span>
);

const CREDITS = (
  <>
    {' '}
    From <a href="https://open-meteo.com/">Open-Meteo</a>, under{' '}
    <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Map from{' '}
    <a href="https://www.naturalearthdata.com/">Natural Earth</a>.
  </>
);

/**
 * The line that says where the weather comes from. Its wording grows once the forecast has arrived, which
 * took it onto a second line and moved the player's controls down. An unseen copy of the usual wording sits
 * under the real one, so the line has that height from the start.
 */
const SOURCES = (
  <span className={styles.sources}>
    <span className={styles.room} aria-hidden="true">
      {LIVE}
      Today's real forecast, fetched by your browser at 00:00, and again every 15 minutes.
      {CREDITS}
    </span>
    <span>
      <LiveForecast />
      {CREDITS}
    </span>
  </span>
);

/**
 * Europe weather's show: the map's three days, then the outlook touring the cities, and out. Each lap opens
 * on Today, its second step, so the first thing a visitor sees is today's weather and not the title over an
 * empty map. A step settles within two seconds, and the tour spends about nine seconds on each city.
 */
const WEATHER_SHOW: Show = {
  opensOn: 1, // Today
  beats: [
    {after: 6000, cue: 'next'}, // Tomorrow
    {after: 5000, cue: 'next'}, // The day after
    {after: 5000, cue: 'next'}, // The outlook
    {after: 6000, cue: {update: {tour: true}}},
    {after: 36000, cue: 'take-out'},
  ],
};

/** How the Europe weather sequence plays: on the live forecast, with the outlook city to choose, and its show. */
export const WEATHER: Partial<ComponentProps<typeof OGrafExample>> = {
  show: WEATHER_SHOW,
  feed: 'weather',
  formFields: ['featured', 'tour'],
  lockedBy: {featured: 'tour'},
  landscapeFullscreen: true,
  sources: SOURCES,
};

/** How the weather strap plays: on the same forecast, with its city and time to choose. */
export const WEATHER_STRAP: Partial<ComponentProps<typeof OGrafExample>> = {
  feed: 'weather',
  formFields: ['city', 'when'],
  landscapeFullscreen: true,
  sources: SOURCES,
};
