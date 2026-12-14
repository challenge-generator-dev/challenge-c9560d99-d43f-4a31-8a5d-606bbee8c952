# AGENTS.md

Instrucciones para el agente de IA que abra este repositorio (Claude Code, Cursor, Codex, Copilot, Gemini). Se cargan solas: no hay que pegar nada en ningun chat.

## Que es este repositorio

Es el codigo base de un reto de aprendizaje de Pragma: **Implementación de un sistema de eventos en tiempo real con Kafka y Angular**.

| | |
|---|---|
| Tema | Consumo de eventos en tiempo real con Kafka |
| Nivel | advanced-l2 |
| Chapter | Frontend |
| Especialidad | Node |
| Stack | TypeScript / NestJS 10 |
| Patron arquitectonico | hexagonal por puertos y adaptadores, con núcleo de aplicación independiente de Kafka y HTTP; publicación idempotente, consumo con confirmación manual de offsets y proyección SSE en memoria |
| Tiempo estimado | 10 horas |

## Mapa de componentes

El repo tiene una carpeta por componente. Cada uno se instala y verifica dentro de la suya.

| Componente | Carpeta | Rol | Capa | Track | Tecnologias |
|---|---|---|---|---|---|
| `api` | `api/` | practice | server | Node | Apache Kafka |
| `client` | `client/` | chapter, support | client | Angular | Angular |
| `infra-local` | (raiz) | support | infra | Compose local | Apache Kafka |

## Orden de arranque

1. `docker compose up -d` (en la raiz) — levanta la infraestructura local.
2. `cd api && npm install --no-audit --no-fund && npm run build` — componente `api` (practice).
3. `cd client && npm install --no-audit --no-fund && npm run build` — componente `client` (chapter, support).

### Contratos entre componentes

- `api` expone http (api: http://localhost:3000):
  - `POST /api/orders/events`
  - `GET /api/orders/events/stream`
  - `GET /api/health/ready`
- `client` expone http (api: http://localhost:3000):
  - `POST /api/orders/events`
  - `GET /api/orders/events/stream`
  - `GET /api/health/ready`

## Receta del stack

Esqueleto obligatorio:

- `package.json y tsconfig.json en la raiz`
- `src/main.ts como bootstrap`
- `modulo raiz de Nest`
- `src/domain con entidades y puertos`
- `src/application con casos de uso`
- `src/infrastructure con repositorios y controller`

Trampas conocidas:

- No inventes versiones de npm. Usa rango con caret (`^5.7.2`) sobre una version que exista, o deja que el paquete la resuelva. Una version inexistente (ej. `@types/react-router-dom@6.19.0`) hace fallar `npm install` con ETARGET y el proyecto no instala.
- Los paquetes `@types/*` solo hacen falta para librerias que no traen sus propios tipos. React Router, NestJS y Prisma ya los traen: agregar `@types/` de esos rompe o sobra.
- El `tsconfig.json` es obligatorio: sin el, `tsc` no sabe que compilar.

Dependencias:

- @nestjs/common 10.4.22
- @nestjs/core 10.4.22
- @nestjs/platform-express 10.4.22
- @types/supertest 7.2.1
- class-transformer 0.5.1
- class-validator 0.15.1
- express 5.3.0
- kafkajs 2.2.4
- reflect-metadata 0.2.2
- rxjs 7.8.2
- ts-node 10.9.2
- @types/express 4.17.25
- @types/node 22.20.5
- typescript 5.7.3
- jest 29.7.0
- ts-jest 29.2.5
- @types/jest 29.5.14

## Tu tarea

Dejar este proyecto en estado **verificable**: que el comando de verificacion corra sin errores. Escribi los archivos en disco, en este repositorio. No generes ZIPs ni archivos adjuntos.

En orden:

1. Segui el orden de arranque del mapa de componentes (infraestructura local primero) y corre `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q` desde la raiz: mira que falla.
2. Completa lo que falte de la lista de abajo: manifiesto de dependencias, punto de entrada, capa de interfaz y las capas del patron declarado.
3. Arregla SOLO los errores que impiden compilar o arrancar.
4. Volve a correr `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q` hasta que pase.
5. Pará ahí.

## Regla dura: las fases son trabajo del humano

**PROHIBIDO implementar los entregables de las fases.** El valor del reto esta en que la persona los resuelva. Tu trabajo es que tenga un proyecto que arranca; el hueco pedagogico se queda como esta.

No resuelvas nada de esto:

- **Fase 1 — Configuración del servidor Kafka**: Módulo de arranque del API que valida la configuración de Kafka y deja el topic requerido listo antes de habilitar la aplicación.
- **Fase 2 — Publicación de eventos en Kafka**: Endpoint en el servidor que publique eventos en un topic Kafka.
- **Fase 3 — Consumo de eventos en Kafka**: Servicio en el cliente que consuma eventos de un topic Kafka y los muestre en la interfaz de usuario en tiempo real.
- **Fase 4 — Optimización y pruebas**: OrderEventReconciler integrado en el cliente para evitar actualizaciones duplicadas o regresivas, acompañado de la verificación del flujo API, Kafka, SSE y Angular.

Distincion operativa:

- **Arreglar** (si): import faltante, tipo que no existe, dependencia sin declarar, error de sintaxis, archivo referenciado que no existe.
- **No tocar** (no): logica de negocio incompleta, validaciones ausentes, secretos hardcodeados, APIs deprecadas que funcionan, concurrencia insegura, patrones mejorables. Eso es lo que la persona tiene que encontrar.

## Superficie de practica (NO completes)

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs. No toques la logica que el reto pide completar.

- [ ] `api/src/application/orders/order-event.service.ts` — La pieza p2 (validación de comandos y orquestación de publicación, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/infrastructure/kafka/kafka-order-event-publisher.ts` — La pieza p3 (adaptación de eventos de dominio a registros Kafka, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/infrastructure/http/order-event-publication.controller.ts` — La pieza p4 (exposición HTTP y mapeo de errores de entrada, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/application/orders/live-order-event-feed.ts` — La pieza p6 (distribución en memoria y aislamiento de suscriptores, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `client/src/app/features/orders/state/order-board.store.ts` — La pieza p9 (estado reactivo de órdenes en Angular, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `client/src/app/features/orders/pages/orders-live-page/orders-live-page.ts` — La pieza p10 (representación reactiva del estado de órdenes, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `client/src/app/features/orders/domain/order-event-reconciler.ts` — La pieza p11 (deduplicación, ordenación por versión y optimización inmutable, fase f4) vive aqui: este archivo es su unico dueno (blueprint v2).

## Mapa de fases

La **Fase 0** es clonar el repositorio, instalar dependencias y correr las pruebas de aceptacion: todas fallan porque la logica de cada pieza esta pendiente.

| Fase | Pieza (skill) | Archivo:simbolo | Criterios | Prueba | Comando |
|------|---------------|-----------------|-----------|--------|---------|
| f1 — Configuración del servidor Kafka | arranque seguro y validación de configuración de mensajería | — | Con configuración válida y broker disponible, el arranque comprueba o crea el topic con los parámetros configurados y solo entonces informa readiness.; Una configuración inválida, un topic incompatible o un broker inaccesible producen un fallo explícito y nunca una readiness falsa.; La lógica se verifica sin un broker real mediante un doble del puerto KafkaAdmin. | `api/src/acceptance/f1.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f2 — Publicación de eventos en Kafka | validación de comandos y orquestación de publicación | `api/src/application/orders/order-event.service.ts:OrderEventService` | Una petición válida publica exactamente un evento en el topic configurado y responde aceptación únicamente después del acuse del broker.; Las peticiones o comandos inválidos se rechazan sin enviar registros a Kafka.; Un fallo o tiempo de espera del productor no se presenta como una publicación exitosa. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Publicación de eventos en Kafka | adaptación de eventos de dominio a registros Kafka | `api/src/infrastructure/kafka/kafka-order-event-publisher.ts:KafkaOrderEventPublisher` | Una petición válida publica exactamente un evento en el topic configurado y responde aceptación únicamente después del acuse del broker.; Las peticiones o comandos inválidos se rechazan sin enviar registros a Kafka.; Un fallo o tiempo de espera del productor no se presenta como una publicación exitosa. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Publicación de eventos en Kafka | exposición HTTP y mapeo de errores de entrada | `api/src/infrastructure/http/order-event-publication.controller.ts:OrderEventPublicationController` | Una petición válida publica exactamente un evento en el topic configurado y responde aceptación únicamente después del acuse del broker.; Las peticiones o comandos inválidos se rechazan sin enviar registros a Kafka.; Un fallo o tiempo de espera del productor no se presenta como una publicación exitosa. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f3 — Consumo de eventos en Kafka | consumo resiliente y confirmación controlada de offsets | — | El API entrega cada evento válido al flujo en vivo antes de confirmar su offset y no confirma offsets cuando el manejador falla.; El navegador recibe los eventos mediante SSE; Angular no se conecta directamente al protocolo de Kafka.; La interfaz incorpora eventos nuevos, actualiza una orden sin duplicar su fila y muestra estados de reconexión o error.; Los mensajes venenosos, las desconexiones y la liberación de suscripciones tienen comportamiento verificable. | `api/src/acceptance/f3.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |
| f3 — Consumo de eventos en Kafka | distribución en memoria y aislamiento de suscriptores | `api/src/application/orders/live-order-event-feed.ts:LiveOrderEventFeed` | El API entrega cada evento válido al flujo en vivo antes de confirmar su offset y no confirma offsets cuando el manejador falla.; El navegador recibe los eventos mediante SSE; Angular no se conecta directamente al protocolo de Kafka.; La interfaz incorpora eventos nuevos, actualiza una orden sin duplicar su fila y muestra estados de reconexión o error.; Los mensajes venenosos, las desconexiones y la liberación de suscripciones tienen comportamiento verificable. | `api/src/acceptance/f3.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |
| f3 — Consumo de eventos en Kafka | exposición de eventos del servidor mediante SSE | — | El API entrega cada evento válido al flujo en vivo antes de confirmar su offset y no confirma offsets cuando el manejador falla.; El navegador recibe los eventos mediante SSE; Angular no se conecta directamente al protocolo de Kafka.; La interfaz incorpora eventos nuevos, actualiza una orden sin duplicar su fila y muestra estados de reconexión o error.; Los mensajes venenosos, las desconexiones y la liberación de suscripciones tienen comportamiento verificable. | `api/src/acceptance/f3.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |
| f3 — Consumo de eventos en Kafka | consumo SSE desde Angular y manejo del ciclo de conexión | — | El API entrega cada evento válido al flujo en vivo antes de confirmar su offset y no confirma offsets cuando el manejador falla.; El navegador recibe los eventos mediante SSE; Angular no se conecta directamente al protocolo de Kafka.; La interfaz incorpora eventos nuevos, actualiza una orden sin duplicar su fila y muestra estados de reconexión o error.; Los mensajes venenosos, las desconexiones y la liberación de suscripciones tienen comportamiento verificable. | — | — |
| f3 — Consumo de eventos en Kafka | estado reactivo de órdenes en Angular | `client/src/app/features/orders/state/order-board.store.ts:OrderBoardStore` | El API entrega cada evento válido al flujo en vivo antes de confirmar su offset y no confirma offsets cuando el manejador falla.; El navegador recibe los eventos mediante SSE; Angular no se conecta directamente al protocolo de Kafka.; La interfaz incorpora eventos nuevos, actualiza una orden sin duplicar su fila y muestra estados de reconexión o error.; Los mensajes venenosos, las desconexiones y la liberación de suscripciones tienen comportamiento verificable. | — | — |
| f3 — Consumo de eventos en Kafka | representación reactiva del estado de órdenes | `client/src/app/features/orders/pages/orders-live-page/orders-live-page.ts:OrdersLivePage` | El API entrega cada evento válido al flujo en vivo antes de confirmar su offset y no confirma offsets cuando el manejador falla.; El navegador recibe los eventos mediante SSE; Angular no se conecta directamente al protocolo de Kafka.; La interfaz incorpora eventos nuevos, actualiza una orden sin duplicar su fila y muestra estados de reconexión o error.; Los mensajes venenosos, las desconexiones y la liberación de suscripciones tienen comportamiento verificable. | — | — |
| f4 — Optimización y pruebas | deduplicación, ordenación por versión y optimización inmutable | `client/src/app/features/orders/domain/order-event-reconciler.ts:OrderEventReconciler` | Los eventos duplicados o con una versión anterior no producen una nueva emisión de estado ni una actualización innecesaria del DOM.; Los eventos nuevos y válidos siguen actualizando la interfaz sin recargar la página.; La caché de identificadores para deduplicación tiene capacidad acotada.; Una prueba de integración recorre publicación HTTP, Kafka, consumo, SSE y representación del estado en Angular. | — | — |

## Pruebas de aceptacion y ubicacion de la logica

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

La logica de cada pieza va en su archivo; no la muevas a otro.

## Lo que falta y tenes que completar

No se detectaron huecos: estan los archivos declarados, el boilerplate del stack y ninguna referencia quedo colgando. Igual corre el comando de verificacion — que los archivos existan no garantiza que compilen.

### Presentes (45)

- `api/package.json`
- `api/tsconfig.json`
- `api/src/domain/orders/models/order-event.models.ts`
- `api/src/domain/orders/ports/order-event.ports.ts`
- `api/src/domain/messaging/models/kafka-settings.models.ts`
- `api/src/domain/messaging/ports/kafka-admin.port.ts`
- `api/src/infrastructure/config/messaging.config.ts`
- `api/src/infrastructure/kafka/kafka.clients.ts`
- `api/src/application/messaging/kafka-topic-bootstrapper.ts`
- `api/src/application/orders/order-event.service.ts`
- `api/src/infrastructure/kafka/kafka-order-event-publisher.ts`
- `api/src/infrastructure/http/order-event-publication.controller.ts`
- `api/src/infrastructure/kafka/kafka-order-event-consumer.ts`
- `api/src/application/orders/live-order-event-feed.ts`
- `api/src/acceptance/f1.test.ts`
- `api/src/acceptance/f2.test.ts`
- `api/src/acceptance/f3.test.ts`
- `api/src/infrastructure/kafka/kafka-runtime.lifecycle.ts`
- `api/src/infrastructure/http/order-events.http.models.ts`
- `api/src/infrastructure/http/order-event-sse.endpoint.ts`
- `api/src/infrastructure/http/messaging-health.controller.ts`
- `api/src/infrastructure/http/api-http-exception.filter.ts`
- `api/src/infrastructure/kafka/kafkajs-admin.adapter.ts`
- `api/src/app.module.ts`
- `api/src/main.ts`
- `client/src/app/app.component.ts`
- `client/package.json`
- `client/angular.json`
- `client/tsconfig.json`
- `client/tsconfig.app.json`
- `client/src/index.html`
- `client/src/styles.css`
- `client/src/main.ts`
- `client/src/app/app.config.ts`
- `client/src/app/features/orders/models/order-board.models.ts`
- `client/src/app/features/orders/ports/order-board.ports.ts`
- `client/src/app/core/config/live-stream.config.ts`
- `client/src/app/features/orders/data-access/event-source.factory.ts`
- `client/src/app/features/orders/data-access/sse-order-event-client.ts`
- `client/src/app/features/orders/state/order-board.store.ts`
- `client/src/app/features/orders/pages/orders-live-page/orders-live-page.ts`
- `client/src/app/features/orders/domain/order-event-reconciler.ts`
- `docker-compose.yml`
- `infra-local/README.md`
- `infra-local/kafka/create-topics.sh`

### Capas del patron declarado

Son las capas que la propuesta arquitectonica plantea, marcadas segun existan hoy en el repo. Orientan donde poner el codigo nuevo; no son una condicion para compilar.

- `api` (presente)
- `api/src` (presente)
- `api/src/domain/orders/models` (presente)
- `api/src/domain/orders/ports` (presente)
- `api/src/domain/messaging/models` (presente)
- `api/src/domain/messaging/ports` (presente)
- `api/src/application/orders` (presente)
- `api/src/application/messaging` (presente)
- `api/src/infrastructure/config` (presente)
- `api/src/infrastructure/kafka` (presente)
- `api/src/infrastructure/http` (presente)
- `api/src/integration` (ausente)
- `client` (presente)
- `client/src/app` (presente)
- `client/src/app/core/config` (presente)
- `client/src/app/features/orders` (presente)
- `client/src/app/features/orders/models` (presente)
- `client/src/app/features/orders/ports` (presente)
- `client/src/app/features/orders/data-access` (presente)
- `client/src/app/features/orders/domain` (presente)
- `client/src/app/features/orders/state` (presente)
- `client/src/app/features/orders/pages/orders-live-page` (presente)

## Verificacion

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q
```

El comando tiene que pasar SIN implementar los archivos de la superficie de practica: solo andamiaje.

Ese comando pasando es la definicion de "terminado" para vos.

## Convenciones que tenes que respetar

- Un solo ecosistema: no declares librerias de otro lenguaje ni mezcles gestores de paquetes.
- Toda libreria que uses tiene que estar declarada en el manifiesto de dependencias.
- Todo import declarado tiene que usarse; todo tipo usado tiene que existir o venir de una dependencia declarada.
- Cada componente vive en su carpeta: instala y compila dentro de ella, y no muevas archivos entre componentes.
- Respeta los contratos entre componentes (endpoints, topics) tal como estan declarados en el mapa de componentes.
- El patron es **hexagonal por puertos y adaptadores, con núcleo de aplicación independiente de Kafka y HTTP; publicación idempotente, consumo con confirmación manual de offsets y proyección SSE en memoria**: los contratos (interfaces, puertos) los define la capa interna y los implementa la externa, nunca al revés.
- Los archivos que crees llevan implementacion real, no stubs: sin `TODO`, sin cuerpos vacios, sin `// getters y setters`.

## Contexto del candidato

Sirve para calibrar el nivel del codigo, no para resolver las fases.

- Perfil: Chapter Frontend, Especialidad Desarrollador, Tecnología Angular, Advanced L2
- Brecha que el reto ataca: Publicar y consumir eventos en un topic Kafka y mostrarlos en tiempo real (corrida e2e c1-2)
- Mision: Mostrar en vivo el estado de las ordenes

---

*Generado por Challenge Generator — Pragma. `README.md` tiene el enunciado completo del reto para la persona. `PROMPT_MEJORA.md` es la variante para pegar en un chat, si se prefiere ese flujo.*
