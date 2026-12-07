const DEFAULT_TOUCH_MOVE_THRESHOLD = 8;

export function installSidebarTouchScrollGuard(
  sidebar,
  { moveThreshold = DEFAULT_TOUCH_MOVE_THRESHOLD } = {},
) {
  if (!sidebar) return;

  let touchStart = null;
  let touchMoved = false;
  let touchActive = false;
  let pendingUpdate;
  let updateFrame;
  const view = sidebar.ownerDocument.defaultView;

  function endTouch() {
    touchStart = null;
    if (updateFrame !== undefined) view.cancelAnimationFrame(updateFrame);
    updateFrame = view.requestAnimationFrame(() => {
      updateFrame = undefined;
      touchActive = false;
      const update = pendingUpdate;
      pendingUpdate = undefined;
      update?.();
    });
  }

  sidebar.addEventListener("touchstart", (event) => {
    if (updateFrame !== undefined) view.cancelAnimationFrame(updateFrame);
    touchActive = true;
    if (event.touches?.length !== 1) {
      touchStart = null;
      touchMoved = false;
      return;
    }

    const touch = event.touches[0];
    touchStart = { x: touch.clientX, y: touch.clientY };
    touchMoved = false;
  }, { passive: true });

  sidebar.addEventListener("touchmove", (event) => {
    if (!touchStart || event.touches?.length !== 1) return;

    const touch = event.touches[0];
    if (
      Math.abs(touch.clientX - touchStart.x) >= moveThreshold
      || Math.abs(touch.clientY - touchStart.y) >= moveThreshold
    ) {
      touchMoved = true;
    }
  }, { passive: true });

  sidebar.addEventListener("touchcancel", () => {
    touchMoved = false;
    endTouch();
  }, { passive: true });

  sidebar.addEventListener("touchend", event => {
    if (!event.touches?.length) endTouch();
  }, { passive: true });

  sidebar.addEventListener("click", (event) => {
    if (event.detail === 0 || (event.pointerType && event.pointerType !== "touch")) return;
    touchActive = false;
    if (!touchMoved) return;

    touchStart = null;
    touchMoved = false;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);

  return update => {
    if (!touchActive) {
      pendingUpdate = undefined;
      return false;
    }
    pendingUpdate = update;
    return true;
  };
}
