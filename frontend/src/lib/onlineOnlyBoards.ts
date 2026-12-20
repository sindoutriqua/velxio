/**
 * Online-only board and component promo cards are disabled on sim.serialflow.io
 * (AVR-only SerialFlow Simulator build). Types and helper functions are kept
 * for module compatibility.
 */

export interface OnlineOnlyBoardAd {
  id: string;
  label: string;
  description: string;
  thumbnailSvg: string;
}

export interface OnlineOnlyComponentAd {
  id: string;
  label: string;
  category: string;
  description: string;
  thumbnailSvg: string;
}

export const ONLINE_EDITOR_URL = 'https://serialflow.io/en/ide/';

const suppressedAdIds = new Set<string>();

export function suppressOnlineOnlyAds(ids: string[]): void {
  for (const id of ids) suppressedAdIds.add(id);
}

export function isOnlineOnlyAdSuppressed(id: string): boolean {
  return suppressedAdIds.has(id);
}

export const ONLINE_ONLY_BOARD_ADS: OnlineOnlyBoardAd[] = [];
export const ONLINE_ONLY_COMPONENT_ADS: OnlineOnlyComponentAd[] = [];
