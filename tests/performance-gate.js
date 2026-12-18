import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://127.0.0.1:8765';

export const options = {
  vus: 2,
  duration: '15s',
  thresholds: {
    'http_req_duration{endpoint:report}': ['p(95)<60'],
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.99'],
  },
};

export default function () {
  const response = http.get(`${BASE_URL}/api/report`, {
    tags: { endpoint: 'report' },
  });

  let body = null;

  try {
    body = response.json();
  } catch {
    body = null;
  }

  check(response, {
    'report status 200': (r) => r.status === 200,
    'report contains summary': () =>
      Array.isArray(body?.summary) && body.summary.length === 3,
  });

  sleep(0.25);
}