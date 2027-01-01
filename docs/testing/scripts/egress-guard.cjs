// Test-process boundary: actual SDK requests are denied, never replaced by successes.
const http = require('http');
const https = require('https');
for (const mod of [http, https]) {
  for (const name of ['request', 'get']) {
    const original = mod[name];
    mod[name] = function (...args) {
      const input = args[0];
      let host = typeof input === 'string' || input instanceof URL ? new URL(input).hostname : (input.hostname || input.host || 'localhost');
      host = host.replace(/:\d+$/, '');
      if (!['localhost', '127.0.0.1', '[::1]', '::1'].includes(host)) throw new Error('AUDIT_EXTERNAL_EGRESS_DENIED');
      return original.apply(this, args);
    };
  }
}
