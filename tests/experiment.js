import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = 'http://127.0.0.1:8765';

export const options = {
  vus: 3,
  duration: '30s',
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(95)', 'p(99)'],
  thresholds: {
    'http_req_duration{endpoint:items}': ['p(95)>=0'],
    'http_req_duration{endpoint:report}': ['p(95)>=0'],
  },
};

function parseJson(response) {
  try {
    return response.json();
  } catch {
    return null;
  }
}

export default function () {
  for (let i = 0; i < 2; i++) {
    const items = http.get(`${BASE_URL}/api/items?limit=10`, {
      tags: { endpoint: 'items' },
    });

    const itemsData = parseJson(items);

    check(items, {
      'items: status 200': (r) => r.status === 200,
      'items: valid structure': () =>
        Array.isArray(itemsData?.items) &&
        itemsData.items.length > 0 &&
        itemsData.items.every(
          (item) =>
            item !== null &&
            typeof item.id === 'number' &&
            typeof item.name === 'string' &&
            typeof item.price === 'number'
        ),
    });
  }

  const report = http.get(`${BASE_URL}/api/report`, {
    tags: { endpoint: 'report' },
  });

  const reportData = parseJson(report);

  check(report, {
    'report: status 200': (r) => r.status === 200,
    'report: valid structure': () =>
      Array.isArray(reportData?.summary) &&
      reportData.summary.length === 3 &&
      reportData.summary.every(
        (entry) =>
          entry !== null &&
          typeof entry.category === 'string' &&
          typeof entry.value === 'number'
      ),
  });

  sleep(0.5);
}