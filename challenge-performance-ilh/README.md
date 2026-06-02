# challenge-performance-ilh

Performance testing con k6 para el endpoint POST /products/add.

---

## Requisitos

- k6 instalado en tu máquina

Instalar k6:

Windows:
winget install k6

macOS:
brew install k6

Verificar:
k6 version

---

## Qué hace este test

1. Obtiene un JWT automáticamente via POST /auth/login
2. Usa ese token para hacer requests al endpoint POST /products/add
3. Genera un título único por cada request para cumplir el requisito del endpoint
4. Mide throughput, tiempos de respuesta y tasa de error

---

## Ejecución

Escenario 50 TPS durante 1 minuto:
k6 run --env SCENARIO=50tps scripts/k6-performance.js

Escenario 100 TPS durante 1 minuto:
k6 run --env SCENARIO=100tps scripts/k6-performance.js

Con reporte en JSON:
k6 run --env SCENARIO=50tps --out json=reports/results-50tps.json scripts/k6-performance.js
k6 run --env SCENARIO=100tps --out json=reports/results-100tps.json scripts/k6-performance.js

---

## Métricas que se miden

- Throughput (requests por segundo)
- Error rate
- Avg response time
- p90 y p95
- Max response time

---

## Estructura

scripts/
  k6-performance.js   → script principal
reports/              → resultados generados (no se suben a git)

---

## Nota

El reporte ejecutivo con los resultados y conclusiones para personas no técnicas
se encuentra en la carpeta reports/ del repositorio.
