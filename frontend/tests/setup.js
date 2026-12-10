// Vitest global setup: silence React act warnings, stub browser APIs
// missing from jsdom that imported modules touch at load time.
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.WebSocket ??= class {
  constructor() {}
  close() {}
  send() {}
};
