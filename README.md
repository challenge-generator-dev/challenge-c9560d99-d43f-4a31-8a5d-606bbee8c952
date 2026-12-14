# Implementación de un sistema de eventos en tiempo real con Kafka y Angular

El sistema debe publicar y consumir eventos en un topic Kafka y mostrarlos en tiempo real en la interfaz de usuario. El objetivo es reflejar el estado de las órdenes en vivo. Los eventos se publicarán desde un servidor (API y lógica de negocio) y se consumirán en un cliente (interfaz de usuario) construido con Angular. La infraestructura como código ya está resuelta por el sistema.

## Informacion General

| Campo | Valor |
|-------|-------|
| **Tema** | Consumo de eventos en tiempo real con Kafka |
| **Nivel** | advanced-l2 |
| **Tipo** | practical |
| **Tiempo estimado** | 10 horas |

## Fases del Reto

### Fase 0: Configuración del Proyecto

**Objetivo:** Tener el proyecto base del reto funcionando en tu máquina: clonar el repositorio, instalar las herramientas y ejecutar el comando de verificación antes de empezar a practicar.

**Tiempo estimado:** 15-30 minutos

**Instrucciones:**

- Instala las herramientas para ejecutar el proyecto: Node.js 18+ y npm.
- Clona el repositorio del reto (el enlace viene en la entrega del reto y en la sección "Repositorio del Proyecto" del PDF) y ábrelo en tu IDE.
- Instala las dependencias y ejecuta `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q` en la raíz del repositorio.
- Si el comando falla, revisa el mensaje: puede deberse a bloques de práctica (`TODO(reto)`) todavía vacíos; el resto del repositorio no debería romperlo.
- Ubica los archivos de práctica: son los que contienen `TODO(reto)` (búscalos en el repositorio). Lee el README.md y el AGENTS.md antes de empezar.

**Entregable:** Ejecuta `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q`; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar código.

<details>
<summary>Pistas de conocimiento</summary>

- Los archivos con `TODO(reto)` son el ejercicio: el resto del repositorio ya está resuelto y no hace falta tocarlo.
- Si el comando de verificación falla, revisa la versión de las herramientas instaladas antes de modificar código.
- AGENTS.md describe el reto, el comando de verificación y las reglas del repositorio.

</details>

### Fase 1: Configuración del servidor Kafka

**Objetivo:** Configurar un servidor Kafka para publicar y consumir eventos.

**Tiempo estimado:** 2 horas

**Instrucciones:**

- Usa infra-local únicamente como plantilla de apoyo para disponer del broker; no es un componente de práctica.
- Implementa en api la lógica que valida la configuración, comprueba el topic y lo crea cuando corresponda.
- La fase se acredita con los casos aislados de KafkaTopicBootstrapper, no con la sola existencia de un contenedor encendido.

**Entregable:** Módulo de arranque del API que valida la configuración de Kafka y deja el topic requerido listo antes de habilitar la aplicación.

<details>
<summary>Pistas de conocimiento</summary>

- Recuerda que Kafka es un sistema de transmisión de mensajes distribuido, escalable y de alta velocidad.

</details>

### Fase 2: Publicación de eventos en Kafka

**Objetivo:** Publicar eventos en un topic Kafka desde el servidor.

**Tiempo estimado:** 2 horas

**Instrucciones:**

- Crea un endpoint en el servidor que publique eventos en un topic Kafka.
- Verifica que los eventos se publiquen correctamente.

**Entregable:** Endpoint en el servidor que publique eventos en un topic Kafka.

<details>
<summary>Pistas de conocimiento</summary>

- Recuerda que los eventos deben contener información relevante para el negocio.

</details>

### Fase 3: Consumo de eventos en Kafka

**Objetivo:** Consumir eventos de un topic Kafka en el cliente.

**Tiempo estimado:** 3 horas

**Instrucciones:**

- Crea un servicio en el cliente que consuma eventos de un topic Kafka.
- Muestra los eventos en la interfaz de usuario en tiempo real.

**Entregable:** Servicio en el cliente que consuma eventos de un topic Kafka y los muestre en la interfaz de usuario en tiempo real.

<details>
<summary>Pistas de conocimiento</summary>

- Recuerda que los eventos deben mostrarse en tiempo real en la interfaz de usuario.

</details>

### Fase 4: Optimización y pruebas

**Objetivo:** Optimizar el sistema y realizar pruebas de integración.

**Tiempo estimado:** 3 horas

**Instrucciones:**

- Sustituye la optimización genérica por OrderEventReconciler, integrado entre LiveOrderGateway y OrderBoardStore mediante el puerto OrderEventOptimizer.
- Conserva el contrato OrderEvent y el topic existente; la optimización no puede descartar eventos válidos de órdenes distintas.
- La evidencia incluye la pieza integrada, sus casos aislados y una prueba de integración del recorrido endpoint de publicación, broker, consumo, SSE y tablero Angular.
- No se acepta únicamente un informe de optimización o pruebas: debe existir la mejora de producción y su efecto observable en el tablero.

**Entregable:** OrderEventReconciler integrado en el cliente para evitar actualizaciones duplicadas o regresivas, acompañado de la verificación del flujo API, Kafka, SSE y Angular.

<details>
<summary>Pistas de conocimiento</summary>

- Recuerda que el sistema debe ser eficiente y escalable.
- Realiza pruebas de integración para verificar que el sistema funcione correctamente.

</details>

## Dimensiones Evaluadas

- **queEs**: ¿Qué es Kafka y cómo funciona?
- **paraQueSirve**: ¿Para qué sirve Kafka en este sistema?
- **comoSeUsa**: ¿Cómo se usa Kafka para publicar y consumir eventos?
- **erroresComunes**: ¿Qué errores comunes pueden ocurrir al usar Kafka?
- **queDecisionesImplica**: ¿Qué decisiones implica el uso de Kafka en este sistema?

## Criterios de Evaluacion

- Configuración correcta del servidor Kafka.
- Publicación correcta de eventos en Kafka desde el servidor.
- Consumo correcto de eventos en Kafka desde el cliente.
- Mostrar los eventos en la interfaz de usuario en tiempo real.
- Optimización del sistema para ser eficiente y escalable.
- Realización de pruebas de integración para verificar el funcionamiento correcto del sistema.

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

## Pruebas de aceptacion

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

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

## Verificacion

Ejecuta este comando; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar codigo:

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q
```

---

*Reto generado automaticamente por Challenge Generator - Pragma*
