/* Smoke test for Home OS: runs app.js with a minimal DOM stub (no browser). */
'use strict';

const path = require('path');
const assert = require('assert');

function createElement(id) {
  return {
    id,
    textContent: '',
    innerHTML: '',
    className: '',
    value: '',
    disabled: false,
    dataset: {},
    classList: { add() {}, remove() {}, toggle() {} },
    addEventListener() {},
    querySelector() { return createElement('sub'); },
    querySelectorAll() { return []; },
    appendChild() {},
  };
}

const elements = new Map();
const getElement = (sel) => {
  if (!elements.has(sel)) elements.set(sel, createElement(sel));
  return elements.get(sel);
};

const storage = new Map();

global.document = {
  querySelector: getElement,
  querySelectorAll: () => [],
};
global.localStorage = {
  getItem: (k) => (storage.has(k) ? storage.get(k) : null),
  setItem: (k, v) => storage.set(k, String(v)),
};
global.location = { hostname: '127.0.0.1' };
global.fetch = () => Promise.reject(new Error('offline during test'));
global.setInterval = () => 0; // keep the process short-lived

require(path.join(__dirname, '..', 'app.js'));

setTimeout(() => {
  assert.match(getElement('#bigClock').textContent, /^\d{2}:\d{2}$/, 'clock renders HH:MM');
  assert.ok(getElement('#dateLine').textContent.length > 0, 'date line renders');
  assert.match(getElement('#hostLine').textContent, /^host: /, 'host line renders');
  assert.ok(getElement('#serviceList').innerHTML.includes('Deck'), 'service list renders');
  assert.ok(getElement('#messages').innerHTML.length > 0, 'messages panel renders');
  console.log('home-os smoke test: OK');
}, 100);
