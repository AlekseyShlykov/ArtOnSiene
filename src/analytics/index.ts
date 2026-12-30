import type { AnalyticsEvent, EventMap, EventName } from './events';
/** The only place that knows about providers. Gameplay calls track() and never waits for it, and never fails because of it. */
export type ProviderName = 'none' | 'console' | 'endpoint';
export interface Provider { name: ProviderName; remote: boolean; send(e: AnalyticsEvent): void }
export interface AnalyticsConfig { provider: ProviderName; endpoint?: string }
export function createProvider(c: AnalyticsConfig): Provider {
  if (c.provider === 'console') return { name: 'console', remote: false, send: (e) => console.info('[analytics]', e.name, e.properties) };
  if (c.provider === 'endpoint' && c.endpoint) { const url = c.endpoint; return { name: 'endpoint', remote: true, send: (e) => { void fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(e), keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer' }).catch(() => undefined); } }; }
  return { name: 'none', remote: false, send: () => undefined };
}
const env = import.meta.env; const chosen = env.VITE_ANALYTICS_PROVIDER as ProviderName | undefined;
let provider = createProvider({ provider: chosen ?? (env.DEV ? 'console' : 'none'), endpoint: env.VITE_ANALYTICS_ENDPOINT as string | undefined });
let consent = false;
/** A short in-memory log, for tests and for reading events locally. It is never sent or stored. */
export const eventLog: AnalyticsEvent[] = [];
export const isRemote = () => provider.remote;
export const setConsent = (granted: boolean) => { consent = granted; };
export const setProvider = (p: Provider) => { provider = p; };
export function track<N extends EventName>(name: N, properties: EventMap[N]): void {
  try {
    const e: AnalyticsEvent<N> = { name, properties, at: new Date().toISOString() }; eventLog.push(e as AnalyticsEvent); if (eventLog.length > 500) eventLog.shift();
    if (provider.remote && !consent) return; // nothing leaves the browser before the player agrees
    provider.send(e as AnalyticsEvent);
  } catch { /* analytics must never interrupt the game */ }
}
if (typeof window !== 'undefined') (window as unknown as { __events: AnalyticsEvent[] }).__events = eventLog;
