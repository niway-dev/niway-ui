// jsdom lacks a few browser APIs Base UI uses for pointer clicks, toast layout
// and popup measurement. Unit tests run in jsdom only (the token tests stay in
// node, where `window` is undefined and this file does nothing).

type PointerEventInitLike = MouseEventInit & {
  pointerId?: number;
  pointerType?: string;
  isPrimary?: boolean;
  width?: number;
  height?: number;
  pressure?: number;
};

if (typeof window !== "undefined") {
  if (typeof window.PointerEvent === "undefined") {
    class PointerEventMock extends MouseEvent {
      pointerId: number;
      pointerType: string;
      isPrimary: boolean;
      width: number;
      height: number;
      pressure: number;

      constructor(type: string, init: PointerEventInitLike = {}) {
        super(type, init);
        this.pointerId = init.pointerId ?? 0;
        this.pointerType = init.pointerType ?? "mouse";
        this.isPrimary = init.isPrimary ?? true;
        this.width = init.width ?? 1;
        this.height = init.height ?? 1;
        this.pressure = init.pressure ?? 0;
      }
    }
    window.PointerEvent = PointerEventMock as unknown as typeof PointerEvent;
  }

  if (typeof globalThis.ResizeObserver === "undefined") {
    class ResizeObserverMock {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    globalThis.ResizeObserver = ResizeObserverMock as unknown as typeof ResizeObserver;
  }

  if (typeof Element !== "undefined" && typeof Element.prototype.scrollIntoView !== "function") {
    // oxlint-disable-next-line eslint/no-extend-native -- jsdom has no scrollIntoView, Base UI menus call it
    Object.defineProperty(Element.prototype, "scrollIntoView", {
      configurable: true,
      value: () => {},
      writable: true,
    });
  }
}
