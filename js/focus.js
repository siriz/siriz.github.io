// While a window is open, the page behind it is hidden, so the browser cannot give the focus back to what opened it.
export function focus() {
  let from = null;
  return {
    keep() { if (document.activeElement !== document.body) from = document.activeElement; },
    back() { if (from?.isConnected) from.focus({ preventScroll: true }); from = null; }, // to be called when the page can be seen again
  };
}
