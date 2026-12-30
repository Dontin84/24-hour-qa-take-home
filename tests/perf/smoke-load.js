import http from 'k6/http';
import { check } from 'k6';

/**
 * Safe micro-benchmark for JSONPlaceholder (read-only, zero side effects).
 * Sends at most 1 request/second for 60 seconds (60 total requests).
 *
 * Usage:
 *   k6 inspect tests/perf/smoke-load.js   # Dry-run validation
 *   k6 run tests/perf/smoke-load.js       # Execute gentle 60s check
 */
export const options = {
  scenarios: {
    gentle_smoke: {
      executor: 'constant-arrival-rate',
      rate: 1,
      timeUnit: '1s',
      duration: '60s',
      preAllocatedVUs: 2,
      maxVUs: 4,
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],       // < 1% errors
    http_req_duration: ['p(95)<500'],     // 95% of requests under 500ms
    checks: ['rate>0.99'],
  },
};

export default function () {
  const res = http.get('https://jsonplaceholder.typicode.com/posts/1', {
    headers: { Accept: 'application/json' },
    timeout: '5s',
  });

  check(res, {
    'status is 200': (r) => r.status === 200,
    'response has id 1': (r) => {
      try {
        return JSON.parse(r.body).id === 1;
      } catch {
        return false;
      }
    },
  });
}
