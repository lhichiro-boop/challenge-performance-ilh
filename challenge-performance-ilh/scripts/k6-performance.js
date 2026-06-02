import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend, Counter } from 'k6/metrics';

const errorRate = new Rate('error_rate');
const responseTime = new Trend('response_time', true);
const successCounter = new Counter('successful_requests');

const scenario = __ENV.SCENARIO || '50tps';

export const options = {
  scenarios: {
    load_test: {
      executor: 'constant-arrival-rate',
      rate: scenario === '100tps' ? 100 : 50,
      timeUnit: '1s',
      duration: '1m',
      preAllocatedVUs: scenario === '100tps' ? 120 : 60,
      maxVUs: scenario === '100tps' ? 200 : 100,
    },
  },
  thresholds: {
    http_req_duration: ['p(90)<3000', 'p(95)<5000'],
    error_rate: ['rate<0.05'],
  },
};

export function setup() {
  const res = http.post(
    'https://dummyjson.com/auth/login',
    JSON.stringify({
      username: 'emilys',
      password: 'emilyspass',
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );

  if (res.status !== 200) {
    throw new Error(`Login fallido: ${res.status}`);
  }

  const token = JSON.parse(res.body).accessToken;
  console.log('Token obtenido correctamente');
  return { token };
}

export default function (data) {
  const { token } = data;

  const uniqueTitle = `product-${Date.now()}-vu${__VU}-iter${__ITER}`;

  const payload = JSON.stringify({
    title: uniqueTitle,
    price: parseFloat((Math.random() * 1000).toFixed(2)),
  });

  const params = {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  };

  const start = Date.now();
  const res = http.post('https://dummyjson.com/products/add', payload, params);
  const duration = Date.now() - start;

  responseTime.add(duration);

  const success = check(res, {
    'status 200 o 201': (r) => r.status === 200 || r.status === 201,
    'tiene id en respuesta': (r) => {
      try {
        return JSON.parse(r.body).id !== undefined;
      } catch {
        return false;
      }
    },
    'tiempo menor a 10s': () => duration < 10000,
  });

  errorRate.add(!success);
  if (success) successCounter.add(1);
}
