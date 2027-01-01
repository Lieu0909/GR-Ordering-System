import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  pretendToBeVisual: true,
  url: "http://localhost/",
});

const { window } = dom;

function setGlobal(key: string, value: unknown) {
  Object.defineProperty(globalThis, key, {
    configurable: true,
    writable: true,
    value,
  });
}

setGlobal("window", window);
setGlobal("document", window.document);
setGlobal("navigator", window.navigator);
setGlobal("HTMLElement", window.HTMLElement);
setGlobal("HTMLButtonElement", window.HTMLButtonElement);
setGlobal("HTMLInputElement", window.HTMLInputElement);
setGlobal("HTMLFormElement", window.HTMLFormElement);
setGlobal("Node", window.Node);
setGlobal("DocumentFragment", window.DocumentFragment);
setGlobal("MutationObserver", window.MutationObserver);
setGlobal("getComputedStyle", window.getComputedStyle.bind(window));
setGlobal("requestAnimationFrame", (callback: FrameRequestCallback) =>
  window.setTimeout(() => callback(Date.now()), 0),
);
setGlobal("cancelAnimationFrame", (id: number) => window.clearTimeout(id));
setGlobal("IS_REACT_ACT_ENVIRONMENT", true);
if (!globalThis.URL.createObjectURL) {
  let count = 0;
  globalThis.URL.createObjectURL = () => `blob:test-${++count}`;
  globalThis.URL.revokeObjectURL = () => undefined;
}
