// The live data behind the Live markets example. A graphic doesn't fetch anything itself: whoever
// plays it sends it data, and on this page that's the code here. It listens to Coinbase Exchange's
// public feed and passes on what it hears a few times a second. The graphic does the rest, including
// everything a visitor clicks, so this sends every market and range and lets the graphic choose.
import {ASSETS, RANGES, SOCKET, SOURCE, fetchCandles, fetchMarket, fetchRates} from '@site/src/data/marketData.mjs';

type Sender = {update(data: Record<string, unknown>): Promise<unknown>};
type Market = {
  id: string;
  name: string;
  price: number;
  open: number;
  high: number;
  low: number;
  volume: number;
  bid: number;
  ask: number;
};
type Trade = {id: string; sym: string; price: number; size: number; side: string; time: string};
type Range = keyof typeof RANGES;

const SEND_EVERY_MS = 500;
const TRADES_KEPT = 9;
/** One market gets one row of the trade list this often, or the busiest would fill it. */
const TRADE_GAP_MS = 1200;
/** Smaller trades than this stay out of the list, where they'd only say "<$1". */
const TRADE_MIN_USD = 25;
const RECONNECT_MAX_MS = 30_000;
/** With the socket down, prices still arrive this often. */
const POLL_MS = 15_000;
const REFRESH_MS: Record<Range, number> = {'1H': 60_000, '24H': 300_000, '7D': 900_000};
/** Coinbase allows ten public requests a second. */
const REQUEST_GAP_MS = 130;
/** How long the first screen waits for live data. After it the graphic comes on with what it has. */
const FIRST_DATA_WAIT_MS = 6000;

/**
 * Starts the feed. Its promise settles when the first try is over: every market's price, the 24-hour charts
 * and the exchange rates are in the graphic, so it comes on live. If they could not all be had in
 * `FIRST_DATA_WAIT_MS`, it settles too, and the graphic comes on with its saved sample for what is missing.
 */
export function startMarketFeed(player: Sender, signal: AbortSignal): Promise<void> {
  const markets = new Map<string, Market>();
  const history: Record<string, Record<string, unknown>> = {};
  const lastTradeRow = new Map<string, number>();
  const timers = new Set<number>();
  let trades: Trade[] = [];
  let asOf = '';
  let status = 'connecting';
  let pending: Record<string, unknown> = {feed_status: status, source: SOURCE};
  let sending = false;
  let socket: WebSocket | null = null;
  let attempt = 0;
  /** Settles the promise. Null once the first try is over. */
  let firstTryOver: (() => void) | null = null;
  const firstTry = new Promise<void>((resolve) => {
    firstTryOver = resolve;
  });
  let ratesTried = false;

  const later = (work: () => void, ms: number) => {
    const timer = window.setTimeout(() => {
      timers.delete(timer);
      if (!signal.aborted) work();
    }, ms);
    timers.add(timer);
  };
  const setStatus = (next: string) => {
    if (next === status) return;
    status = next;
    pending.feed_status = next;
  };

  /** Only a full list: the watchlist's rows follow its order. */
  const queueMarkets = () => {
    if (ASSETS.every(({id}) => markets.has(id))) pending.markets = ASSETS.map(({id}) => markets.get(id));
  };

  /** What the first screen shows: each market's price and 24-hour chart, and the rates along the bottom. */
  const firstScreenReady = () =>
    ASSETS.every(({id}) => markets.has(id) && history[id]?.['24H']) && ratesTried;

  const send = async () => {
    if (sending || document.hidden || Object.keys(pending).length === 0) return;
    const batch = pending;
    pending = {};
    sending = true;
    try {
      await player.update(batch);
    } catch {
      // The graphic is on its way out, or this update was overtaken by the next one.
    } finally {
      sending = false;
    }
  };
  // Until the first try is over nothing is sent in parts: the graphic gets its first screen whole.
  const sender = window.setInterval(() => {
    if (!firstTryOver) void send();
  }, SEND_EVERY_MS);

  /** Ends the first try: with the first screen in the graphic when it is `live`, as it stands when not. */
  const endFirstTry = async (live: boolean) => {
    const over = firstTryOver;
    if (!over) return;
    firstTryOver = null;
    if (live) {
      // The saved sample's trades and trade time are not live either. Until a trade arrives, none shows.
      pending.trades ??= trades;
      pending.as_of ??= asOf;
      await send();
    }
    over();
  };
  const checkFirstScreen = () => {
    if (firstTryOver && firstScreenReady()) void endFirstTry(true);
  };

  const hear = (message: Record<string, string>) => {
    if (message.type !== 'ticker') return;
    const id = message.product_id?.split('-')[0];
    const asset = ASSETS.find((item) => item.id === id);
    if (!asset || !id) return;
    markets.set(id, {
      id,
      name: asset.name,
      price: Number(message.price),
      open: Number(message.open_24h),
      high: Number(message.high_24h),
      low: Number(message.low_24h),
      volume: Number(message.volume_24h),
      bid: Number(message.best_bid),
      ask: Number(message.best_ask),
    });
    queueMarkets();
    setStatus('live');
    checkFirstScreen();
    if (message.time) {
      // The graphic's clock is this machine's, which can run a little behind the exchange's. A trade
      // shouldn't look like it happened in the future.
      const clock = new Date().toISOString();
      asOf = message.time < clock ? message.time : clock;
      pending.as_of = asOf;
    }
    const now = Date.now();
    const worth = Number(message.price) * Number(message.last_size);
    if (message.trade_id && worth >= TRADE_MIN_USD && now - (lastTradeRow.get(id) ?? 0) >= TRADE_GAP_MS) {
      lastTradeRow.set(id, now);
      trades = [
        {
          id: `${id}-${message.trade_id}`,
          sym: id,
          price: Number(message.price),
          size: Number(message.last_size),
          side: message.side,
          time: message.time,
        },
        ...trades,
      ].slice(0, TRADES_KEPT);
      pending.trades = trades;
    }
  };

  const connect = () => {
    socket = new WebSocket(SOCKET);
    socket.onopen = () => {
      attempt = 0;
      socket?.send(
        JSON.stringify({
          type: 'subscribe',
          product_ids: ASSETS.map(({id}) => `${id}-USD`),
          channels: ['ticker'],
        }),
      );
    };
    socket.onmessage = (event) => {
      try {
        hear(JSON.parse(String(event.data)) as Record<string, string>);
      } catch {
        // One unreadable message isn't worth stopping for.
      }
    };
    socket.onclose = () => {
      if (signal.aborted) return;
      setStatus('reconnecting');
      attempt += 1;
      later(connect, Math.min(RECONNECT_MAX_MS, 1000 * 2 ** (attempt - 1)));
      // The first screen doesn't wait for the socket to come back: plain requests have the same prices.
      // A second later, when the requests for the first charts are over.
      if (firstTryOver) later(() => void fetchMarkets(), 1000);
    };
  };

  /** A network that blocks the socket can still reach the same prices over plain requests. */
  const fetchMarkets = async () => {
    try {
      const latest = await Promise.all(ASSETS.map((asset) => fetchMarket(asset, signal)));
      for (const market of latest) markets.set(market.id, market as Market);
      queueMarkets();
      checkFirstScreen();
    } catch {
      // Try again next time.
    }
  };
  const poll = async () => {
    if (status !== 'live') await fetchMarkets();
    later(() => void poll(), POLL_MS);
  };

  /**
   * Fetches one range's candles for every market. `together` asks for all eight at once, which the first
   * screen waits for; the later ones take turns, to stay under the exchange's limit beside each other.
   */
  const fetchRange = async (range: Range, together = false) => {
    const fetchOne = async (id: string) => {
      try {
        (history[id] ??= {})[range] = await fetchCandles(id, range, signal);
      } catch {
        // The graphic keeps the candles it has for this one.
      }
    };
    if (together) await Promise.all(ASSETS.map(({id}) => fetchOne(id)));
    else
      for (const {id} of ASSETS) {
        if (signal.aborted) return;
        await fetchOne(id);
        await new Promise((resolve) => setTimeout(resolve, REQUEST_GAP_MS));
      }
    if (ASSETS.every(({id}) => history[id]?.['24H'])) pending.history = JSON.stringify(history);
    checkFirstScreen();
    later(() => void fetchRange(range), REFRESH_MS[range]);
  };

  signal.addEventListener('abort', () => {
    // Whoever waits for the first try stops waiting. The graphic is on its way out.
    void endFirstTry(false);
    window.clearInterval(sender);
    for (const timer of timers) window.clearTimeout(timer);
    timers.clear();
    if (socket) {
      socket.onclose = null;
      socket.close();
    }
  });

  connect();
  later(() => void poll(), POLL_MS);
  later(() => void endFirstTry(false), FIRST_DATA_WAIT_MS);
  // The range the first screen needs comes first, all its markets at once. The others follow in turn.
  void fetchRange('24H', true).then(() => fetchRange('1H')).then(() => fetchRange('7D'));
  void fetchRates(signal)
    .then((fx) => {
      pending.fx = fx;
    })
    // The crawl keeps the saved rates, which are a day's rates like any other.
    .catch(() => undefined)
    .then(() => {
      ratesTried = true;
      checkFirstScreen();
    });
  return firstTry;
}
