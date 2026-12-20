/**
 * SerialFlow AVR Simulator — configuration, AVR board scope, and Deep Link helpers.
 *
 * This fork of Velxio (AGPLv3) focuses exclusively on browser-emulated AVR
 * boards (Arduino Uno, Nano, Mega 2560) and bridges learners directly to
 * SerialFlow IDE on Android for offline local builds and USB OTG / Wi-Fi OTA
 * flashing on physical hardware.
 */

import type { BoardKind } from '../types/board';
import type { ExampleProject } from '../data/examples';

export const SIM_DOMAIN = 'https://sim.serialflow.io';
export const SERIALFLOW_SITE = 'https://serialflow.io';
export const SERIALFLOW_FORUM = 'https://forum.serialflow.io';
export const SERIALFLOW_REPO = 'https://github.com/sindoutriqua/velxio';
export const UPSTREAM_VELXIO_REPO = 'https://github.com/davidmonterocrespo24/velxio';
export const PLAY_STORE_IDE_URL =
  'https://play.google.com/store/apps/details?id=io.serialflow.ide';

export const ALLOWED_AVR_BOARDS: readonly BoardKind[] = [
  'arduino-uno',
  'arduino-nano',
  'arduino-mega',
] as const;

export const ALLOWED_AVR_BOARD_SET = new Set<string>(ALLOWED_AVR_BOARDS);

export const BOARD_FQBN_BY_KIND: Record<string, string> = {
  'arduino-uno': 'arduino:avr:uno',
  'arduino-nano': 'arduino:avr:nano',
  'arduino-mega': 'arduino:avr:mega',
};

/**
 * Known AVR example IDs mapped directly to official SerialFlow IDE starter
 * template IDs supported by https://serialflow.io/ide/open/.
 */
const EXAMPLE_TO_IDE_TEMPLATE: Record<string, string> = {
  'blink-led': 'blink',
  'nano-blink': 'blink',
  'mega-blink': 'blink',
  'uno-blink-serial': 'uno-blink-serial',
  'uno-plotter-sine': 'plotter-sine',
  'serial-hello': 'serial-hello',
  'serial-monitor': 'serial-hello',
  'button-led': 'button-input',
  'pushbutton': 'button-input',
  'button-input': 'button-input',
  'plotter-sine': 'plotter-sine',
};

export type SerialFlowLocale = 'en' | 'zh' | 'de' | 'ja' | 'es';

export function mapLocaleToSerialFlow(locale: string | undefined): SerialFlowLocale {
  const norm = (locale || 'en').toLowerCase();
  if (norm.startsWith('zh')) return 'zh';
  if (norm.startsWith('de')) return 'de';
  if (norm.startsWith('ja')) return 'ja';
  if (norm.startsWith('es')) return 'es';
  return 'en';
}

export function isAllowedAvrBoard(kind: string | undefined | null): boolean {
  return typeof kind === 'string' && ALLOWED_AVR_BOARD_SET.has(kind);
}

/**
 * True when an example only uses supported AVR boards (Uno / Nano / Mega)
 * and does not depend on boardless SPICE-only or non-AVR targets.
 */
export function isAllowedAvrExample(example: ExampleProject): boolean {
  if (example.languageMode && example.languageMode !== 'arduino') {
    return false;
  }
  // Exclude SPICE-dependent analog/circuit-only examples when electrical sim is disabled
  if (example.category === 'circuits') {
    return false;
  }
  const bf = (example as { boardFilter?: string }).boardFilter;
  if (bf && !ALLOWED_AVR_BOARD_SET.has(bf)) {
    return false;
  }
  if (example.boards) {
    if (example.boards.length === 0) return false;
    return example.boards.every((b) => ALLOWED_AVR_BOARD_SET.has(b.boardKind));
  }
  const kind = example.boardType ?? 'arduino-uno';
  return ALLOWED_AVR_BOARD_SET.has(kind);
}

export function isAndroidDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /android/i.test(navigator.userAgent || '');
}

export function resolveIdeTemplateId(exampleId?: string | null): string | undefined {
  if (!exampleId) return undefined;
  return EXAMPLE_TO_IDE_TEMPLATE[exampleId];
}

export function sanitizeSketchName(raw?: string | null): string {
  if (!raw) return 'ArduinoSketch';
  const base = raw.replace(/\.(ino|cpp|c|h|hpp)$/i, '').replace(/[^a-zA-Z0-9_-]/g, '_');
  const trimmed = base.replace(/^_+|_+$/g, '').slice(0, 48);
  return trimmed || 'ArduinoSketch';
}

export interface IdeDeepLinkParams {
  boardKind?: string | null;
  exampleId?: string | null;
  sketchName?: string | null;
  locale?: string;
}

/**
 * Builds a https://serialflow.io/ide/open/ App Link URL.
 * - On Android with SerialFlow IDE installed: Android App Links open the app directly.
 * - On Android without the app: lands on the multilingual bridge page with Play Store referrer.
 * - On Desktop: rendered as a scannable QR code in SerialFlowIdeModal.
 */
export function buildIdeOpenUrl(params: IdeDeepLinkParams): string {
  const fqbn =
    (params.boardKind && BOARD_FQBN_BY_KIND[params.boardKind]) || 'arduino:avr:uno';
  const templateId = resolveIdeTemplateId(params.exampleId);
  const name = sanitizeSketchName(params.sketchName || params.exampleId || 'ArduinoSketch');
  const lang = mapLocaleToSerialFlow(params.locale);

  const query = new URLSearchParams();
  if (templateId) query.set('template', templateId);
  query.set('fqbn', fqbn);
  query.set('name', name);
  query.set('source', 'simulator');
  query.set('lang', lang);

  return `${SERIALFLOW_SITE}/ide/open/?${query.toString()}`;
}

export function buildIdeLandingUrl(locale: string | undefined, medium: string): string {
  const lang = mapLocaleToSerialFlow(locale);
  const query = new URLSearchParams({
    utm_source: 'simulator',
    utm_medium: medium,
  });
  return `${SERIALFLOW_SITE}/${lang}/ide/?${query.toString()}`;
}

export function buildPlayStoreUrl(medium: string, fqbn = 'arduino:avr:uno'): string {
  const ref = new URLSearchParams({
    utm_source: 'simulator',
    utm_medium: medium,
    utm_campaign: 'avr-sim',
    sf_fqbn: fqbn,
  });
  return `${PLAY_STORE_IDE_URL}&referrer=${encodeURIComponent(ref.toString())}`;
}

export function trackSimulatorEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>,
): void {
  try {
    const g = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
    if (typeof g === 'function') {
      g('event', eventName, params ?? {});
    }
  } catch {
    // Analytics must never break simulator flows
  }
}
