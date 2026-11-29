/**
 * Helpers for true edge-to-edge monitor fullscreen that keeps our interactive
 * video container (and any portaled Nahool overlay) visible together.
 */

export function getActiveFullscreenElement(): Element | null {
  if (typeof document === 'undefined') return null;
  const doc = document as Document & {
    webkitFullscreenElement?: Element | null;
  };
  return document.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

export async function requestContainerFullscreen(
  el: HTMLElement | null,
): Promise<boolean> {
  if (!el || typeof document === 'undefined') return false;
  if (getActiveFullscreenElement() === el) return true;

  const target = el as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void;
  };
  try {
    if (typeof target.requestFullscreen === 'function') {
      await target.requestFullscreen();
      return true;
    }
    if (typeof target.webkitRequestFullscreen === 'function') {
      await target.webkitRequestFullscreen();
      return true;
    }
  } catch {
    // Graceful fallback to fixed 100vw x 100vh in-page theater fullscreen
  }
  return false;
}

export async function exitContainerFullscreen(
  el?: HTMLElement | null,
): Promise<void> {
  if (typeof document === 'undefined') return;
  const active = getActiveFullscreenElement();
  if (!active || (el && active !== el)) return;

  const doc = document as Document & {
    webkitExitFullscreen?: () => Promise<void> | void;
  };
  try {
    if (typeof document.exitFullscreen === 'function') {
      await document.exitFullscreen();
    } else if (typeof doc.webkitExitFullscreen === 'function') {
      await doc.webkitExitFullscreen();
    }
  } catch {
    // Ignore exit errors
  }
}
