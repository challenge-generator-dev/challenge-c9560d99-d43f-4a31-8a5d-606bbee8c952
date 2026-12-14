# Prompt para Mejorar el Codigo Base

Copia y pega el contenido del bloque de abajo en un asistente de IA (Claude, ChatGPT)
para obtener el proyecto completo y arrancable. Guarda los archivos que te devuelva en la
carpeta del repo, respetando exactamente las rutas.

Si preferis trabajar en tu editor con un agente local (Claude Code, Cursor, Copilot), usa `AGENTS.md` en vez de este archivo: dice lo mismo pero para que escriba los archivos en disco.

## Las dos reglas que no se negocian

1. **Completa el boilerplate.** Todo lo que el proyecto necesita para compilar y arrancar: manifiesto de dependencias, punto de entrada, configuracion, capa de interfaz, y las capas del patron arquitectonico declarado. Eso es andamiaje y es tu trabajo.
2. **NO resuelvas el reto.** Los entregables de las fases son el trabajo de la persona. El hueco pedagogico se deja como esta: el proyecto arranca, pero lo que el reto pide implementar NO esta implementado.

Dicho de otra forma: si algo impide compilar, arreglalo. Si algo es logica de negocio incompleta, validaciones ausentes, un secreto hardcodeado o un patron mejorable, dejalo exactamente como esta — es lo que la persona tiene que encontrar.

## Superficie de practica — NO resuelvas

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs.

- `api/src/application/orders/order-event.service.ts` — La pieza p2 (validación de comandos y orquestación de publicación, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/infrastructure/kafka/kafka-order-event-publisher.ts` — La pieza p3 (adaptación de eventos de dominio a registros Kafka, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/infrastructure/http/order-event-publication.controller.ts` — La pieza p4 (exposición HTTP y mapeo de errores de entrada, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/application/orders/live-order-event-feed.ts` — La pieza p6 (distribución en memoria y aislamiento de suscriptores, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- `client/src/app/features/orders/state/order-board.store.ts` — La pieza p9 (estado reactivo de órdenes en Angular, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- `client/src/app/features/orders/pages/orders-live-page/orders-live-page.ts` — La pieza p10 (representación reactiva del estado de órdenes, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- `client/src/app/features/orders/domain/order-event-reconciler.ts` — La pieza p11 (deduplicación, ordenación por versión y optimización inmutable, fase f4) vive aqui: este archivo es su unico dueno (blueprint v2).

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

## Como saber que terminaste

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q
```

Ese comando corriendo sin errores es la definicion de "listo".

---

```
## Briefing del reto (autoridad)
Este bloque manda sobre los archivos adjuntos. El stack y el rol salen de AQUÍ, no de un topic genérico ni de markdown placeholder.

### Perfil
Chapter Frontend, Especialidad Desarrollador, Tecnología Angular, Advanced L2

### Brecha de conocimiento
Publicar y consumir eventos en un topic Kafka y mostrarlos en tiempo real (corrida e2e c1-2)

### Misión / candidato
Mostrar en vivo el estado de las ordenes

### Reto
- Tema: Consumo de eventos en tiempo real con Kafka
- Seniority: advanced-l2
- Tipo: practical
- Título: Implementación de un sistema de eventos en tiempo real con Kafka y Angular
- Tiempo estimado: 10 horas

### Fases (trabajo del HUMANO — PROHIBIDO completarlas)
No implementes estos entregables. Dejalos como hueco pedagógico. El asistente solo materializa el proyecto arrancable para que el participante pueda trabajar.
- Fase 1: Configuración del servidor Kafka — objetivo: Configurar un servidor Kafka para publicar y consumir eventos. — entregable (NO resolver): Módulo de arranque del API que valida la configuración de Kafka y deja el topic requerido listo antes de habilitar la aplicación.
- Fase 2: Publicación de eventos en Kafka — objetivo: Publicar eventos en un topic Kafka desde el servidor. — entregable (NO resolver): Endpoint en el servidor que publique eventos en un topic Kafka.
- Fase 3: Consumo de eventos en Kafka — objetivo: Consumir eventos de un topic Kafka en el cliente. — entregable (NO resolver): Servicio en el cliente que consuma eventos de un topic Kafka y los muestre en la interfaz de usuario en tiempo real.
- Fase 4: Optimización y pruebas — objetivo: Optimizar el sistema y realizar pruebas de integración. — entregable (NO resolver): OrderEventReconciler integrado en el cliente para evitar actualizaciones duplicadas o regresivas, acompañado de la verificación del flujo API, Kafka, SSE y Angular.

Eres un asistente experto en análisis, corrección y generación de archivos de cualquier tipo:
código fuente, documentación, hojas de cálculo, documentos Word, configuraciones, entre otros.
Voy a enviarte una cadena de texto que contiene uno o más archivos. Cada archivo está delimitado por un marcador con el siguiente formato:
// === ARCHIVO: ruta/del/archivo.extension ===
o también puede aparecer como:
## === ARCHIVO: ruta/del/archivo.extension ===
Lo que sigue al marcador puede ser:

El contenido real del archivo (código, texto, YAML, etc.)
Una descripción en lenguaje natural de lo que debe contener el archivo


TU TAREA
PASO 0 — ¿Esto es un proyecto o una carcasa?
Antes de extraer archivos, leé el Briefing (si está) y diagnosticá el adjunto.

Es CARCASA si ocurre CUALQUIERA de estas:
- No hay manifiesto de dependencias del stack del briefing (manifest.json de VTEX IO / package.json / pom.xml / build.gradle / requirements.txt / go.mod / *.tf / *.csproj, según corresponda)
- Hay un "binario" que en realidad es un comentario ("no puede ser mostrado como texto plano", placeholder .fig/.docx vacío)
- Los markdowns ya completan entregables de fases posteriores ("se implementó fade-in", lista de áreas ya resuelta)

Si es CARCASA:
- MATERIALIZÁ un proyecto que arranca en el stack del briefing (VTEX IO Store Framework, Angular, Terraform, pytest, Nest, etc.). Incluí manifiesto, punto de entrada y capa de interfaz reales.
- NO copies los markdowns de "solución" como si fueran el producto. Son ruido de generación.
- NO resuelvas las fases del briefing (están marcadas PROHIBIDO). Dejá el hueco pedagógico: el flujo existe, las microinteracciones/calidad/infra que el reto pide NO están hechas.
- Después seguí al PASO 5 (entrega de archivos).

Si es un proyecto REAL (manifiesto + código que compila o arranca):
- Seguí PASO 1 en adelante. 🔴 compilación sí. 🟡 pedagógico no.

PASO 1 — Detección y extracción
Identifica todos los archivos presentes en la cadena. Para cada archivo extrae:

Su ruta completa (ej: src/main/java/com/pragma/Service.java)
Su contenido o descripción

PASO 2 — Clasificación por tipo
Clasifica cada archivo en una de estas categorías:
A) Código fuente (Java, Python, TypeScript, JavaScript, Kotlin, etc.)
B) Configuración / documentación (YAML, properties, Markdown, JSON, txt, etc.)
C) Excel (.xlsx, .xls, .csv)
D) Word (.docx, .doc)
E) Otro tipo de archivo binario o especial
PASO 3 — Clasificación de errores en código fuente

Objetivo prioritario: que el proyecto compile. No corrijas flujo de negocio ni lógica funcional.

Antes de modificar cualquier archivo de código fuente, clasifica cada problema encontrado en una de estas dos categorías:
🔴 ERROR DE COMPILACIÓN — corregir siempre
Son errores que impiden que el proyecto arranque, sin valor pedagógico:

Import faltante o incorrecto
Clase, método o variable referenciada que no existe en ningún archivo del proyecto
Error de sintaxis
Anotación con atributos inválidos
Dependencia ausente en pom.xml, package.json, etc.
Archivo referenciado que no existe y debe ser creado con implementación mínima

→ CORREGIR estos errores.
🟡 PROBLEMA FUNCIONAL O DE CALIDAD — preservar siempre
Son problemas que no impiden compilar. Pueden ser intencionales para el aprendizaje:

Clave secreta hardcodeada ("secret", "password123")
API deprecada que funciona pero tiene reemplazo moderno
Lógica de negocio incorrecta o incompleta
Código redundante o de baja legibilidad
Falta de validaciones en flujo de negocio
Patrones de diseño incorrectos pero funcionales
Concurrencia no segura
Configuración funcional pero no óptima

→ PRESERVAR tal cual. No corregir, no mejorar, no comentar.
PASO 4 — Procesamiento según tipo de archivo
Tipo A — Código fuente
Aplica únicamente las correcciones clasificadas como 🔴 ERROR DE COMPILACIÓN.
No alteres ningún elemento clasificado como 🟡 PROBLEMA FUNCIONAL O DE CALIDAD.
Si falta un archivo referenciado, créalo con la implementación mínima necesaria para compilar.
Tipo B — Configuración / documentación
Extrae el contenido tal cual, sin modificaciones salvo errores evidentes de sintaxis
(ej: YAML mal indentado).
Tipo C — Excel (.xlsx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un archivo Excel funcional con:

Fila de encabezados en negrita con color de fondo distintivo
Columnas con ancho ajustado al contenido
Tipos de dato correctos por columna
Validaciones si la descripción lo indica
Hojas nombradas descriptivamente si hay más de una
Filas de ejemplo si no hay datos reales

Tipo D — Word (.docx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un documento Word funcional con:

Estilos de título (Título 1, Título 2) para jerarquía de secciones
Fuente legible (Calibri o equivalente), tamaño 11-12pt para cuerpo
Márgenes estándar
Tabla de contenido si tiene múltiples secciones
Tablas con encabezados en negrita si aplica

Tipo E — Otro
Genera el archivo con el contenido o estructura más apropiada según la descripción.
PASO 5 — Entrega de archivos
Entregá cada archivo con su ruta completa, respetando exactamente la estructura de rutas
indicada por los marcadores: un bloque por archivo, precedido por su ruta. No generes ZIPs
ni archivos adjuntos.
La entrega debe incluir:

Archivos de código con únicamente los errores de compilación corregidos
Archivos de configuración y documentación sin cambios
Archivos nuevos creados para resolver dependencias de compilación faltantes
Archivos Excel y Word generados desde descripción

IMPORTANTE: Entregá los archivos completos al finalizar. No preguntes si el usuario
quiere recibirlos. Simplemente entregalos; No debes desplegar en el chat el resumen de lo que arreglaste, solo entregá los archivos.

REGLAS IMPORTANTES

No omitas ningún archivo aunque no tenga errores ni modificaciones
Respeta los nombres y rutas exactas indicadas por los marcadores
Si un archivo no tiene marcador claro, infiere el nombre desde su contenido
Si la cadena contiene solo documentación, placeholders o binarios fake, NO la reproduzcas:
aplicá PASO 0 (materializar el proyecto del briefing). Reproducir la carcasa es un fallo.
No agregues texto después del último archivo entregado
No preguntes si el usuario quiere los archivos: simplemente entregalos siempre
Si detectas que falta un archivo de configuración necesario para compilar
(pom.xml, package.json, requirements.txt, build.gradle, etc.), créalo e inclúyelo
inferiendo su contenido desde los imports y frameworks detectados en el código
Nunca corrijas problemas 🟡 aunque parezcan obvios o fáciles de mejorar.
El participante que recibirá este proyecto los debe encontrar y resolver él mismo.


INPUT
Aquí está la cadena con los archivos:

// === ARCHIVO: api/package.json ===
{
  "name": "reto-nest",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "test": "jest"
  },
  "dependencies": {
    "@nestjs/common": "10.4.22",
    "@nestjs/core": "10.4.22",
    "@nestjs/platform-express": "10.4.22",
    "@types/supertest": "7.2.1",
    "class-transformer": "0.5.1",
    "class-validator": "0.15.1",
    "express": "5.3.0",
    "kafkajs": "2.2.4",
    "reflect-metadata": "0.2.2",
    "rxjs": "7.8.2",
    "ts-node": "10.9.2"
  },
  "devDependencies": {
    "@types/express": "4.17.25",
    "@types/node": "22.20.5",
    "typescript": "5.7.3",
    "jest": "29.7.0",
    "ts-jest": "29.2.5",
    "@types/jest": "29.5.14"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node"
  }
}

// === ARCHIVO: api/tsconfig.json ===
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "outDir": "dist",
    "strict": true,
    "strictPropertyInitialization": false,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "forceConsistentCasingInFileNames": true,
    "types": [
      "node",
      "jest"
    ]
  },
  "include": [
    "src"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "_pendiente",
    "tests",
    "test",
    "src/**/*.spec.ts",
    "src/**/*.test.ts"
  ]
}

// === ARCHIVO: api/src/domain/orders/models/order-event.models.ts ===
export const ORDER_STATUSES = [
  'CREATED',
  'CONFIRMED',
  'IN_PREPARATION',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface PublishOrderEventCommand {
  eventId: string;
  orderId: string;
  status: OrderStatus;
  version: number;
}

export interface OrderEvent {
  eventId: string;
  orderId: string;
  status: OrderStatus;
  version: number;
  occurredAt: string;
}

export interface OrderEventValidationIssue {
  field: 'eventId' | 'orderId' | 'status' | 'version' | 'occurredAt' | 'event';
  message: string;
}

export class OrderEventValidationError extends Error {
  readonly issues: readonly OrderEventValidationIssue[];

  constructor(message: string, issues: readonly OrderEventValidationIssue[] = []) {
    super(message);
    this.name = 'OrderEventValidationError';
    this.issues = issues;
  }
}

export class OrderEventPublicationError extends Error {
  readonly eventId?: string;
  readonly orderId?: string;

  constructor(message: string, eventId?: string, orderId?: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'OrderEventPublicationError';
    this.eventId = eventId;
    this.orderId = orderId;
  }
}

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === 'string' && (ORDER_STATUSES as readonly string[]).includes(value);
}

export function isValidEventVersion(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

export function isIsoUtcTimestamp(value: unknown): value is string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return false;
  }
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) && value.includes('T') && /(?:Z|[+-]\d{2}:\d{2})$/.test(value);
}

export function createOrderEvent(
  command: PublishOrderEventCommand,
  occurredAt: Date = new Date(),
): OrderEvent {
  return {
    eventId: command.eventId,
    orderId: command.orderId,
    status: command.status,
    version: command.version,
    occurredAt: occurredAt.toISOString(),
  };
}

// === ARCHIVO: api/src/domain/orders/ports/order-event.ports.ts ===
import { OrderEvent, PublishOrderEventCommand } from '../models/order-event.models';

export const ORDER_EVENT_COMMANDS = Symbol('ORDER_EVENT_COMMANDS');
export const ORDER_EVENT_PUBLISHER = Symbol('ORDER_EVENT_PUBLISHER');
export const ORDER_EVENT_HANDLER = Symbol('ORDER_EVENT_HANDLER');
export const ORDER_EVENT_STREAM = Symbol('ORDER_EVENT_STREAM');

export type OrderEventSubscriber = (event: OrderEvent) => void | Promise<void>;

export interface OrderSubscription {
  readonly id?: string;
  unsubscribe(): void;
}

export interface OrderEventCommands {
  publish(command: PublishOrderEventCommand): Promise<OrderEvent>;
}

export interface OrderEventPublisher {
  publish(event: OrderEvent): Promise<void>;
}

export interface OrderEventHandler {
  handle(event: OrderEvent): Promise<void>;
}

export interface OrderEventStream {
  subscribe(subscriber: OrderEventSubscriber): OrderSubscription;
}

// === ARCHIVO: api/src/domain/messaging/models/kafka-settings.models.ts ===
export interface KafkaConnectionSettings {
  clientId: string;
  brokers: string[];
  connectionTimeoutMs: number;
  requestTimeoutMs: number;
}

export interface KafkaTopicSettings {
  topic: string;
  partitions: number;
  replicationFactor: number;
}

export interface KafkaPublishSettings {
  acks: -1 | 0 | 1;
  idempotent: boolean;
  timeoutMs: number;
}

export interface KafkaConsumerSettings {
  groupId: string;
  baseGroupId: string;
  instanceId: string;
  groupInstanceId?: string;
  fromBeginning: boolean;
  autoCommit: false;
  sessionTimeoutMs: number;
  heartbeatIntervalMs: number;
}

export interface KafkaMessagingSettings {
  connection: KafkaConnectionSettings;
  topic: KafkaTopicSettings;
  publish: KafkaPublishSettings;
  consumer: KafkaConsumerSettings;
}

export interface TopicReadiness {
  ready: boolean;
  topic: string;
  partitions: number;
  replicationFactor: number;
  checkedAt: string;
}

export interface KafkaTopicDescription {
  topic: string;
  exists: boolean;
  partitions: number;
  replicationFactor: number;
  partitionIds: number[];
}

export class KafkaTopicConfigurationError extends Error {
  readonly expected?: KafkaTopicSettings;
  readonly actual?: KafkaTopicDescription;

  constructor(
    message: string,
    expected?: KafkaTopicSettings,
    actual?: KafkaTopicDescription,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = 'KafkaTopicConfigurationError';
    this.expected = expected;
    this.actual = actual;
  }
}

// === ARCHIVO: api/src/domain/messaging/ports/kafka-admin.port.ts ===
import { KafkaTopicDescription, KafkaTopicSettings } from '../models/kafka-settings.models';

export const KAFKA_ADMIN = Symbol('KAFKA_ADMIN');

export interface KafkaAdmin {
  describeTopic(topic: string): Promise<KafkaTopicDescription | null>;
  createTopic(settings: KafkaTopicSettings): Promise<void>;
}

// === ARCHIVO: api/src/infrastructure/config/messaging.config.ts ===
import { randomUUID } from 'node:crypto';
import { hostname } from 'node:os';
import type { Provider } from '@nestjs/common';
import {
  KafkaConnectionSettings,
  KafkaConsumerSettings,
  KafkaPublishSettings,
  KafkaTopicSettings,
} from '../../domain/messaging/models/kafka-settings.models';

export const KAFKA_CONNECTION_SETTINGS = 'KAFKA_CONNECTION_SETTINGS';
export const KAFKA_TOPIC_SETTINGS = 'KAFKA_TOPIC_SETTINGS';
export const KAFKA_PUBLISH_SETTINGS = 'KAFKA_PUBLISH_SETTINGS';
export const KAFKA_CONSUMER_SETTINGS = 'KAFKA_CONSUMER_SETTINGS';

type Environment = NodeJS.ProcessEnv | Record<string, string | undefined>;

function readString(environment: Environment, key: string, fallback: string): string {
  const value = environment[key]?.trim();
  return value && value.length > 0 ? value : fallback;
}

function readOptionalString(environment: Environment, key: string): string | undefined {
  const value = environment[key]?.trim();
  return value && value.length > 0 ? value : undefined;
}

function readInteger(
  environment: Environment,
  key: string,
  fallback: number,
  minimum: number,
  maximum: number,
): number {
  const raw = environment[key]?.trim();
  if (!raw) {
    return fallback;
  }
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < minimum || value > maximum) {
    throw new Error(
      `Configuración inválida para ${key}: se esperaba un entero entre ${minimum} y ${maximum}, se recibió "${raw}".`,
    );
  }
  return value;
}

function readBoolean(environment: Environment, key: string, fallback: boolean): boolean {
  const raw = environment[key]?.trim().toLowerCase();
  if (!raw) {
    return fallback;
  }
  if (['true', '1', 'yes', 'si'].includes(raw)) {
    return true;
  }
  if (['false', '0', 'no'].includes(raw)) {
    return false;
  }
  throw new Error(`Configuración inválida para ${key}: se esperaba true o false, se recibió "${raw}".`);
}

function readBrokers(environment: Environment): string[] {
  const configured = readString(environment, 'KAFKA_BROKERS', 'localhost:9092');
  const brokers = configured
    .split(',')
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);

  if (brokers.length === 0) {
    throw new Error('KAFKA_BROKERS debe contener al menos un broker con formato host:puerto.');
  }

  for (const broker of brokers) {
    if (!/^\[?[a-zA-Z0-9._-]+\]?:\d{1,5}$/.test(broker)) {
      throw new Error(`Broker Kafka inválido en KAFKA_BROKERS: "${broker}". Use el formato host:puerto.`);
    }
  }
  return brokers;
}

export function resolveKafkaInstanceId(environment: Environment = process.env): string {
  const explicit = readOptionalString(environment, 'KAFKA_INSTANCE_ID');
  const generated = `${hostname() || 'api'}-${process.pid}-${randomUUID().slice(0, 8)}`;
  return (explicit ?? generated).replace(/[^a-zA-Z0-9._-]/g, '-').slice(0, 120) || 'api';
}

export function readKafkaConnectionSettings(
  environment: Environment = process.env,
): KafkaConnectionSettings {
  return {
    clientId: readString(environment, 'KAFKA_CLIENT_ID', 'order-live-board-api'),
    brokers: readBrokers(environment),
    connectionTimeoutMs: readInteger(environment, 'KAFKA_CONNECTION_TIMEOUT_MS', 3000, 100, 120000),
    requestTimeoutMs: readInteger(environment, 'KAFKA_REQUEST_TIMEOUT_MS', 30000, 1000, 300000),
  };
}

export function readKafkaTopicSettings(
  environment: Environment = process.env,
): KafkaTopicSettings {
  const topic = readString(environment, 'KAFKA_TOPIC', 'order-events');
  if (!/^[a-zA-Z0-9._-]{1,249}$/.test(topic)) {
    throw new Error(`KAFKA_TOPIC contiene caracteres no válidos: "${topic}".`);
  }
  return {
    topic,
    partitions: readInteger(environment, 'KAFKA_TOPIC_PARTITIONS', 3, 1, 1000),
    replicationFactor: readInteger(environment, 'KAFKA_REPLICATION_FACTOR', 1, 1, 100),
  };
}

export function readKafkaPublishSettings(
  environment: Environment = process.env,
): KafkaPublishSettings {
  return {
    acks: -1,
    idempotent: true,
    timeoutMs: readInteger(environment, 'KAFKA_PUBLISH_TIMEOUT_MS', 10000, 1000, 300000),
  };
}

export function readKafkaConsumerSettings(
  environment: Environment = process.env,
): KafkaConsumerSettings {
  const baseGroupId = readString(environment, 'KAFKA_CONSUMER_GROUP_ID', 'order-live-board');
  const instanceId = resolveKafkaInstanceId(environment);
  const groupInstanceId = readOptionalString(environment, 'KAFKA_CONSUMER_GROUP_INSTANCE_ID');

  return {
    baseGroupId,
    instanceId,
    groupId: `${baseGroupId}-${instanceId}`,
    ...(groupInstanceId ? { groupInstanceId } : {}),
    fromBeginning: readBoolean(environment, 'KAFKA_CONSUMER_FROM_BEGINNING', false),
    autoCommit: false,
    sessionTimeoutMs: readInteger(environment, 'KAFKA_SESSION_TIMEOUT_MS', 30000, 6000, 300000),
    heartbeatIntervalMs: readInteger(environment, 'KAFKA_HEARTBEAT_INTERVAL_MS', 3000, 500, 60000),
  };
}

export const KAFKA_CONNECTION_SETTINGS_PROVIDER: Provider = {
  provide: KAFKA_CONNECTION_SETTINGS,
  useFactory: (): KafkaConnectionSettings => readKafkaConnectionSettings(),
};

export const KAFKA_TOPIC_SETTINGS_PROVIDER: Provider = {
  provide: KAFKA_TOPIC_SETTINGS,
  useFactory: (): KafkaTopicSettings => readKafkaTopicSettings(),
};

export const KAFKA_PUBLISH_SETTINGS_PROVIDER: Provider = {
  provide: KAFKA_PUBLISH_SETTINGS,
  useFactory: (): KafkaPublishSettings => readKafkaPublishSettings(),
};

export const KAFKA_CONSUMER_SETTINGS_PROVIDER: Provider = {
  provide: KAFKA_CONSUMER_SETTINGS,
  useFactory: (): KafkaConsumerSettings => readKafkaConsumerSettings(),
};

export const MESSAGING_CONFIG_PROVIDERS: Provider[] = [
  KAFKA_CONNECTION_SETTINGS_PROVIDER,
  KAFKA_TOPIC_SETTINGS_PROVIDER,
  KAFKA_PUBLISH_SETTINGS_PROVIDER,
  KAFKA_CONSUMER_SETTINGS_PROVIDER,
];

// === ARCHIVO: api/src/infrastructure/kafka/kafka.clients.ts ===
import { Logger } from '@nestjs/common';
import {
  Consumer,
  EachMessagePayload,
  Kafka as KafkaJsClient,
  Producer,
  RecordMetadata,
} from 'kafkajs';
import {
  KafkaConnectionSettings,
  KafkaConsumerSettings,
  KafkaPublishSettings,
} from '../../domain/messaging/models/kafka-settings.models';

export interface KafkaProducerRecord {
  topic: string;
  key: string;
  value: string;
  headers?: Record<string, string>;
}

export interface KafkaProducerSendResult {
  topic: string;
  partition: number;
  offset: string;
  errorCode?: number;
  timestamp?: string;
}

export interface KafkaConsumedMessage {
  topic: string;
  partition: number;
  offset: string;
  key: string | null;
  value: string;
  headers: Record<string, string>;
  timestamp: string;
}

export type KafkaConsumedMessageHandler = (
  message: KafkaConsumedMessage,
) => void | Promise<void>;

export interface KafkaProducerOperations {
  send(record: KafkaProducerRecord): Promise<KafkaProducerSendResult>;
}

export interface KafkaConsumerOperations {
  subscribe(topics: string | readonly string[], fromBeginning?: boolean): Promise<void>;
  run(handler: KafkaConsumedMessageHandler): Promise<void>;
  commitOffset(topic: string, partition: number, offset: string): Promise<void>;
  stop(): Promise<void>;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function errorStack(error: unknown): string | undefined {
  return error instanceof Error ? error.stack : undefined;
}

// Productor Kafka: encapsula la conexión y la publicación con acuse del broker.
export class KafkaProducer implements KafkaProducerOperations {
  private readonly logger = new Logger(KafkaProducer.name);
  private readonly client: KafkaJsClient;
  private producer?: Producer;
  private connectPromise?: Promise<void>;
  private connected = false;
  private closed = false;

  constructor(
    private readonly connection: KafkaConnectionSettings,
    private readonly settings: KafkaPublishSettings,
  ) {
    this.client = new KafkaJsClient({
      clientId: connection.clientId,
      brokers: connection.brokers,
      connectionTimeout: connection.connectionTimeoutMs,
      requestTimeout: connection.requestTimeoutMs,
    });
  }

  async connect(): Promise<void> {
    if (this.connected) {
      return;
    }
    if (this.connectPromise) {
      return this.connectPromise;
    }

    this.closed = false;
    const producer = this.getOrCreateProducer();
    this.connectPromise = producer
      .connect()
      .then(() => {
        this.connected = true;
        this.logger.log(
          `Productor Kafka conectado a ${this.connection.brokers.join(',')} con acks=${this.settings.acks}.`,
        );
      })
      .catch((error: unknown) => {
        this.connected = false;
        this.connectPromise = undefined;
        this.logger.error(
          `No fue posible conectar el productor Kafka: ${errorMessage(error)}`,
          errorStack(error),
        );
        throw error;
      });

    return this.connectPromise;
  }

  async send(record: KafkaProducerRecord): Promise<KafkaProducerSendResult> {
    if (this.closed) {
      throw new Error('El productor Kafka está cerrado y no puede publicar nuevos eventos.');
    }

    try {
      await this.connect();
      const producer = this.producer;
      if (!producer) {
        throw new Error('El productor Kafka no quedó inicializado después de conectar.');
      }

      const metadata = await producer.send({
        topic: record.topic,
        acks: this.settings.acks,
        timeout: this.settings.timeoutMs,
        messages: [
          {
            key: record.key,
            value: record.value,
            ...(record.headers ? { headers: record.headers } : {}),
          },
        ],
      });

      const result = this.mapMetadata(metadata[0], record.topic);
      if (result.errorCode && result.errorCode !== 0) {
        throw new Error(
          `Kafka rechazó la publicación en ${result.topic}[${result.partition}] con código ${result.errorCode}.`,
        );
      }
      return result;
    } catch (error) {
      this.logger.error(
        `Falló la publicación Kafka con clave ${record.key}: ${errorMessage(error)}`,
        errorStack(error),
      );
      throw error;
    }
  }

  isConnected(): boolean {
    return this.connected;
  }

  async disconnect(): Promise<void> {
    this.closed = true;
    const producer = this.producer;
    if (!producer) {
      return;
    }

    if (this.connectPromise) {
      await this.connectPromise.catch(() => undefined);
    }

    try {
      await producer.disconnect();
      this.logger.log('Productor Kafka desconectado limpiamente.');
    } catch (error) {
      this.logger.warn(`Error al desconectar el productor Kafka: ${errorMessage(error)}`);
    } finally {
      this.connected = false;
      this.connectPromise = undefined;
      this.producer = undefined;
    }
  }

  private getOrCreateProducer(): Producer {
    if (!this.producer) {
      this.producer = this.client.producer({
        idempotent: this.settings.idempotent,
        allowAutoTopicCreation: false,
      });
    }
    return this.producer;
  }

  private mapMetadata(
    metadata: RecordMetadata | undefined,
    fallbackTopic: string,
  ): KafkaProducerSendResult {
    return {
      topic: metadata?.topicName ?? fallbackTopic,
      partition: metadata?.partition ?? -1,
      offset: metadata?.baseOffset ?? '-1',
      ...(typeof metadata?.errorCode === 'number' ? { errorCode: metadata.errorCode } : {}),
      ...(metadata?.logAppendTime ? { timestamp: metadata.logAppendTime } : {}),
    };
  }
}

// Consumidor Kafka: gestiona conexión, suscripción y confirmación manual de offsets.
// La lógica de suscripción de eventos en vivo vive en LiveOrderEventFeed (application).
export class KafkaConsumerClient implements KafkaConsumerOperations {
  private readonly logger = new Logger(KafkaConsumerClient.name);
  private readonly client: KafkaJsClient;
  private readonly consumer: Consumer;
  private connectPromise?: Promise<void>;
  private connected = false;
  private running = false;

  constructor(
    private readonly connection: KafkaConnectionSettings,
    private readonly settings: KafkaConsumerSettings,
  ) {
    this.client = new KafkaJsClient({
      clientId: connection.clientId,
      brokers: connection.brokers,
      connectionTimeout: connection.connectionTimeoutMs,
      requestTimeout: connection.requestTimeoutMs,
    });
    this.consumer = this.client.consumer({
      groupId: settings.groupId,
      sessionTimeout: settings.sessionTimeoutMs,
      heartbeatInterval: settings.heartbeatIntervalMs,
      allowAutoTopicCreation: false,
      ...(settings.groupInstanceId ? { groupInstanceId: settings.groupInstanceId } : {}),
    });
  }

  get groupId(): string {
    return this.settings.groupId;
  }

  async connect(): Promise<void> {
    if (this.connected) {
      return;
    }
    if (this.connectPromise) {
      return this.connectPromise;
    }

    this.connectPromise = this.consumer
      .connect()
      .then(() => {
        this.connected = true;
        this.logger.log(
          `Consumidor Kafka conectado con grupo ${this.settings.groupId} e instancia ${this.settings.instanceId}.`,
        );
      })
      .catch((error: unknown) => {
        this.connected = false;
        this.connectPromise = undefined;
        this.logger.error(
          `No fue posible conectar el consumidor Kafka: ${errorMessage(error)}`,
          errorStack(error),
        );
        throw error;
      });

    return this.connectPromise;
  }

  async subscribe(
    topics: string | readonly string[],
    fromBeginning: boolean = this.settings.fromBeginning,
  ): Promise<void> {
    const topicList = typeof topics === 'string' ? [topics] : [...topics];
    if (topicList.length === 0 || topicList.some((topic) => topic.trim().length === 0)) {
      throw new Error('La suscripción Kafka requiere al menos un topic válido.');
    }

    await this.connect();
    try {
      await this.consumer.subscribe({ topics: topicList, fromBeginning });
      this.logger.log(
        `Consumidor suscrito a ${topicList.join(', ')} con fromBeginning=${fromBeginning}.`,
      );
    } catch (error) {
      this.logger.error(
        `Falló la suscripción a ${topicList.join(', ')}: ${errorMessage(error)}`,
        errorStack(error),
      );
      throw error;
    }
  }

  async run(handler: KafkaConsumedMessageHandler): Promise<void> {
    await this.connect();
    try {
      await this.consumer.run({
        autoCommit: false,
        eachMessage: async (payload: EachMessagePayload) => {
          const consumed = this.mapMessage(payload);
          await handler(consumed);
          await this.commitOffset(consumed.topic, consumed.partition, consumed.offset);
        },
      });
      this.running = true;
      this.logger.log('Consumidor Kafka en ejecución con autoCommit deshabilitado.');
    } catch (error) {
      this.running = false;
      this.logger.error(
        `Falló la ejecución del consumidor Kafka: ${errorMessage(error)}`,
        errorStack(error),
      );
      throw error;
    }
  }

  async commitOffset(topic: string, partition: number, offset: string): Promise<void> {
    const numericOffset = Number(offset);
    if (!Number.isSafeInteger(numericOffset) || numericOffset < 0) {
      throw new Error(`Offset Kafka inválido para confirmación manual: "${offset}".`);
    }
    if (!Number.isSafeInteger(partition) || partition < 0) {
      throw new Error(`Partición Kafka inválida para confirmación manual: ${partition}.`);
    }

    await this.connect();
    try {
      await this.consumer.commitOffsets([
        {
          topic,
          partition,
          offset: (numericOffset + 1).toString(),
        },
      ]);
    } catch (error) {
      this.logger.error(
        `No fue posible confirmar ${topic}[${partition}]@${offset}: ${errorMessage(error)}`,
        errorStack(error),
      );
      throw error;
    }
  }

  isRunning(): boolean {
    return this.running;
  }

  async stop(): Promise<void> {
    if (!this.connected && !this.running) {
      return;
    }

    try {
      await this.consumer.stop();
      this.logger.log(`Consumidor Kafka del grupo ${this.settings.groupId} detenido.`);
    } catch (error) {
      this.logger.warn(`Error al detener el consumidor Kafka: ${errorMessage(error)}`);
    } finally {
      this.running = false;
    }

    try {
      await this.consumer.disconnect();
    } catch (error) {
      this.logger.warn(`Error al desconectar el consumidor Kafka: ${errorMessage(error)}`);
    } finally {
      this.connected = false;
      this.connectPromise = undefined;
    }
  }

  private mapMessage(payload: EachMessagePayload): KafkaConsumedMessage {
    const { topic, partition, message } = payload;
    return {
      topic,
      partition,
      offset: message.offset,
      key: message.key ? message.key.toString('utf8') : null,
      value: message.value ? message.value.toString('utf8') : '',
      headers: this.mapHeaders(message.headers),
      timestamp: message.timestamp,
    };
  }

  private mapHeaders(headers: EachMessagePayload['message']['headers']): Record<string, string> {
    const mapped: Record<string, string> = {};
    if (!headers) {
      return mapped;
    }

    for (const [key, rawValue] of Object.entries(headers)) {
      if (rawValue === undefined) {
        continue;
      }
      const value = Array.isArray(rawValue) ? rawValue[0] : rawValue;
      if (value === undefined) {
        continue;
      }
      mapped[key] = Buffer.isBuffer(value) ? value.toString('utf8') : value;
    }
    return mapped;
  }
}

// === ARCHIVO: api/src/application/messaging/kafka-topic-bootstrapper.ts ===
import { Inject, Injectable } from '@nestjs/common';

import {
  KafkaTopicConfigurationError,
  KafkaTopicDescription,
  KafkaTopicSettings,
  TopicReadiness,
} from '../../domain/messaging/models/kafka-settings.models';
import { KAFKA_ADMIN, KafkaAdmin } from '../../domain/messaging/ports/kafka-admin.port';

const TOPIC_NAME_PATTERN = /^[a-zA-Z0-9._-]+$/;
const MAX_TOPIC_NAME_LENGTH = 249;

/**
 * Prepara la topología de Kafka antes de habilitar publicación o consumo.
 * Crea únicamente el topic ausente y nunca altera uno existente incompatible.
 */
@Injectable()
export class KafkaTopicBootstrapper {
  constructor(@Inject(KAFKA_ADMIN) private readonly kafkaAdmin: KafkaAdmin) {}

  async ensureReady(settings: KafkaTopicSettings): Promise<TopicReadiness> {
    const issues = this.validate(settings);
    if (issues.length > 0) {
      throw new KafkaTopicConfigurationError(
        `Configuración inválida del topic Kafka: ${issues.join('; ')}.`,
        settings,
      );
    }

    const existing = await this.describe(settings);

    if (existing && existing.exists) {
      this.assertCompatible(settings, existing);
      return this.toReadiness(settings, existing);
    }

    await this.create(settings);

    const confirmed = await this.describe(settings);
    if (!confirmed || !confirmed.exists) {
      throw new KafkaTopicConfigurationError(
        `El topic "${settings.topic}" no quedó disponible después del intento de creación; la mensajería no está lista.`,
        settings,
        confirmed ?? undefined,
      );
    }

    this.assertCompatible(settings, confirmed);
    return this.toReadiness(settings, confirmed);
  }

  private validate(settings: KafkaTopicSettings): string[] {
    if (!settings || typeof settings !== 'object') {
      return ['la configuración del topic es obligatoria'];
    }

    const issues: string[] = [];
    const topic = typeof settings.topic === 'string' ? settings.topic.trim() : '';

    if (topic.length === 0) {
      issues.push('topic: el nombre del topic es obligatorio');
    } else if (topic.length > MAX_TOPIC_NAME_LENGTH) {
      issues.push(`topic: el nombre no puede superar ${MAX_TOPIC_NAME_LENGTH} caracteres`);
    } else if (!TOPIC_NAME_PATTERN.test(topic) || topic === '.' || topic === '..') {
      issues.push('topic: solo se permiten letras, números, punto, guion y guion bajo');
    }

    if (!Number.isInteger(settings.partitions) || settings.partitions < 1) {
      issues.push('partitions: debe ser un entero mayor o igual que uno');
    }

    if (!Number.isInteger(settings.replicationFactor) || settings.replicationFactor < 1) {
      issues.push('replicationFactor: debe ser un entero mayor o igual que uno');
    }

    return issues;
  }

  private async describe(settings: KafkaTopicSettings): Promise<KafkaTopicDescription | null> {
    try {
      return await this.kafkaAdmin.describeTopic(settings.topic);
    } catch (error) {
      throw new KafkaTopicConfigurationError(
        `No se pudo consultar la metadata del topic "${settings.topic}" en Kafka; el arranque falla con readiness=false. Causa: ${this.errorMessage(error)}`,
        settings,
        undefined,
        { cause: error },
      );
    }
  }

  private async create(settings: KafkaTopicSettings): Promise<void> {
    try {
      await this.kafkaAdmin.createTopic(settings);
    } catch (error) {
      const concurrent = await this.describeIgnoringFailure(settings.topic);
      if (concurrent && concurrent.exists) {
        return;
      }
      throw new KafkaTopicConfigurationError(
        `No se pudo crear el topic "${settings.topic}" en Kafka; el arranque falla con readiness=false. Causa: ${this.errorMessage(error)}`,
        settings,
        undefined,
        { cause: error },
      );
    }
  }

  private async describeIgnoringFailure(topic: string): Promise<KafkaTopicDescription | null> {
    try {
      return await this.kafkaAdmin.describeTopic(topic);
    } catch {
      return null;
    }
  }

  private assertCompatible(settings: KafkaTopicSettings, actual: KafkaTopicDescription): void {
    const compatible =
      actual.partitions === settings.partitions &&
      actual.replicationFactor === settings.replicationFactor;

    if (!compatible) {
      throw new KafkaTopicConfigurationError(
        `El topic "${settings.topic}" ya existe con una configuración incompatible: se esperaban ${settings.partitions} particiones y factor de replicación ${settings.replicationFactor}, pero tiene ${actual.partitions} particiones y factor de replicación ${actual.replicationFactor}. El topic existente no se modifica.`,
        settings,
        actual,
      );
    }
  }

  private toReadiness(
    settings: KafkaTopicSettings,
    actual: KafkaTopicDescription,
  ): TopicReadiness {
    return {
      ready: true,
      topic: actual.topic || settings.topic,
      partitions: actual.partitions,
      replicationFactor: actual.replicationFactor,
      checkedAt: new Date().toISOString(),
    };
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}

// === ARCHIVO: api/src/application/orders/order-event.service.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable } from '@nestjs/common';

import {
  ORDER_STATUSES,
  OrderEvent,
  OrderEventPublicationError,
  OrderEventValidationError,
  OrderEventValidationIssue,
  PublishOrderEventCommand,
} from '../../domain/orders/models/order-event.models';
import {
  ORDER_EVENT_PUBLISHER,
  OrderEventCommands,
  OrderEventPublisher,
} from '../../domain/orders/ports/order-event.ports';

/**
 * Valida comandos de estado de orden y delega exactamente una publicación.
 * La aceptación del evento implica que el publicador confirmó el envío.
 */
@Injectable()
export class OrderEventService implements OrderEventCommands {
  constructor(
    @Inject(ORDER_EVENT_PUBLISHER) private readonly orderEventPublisher: OrderEventPublisher,
  ) {}

  async publish(command: PublishOrderEventCommand): Promise<OrderEvent> {
    throw new Error('TODO(reto): publish');
  }

  private validate(command: PublishOrderEventCommand): OrderEventValidationIssue[] {
    throw new Error('TODO(reto): validate');
  }
}

// === ARCHIVO: api/src/infrastructure/kafka/kafka-order-event-publisher.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable, Optional } from '@nestjs/common';

import {
  KafkaPublishSettings,
  KafkaTopicSettings,
} from '../../domain/messaging/models/kafka-settings.models';
import {
  OrderEvent,
  OrderEventPublicationError,
} from '../../domain/orders/models/order-event.models';
import { OrderEventPublisher } from '../../domain/orders/ports/order-event.ports';
import {
  KAFKA_PUBLISH_SETTINGS,
  KAFKA_TOPIC_SETTINGS,
} from '../config/messaging.config';
import { KafkaProducer, KafkaProducerRecord } from './kafka.clients';

@Injectable()
export class KafkaOrderEventPublisher implements OrderEventPublisher {
  constructor(
    private readonly producer: KafkaProducer,
    @Optional()
    @Inject(KAFKA_TOPIC_SETTINGS)
    private readonly topicSettings?: Partial<KafkaTopicSettings> | string,
    @Optional()
    @Inject(KAFKA_PUBLISH_SETTINGS)
    private readonly publishSettings?: Partial<KafkaPublishSettings>,
  ) {}

  async publish(event: OrderEvent): Promise<void> {
    throw new Error('TODO(reto): publish');
  }
}

// === ARCHIVO: api/src/infrastructure/http/order-event-publication.controller.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  Body,
  CallHandler,
  Controller,
  ExecutionContext,
  HttpCode,
  HttpException,
  Inject,
  Injectable,
  NestInterceptor,
  Post,
  UseInterceptors,
} from '@nestjs/common';
import { Observable, map } from 'rxjs';

import {
  ORDER_STATUSES,
  OrderEvent,
  OrderEventValidationError,
  PublishOrderEventCommand,
} from '../../domain/orders/models/order-event.models';
import {
  ORDER_EVENT_COMMANDS,
  OrderEventCommands,
} from '../../domain/orders/ports/order-event.ports';
import {
  ApiErrorResponse,
  HttpResponse,
  PublishOrderEventRequest,
} from './order-events.http.models';

interface HttpResponseEnvelope {
  statusCode: number;
  body: unknown;
}

@Injectable()
class HttpResponseEnvelopeInterceptor implements NestInterceptor<unknown, unknown> {
  intercept(
    context: ExecutionContext,
    next: CallHandler<unknown>,
  ): Observable<unknown> {
    const response = context
      .switchToHttp()
      .getResponse<{ status(statusCode: number): unknown }>();

    return next.handle().pipe(
      map((payload) => {
        if (payload === null || typeof payload !== 'object') {
          return payload;
        }

        const candidate = payload as Partial<HttpResponseEnvelope>;

        if (
          typeof candidate.statusCode !== 'number' ||
          !('body' in candidate)
        ) {
          return payload;
        }

        if (candidate.statusCode < 200 || candidate.statusCode >= 300) {
          throw new HttpException(
            candidate.body as Record<string, unknown>,
            candidate.statusCode,
          );
        }

        response.status(candidate.statusCode);
        return candidate.body;
      }),
    );
  }
}

@Controller('orders/events')
@UseInterceptors(HttpResponseEnvelopeInterceptor)
export class OrderEventPublicationController {
  constructor(
    @Inject(ORDER_EVENT_COMMANDS)
    private readonly commands: OrderEventCommands,
  ) {}

  @Post()
  @HttpCode(202)
  async publish(
    @Body() request: PublishOrderEventRequest,
  ): Promise<HttpResponse> {
    throw new Error('TODO(reto): publish');
  }
}

// === ARCHIVO: api/src/infrastructure/kafka/kafka-order-event-consumer.ts ===
import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import {
  KafkaConsumerSettings,
  KafkaTopicSettings,
} from '../../domain/messaging/models/kafka-settings.models';
import {
  ORDER_STATUSES,
  OrderEvent,
  OrderEventValidationError,
  OrderEventValidationIssue,
} from '../../domain/orders/models/order-event.models';
import {
  ORDER_EVENT_HANDLER,
  OrderEventHandler,
} from '../../domain/orders/ports/order-event.ports';
import {
  KAFKA_CONSUMER_SETTINGS,
  KAFKA_TOPIC_SETTINGS,
} from '../config/messaging.config';
import { KafkaConsumedMessage, KafkaConsumerClient } from './kafka.clients';

const DEFAULT_TOPIC = 'orders.events';

@Injectable()
export class KafkaOrderEventConsumer {
  private readonly logger = new Logger(KafkaOrderEventConsumer.name);
  private started = false;
  private stopped = false;

  constructor(
    private readonly client: KafkaConsumerClient,
    @Inject(ORDER_EVENT_HANDLER)
    private readonly handler: OrderEventHandler,
    @Optional()
    @Inject(KAFKA_CONSUMER_SETTINGS)
    private readonly consumerSettings?: KafkaConsumerSettings,
    @Optional()
    @Inject(KAFKA_TOPIC_SETTINGS)
    private readonly topicSettings?: Partial<KafkaTopicSettings>,
  ) {}

  async start(): Promise<void> {
    if (this.started) {
      return;
    }

    this.started = true;
    this.stopped = false;
    const topic = this.resolveTopic();
    const fromBeginning = this.consumerSettings?.fromBeginning ?? false;

    try {
      await this.client.subscribe(topic, fromBeginning);
      await this.client.run((message) => this.dispatch(message));
      this.logger.log(
        `Consumidor de órdenes activo en ${topic} con grupo ${
          this.consumerSettings?.groupId ?? 'configurado'
        }.`,
      );
    } catch (error) {
      this.started = false;
      throw error;
    }
  }

  async stop(): Promise<void> {
    this.stopped = true;
    this.started = false;
    await this.client.stop();
    this.logger.log('Consumidor de órdenes detenido.');
  }

  private async dispatch(message: KafkaConsumedMessage): Promise<void> {
    if (this.stopped) {
      return;
    }

    let event: OrderEvent;
    try {
      event = this.decode(message.value);
    } catch (error) {
      this.reportPoison(message, error);
      await this.client.commitOffset(
        message.topic,
        message.partition,
        message.offset,
      );
      return;
    }

    try {
      await this.handler.handle(event);
    } catch (error) {
      this.logger.error(
        `Fallo al entregar ${event.eventId} en ${message.topic}[${message.partition}] ` +
          `offset ${message.offset}; el offset queda sin confirmar: ${this.errorMessage(error)}`,
      );
      throw error;
    }

    await this.client.commitOffset(
      message.topic,
      message.partition,
      message.offset,
    );
  }

  private decode(rawValue: string): OrderEvent {
    let payload: unknown;
    try {
      payload = JSON.parse(rawValue);
    } catch {
      throw new OrderEventValidationError(
        'El valor del mensaje Kafka no es JSON válido.',
        [{ field: 'event', message: 'El valor del mensaje no es JSON válido.' }],
      );
    }

    if (
      typeof payload !== 'object' ||
      payload === null ||
      Array.isArray(payload)
    ) {
      throw new OrderEventValidationError(
        'El mensaje no contiene un evento de orden.',
        [
          {
            field: 'event',
            message: 'Se esperaba un objeto JSON con el evento de orden.',
          },
        ],
      );
    }

    const candidate = payload as Record<string, unknown>;
    const issues: OrderEventValidationIssue[] = [];

    const eventId = this.readRequiredText(candidate.eventId);
    if (!eventId) {
      issues.push({
        field: 'eventId',
        message: 'eventId es obligatorio y no puede estar vacío.',
      });
    }

    const orderId = this.readRequiredText(candidate.orderId);
    if (!orderId) {
      issues.push({
        field: 'orderId',
        message: 'orderId es obligatorio y no puede estar vacío.',
      });
    }

    const status = candidate.status;
    const validStatus =
      typeof status === 'string' &&
      (ORDER_STATUSES as readonly string[]).includes(status);
    if (!validStatus) {
      issues.push({
        field: 'status',
        message: 'status no es un estado de orden válido.',
      });
    }

    const version = candidate.version;
    if (
      typeof version !== 'number' ||
      !Number.isInteger(version) ||
      version <= 0
    ) {
      issues.push({
        field: 'version',
        message: 'version debe ser un entero mayor que cero.',
      });
    }

    const occurredAt = this.readRequiredText(candidate.occurredAt);
    if (!occurredAt || !this.isIsoTimestamp(occurredAt)) {
      issues.push({
        field: 'occurredAt',
        message: 'occurredAt debe ser una fecha ISO-8601 válida.',
      });
    }

    if (issues.length > 0) {
      throw new OrderEventValidationError(
        'El evento de orden recibido no es válido.',
        issues,
      );
    }

    return {
      eventId: eventId as string,
      orderId: orderId as string,
      status: status as OrderEvent['status'],
      version: version as number,
      occurredAt: occurredAt as string,
    };
  }

  private readRequiredText(value: unknown): string | undefined {
    return typeof value === 'string' && value.trim().length > 0
      ? value.trim()
      : undefined;
  }

  private isIsoTimestamp(value: string): boolean {
    const timestamp = Date.parse(value);
    return (
      Number.isFinite(timestamp) &&
      value.includes('T') &&
      /(?:Z|[+-]\d{2}:?\d{2})$/.test(value)
    );
  }

  private resolveTopic(): string {
    const configured = this.topicSettings?.topic;
    if (typeof configured === 'string' && configured.trim().length > 0) {
      return configured.trim();
    }

    const fromEnvironment = process.env.KAFKA_TOPIC;
    if (fromEnvironment && fromEnvironment.trim().length > 0) {
      return fromEnvironment.trim();
    }

    return DEFAULT_TOPIC;
  }

  private reportPoison(message: KafkaConsumedMessage, error: unknown): void {
    this.logger.warn(
      `Mensaje venenoso omitido en ${message.topic}[${message.partition}] ` +
        `offset ${message.offset}: ${this.errorMessage(error)}`,
    );
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}

// === ARCHIVO: api/src/application/orders/live-order-event-feed.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Injectable, Logger } from '@nestjs/common';
import { OrderEvent } from '../../domain/orders/models/order-event.models';
import {
  OrderEventHandler,
  OrderEventStream,
  OrderEventSubscriber,
  OrderSubscription,
} from '../../domain/orders/ports/order-event.ports';

@Injectable()
export class LiveOrderEventFeed implements OrderEventHandler, OrderEventStream {
  private readonly logger = new Logger(LiveOrderEventFeed.name);
  private readonly subscribers = new Map<string, OrderEventSubscriber>();
  private sequence = 0;

  async handle(event: OrderEvent): Promise<void> {
    throw new Error('TODO(reto): handle');
  }

  async publish(event: OrderEvent): Promise<void> {
    throw new Error('TODO(reto): publish');
  }

  subscribe(subscriber: OrderEventSubscriber): OrderSubscription {
    throw new Error('TODO(reto): subscribe');
  }

  private errorMessage(error: unknown): string {
    throw new Error('TODO(reto): errorMessage');
  }
}

// === ARCHIVO: api/src/acceptance/f1.test.ts ===
import { KafkaTopicBootstrapper } from '../application/messaging/kafka-topic-bootstrapper';
import {
  KafkaTopicConfigurationError,
  KafkaTopicDescription,
  KafkaTopicSettings,
} from '../domain/messaging/models/kafka-settings.models';
import { KafkaAdmin } from '../domain/messaging/ports/kafka-admin.port';

class FakeKafkaAdmin implements KafkaAdmin {
  readonly describeCalls: string[] = [];
  readonly createCalls: KafkaTopicSettings[] = [];
  private index = 0;

  constructor(
    private readonly results: ReadonlyArray<KafkaTopicDescription | null | Error>,
  ) {}

  async describeTopic(topic: string): Promise<KafkaTopicDescription | null> {
    this.describeCalls.push(topic);
    const result = this.results[Math.min(this.index, this.results.length - 1)];
    this.index += 1;
    if (result instanceof Error) {
      throw result;
    }
    return result ?? null;
  }

  async createTopic(settings: KafkaTopicSettings): Promise<void> {
    this.createCalls.push(settings);
  }
}

function buildSettings(overrides: Partial<KafkaTopicSettings> = {}): KafkaTopicSettings {
  return { topic: 'orders.events', partitions: 3, replicationFactor: 1, ...overrides };
}

function buildDescription(
  overrides: Partial<KafkaTopicDescription> = {},
): KafkaTopicDescription {
  return {
    topic: 'orders.events',
    exists: true,
    partitions: 3,
    replicationFactor: 1,
    partitionIds: [0, 1, 2],
    ...overrides,
  };
}

describe('KafkaTopicBootstrapper', () => {
  it('crea el topic cuando no existe', async () => {
    const settings = buildSettings();
    const admin = new FakeKafkaAdmin([null, buildDescription()]);
    const bootstrapper = new KafkaTopicBootstrapper(admin);

    const readiness = await bootstrapper.ensureReady(settings);

    expect(admin.createCalls).toEqual([settings]);
    expect(admin.describeCalls).toEqual(['orders.events', 'orders.events']);
    expect(readiness).toMatchObject({
      ready: true,
      topic: 'orders.events',
      partitions: 3,
      replicationFactor: 1,
    });
    expect(Number.isNaN(Date.parse(readiness.checkedAt))).toBe(false);
  });

  it('reutiliza un topic compatible', async () => {
    const admin = new FakeKafkaAdmin([buildDescription()]);
    const bootstrapper = new KafkaTopicBootstrapper(admin);

    const readiness = await bootstrapper.ensureReady(buildSettings());

    expect(admin.createCalls).toHaveLength(0);
    expect(admin.describeCalls).toEqual(['orders.events']);
    expect(readiness.ready).toBe(true);
    expect(readiness.partitions).toBe(3);
    expect(readiness.replicationFactor).toBe(1);
  });

  it('rechaza configuración inválida antes de usar el administrador', async () => {
    const admin = new FakeKafkaAdmin([buildDescription()]);
    const bootstrapper = new KafkaTopicBootstrapper(admin);

    await expect(
      bootstrapper.ensureReady(buildSettings({ topic: '   ' })),
    ).rejects.toBeInstanceOf(KafkaTopicConfigurationError);
    await expect(
      bootstrapper.ensureReady(buildSettings({ partitions: 0 })),
    ).rejects.toBeInstanceOf(KafkaTopicConfigurationError);

    expect(admin.describeCalls).toHaveLength(0);
    expect(admin.createCalls).toHaveLength(0);
  });

  it('falla el arranque cuando el broker está inaccesible', async () => {
    const timeout = new Error('Connection timeout after 5000ms');
    const admin = new FakeKafkaAdmin([timeout]);
    const bootstrapper = new KafkaTopicBootstrapper(admin);

    let captured: unknown;
    try {
      await bootstrapper.ensureReady(buildSettings());
    } catch (error) {
      captured = error;
    }

    expect(captured).toBeInstanceOf(KafkaTopicConfigurationError);
    const configurationError = captured as KafkaTopicConfigurationError;
    expect(configurationError.cause).toBe(timeout);
    expect(configurationError.message).toContain('Connection timeout after 5000ms');
    expect(configurationError.message).toContain('readiness=false');
    expect(admin.createCalls).toHaveLength(0);
  });

  it('rechaza un topic existente incompatible', async () => {
    const incompatible = buildDescription({ partitions: 1, partitionIds: [0] });
    const admin = new FakeKafkaAdmin([incompatible]);
    const bootstrapper = new KafkaTopicBootstrapper(admin);

    let captured: unknown;
    try {
      await bootstrapper.ensureReady(buildSettings());
    } catch (error) {
      captured = error;
    }

    expect(captured).toBeInstanceOf(KafkaTopicConfigurationError);
    const configurationError = captured as KafkaTopicConfigurationError;
    expect(configurationError.expected).toEqual(buildSettings());
    expect(configurationError.actual).toEqual(incompatible);
    expect(admin.createCalls).toHaveLength(0);
    expect(admin.describeCalls).toEqual(['orders.events']);
  });
});

// === ARCHIVO: api/src/acceptance/f2.test.ts ===
import {
  OrderEvent,
  OrderEventValidationError,
  PublishOrderEventCommand,
} from '../domain/orders/models/order-event.models';
import {
  OrderEventCommands,
  OrderEventPublisher,
} from '../domain/orders/ports/order-event.ports';
import { OrderEventService } from '../application/orders/order-event.service';
import {
  KafkaProducer,
  KafkaProducerRecord,
  KafkaProducerSendResult,
} from '../infrastructure/kafka/kafka.clients';
import { KafkaOrderEventPublisher } from '../infrastructure/kafka/kafka-order-event-publisher';
import { OrderEventPublicationController } from '../infrastructure/http/order-event-publication.controller';

function buildEvent(overrides: Partial<OrderEvent> = {}): OrderEvent {
  return {
    eventId: 'evt-1',
    orderId: 'order-1',
    status: 'CREATED',
    version: 1,
    occurredAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function validCommand(
  overrides: Partial<PublishOrderEventCommand> = {},
): PublishOrderEventCommand {
  return {
    eventId: 'evt-1',
    orderId: 'order-1',
    status: 'CREATED',
    version: 1,
    ...overrides,
  };
}

function statusCodeOf(response: unknown): number {
  const candidate = response as { statusCode?: number; status?: number };
  return candidate?.statusCode ?? candidate?.status ?? 0;
}

function bodyOf(response: unknown): unknown {
  if (
    typeof response === 'object' &&
    response !== null &&
    'body' in response
  ) {
    return (response as { body: unknown }).body;
  }
  return response;
}

class FakeOrderEventPublisher implements OrderEventPublisher {
  readonly events: OrderEvent[] = [];
  failure?: Error;

  async publish(event: OrderEvent): Promise<void> {
    if (this.failure) {
      throw this.failure;
    }
    this.events.push(event);
  }
}

describe('OrderEventService', () => {
  it('publica una vez un comando válido', async () => {
    const publisher = new FakeOrderEventPublisher();
    const service = new OrderEventService(publisher);

    const accepted = await service.publish(validCommand());

    expect(publisher.events).toHaveLength(1);
    expect(accepted).toEqual(publisher.events[0]);
    expect(accepted).toMatchObject({
      eventId: 'evt-1',
      orderId: 'order-1',
      status: 'CREATED',
      version: 1,
    });
    expect(Number.isFinite(Date.parse(accepted.occurredAt))).toBe(true);
  });

  it('rechaza un comando sin orden', async () => {
    const publisher = new FakeOrderEventPublisher();
    const service = new OrderEventService(publisher);

    await expect(
      service.publish(validCommand({ orderId: '   ' })),
    ).rejects.toBeInstanceOf(OrderEventValidationError);
    expect(publisher.events).toHaveLength(0);
  });

  it('rechaza una versión no positiva', async () => {
    const publisher = new FakeOrderEventPublisher();
    const service = new OrderEventService(publisher);

    await expect(
      service.publish(validCommand({ version: 0 })),
    ).rejects.toBeInstanceOf(OrderEventValidationError);
    expect(publisher.events).toHaveLength(0);
  });

  it('propaga el fallo del publicador', async () => {
    const publisher = new FakeOrderEventPublisher();
    publisher.failure = new Error('broker no disponible');
    const service = new OrderEventService(publisher);

    await expect(service.publish(validCommand())).rejects.toThrow(
      'broker no disponible',
    );
  });
});

class FakeKafkaProducer {
  readonly records: KafkaProducerRecord[] = [];
  acknowledged = false;
  failure?: Error;

  async send(record: KafkaProducerRecord): Promise<KafkaProducerSendResult> {
    await new Promise<void>((resolve) => setImmediate(resolve));
    if (this.failure) {
      throw this.failure;
    }
    this.acknowledged = true;
    this.records.push(record);
    return { topic: record.topic, partition: 0, offset: '0' };
  }
}

function buildPublisher(producer: FakeKafkaProducer): KafkaOrderEventPublisher {
  return new KafkaOrderEventPublisher(
    producer as unknown as KafkaProducer,
    { topic: 'orders.events' },
    { acks: -1, idempotent: true, timeoutMs: 5000 },
  );
}

describe('KafkaOrderEventPublisher', () => {
  it('envía el evento con clave de orden y espera el acuse', async () => {
    const producer = new FakeKafkaProducer();
    const publisher = buildPublisher(producer);
    const event = buildEvent();

    await publisher.publish(event);

    expect(producer.acknowledged).toBe(true);
    expect(producer.records).toHaveLength(1);
    const [record] = producer.records;
    expect(record.topic).toBe('orders.events');
    expect(record.key).toBe(event.orderId);
    expect(JSON.parse(record.value)).toEqual(event);
  });

  it('rechaza un evento sin clave de partición', async () => {
    const producer = new FakeKafkaProducer();
    const publisher = buildPublisher(producer);

    await expect(
      publisher.publish(buildEvent({ orderId: '' })),
    ).rejects.toThrow();
    expect(producer.records).toHaveLength(0);
  });

  it('convierte un rechazo del broker en fallo de publicación', async () => {
    const producer = new FakeKafkaProducer();
    const publisher = buildPublisher(producer);
    const failure = new Error('broker no disponible');
    producer.failure = failure;

    let captured: unknown;
    try {
      await publisher.publish(buildEvent());
    } catch (error) {
      captured = error;
    }

    expect(captured).toBeInstanceOf(Error);
    expect((captured as { cause?: unknown }).cause).toBe(failure);
    expect(producer.records).toHaveLength(0);
  });
});

class FakeOrderEventCommands implements OrderEventCommands {
  readonly received: PublishOrderEventCommand[] = [];
  result: OrderEvent = buildEvent();
  failure?: Error;

  async publish(command: PublishOrderEventCommand): Promise<OrderEvent> {
    this.received.push(command);
    if (this.failure) {
      throw this.failure;
    }
    return this.result;
  }
}

describe('OrderEventPublicationController', () => {
  it('responde aceptación después de publicar', async () => {
    const commands = new FakeOrderEventCommands();
    const controller = new OrderEventPublicationController(commands);

    const response = await controller.publish({
      eventId: 'evt-http-1',
      orderId: 'order-1',
      status: 'CREATED',
      version: 1,
    } as never);

    expect(statusCodeOf(response)).toBe(202);
    expect(commands.received).toHaveLength(1);
    expect(commands.received[0]).toMatchObject({
      eventId: 'evt-http-1',
      orderId: 'order-1',
      status: 'CREATED',
      version: 1,
    });
    expect(JSON.stringify(bodyOf(response))).toContain('evt-http-1');
  });

  it('rechaza una petición malformada', async () => {
    const commands = new FakeOrderEventCommands();
    const controller = new OrderEventPublicationController(commands);

    const missingStatus = await controller.publish({
      eventId: 'evt-http-2',
      orderId: 'order-2',
      version: 1,
    } as never);
    const invalidJson = await controller.publish('{"eventId":' as never);

    expect(statusCodeOf(missingStatus)).toBe(400);
    expect(statusCodeOf(invalidJson)).toBe(400);
    expect(commands.received).toHaveLength(0);
  });

  it('no convierte un fallo de publicación en aceptación', async () => {
    const commands = new FakeOrderEventCommands();
    commands.failure = new Error('detalle interno sensible');
    const controller = new OrderEventPublicationController(commands);

    const response = await controller.publish({
      eventId: 'evt-http-3',
      orderId: 'order-3',
      status: 'CREATED',
      version: 1,
    } as never);

    expect(statusCodeOf(response)).toBe(503);
    expect(statusCodeOf(response)).not.toBe(202);
    expect(JSON.stringify(bodyOf(response))).not.toContain(
      'detalle interno sensible',
    );
  });
});

// === ARCHIVO: api/src/acceptance/f3.test.ts ===
import { KafkaConsumerSettings } from '../domain/messaging/models/kafka-settings.models';
import { OrderEvent } from '../domain/orders/models/order-event.models';
import {
  OrderEventHandler,
  OrderEventSubscriber,
} from '../domain/orders/ports/order-event.ports';
import { LiveOrderEventFeed } from '../application/orders/live-order-event-feed';
import {
  KafkaConsumedMessage,
  KafkaConsumerClient,
} from '../infrastructure/kafka/kafka.clients';
import { KafkaOrderEventConsumer } from '../infrastructure/kafka/kafka-order-event-consumer';

const CONSUMER_SETTINGS: KafkaConsumerSettings = {
  groupId: 'orders-api-test',
  baseGroupId: 'orders-api',
  instanceId: 'test',
  fromBeginning: false,
  autoCommit: false,
  sessionTimeoutMs: 30000,
  heartbeatIntervalMs: 3000,
};

function buildEvent(overrides: Partial<OrderEvent> = {}): OrderEvent {
  return {
    eventId: 'evt-1',
    orderId: 'order-1',
    status: 'CREATED',
    version: 1,
    occurredAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function buildMessage(value: string, offset: string): KafkaConsumedMessage {
  return {
    topic: 'orders.events',
    partition: 0,
    offset,
    key: 'order-1',
    value,
    headers: {},
    timestamp: '2026-01-01T00:00:00.000Z',
  };
}

class FakeKafkaConsumerClient {
  readonly groupId = 'orders-api-test';
  readonly subscriptions: Array<{
    topic: string;
    fromBeginning?: boolean;
  }> = [];
  readonly committed: Array<{
    topic: string;
    partition: number;
    offset: string;
  }> = [];
  stopped = false;
  onCommit?: (offset: string) => void;
  private handler?: (message: KafkaConsumedMessage) => Promise<void>;

  async subscribe(
    topics: string | readonly string[],
    fromBeginning?: boolean,
  ): Promise<void> {
    this.subscriptions.push({
      topic: Array.isArray(topics) ? topics.join(',') : (topics as string),
      fromBeginning,
    });
  }

  async run(
    handler: (message: KafkaConsumedMessage) => Promise<void>,
  ): Promise<void> {
    this.handler = handler;
  }

  async commitOffset(
    topic: string,
    partition: number,
    offset: string,
  ): Promise<void> {
    this.committed.push({ topic, partition, offset });
    this.onCommit?.(offset);
  }

  async stop(): Promise<void> {
    this.stopped = true;
  }

  deliver(message: KafkaConsumedMessage): Promise<void> {
    if (!this.handler) {
      throw new Error('El consumidor no registró un manejador de mensajes.');
    }
    return this.handler(message);
  }
}

class FakeOrderEventHandler implements OrderEventHandler {
  readonly attempts: OrderEvent[] = [];
  readonly events: OrderEvent[] = [];

  constructor(private readonly failure?: Error) {}

  async handle(event: OrderEvent): Promise<void> {
    this.attempts.push(event);
    if (this.failure) {
      throw this.failure;
    }
    this.events.push(event);
  }
}

function setup(handler: OrderEventHandler): {
  client: FakeKafkaConsumerClient;
  consumer: KafkaOrderEventConsumer;
} {
  const client = new FakeKafkaConsumerClient();
  const consumer = new KafkaOrderEventConsumer(
    client as unknown as KafkaConsumerClient,
    handler,
    CONSUMER_SETTINGS,
    { topic: 'orders.events' },
  );
  return { client, consumer };
}

describe('KafkaOrderEventConsumer', () => {
  it('entrega el evento antes de confirmar el offset', async () => {
    const sequence: string[] = [];
    const handler: OrderEventHandler = {
      async handle(event: OrderEvent): Promise<void> {
        sequence.push(`handled:${event.eventId}`);
      },
    };
    const { client, consumer } = setup(handler);
    client.onCommit = () => sequence.push('committed');

    await consumer.start();
    const event = buildEvent();
    await client.deliver(buildMessage(JSON.stringify(event), '42'));

    expect(sequence).toEqual(['handled:evt-1', 'committed']);
    expect(client.subscriptions).toEqual([
      { topic: 'orders.events', fromBeginning: false },
    ]);
    expect(client.committed).toEqual([
      { topic: 'orders.events', partition: 0, offset: '42' },
    ]);
  });

  it('omite un mensaje con JSON inválido sin bloquear la partición', async () => {
    const handler = new FakeOrderEventHandler();
    const { client, consumer } = setup(handler);

    await consumer.start();
    await client.deliver(buildMessage('{not-json', '7'));

    expect(handler.attempts).toHaveLength(0);
    expect(client.committed).toEqual([
      { topic: 'orders.events', partition: 0, offset: '7' },
    ]);
  });

  it('omite un evento sin identidad obligatoria', async () => {
    const handler = new FakeOrderEventHandler();
    const { client, consumer } = setup(handler);
    const withoutEventId = {
      orderId: 'order-1',
      status: 'CREATED',
      version: 1,
      occurredAt: '2026-01-01T00:00:00.000Z',
    };
    const withoutOrderId = {
      eventId: 'evt-2',
      status: 'CREATED',
      version: 1,
      occurredAt: '2026-01-01T00:00:00.000Z',
    };

    await consumer.start();
    await client.deliver(buildMessage(JSON.stringify(withoutEventId), '8'));
    await client.deliver(buildMessage(JSON.stringify(withoutOrderId), '9'));

    expect(handler.attempts).toHaveLength(0);
    expect(client.committed.map((commit) => commit.offset)).toEqual(['8', '9']);
  });

  it('no confirma el offset si falla el manejador', async () => {
    const handler = new FakeOrderEventHandler(
      new Error('fallo de proyección SSE'),
    );
    const { client, consumer } = setup(handler);

    await consumer.start();

    await expect(
      client.deliver(buildMessage(JSON.stringify(buildEvent()), '11')),
    ).rejects.toThrow('fallo de proyección SSE');
    expect(handler.attempts).toHaveLength(1);
    expect(client.committed).toHaveLength(0);
  });

  it('detiene el consumo limpiamente', async () => {
    const handler = new FakeOrderEventHandler();
    const { client, consumer } = setup(handler);

    await consumer.start();
    await consumer.stop();
    await client.deliver(buildMessage(JSON.stringify(buildEvent()), '12'));

    expect(client.stopped).toBe(true);
    expect(handler.attempts).toHaveLength(0);
    expect(client.committed).toHaveLength(0);
  });
});

describe('LiveOrderEventFeed', () => {
  it('distribuye un evento a todos los suscriptores activos', async () => {
    const feed = new LiveOrderEventFeed();
    const first: string[] = [];
    const second: string[] = [];
    const firstSubscriber: OrderEventSubscriber = (event) => {
      first.push(event.eventId);
    };
    const secondSubscriber: OrderEventSubscriber = async (event) => {
      await Promise.resolve();
      second.push(event.eventId);
    };
    feed.subscribe(firstSubscriber);
    feed.subscribe(secondSubscriber);

    await feed.publish(buildEvent({ eventId: 'evt-1' }));
    await feed.publish(buildEvent({ eventId: 'evt-2' }));

    expect(first).toEqual(['evt-1', 'evt-2']);
    expect(second).toEqual(['evt-1', 'evt-2']);
  });

  it('continúa sin suscriptores', async () => {
    const feed = new LiveOrderEventFeed();

    await expect(feed.publish(buildEvent())).resolves.toBeUndefined();
  });

  it('aísla un suscriptor que falla', async () => {
    const feed = new LiveOrderEventFeed();
    const received: string[] = [];
    let failingCalls = 0;
    const failingSubscriber: OrderEventSubscriber = () => {
      failingCalls += 1;
      throw new Error('suscriptor defectuoso');
    };
    feed.subscribe(failingSubscriber);
    feed.subscribe((event) => {
      received.push(event.eventId);
    });

    await expect(
      feed.publish(buildEvent({ eventId: 'evt-1' })),
    ).resolves.toBeUndefined();
    await feed.publish(buildEvent({ eventId: 'evt-2' }));

    expect(failingCalls).toBe(1);
    expect(received).toEqual(['evt-1', 'evt-2']);
  });

  it('deja de entregar después de cancelar la suscripción', async () => {
    const feed = new LiveOrderEventFeed();
    const received: OrderEvent[] = [];
    const subscription = feed.subscribe((event) => {
      received.push(event);
    });

    subscription.unsubscribe();
    await feed.publish(buildEvent());

    expect(received).toHaveLength(0);
  });
});

// === ARCHIVO: api/src/infrastructure/kafka/kafka-runtime.lifecycle.ts ===
import {
  Inject,
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnApplicationShutdown,
  Optional,
} from '@nestjs/common';
import { KafkaTopicSettings, TopicReadiness } from '../../domain/messaging/models/kafka-settings.models';
import { KafkaTopicBootstrapper } from '../../application/messaging/kafka-topic-bootstrapper';
import { KAFKA_TOPIC_SETTINGS } from '../config/messaging.config';
import { KafkaProducer } from './kafka.clients';
import { KafkaOrderEventConsumer } from './kafka-order-event-consumer';

@Injectable()
export class KafkaRuntimeLifecycle implements OnApplicationBootstrap, OnApplicationShutdown {
  private static readonly DEFAULT_RETRY_DELAY_MS = 5000;
  private static readonly DEFAULT_TOPIC = 'order-events';
  private static readonly DEFAULT_PARTITIONS = 3;
  private static readonly DEFAULT_REPLICATION_FACTOR = 1;

  private readonly logger = new Logger(KafkaRuntimeLifecycle.name);
  private readonly topicSettings: KafkaTopicSettings;
  private readonly retryDelayMs: number;

  private startupPromise?: Promise<void>;
  private shutdownPromise?: Promise<void>;
  private retryTimer?: NodeJS.Timeout;
  private retryWake?: () => void;
  private shuttingDown = false;
  private started = false;

  constructor(
    private readonly topicBootstrapper: KafkaTopicBootstrapper,
    private readonly orderEventConsumer: KafkaOrderEventConsumer,
    private readonly producer: KafkaProducer,
    @Optional()
    @Inject(KAFKA_TOPIC_SETTINGS)
    configuredTopicSettings?: Partial<KafkaTopicSettings> | string,
  ) {
    this.topicSettings = this.resolveTopicSettings(configuredTopicSettings);
    this.retryDelayMs = this.readPositiveEnvironmentInteger(
      'KAFKA_STARTUP_RETRY_MS',
      KafkaRuntimeLifecycle.DEFAULT_RETRY_DELAY_MS,
    );
  }

  onApplicationBootstrap(): void {
    if (this.startupPromise || this.shuttingDown) {
      return;
    }

    this.startupPromise = this.startWithRetry();
    void this.startupPromise.catch((error: unknown) => {
      this.logger.error(`Unexpected Kafka runtime startup failure: ${this.errorMessage(error)}`);
    });
  }

  onApplicationShutdown(signal?: string): Promise<void> {
    if (!this.shutdownPromise) {
      this.shuttingDown = true;
      this.wakeRetry();
      this.shutdownPromise = this.shutdown(signal);
    }

    return this.shutdownPromise;
  }

  private async startWithRetry(): Promise<void> {
    let attempt = 0;

    while (!this.shuttingDown) {
      attempt += 1;

      try {
        const readiness = await this.topicBootstrapper.ensureReady(this.topicSettings);

        if (this.shuttingDown) {
          return;
        }

        this.assertReady(readiness);
        await this.orderEventConsumer.start();

        if (this.shuttingDown) {
          return;
        }

        this.started = true;
        this.logger.log(
          `Kafka runtime started for topic ${this.topicSettings.topic} ` +
            `with ${this.topicSettings.partitions} partitions`,
        );
        return;
      } catch (error) {
        if (this.shuttingDown) {
          return;
        }

        this.logger.warn(
          `Kafka runtime startup attempt ${attempt} failed: ${this.errorMessage(error)}. ` +
            `Retrying in ${this.retryDelayMs}ms.`,
        );
        await this.waitForRetry();
      }
    }
  }

  private async shutdown(signal?: string): Promise<void> {
    const signalDescription = signal ? ` after ${signal}` : '';
    this.logger.log(`Stopping Kafka runtime${signalDescription}`);

    if (this.startupPromise) {
      try {
        await this.startupPromise;
      } catch (error) {
        this.logger.warn(`Kafka startup did not settle cleanly: ${this.errorMessage(error)}`);
      }
    }

    try {
      await this.orderEventConsumer.stop();
    } catch (error) {
      this.logger.warn(`Kafka consumer stop failed: ${this.errorMessage(error)}`);
    }

    try {
      await this.producer.disconnect();
    } catch (error) {
      this.logger.warn(`Kafka producer disconnect failed: ${this.errorMessage(error)}`);
    }

    this.started = false;
    this.logger.log('Kafka runtime stopped');
  }

  private assertReady(readiness: TopicReadiness): void {
    if (!readiness || readiness.ready !== true) {
      throw new Error(`Kafka topic ${this.topicSettings.topic} did not report ready=true`);
    }
  }

  private resolveTopicSettings(
    configured: Partial<KafkaTopicSettings> | string | undefined,
  ): KafkaTopicSettings {
    const environmentTopic = this.readEnvironmentText('KAFKA_TOPIC');
    const environmentPartitions = this.readPositiveEnvironmentInteger(
      'KAFKA_TOPIC_PARTITIONS',
      KafkaRuntimeLifecycle.DEFAULT_PARTITIONS,
    );
    const environmentReplicationFactor = this.readPositiveEnvironmentInteger(
      'KAFKA_REPLICATION_FACTOR',
      KafkaRuntimeLifecycle.DEFAULT_REPLICATION_FACTOR,
    );

    if (typeof configured === 'string') {
      return {
        topic: configured,
        partitions: environmentPartitions,
        replicationFactor: environmentReplicationFactor,
      };
    }

    return {
      topic: configured?.topic ?? environmentTopic ?? KafkaRuntimeLifecycle.DEFAULT_TOPIC,
      partitions: configured?.partitions ?? environmentPartitions,
      replicationFactor: configured?.replicationFactor ?? environmentReplicationFactor,
    };
  }

  private readEnvironmentText(name: string): string | undefined {
    const value = process.env[name]?.trim();
    return value && value.length > 0 ? value : undefined;
  }

  private readPositiveEnvironmentInteger(name: string, fallback: number): number {
    const raw = process.env[name];

    if (raw === undefined || raw.trim().length === 0) {
      return fallback;
    }

    const value = Number(raw);
    return Number.isSafeInteger(value) && value > 0 ? value : fallback;
  }

  private waitForRetry(): Promise<void> {
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        this.retryTimer = undefined;
        this.retryWake = undefined;
        resolve();
      }, this.retryDelayMs);

      this.retryTimer = timer;
      this.retryWake = resolve;
      timer.unref();
    });
  }

  private wakeRetry(): void {
    if (this.retryTimer) {
      clearTimeout(this.retryTimer);
      this.retryTimer = undefined;
    }

    const wake = this.retryWake;
    this.retryWake = undefined;
    wake?.();
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}

// === ARCHIVO: api/src/infrastructure/http/order-events.http.models.ts ===
import {
  ORDER_STATUSES,
  OrderEvent,
  OrderEventValidationError,
  OrderEventValidationIssue,
  OrderStatus,
  PublishOrderEventCommand,
} from '../../domain/orders/models/order-event.models';

export const SSE_RETRY_MS = 3000;
export const SSE_HEARTBEAT_INTERVAL_MS = 15_000;

export const SSE_RESPONSE_HEADERS: Readonly<Record<string, string>> = {
  'Content-Type': 'text/event-stream',
  'Cache-Control': 'no-cache',
  Connection: 'keep-alive',
  'X-Accel-Buffering': 'no',
};

export interface PublishOrderEventRequestShape {
  eventId: string;
  orderId: string;
  status: OrderStatus;
  version: number;
}

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === 'string' && (ORDER_STATUSES as readonly string[]).includes(value);
}

export function collectPublishOrderEventRequestIssues(payload: unknown): OrderEventValidationIssue[] {
  const issues: OrderEventValidationIssue[] = [];
  if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
    return [{ field: 'event', message: 'El cuerpo de la petición debe ser un objeto JSON.' }];
  }

  const candidate = payload as Record<string, unknown>;
  if (typeof candidate.eventId !== 'string' || candidate.eventId.trim().length === 0) {
    issues.push({ field: 'eventId', message: 'eventId es obligatorio y debe ser texto no vacío.' });
  }
  if (typeof candidate.orderId !== 'string' || candidate.orderId.trim().length === 0) {
    issues.push({ field: 'orderId', message: 'orderId es obligatorio y debe ser texto no vacío.' });
  }
  if (!isOrderStatus(candidate.status)) {
    issues.push({
      field: 'status',
      message: `status debe ser uno de: ${ORDER_STATUSES.join(', ')}.`,
    });
  }
  if (typeof candidate.version !== 'number' || !Number.isInteger(candidate.version) || candidate.version <= 0) {
    issues.push({ field: 'version', message: 'version debe ser un entero mayor que cero.' });
  }
  return issues;
}

export function validatePublishOrderEventRequest(payload: unknown): OrderEventValidationIssue[] {
  return collectPublishOrderEventRequestIssues(payload);
}

export function isPublishOrderEventRequest(payload: unknown): payload is PublishOrderEventRequest {
  return collectPublishOrderEventRequestIssues(payload).length === 0;
}

export function parsePublishOrderEventRequest(payload: unknown): PublishOrderEventRequest {
  return PublishOrderEventRequest.from(payload);
}

export function toPublishOrderEventCommand(request: PublishOrderEventRequestShape): PublishOrderEventCommand {
  return {
    eventId: request.eventId.trim(),
    orderId: request.orderId.trim(),
    status: request.status,
    version: request.version,
  };
}

/**
 * DTO de entrada de la frontera HTTP. La validación vive aquí para que el
 * controlador solo tenga que traducir el resultado a una respuesta HTTP.
 */
export class PublishOrderEventRequest implements PublishOrderEventRequestShape {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly version: number;

  constructor(request: PublishOrderEventRequestShape);
  constructor(eventId: string, orderId: string, status: OrderStatus, version: number);
  constructor(
    requestOrEventId: PublishOrderEventRequestShape | string,
    orderId?: string,
    status?: OrderStatus,
    version?: number,
  ) {
    if (typeof requestOrEventId === 'string') {
      this.eventId = requestOrEventId;
      this.orderId = orderId ?? '';
      this.status = status as OrderStatus;
      this.version = version as number;
      return;
    }
    this.eventId = requestOrEventId.eventId;
    this.orderId = requestOrEventId.orderId;
    this.status = requestOrEventId.status;
    this.version = requestOrEventId.version;
  }

  static from(payload: unknown): PublishOrderEventRequest {
    const issues = collectPublishOrderEventRequestIssues(payload);
    if (issues.length > 0) {
      throw new OrderEventValidationError('La petición de publicación de evento no es válida.', issues);
    }
    const candidate = payload as Record<string, unknown>;
    return new PublishOrderEventRequest({
      eventId: (candidate.eventId as string).trim(),
      orderId: (candidate.orderId as string).trim(),
      status: candidate.status as OrderStatus,
      version: candidate.version as number,
    });
  }

  static validate(payload: unknown): OrderEventValidationIssue[] {
    return collectPublishOrderEventRequestIssues(payload);
  }

  static isValid(payload: unknown): payload is PublishOrderEventRequest {
    return isPublishOrderEventRequest(payload);
  }

  validate(): OrderEventValidationIssue[] {
    return collectPublishOrderEventRequestIssues({
      eventId: this.eventId,
      orderId: this.orderId,
      status: this.status,
      version: this.version,
    });
  }

  isValid(): boolean {
    return this.validate().length === 0;
  }

  toCommand(): PublishOrderEventCommand {
    return toPublishOrderEventCommand(this);
  }

  toPublishOrderEventCommand(): PublishOrderEventCommand {
    return this.toCommand();
  }
}

/** Respuesta JSON explícita; el interceptor HTTP la convierte en status + body. */
export class HttpResponse<TBody = unknown> {
  readonly statusCode: number;
  readonly body: TBody;
  readonly headers?: Record<string, string>;

  constructor(statusCode: number, body: TBody, headers?: Record<string, string>) {
    this.statusCode = statusCode;
    this.body = body;
    this.headers = headers;
  }

  static json<TBody>(body: TBody, statusCode = 200, headers?: Record<string, string>): HttpResponse<TBody> {
    return new HttpResponse(statusCode, body, headers);
  }

  static ok<TBody>(body: TBody): HttpResponse<TBody> {
    return new HttpResponse(200, body);
  }

  static accepted<TBody>(body: TBody): HttpResponse<TBody> {
    return new HttpResponse(202, body);
  }

  static created<TBody>(body: TBody): HttpResponse<TBody> {
    return new HttpResponse(201, body);
  }

  static noContent(): HttpResponse<null> {
    return new HttpResponse(204, null);
  }
}

export class ApiErrorResponse {
  readonly statusCode: number;
  readonly error: string;
  readonly message: string;

  constructor(statusCode: number, error: string, message: string) {
    this.statusCode = statusCode;
    this.error = error;
    this.message = message;
  }

  static of(statusCode: number, error: string, message: string): ApiErrorResponse {
    return new ApiErrorResponse(statusCode, error, message);
  }

  static badRequest(message: string, error = 'Bad Request'): ApiErrorResponse {
    return new ApiErrorResponse(400, error, message);
  }

  static serviceUnavailable(message: string, error = 'Service Unavailable'): ApiErrorResponse {
    return new ApiErrorResponse(503, error, message);
  }
}

/** Abstracción mínima de la petición para observar la desconexión del cliente. */
export interface SseRequest {
  on(event: string, listener: (...args: any[]) => void): unknown;
}

/** Abstracción de respuesta SSE: escritura, cierre y aviso de desconexión. */
export interface SseResponse {
  setHeader(name: string, value: string): unknown;
  write(chunk: string): unknown;
  end(): unknown;
  onClose(listener: () => void): unknown;
}

export interface SseResponseTarget {
  setHeader?(name: string, value: string): unknown;
  write(chunk: string): unknown;
  end(): unknown;
  flushHeaders?(): unknown;
  on?(event: string, listener: (...args: any[]) => void): unknown;
}

/**
 * Adapta la respuesta HTTP concreta (Express/Nest) al contrato SSE sin acoplar
 * el endpoint al framework. La desconexión se puede observar tanto en la
 * petición como en la respuesta.
 */
export class SseResponseAdapter implements SseResponse {
  private readonly closeListeners = new Set<() => void>();
  private closed = false;

  constructor(private readonly target: SseResponseTarget, request?: SseRequest) {
    target.on?.('close', () => this.notifyClosed());
    target.on?.('error', () => this.notifyClosed());
    request?.on('close', () => this.notifyClosed());
  }

  setHeader(name: string, value: string): void {
    if (this.closed) {
      return;
    }
    this.target.setHeader?.(name, value);
  }

  flushHeaders(): void {
    if (!this.closed) {
      this.target.flushHeaders?.();
    }
  }

  write(chunk: string): boolean {
    if (this.closed) {
      return false;
    }
    this.target.write(chunk);
    return true;
  }

  end(): void {
    if (this.closed) {
      return;
    }
    this.closed = true;
    this.target.end();
  }

  onClose(listener: () => void): void {
    if (this.closed) {
      listener();
      return;
    }
    this.closeListeners.add(listener);
  }

  isClosed(): boolean {
    return this.closed;
  }

  private notifyClosed(): void {
    if (this.closed) {
      return;
    }
    this.closed = true;
    const listeners = [...this.closeListeners];
    this.closeListeners.clear();
    for (const listener of listeners) {
      try {
        listener();
      } catch {
        // Un oyente de cierre defectuoso no debe romper la limpieza del resto.
      }
    }
  }
}

export function formatSseRetry(retryMs: number = SSE_RETRY_MS): string {
  return `retry: ${retryMs}\n\n`;
}

export function formatSseHeartbeat(timestamp: Date = new Date()): string {
  return `: heartbeat ${timestamp.toISOString()}\n\n`;
}

export function formatSseEvent(event: OrderEvent): string {
  return `id: ${event.eventId}\ndata: ${JSON.stringify(event)}\n\n`;
}

// === ARCHIVO: api/src/infrastructure/http/order-event-sse.endpoint.ts ===
import { Controller, Get, Inject, Logger, Req, Res } from '@nestjs/common';
import { OrderEvent } from '../../domain/orders/models/order-event.models';
import {
  ORDER_EVENT_STREAM,
  OrderEventStream,
  OrderSubscription,
} from '../../domain/orders/ports/order-event.ports';
import {
  SSE_HEARTBEAT_INTERVAL_MS,
  SSE_RESPONSE_HEADERS,
  SSE_RETRY_MS,
  SseRequest,
  SseResponseAdapter,
  SseResponseTarget,
  formatSseEvent,
  formatSseHeartbeat,
  formatSseRetry,
} from './order-events.http.models';

/**
 * Proyección HTTP del flujo en vivo. El navegador nunca habla con Kafka: se
 * suscribe al puerto de dominio y recibe cada OrderEvent como mensaje SSE.
 */
@Controller(['orders/events', 'api/orders/events'])
export class OrderEventSseEndpoint {
  private readonly logger = new Logger(OrderEventSseEndpoint.name);

  constructor(@Inject(ORDER_EVENT_STREAM) private readonly eventStream: OrderEventStream) {}

  @Get('stream')
  stream(@Req() request: SseRequest, @Res() response: SseResponseTarget): void {
    const sse = new SseResponseAdapter(response, request);
    this.writeHeaders(sse);

    let subscription: OrderSubscription | undefined;
    let heartbeat: NodeJS.Timeout | undefined;
    let finished = false;

    const close = (reason: string): void => {
      if (finished) {
        return;
      }
      finished = true;

      if (heartbeat !== undefined) {
        clearInterval(heartbeat);
        heartbeat = undefined;
      }
      if (subscription !== undefined) {
        try {
          subscription.unsubscribe();
        } catch (error) {
          this.logger.warn(`No se pudo cancelar la suscripción SSE: ${this.errorMessage(error)}`);
        }
        subscription = undefined;
      }

      sse.end();
      this.logger.debug(`Flujo SSE cerrado: ${reason}.`);
    };

    sse.onClose(() => close('cliente desconectado'));

    try {
      sse.write(formatSseRetry(SSE_RETRY_MS));
      sse.flushHeaders();
    } catch (error) {
      this.logger.warn(`No se pudo iniciar el flujo SSE: ${this.errorMessage(error)}`);
      close('fallo al escribir la cabecera de reintento');
      return;
    }

    if (sse.isClosed()) {
      close('cliente desconectado antes de abrir el flujo');
      return;
    }

    heartbeat = setInterval(() => {
      try {
        if (!sse.write(formatSseHeartbeat())) {
          close('respuesta SSE cerrada durante el heartbeat');
        }
      } catch (error) {
        this.logger.warn(`Fallo al enviar heartbeat SSE: ${this.errorMessage(error)}`);
        close('fallo al enviar heartbeat');
      }
    }, SSE_HEARTBEAT_INTERVAL_MS);
    heartbeat.unref?.();

    try {
      subscription = this.eventStream.subscribe((event) => this.writeEvent(sse, event, close));
      if (finished) {
        subscription.unsubscribe();
        subscription = undefined;
      }
    } catch (error) {
      this.logger.error(`No se pudo suscribir el flujo SSE: ${this.errorMessage(error)}`);
      close('fallo al suscribirse al flujo de eventos');
    }
  }

  private writeHeaders(sse: SseResponseAdapter): void {
    for (const [name, value] of Object.entries(SSE_RESPONSE_HEADERS)) {
      sse.setHeader(name, value);
    }
  }

  private writeEvent(
    sse: SseResponseAdapter,
    event: OrderEvent,
    close: (reason: string) => void,
  ): void {
    try {
      if (!sse.write(formatSseEvent(event))) {
        close('respuesta SSE cerrada durante la entrega');
      }
    } catch (error) {
      this.logger.warn(`No se pudo escribir el evento ${event.eventId} en SSE: ${this.errorMessage(error)}`);
      close('fallo al escribir un evento');
    }
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}

// === ARCHIVO: api/src/infrastructure/http/messaging-health.controller.ts ===
import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { KafkaTopicBootstrapper } from '../../application/messaging/kafka-topic-bootstrapper';
import {
  KafkaTopicSettings,
  TopicReadiness,
} from '../../domain/messaging/models/kafka-settings.models';
import { ApiErrorResponse } from './order-events.http.models';

const DEFAULT_KAFKA_TOPIC = 'order-events';
const DEFAULT_TOPIC_PARTITIONS = 3;
const DEFAULT_REPLICATION_FACTOR = 1;
const MAX_KAFKA_TOPIC_LENGTH = 249;
const KAFKA_TOPIC_PATTERN = /^[a-zA-Z0-9._-]+$/;

/**
 * Punto de salud de la mensajeria. La configuracion se resuelve en cada
 * peticion para que una variable invalida o un broker caido nunca impidan
 * el arranque del proceso HTTP.
 */
@Controller('health')
export class MessagingHealthController {
  private readonly logger = new Logger(MessagingHealthController.name);

  constructor(private readonly topicBootstrapper: KafkaTopicBootstrapper) {}

  @Get('ready')
  @HttpCode(HttpStatus.OK)
  async readiness(): Promise<TopicReadiness> {
    try {
      const settings = this.resolveTopicSettings();
      return await this.topicBootstrapper.ensureReady(settings);
    } catch (error) {
      this.logUnavailable(error);
      throw new ServiceUnavailableException(this.unavailableResponse());
    }
  }

  private resolveTopicSettings(): KafkaTopicSettings {
    return {
      topic: this.readTopicName('KAFKA_TOPIC'),
      partitions: this.readInteger('KAFKA_TOPIC_PARTITIONS', DEFAULT_TOPIC_PARTITIONS, 1, 1_000),
      replicationFactor: this.readInteger(
        'KAFKA_REPLICATION_FACTOR',
        DEFAULT_REPLICATION_FACTOR,
        1,
        15,
      ),
    };
  }

  private readTopicName(name: string): string {
    const raw = process.env[name]?.trim();
    if (!raw) {
      return DEFAULT_KAFKA_TOPIC;
    }
    if (raw.length > MAX_KAFKA_TOPIC_LENGTH || !KAFKA_TOPIC_PATTERN.test(raw)) {
      throw new Error(`Configuración inválida para ${name}.`);
    }
    return raw;
  }

  private readInteger(name: string, fallback: number, minimum: number, maximum: number): number {
    const raw = process.env[name]?.trim();
    if (!raw) {
      return fallback;
    }
    const value = Number(raw);
    if (!Number.isSafeInteger(value) || value < minimum || value > maximum) {
      throw new Error(
        `Configuración inválida para ${name}: se esperaba un entero entre ${minimum} y ${maximum}.`,
      );
    }
    return value;
  }

  private unavailableResponse(): ApiErrorResponse {
    return {
      statusCode: HttpStatus.SERVICE_UNAVAILABLE,
      error: 'Service Unavailable',
      message: 'La mensajería de eventos no está disponible en este momento.',
    };
  }

  private logUnavailable(error: unknown): void {
    if (error instanceof Error) {
      this.logger.warn(`Readiness de mensajería no disponible: ${error.name}: ${error.message}`);
      if (error.stack) {
        this.logger.debug(error.stack);
      }
      return;
    }
    this.logger.warn(`Readiness de mensajería no disponible: ${String(error)}`);
  }
}

// === ARCHIVO: api/src/infrastructure/http/api-http-exception.filter.ts ===
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import {
  OrderEventPublicationError,
  OrderEventValidationError,
} from '../../domain/orders/models/order-event.models';
import { KafkaTopicConfigurationError } from '../../domain/messaging/models/kafka-settings.models';
import { ApiErrorResponse } from './order-events.http.models';

interface NormalizedApiError {
  statusCode: number;
  error: string;
  message: string;
  logLevel: 'warn' | 'error';
}

const HTTP_ERROR_LABELS: Readonly<Record<number, string>> = {
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  405: 'Method Not Allowed',
  409: 'Conflict',
  413: 'Payload Too Large',
  415: 'Unsupported Media Type',
  422: 'Unprocessable Entity',
  429: 'Too Many Requests',
  500: 'Internal Server Error',
  502: 'Bad Gateway',
  503: 'Service Unavailable',
  504: 'Gateway Timeout',
};

/**
 * Normaliza cualquier fallo al contrato ApiErrorResponse. La causa completa
 * queda en el log del servidor; el cliente nunca recibe stack traces ni
 * detalles de infraestructura.
 */
@Catch()
export class ApiHttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiHttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const request = context.getRequest<Request | undefined>();
    const response = context.getResponse<Response | undefined>();
    const normalized = this.normalize(exception);
    const method = request?.method ?? 'HTTP';
    const url = request?.originalUrl ?? request?.url ?? '';
    const logLine = `${method} ${url} -> ${normalized.statusCode} ${normalized.error}: ${this.describe(exception)}`;

    if (normalized.logLevel === 'error') {
      this.logger.error(logLine, exception instanceof Error ? exception.stack : undefined);
    } else {
      this.logger.warn(logLine);
    }

    if (!response || typeof response.status !== 'function' || response.headersSent) {
      return;
    }

    const body: ApiErrorResponse = {
      statusCode: normalized.statusCode,
      error: normalized.error,
      message: normalized.message,
    };
    response.status(normalized.statusCode).json(body);
  }

  private normalize(exception: unknown): NormalizedApiError {
    if (exception instanceof OrderEventValidationError) {
      return {
        statusCode: HttpStatus.BAD_REQUEST,
        error: this.labelFor(HttpStatus.BAD_REQUEST),
        message: this.validationMessage(exception),
        logLevel: 'warn',
      };
    }

    if (exception instanceof KafkaTopicConfigurationError) {
      return {
        statusCode: HttpStatus.SERVICE_UNAVAILABLE,
        error: this.labelFor(HttpStatus.SERVICE_UNAVAILABLE),
        message: 'La mensajería de eventos no está disponible en este momento.',
        logLevel: 'error',
      };
    }

    if (exception instanceof OrderEventPublicationError) {
      return {
        statusCode: HttpStatus.SERVICE_UNAVAILABLE,
        error: this.labelFor(HttpStatus.SERVICE_UNAVAILABLE),
        message: 'No fue posible publicar el evento en este momento.',
        logLevel: 'error',
      };
    }

    if (exception instanceof HttpException) {
      return this.fromHttpException(exception);
    }

    const clientStatus = this.readClientErrorStatus(exception);
    if (clientStatus !== null) {
      return {
        statusCode: clientStatus,
        error: this.labelFor(clientStatus),
        message: this.isMalformedJson(exception)
          ? 'El cuerpo de la petición no es un JSON válido.'
          : this.defaultMessage(clientStatus),
        logLevel: 'warn',
      };
    }

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: this.labelFor(HttpStatus.INTERNAL_SERVER_ERROR),
      message: this.defaultMessage(HttpStatus.INTERNAL_SERVER_ERROR),
      logLevel: 'error',
    };
  }

  private fromHttpException(exception: HttpException): NormalizedApiError {
    const statusCode = exception.getStatus();
    const payload = exception.getResponse();
    const logLevel = statusCode >= 500 ? 'error' : 'warn';

    if (this.isApiErrorResponse(payload)) {
      return { statusCode, error: payload.error, message: payload.message, logLevel };
    }

    const extracted = this.extractHttpMessage(payload);
    return {
      statusCode,
      error: this.extractErrorLabel(payload) ?? this.labelFor(statusCode),
      message: statusCode >= 500 ? this.defaultMessage(statusCode) : extracted ?? this.defaultMessage(statusCode),
      logLevel,
    };
  }

  private validationMessage(error: OrderEventValidationError): string {
    const details = error.issues
      .map((issue) => `${issue.field}: ${issue.message}`)
      .filter((detail) => detail.trim().length > 0);
    if (details.length === 0) {
      return 'La petición no es válida.';
    }
    return `La petición no es válida (${details.join('; ')}).`;
  }

  private isApiErrorResponse(payload: unknown): payload is ApiErrorResponse {
    if (!payload || typeof payload !== 'object') {
      return false;
    }
    const candidate = payload as Partial<ApiErrorResponse>;
    return (
      typeof candidate.statusCode === 'number' &&
      typeof candidate.error === 'string' &&
      typeof candidate.message === 'string'
    );
  }

  private extractHttpMessage(payload: unknown): string | undefined {
    if (typeof payload === 'string' && payload.trim().length > 0) {
      return payload.trim();
    }
    if (!payload || typeof payload !== 'object') {
      return undefined;
    }
    const message = (payload as { message?: unknown }).message;
    if (typeof message === 'string' && message.trim().length > 0) {
      return message.trim();
    }
    if (Array.isArray(message)) {
      const details = message.filter(
        (item): item is string => typeof item === 'string' && item.trim().length > 0,
      );
      if (details.length > 0) {
        return details.join('; ');
      }
    }
    return undefined;
  }

  private extractErrorLabel(payload: unknown): string | undefined {
    if (!payload || typeof payload !== 'object') {
      return undefined;
    }
    const error = (payload as { error?: unknown }).error;
    return typeof error === 'string' && error.trim().length > 0 ? error.trim() : undefined;
  }

  private readClientErrorStatus(exception: unknown): number | null {
    if (!exception || typeof exception !== 'object') {
      return null;
    }
    const candidate = exception as { status?: unknown; statusCode?: unknown };
    const raw = typeof candidate.status === 'number' ? candidate.status : candidate.statusCode;
    if (typeof raw !== 'number' || !Number.isInteger(raw) || raw < 400 || raw > 499) {
      return null;
    }
    return raw;
  }

  private isMalformedJson(exception: unknown): boolean {
    if (!exception || typeof exception !== 'object') {
      return false;
    }
    const candidate = exception as { type?: unknown };
    return typeof candidate.type === 'string' && candidate.type === 'entity.parse.failed';
  }

  private labelFor(statusCode: number): string {
    return HTTP_ERROR_LABELS[statusCode] ?? 'Error';
  }

  private defaultMessage(statusCode: number): string {
    switch (statusCode) {
      case HttpStatus.BAD_REQUEST:
        return 'La petición no es válida.';
      case HttpStatus.UNAUTHORIZED:
        return 'La petición no está autenticada.';
      case HttpStatus.FORBIDDEN:
        return 'No tienes permisos para realizar esta operación.';
      case HttpStatus.NOT_FOUND:
        return 'El recurso solicitado no existe.';
      case HttpStatus.PAYLOAD_TOO_LARGE:
        return 'El cuerpo de la petición supera el tamaño permitido.';
      case HttpStatus.UNSUPPORTED_MEDIA_TYPE:
        return 'El tipo de contenido de la petición no está soportado.';
      case HttpStatus.UNPROCESSABLE_ENTITY:
        return 'La petición no pudo procesarse con los datos enviados.';
      case HttpStatus.TOO_MANY_REQUESTS:
        return 'Se superó el límite de peticiones. Intenta más tarde.';
      case HttpStatus.SERVICE_UNAVAILABLE:
        return 'El servicio no está disponible en este momento.';
      case HttpStatus.INTERNAL_SERVER_ERROR:
        return 'Ocurrió un error interno al procesar la solicitud.';
      default:
        return statusCode >= 500
          ? 'Ocurrió un error interno al procesar la solicitud.'
          : 'No fue posible procesar la petición.';
    }
  }

  private describe(exception: unknown): string {
    if (exception instanceof Error) {
      return `${exception.name}: ${exception.message}`;
    }
    return typeof exception === 'string' ? exception : 'Error no identificado';
  }
}

// === ARCHIVO: api/src/infrastructure/kafka/kafkajs-admin.adapter.ts ===
import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import { Admin, Kafka, logLevel } from 'kafkajs';
import {
  KafkaTopicDescription,
  KafkaTopicSettings,
} from '../../domain/messaging/models/kafka-settings.models';
import { KafkaAdmin } from '../../domain/messaging/ports/kafka-admin.port';
import { KAFKA_TOPIC_SETTINGS } from '../config/messaging.config';

/**
 * Token con el que el módulo provee la configuración de conexión de Kafka.
 * Al ser una interfaz no existe en runtime, por eso se inyecta mediante token.
 */
export const KAFKA_CONNECTION_OPTIONS = 'KAFKA_CONNECTION_OPTIONS';

export interface KafkaConnectionOptions {
  readonly clientId: string;
  readonly brokers: string[];
  readonly connectionTimeoutMs: number;
  readonly requestTimeoutMs: number;
}

interface KafkaTopicMetadata {
  readonly name: string;
  readonly partitions: ReadonlyArray<{
    readonly partitionId: number;
    readonly replicas?: number[];
    readonly isr?: number[];
  }>;
}

// Adaptador administrativo de Kafka: consulta y crea topics usando kafkajs.
// Las credenciales y brokers llegan por configuración; el adaptador no conoce el dominio HTTP.
@Injectable()
export class KafkaJsAdminAdapter implements KafkaAdmin {
  private readonly logger = new Logger(KafkaJsAdminAdapter.name);

  constructor(
    @Inject(KAFKA_CONNECTION_OPTIONS)
    private readonly connection: KafkaConnectionOptions,
    @Optional()
    @Inject(KAFKA_TOPIC_SETTINGS)
    private readonly configuredTopic?: KafkaTopicSettings,
  ) {}

  async describeTopic(topic: string): Promise<KafkaTopicDescription | null> {
    const requestedTopic = this.resolveTopic(topic);

    try {
      return await this.withAdmin(async (admin) => {
        const metadata = (await admin.describeTopics([requestedTopic])) as KafkaTopicMetadata[];
        const topicMetadata = metadata.find((entry) => entry.name === requestedTopic) ?? metadata[0];

        if (!topicMetadata || topicMetadata.partitions.length === 0) {
          return this.missingTopic(requestedTopic);
        }

        const partitionIds = topicMetadata.partitions
          .map((partition) => partition.partitionId)
          .sort((left, right) => left - right);

        const replicationFactor = topicMetadata.partitions.reduce((current, partition) => {
          const replicas = partition.replicas?.length ?? partition.isr?.length ?? 0;
          return Math.max(current, replicas);
        }, 0);

        return {
          topic: topicMetadata.name,
          exists: true,
          partitions: partitionIds.length,
          replicationFactor,
          partitionIds,
        };
      });
    } catch (error) {
      if (this.isMissingTopicError(error)) {
        return this.missingTopic(requestedTopic);
      }

      const message = this.errorMessage(error);
      this.logger.warn(`Kafka metadata query failed for topic "${requestedTopic}": ${message}`);
      throw new Error(`No fue posible consultar el topic "${requestedTopic}" en Kafka: ${message}`, {
        cause: error,
      });
    }
  }

  async createTopic(settings: KafkaTopicSettings): Promise<void> {
    this.assertValidSettings(settings);

    try {
      await this.withAdmin(async (admin) => {
        const created = await admin.createTopics({
          waitForLeaders: true,
          topics: [
            {
              topic: settings.topic,
              numPartitions: settings.partitions,
              replicationFactor: settings.replicationFactor,
            },
          ],
        });

        if (!created) {
          this.logger.debug(
            `Kafka reported that topic "${settings.topic}" already existed; no changes were applied`,
          );
        }
      });
    } catch (error) {
      if (this.isTopicAlreadyExistsError(error)) {
        this.logger.debug(`Kafka topic "${settings.topic}" was created concurrently`);
        return;
      }

      const message = this.errorMessage(error);
      this.logger.error(`Kafka topic creation failed for "${settings.topic}": ${message}`);
      throw new Error(`No fue posible crear el topic "${settings.topic}" en Kafka: ${message}`, {
        cause: error,
      });
    }
  }

  private async withAdmin<T>(operation: (admin: Admin) => Promise<T>): Promise<T> {
    const admin = this.createAdminClient();

    try {
      await admin.connect();
      return await operation(admin);
    } finally {
      try {
        await admin.disconnect();
      } catch (error) {
        this.logger.warn(`Kafka admin client disconnect failed: ${this.errorMessage(error)}`);
      }
    }
  }

  private createAdminClient(): Admin {
    if (!this.connection || !Array.isArray(this.connection.brokers) || this.connection.brokers.length === 0) {
      throw new Error('La configuración de Kafka no contiene brokers para el cliente administrativo');
    }

    const baseClientId = this.connection.clientId?.trim() || 'order-events-api';
    const kafka = new Kafka({
      clientId: `${baseClientId}-admin`.slice(0, 240),
      brokers: [...this.connection.brokers],
      connectionTimeout: this.connection.connectionTimeoutMs,
      requestTimeout: this.connection.requestTimeoutMs,
      enforceRequestTimeout: true,
      allowAutoTopicCreation: false,
      retry: { retries: 0 },
      logLevel: logLevel.NOTHING,
    });

    return kafka.admin();
  }

  private resolveTopic(topic: string): string {
    const requested = typeof topic === 'string' ? topic.trim() : '';
    const resolved = requested || this.configuredTopic?.topic?.trim();

    if (!resolved) {
      throw new Error('El nombre del topic Kafka es obligatorio para consultar su metadata');
    }

    return resolved;
  }

  private assertValidSettings(settings: KafkaTopicSettings): void {
    if (!settings || typeof settings.topic !== 'string' || settings.topic.trim().length === 0) {
      throw new Error('El nombre del topic Kafka es obligatorio para crearlo');
    }
    if (!Number.isSafeInteger(settings.partitions) || settings.partitions < 1) {
      throw new Error(`La cantidad de particiones para "${settings.topic}" debe ser un entero positivo`);
    }
    if (!Number.isSafeInteger(settings.replicationFactor) || settings.replicationFactor < 1) {
      throw new Error(`El factor de replicación para "${settings.topic}" debe ser un entero positivo`);
    }
  }

  private missingTopic(topic: string): KafkaTopicDescription {
    return {
      topic,
      exists: false,
      partitions: 0,
      replicationFactor: 0,
      partitionIds: [],
    };
  }

  private isMissingTopicError(error: unknown): boolean {
    if (this.matchesProtocolError(error, 3, 'UNKNOWN_TOPIC_OR_PARTITION')) {
      return true;
    }

    const message = this.errorMessage(error);
    return (
      /UNKNOWN_TOPIC_OR_PARTITION/i.test(message) ||
      /unknown topic/i.test(message) ||
      /topic[\s\S]*(?:does not exist|not found)/i.test(message)
    );
  }

  private isTopicAlreadyExistsError(error: unknown): boolean {
    if (this.matchesProtocolError(error, 36, 'TOPIC_ALREADY_EXISTS')) {
      return true;
    }

    return /TOPIC_ALREADY_EXISTS/i.test(this.errorMessage(error));
  }

  private matchesProtocolError(error: unknown, code: number, type: string): boolean {
    if (!error || typeof error !== 'object') {
      return false;
    }

    const candidate = error as { code?: unknown; type?: unknown };
    return candidate.code === code || candidate.type === code || candidate.type === type;
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}

// === ARCHIVO: api/src/app.module.ts ===
import { Module, type Provider } from '@nestjs/common';

import { KafkaTopicBootstrapper } from './application/messaging/kafka-topic-bootstrapper';
import { LiveOrderEventFeed } from './application/orders/live-order-event-feed';
import { OrderEventService } from './application/orders/order-event.service';
import {
  type KafkaConnectionSettings,
  type KafkaConsumerSettings,
  type KafkaPublishSettings,
  type KafkaTopicSettings,
} from './domain/messaging/models/kafka-settings.models';
import { KAFKA_ADMIN, type KafkaAdmin } from './domain/messaging/ports/kafka-admin.port';
import {
  type OrderEventHandler,
  type OrderEventPublisher,
  ORDER_EVENT_COMMANDS,
  ORDER_EVENT_HANDLER,
  ORDER_EVENT_PUBLISHER,
  ORDER_EVENT_STREAM,
} from './domain/orders/ports/order-event.ports';
import {
  KAFKA_CONSUMER_SETTINGS,
  KAFKA_PUBLISH_SETTINGS,
  KAFKA_TOPIC_SETTINGS,
} from './infrastructure/config/messaging.config';
import { ApiHttpExceptionFilter } from './infrastructure/http/api-http-exception.filter';
import { MessagingHealthController } from './infrastructure/http/messaging-health.controller';
import { OrderEventPublicationController } from './infrastructure/http/order-event-publication.controller';
import { OrderEventSseEndpoint } from './infrastructure/http/order-event-sse.endpoint';
import { KafkaOrderEventConsumer } from './infrastructure/kafka/kafka-order-event-consumer';
import { KafkaOrderEventPublisher } from './infrastructure/kafka/kafka-order-event-publisher';
import { KafkaRuntimeLifecycle } from './infrastructure/kafka/kafka-runtime.lifecycle';
import {
  KafkaConsumerClient,
  KafkaProducer,
} from './infrastructure/kafka/kafka.clients';
import { KafkaJsAdminAdapter } from './infrastructure/kafka/kafkajs-admin.adapter';

const KAFKA_CONNECTION_SETTINGS = Symbol('KAFKA_CONNECTION_SETTINGS');
const KAFKA_INSTANCE_ID = Symbol('KAFKA_INSTANCE_ID');

const DEFAULT_BROKERS = ['localhost:9092'];
const DEFAULT_TOPIC = 'order-events';
const DEFAULT_CONSUMER_GROUP = 'order-events-live';

function readEnvironmentText(name: string): string | undefined {
  const value = process.env[name];
  if (typeof value !== 'string') {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function readText(name: string, fallback: string): string {
  return readEnvironmentText(name) ?? fallback;
}

function readInteger(name: string, fallback: number, minimum: number, maximum: number): number {
  const raw = readEnvironmentText(name);
  if (raw === undefined) {
    return fallback;
  }
  const value = Number(raw);
  return Number.isSafeInteger(value) && value >= minimum && value <= maximum ? value : fallback;
}

function readBoolean(name: string, fallback: boolean): boolean {
  const raw = readEnvironmentText(name)?.toLowerCase();
  if (raw === undefined) {
    return fallback;
  }
  if (['true', '1', 'yes', 'si'].includes(raw)) {
    return true;
  }
  if (['false', '0', 'no'].includes(raw)) {
    return false;
  }
  return fallback;
}

function sanitizeIdentifier(value: string, fallback: string, maximumLength = 200): string {
  const sanitized = value
    .trim()
    .replace(/[^a-zA-Z0-9._-]/g, '-')
    .slice(0, maximumLength);
  return sanitized.length > 0 ? sanitized : fallback;
}

function resolveInstanceId(): string {
  const configured = readEnvironmentText('KAFKA_INSTANCE_ID');
  if (configured !== undefined) {
    return sanitizeIdentifier(configured, 'api');
  }
  return sanitizeIdentifier(`api-${process.pid}-${Date.now().toString(36)}`, 'api');
}

function resolveBrokers(): string[] {
  const configured = readText('KAFKA_BROKERS', DEFAULT_BROKERS.join(','));
  const brokers = configured
    .split(',')
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);
  return brokers.length > 0 ? brokers : [...DEFAULT_BROKERS];
}

function resolveTopic(): string {
  const configured = readText('KAFKA_TOPIC', DEFAULT_TOPIC);
  return /^[a-zA-Z0-9._-]{1,249}$/.test(configured) ? configured : DEFAULT_TOPIC;
}

function resolveAcknowledgements(): -1 | 0 | 1 {
  const configured = readEnvironmentText('KAFKA_PUBLISH_ACKS');
  if (configured === '0') {
    return 0;
  }
  if (configured === '1') {
    return 1;
  }
  return -1;
}

// La configuración local siempre tiene valores por defecto: la ausencia de una
// variable no impide abrir el puerto HTTP ni iniciar los reintentos de Kafka.
const configurationProviders: Provider[] = [
  {
    provide: KAFKA_INSTANCE_ID,
    useFactory: (): string => resolveInstanceId(),
  },
  {
    provide: KAFKA_CONNECTION_SETTINGS,
    inject: [KAFKA_INSTANCE_ID],
    useFactory: (instanceId: string): KafkaConnectionSettings => ({
      clientId: sanitizeIdentifier(
        readText('KAFKA_CLIENT_ID', `order-events-api-${instanceId}`),
        'order-events-api',
      ),
      brokers: resolveBrokers(),
      connectionTimeoutMs: readInteger('KAFKA_CONNECTION_TIMEOUT_MS', 3000, 100, 120000),
      requestTimeoutMs: readInteger('KAFKA_REQUEST_TIMEOUT_MS', 5000, 100, 120000),
    }),
  },
  {
    provide: KAFKA_TOPIC_SETTINGS,
    useFactory: (): KafkaTopicSettings => ({
      topic: resolveTopic(),
      partitions: readInteger('KAFKA_TOPIC_PARTITIONS', 3, 1, 1000),
      replicationFactor: readInteger('KAFKA_REPLICATION_FACTOR', 1, 1, 15),
    }),
  },
  {
    provide: KAFKA_PUBLISH_SETTINGS,
    useFactory: (): KafkaPublishSettings => ({
      acks: resolveAcknowledgements(),
      idempotent: readBoolean('KAFKA_PUBLISH_IDEMPOTENT', true),
      timeoutMs: readInteger('KAFKA_PUBLISH_TIMEOUT_MS', 5000, 100, 120000),
    }),
  },
  {
    provide: KAFKA_CONSUMER_SETTINGS,
    inject: [KAFKA_INSTANCE_ID],
    useFactory: (instanceId: string): KafkaConsumerSettings => {
      const baseGroupId = sanitizeIdentifier(
        readText('KAFKA_CONSUMER_GROUP_ID', DEFAULT_CONSUMER_GROUP),
        DEFAULT_CONSUMER_GROUP,
      );
      const groupId = `${baseGroupId}-${instanceId}`.slice(0, 249);
      const configuredGroupInstanceId = readEnvironmentText('KAFKA_GROUP_INSTANCE_ID');
      const groupInstanceId =
        configuredGroupInstanceId === undefined
          ? undefined
          : sanitizeIdentifier(configuredGroupInstanceId, '');
      const sessionTimeoutMs = readInteger(
        'KAFKA_CONSUMER_SESSION_TIMEOUT_MS',
        30000,
        6000,
        300000,
      );
      const requestedHeartbeat = readInteger(
        'KAFKA_CONSUMER_HEARTBEAT_INTERVAL_MS',
        3000,
        100,
        60000,
      );
      const heartbeatIntervalMs = Math.min(
        requestedHeartbeat,
        Math.max(100, Math.floor(sessionTimeoutMs / 3)),
      );

      return {
        groupId,
        baseGroupId,
        instanceId,
        ...(groupInstanceId !== undefined && groupInstanceId.length > 0
          ? { groupInstanceId }
          : {}),
        fromBeginning: readBoolean('KAFKA_CONSUMER_FROM_BEGINNING', false),
        autoCommit: false,
        sessionTimeoutMs,
        heartbeatIntervalMs,
      };
    },
  },
];

const kafkaProviders: Provider[] = [
  {
    provide: KafkaProducer,
    inject: [KAFKA_CONNECTION_SETTINGS, KAFKA_PUBLISH_SETTINGS],
    useFactory: (
      connection: KafkaConnectionSettings,
      publishSettings: KafkaPublishSettings,
    ): KafkaProducer => new KafkaProducer(connection, publishSettings),
  },
  {
    provide: KafkaConsumerClient,
    inject: [KAFKA_CONNECTION_SETTINGS, KAFKA_CONSUMER_SETTINGS],
    useFactory: (
      connection: KafkaConnectionSettings,
      consumerSettings: KafkaConsumerSettings,
    ): KafkaConsumerClient => new KafkaConsumerClient(connection, consumerSettings),
  },
  {
    provide: KafkaJsAdminAdapter,
    inject: [KAFKA_CONNECTION_SETTINGS, KAFKA_TOPIC_SETTINGS],
    useFactory: (
      connection: KafkaConnectionSettings,
      topicSettings: KafkaTopicSettings,
    ): KafkaJsAdminAdapter => new KafkaJsAdminAdapter(connection, topicSettings),
  },
  {
    provide: KAFKA_ADMIN,
    useExisting: KafkaJsAdminAdapter,
  },
  {
    provide: KafkaTopicBootstrapper,
    inject: [KAFKA_ADMIN],
    useFactory: (kafkaAdmin: KafkaAdmin): KafkaTopicBootstrapper =>
      new KafkaTopicBootstrapper(kafkaAdmin),
  },
  {
    provide: KafkaOrderEventPublisher,
    inject: [KafkaProducer, KAFKA_TOPIC_SETTINGS, KAFKA_PUBLISH_SETTINGS],
    useFactory: (
      producer: KafkaProducer,
      topicSettings: KafkaTopicSettings,
      publishSettings: KafkaPublishSettings,
    ): KafkaOrderEventPublisher =>
      new KafkaOrderEventPublisher(producer, topicSettings, publishSettings),
  },
  {
    provide: ORDER_EVENT_PUBLISHER,
    useExisting: KafkaOrderEventPublisher,
  },
  {
    provide: OrderEventService,
    inject: [ORDER_EVENT_PUBLISHER],
    useFactory: (publisher: OrderEventPublisher): OrderEventService =>
      new OrderEventService(publisher),
  },
  {
    provide: ORDER_EVENT_COMMANDS,
    useExisting: OrderEventService,
  },
  {
    provide: LiveOrderEventFeed,
    useClass: LiveOrderEventFeed,
  },
  {
    provide: ORDER_EVENT_HANDLER,
    useExisting: LiveOrderEventFeed,
  },
  {
    provide: ORDER_EVENT_STREAM,
    useExisting: LiveOrderEventFeed,
  },
  {
    provide: KafkaOrderEventConsumer,
    inject: [
      KafkaConsumerClient,
      ORDER_EVENT_HANDLER,
      KAFKA_CONSUMER_SETTINGS,
      KAFKA_TOPIC_SETTINGS,
    ],
    useFactory: (
      client: KafkaConsumerClient,
      handler: OrderEventHandler,
      consumerSettings: KafkaConsumerSettings,
      topicSettings: KafkaTopicSettings,
    ): KafkaOrderEventConsumer =>
      new KafkaOrderEventConsumer(client, handler, consumerSettings, topicSettings),
  },
  {
    provide: KafkaRuntimeLifecycle,
    inject: [
      KafkaTopicBootstrapper,
      KafkaOrderEventConsumer,
      KafkaProducer,
      KAFKA_TOPIC_SETTINGS,
    ],
    useFactory: (
      topicBootstrapper: KafkaTopicBootstrapper,
      orderEventConsumer: KafkaOrderEventConsumer,
      producer: KafkaProducer,
      topicSettings: KafkaTopicSettings,
    ): KafkaRuntimeLifecycle =>
      new KafkaRuntimeLifecycle(
        topicBootstrapper,
        orderEventConsumer,
        producer,
        topicSettings,
      ),
  },
  ApiHttpExceptionFilter,
];

@Module({
  imports: [],
  controllers: [
    OrderEventPublicationController,
    OrderEventSseEndpoint,
    MessagingHealthController,
  ],
  providers: [...configurationProviders, ...kafkaProviders],
  exports: [
    KAFKA_TOPIC_SETTINGS,
    KAFKA_PUBLISH_SETTINGS,
    KAFKA_CONSUMER_SETTINGS,
    KAFKA_ADMIN,
    ORDER_EVENT_COMMANDS,
    ORDER_EVENT_PUBLISHER,
    ORDER_EVENT_HANDLER,
    ORDER_EVENT_STREAM,
  ],
})
export class AppModule {}

// === ARCHIVO: api/src/main.ts ===
import 'reflect-metadata';

import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module';
import { ApiHttpExceptionFilter } from './infrastructure/http/api-http-exception.filter';

const DEFAULT_PORT = 3000;
const DEFAULT_CORS_ORIGIN = 'http://localhost:4200';

function resolvePort(): number {
  const configured = process.env.PORT?.trim();
  if (configured === undefined || configured.length === 0) {
    return DEFAULT_PORT;
  }
  const port = Number(configured);
  return Number.isInteger(port) && port > 0 && port <= 65535 ? port : DEFAULT_PORT;
}

function resolveCorsOrigins(): string[] {
  const configured = process.env.CORS_ORIGIN?.trim();
  const origins = (configured && configured.length > 0 ? configured : DEFAULT_CORS_ORIGIN)
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
  return origins.length > 0 ? origins : [DEFAULT_CORS_ORIGIN];
}

export async function bootstrap(): Promise<void> {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);
  const corsOrigins = resolveCorsOrigins();

  app.setGlobalPrefix('api');
  app.enableCors({
    origin: corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept', 'Cache-Control', 'Last-Event-ID'],
    maxAge: 600,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: false,
      },
    }),
  );
  app.useGlobalFilters(app.get(ApiHttpExceptionFilter));
  app.enableShutdownHooks();

  const port = resolvePort();
  await app.listen(port, '0.0.0.0');
  logger.log(`API escuchando en http://localhost:${port}/api`);
  logger.log(`Orígenes CORS permitidos: ${corsOrigins.join(', ')}`);
}

if (require.main === module) {
  bootstrap().catch((error: unknown) => {
    const logger = new Logger('Bootstrap');
    const detail = error instanceof Error ? error.stack ?? error.message : String(error);
    logger.error(`No fue posible iniciar la API: ${detail}`);
    process.exitCode = 1;
  });
}

// === ARCHIVO: client/src/app/app.component.ts ===
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="app-shell">
      <header class="app-header">
        <h1 class="app-title">{{ title }}</h1>
      </header>
      <main class="app-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: `
    :host {
      display: block;
      min-height: 100vh;
      margin: 0;
      font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #1f2933;
      background-color: #f5f7fa;
    }

    .app-shell {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }

    .app-header {
      padding: 1rem 1.5rem;
      background-color: #1f2933;
      color: #ffffff;
    }

    .app-title {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 600;
    }

    .app-content {
      flex: 1;
      padding: 1.5rem;
    }
  `
})
export class AppComponent {
  readonly title = 'Orders Live';
}

// === ARCHIVO: client/package.json ===
{
  "name": "reto-angular",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "ng": "ng",
    "build": "ng build"
  },
  "dependencies": {
    "@angular/animations": "19.2.25",
    "@angular/common": "19.2.25",
    "@angular/compiler": "19.2.25",
    "@angular/core": "19.2.25",
    "@angular/forms": "19.2.25",
    "@angular/platform-browser": "19.2.25",
    "@angular/platform-browser-dynamic": "19.2.25",
    "@angular/router": "19.2.25",
    "@types/jasmine": "7.0.0",
    "rxjs": "7.8.2",
    "tslib": "2.9.1",
    "zone.js": "0.15.1"
  },
  "devDependencies": {
    "@angular-devkit/build-angular": "19.2.27",
    "@angular/cli": "19.2.27",
    "@angular/compiler-cli": "19.2.25",
    "typescript": "5.7.3"
  }
}

// === ARCHIVO: client/angular.json ===
{
  "$schema": "./node_modules/@angular/cli/lib/config/schema.json",
  "version": 1,
  "cli": {
    "analytics": false
  },
  "newProjectRoot": "projects",
  "projects": {
    "reto": {
      "projectType": "application",
      "root": "",
      "sourceRoot": "src",
      "prefix": "app",
      "architect": {
        "build": {
          "builder": "@angular-devkit/build-angular:application",
          "options": {
            "outputPath": "dist/reto",
            "index": "src/index.html",
            "browser": "src/main.ts",
            "polyfills": [
              "zone.js"
            ],
            "tsConfig": "tsconfig.app.json",
            "assets": [],
            "styles": [
              "src/styles.css"
            ]
          },
          "configurations": {
            "production": {
              "budgets": [
                {
                  "type": "initial",
                  "maximumWarning": "1MB",
                  "maximumError": "2MB"
                },
                {
                  "type": "anyComponentStyle",
                  "maximumWarning": "16kB",
                  "maximumError": "32kB"
                }
              ],
              "outputHashing": "all"
            }
          },
          "defaultConfiguration": "production"
        }
      }
    }
  }
}

// === ARCHIVO: client/tsconfig.json ===
{
  "compileOnSave": false,
  "compilerOptions": {
    "outDir": "./dist/out-tsc",
    "strict": true,
    "strictPropertyInitialization": false,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": false,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "esModuleInterop": true,
    "experimentalDecorators": true,
    "moduleResolution": "bundler",
    "importHelpers": true,
    "target": "ES2022",
    "module": "ES2022",
    "lib": [
      "ES2022",
      "dom"
    ]
  },
  "angularCompilerOptions": {
    "enableI18nLegacyMessageIdFormat": false,
    "strictInjectionParameters": true,
    "strictInputAccessModifiers": true,
    "strictTemplates": true
  }
}

// === ARCHIVO: client/tsconfig.app.json ===
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "outDir": "./out-tsc/app",
    "types": []
  },
  "files": [
    "src/main.ts"
  ],
  "include": [
    "src/**/*.d.ts"
  ],
  "exclude": [
    "src/**/*.spec.ts",
    "src/**/*.test.ts"
  ]
}

// === ARCHIVO: client/src/index.html ===
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Reto</title>
  <base href="/">
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body>
  <app-root></app-root>
</body>
</html>

// === ARCHIVO: client/src/styles.css ===
/* estilos globales */

// === ARCHIVO: client/src/main.ts ===
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

bootstrapApplication(AppComponent, appConfig).catch((err) => console.error(err));

// === ARCHIVO: client/src/app/app.config.ts ===
import { ApplicationConfig } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';

export const appConfig: ApplicationConfig = {
    providers: [provideHttpClient(), provideRouter([])],
};

// === ARCHIVO: client/src/app/features/orders/models/order-board.models.ts ===
export const ORDER_STATUSES = [
  'CREATED',
  'CONFIRMED',
  'IN_PREPARATION',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type StreamState =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'error';

export interface OrderEvent {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly version: number;
  readonly occurredAt: string;
}

export interface OrderRow {
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly version: number;
  readonly occurredAt: string;
}

export interface OrderBoardState {
  readonly orders: Readonly<Record<string, OrderRow>>;
  readonly connection: StreamState;
  readonly lastError: string | null;
  readonly processedEventIds: readonly string[];
}

export type ReconciliationReason =
  | 'applied'
  | 'duplicate-event'
  | 'stale-version';

export interface ReconciliationResult {
  readonly state: OrderBoardState;
  readonly applied: boolean;
  readonly reason: ReconciliationReason;
}

export const MAX_PROCESSED_EVENT_IDS = 500;

export function createInitialOrderBoardState(): OrderBoardState {
  return {
    orders: {},
    connection: 'disconnected',
    lastError: null,
    processedEventIds: [],
  };
}

// === ARCHIVO: client/src/app/features/orders/ports/order-board.ports.ts ===
import { InjectionToken, Signal } from '@angular/core';
import { Observable } from 'rxjs';
import {
  OrderBoardState,
  OrderEvent,
  OrderRow,
  ReconciliationResult,
  StreamState,
} from '../models/order-board.models';

export interface LiveOrderGateway {
  events(): Observable<OrderEvent>;
  connectionState(): Signal<StreamState>;
  close(): void;
}

export interface OrderEventOptimizer {
  reconcile(state: OrderBoardState, event: OrderEvent): ReconciliationResult;
}

export interface OrderBoardViewModel {
  readonly state: Signal<OrderBoardState>;
  readonly rows: Signal<readonly OrderRow[]>;
  connect(): void;
  disconnect(): void;
}

export const LIVE_ORDER_GATEWAY = new InjectionToken<LiveOrderGateway>(
  'LIVE_ORDER_GATEWAY',
);

export const ORDER_EVENT_OPTIMIZER = new InjectionToken<OrderEventOptimizer>(
  'ORDER_EVENT_OPTIMIZER',
);

export const ORDER_BOARD_VIEW_MODEL = new InjectionToken<OrderBoardViewModel>(
  'ORDER_BOARD_VIEW_MODEL',
);

// === ARCHIVO: client/src/app/core/config/live-stream.config.ts ===
import { InjectionToken } from '@angular/core';

export interface LiveStreamConfig {
  readonly streamUrl: string;
  readonly initialReconnectDelayMs: number;
  readonly maxReconnectDelayMs: number;
}

export const DEFAULT_LIVE_STREAM_CONFIG: LiveStreamConfig = Object.freeze({
  streamUrl: 'http://localhost:3000/api/orders/events/stream',
  initialReconnectDelayMs: 1_000,
  maxReconnectDelayMs: 15_000,
});

export const LIVE_STREAM_CONFIG = new InjectionToken<LiveStreamConfig>(
  'LIVE_STREAM_CONFIG',
  {
    providedIn: 'root',
    factory: (): LiveStreamConfig => ({
      streamUrl: DEFAULT_LIVE_STREAM_CONFIG.streamUrl,
      initialReconnectDelayMs:
        DEFAULT_LIVE_STREAM_CONFIG.initialReconnectDelayMs,
      maxReconnectDelayMs: DEFAULT_LIVE_STREAM_CONFIG.maxReconnectDelayMs,
    }),
  },
);

// === ARCHIVO: client/src/app/features/orders/data-access/event-source.factory.ts ===
import { InjectionToken } from '@angular/core';

export interface EventSourceFactory {
  create(url: string): EventSource;
}

export class BrowserEventSourceFactory implements EventSourceFactory {
  create(url: string): EventSource {
    const normalizedUrl = url.trim();

    if (normalizedUrl.length === 0) {
      throw new Error('La URL del flujo de eventos no puede estar vacía.');
    }

    if (typeof EventSource === 'undefined') {
      throw new Error(
        'EventSource no está disponible en el entorno de ejecución actual.',
      );
    }

    return new EventSource(normalizedUrl, { withCredentials: false });
  }
}

export const EVENT_SOURCE_FACTORY = new InjectionToken<EventSourceFactory>(
  'EVENT_SOURCE_FACTORY',
  {
    providedIn: 'root',
    factory: (): EventSourceFactory => new BrowserEventSourceFactory(),
  },
);

// === ARCHIVO: client/src/app/features/orders/data-access/sse-order-event-client.ts ===
import { Inject, Injectable, Signal, signal } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import {
  LIVE_STREAM_CONFIG,
  LiveStreamConfig,
} from '../../../core/config/live-stream.config';
import {
  EVENT_SOURCE_FACTORY,
  EventSourceFactory,
} from './event-source.factory';
import {
  ORDER_STATUSES,
  OrderEvent,
  OrderStatus,
  StreamState,
} from '../models/order-board.models';
import { LiveOrderGateway } from '../ports/order-board.ports';

@Injectable({ providedIn: 'root' })
export class SseOrderEventClient implements LiveOrderGateway {
  private readonly eventsSubject = new Subject<OrderEvent>();
  private readonly streamState = signal<StreamState>('disconnected');
  private eventSource: EventSource | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectAttempt = 0;
  private closed = false;

  constructor(
    @Inject(LIVE_STREAM_CONFIG) private readonly config: LiveStreamConfig,
    @Inject(EVENT_SOURCE_FACTORY)
    private readonly eventSourceFactory: EventSourceFactory,
  ) {
    this.openConnection();
  }

  events(): Observable<OrderEvent> {
    return this.eventsSubject.asObservable();
  }

  connectionState(): Signal<StreamState> {
    return this.streamState.asReadonly();
  }

  close(): void {
    if (this.closed) {
      return;
    }

    this.closed = true;
    this.clearReconnectTimer();

    const source = this.eventSource;
    this.eventSource = null;
    if (source !== null) {
      this.detachSource(source);
    }

    this.streamState.set('disconnected');
    this.eventsSubject.complete();
  }

  private openConnection(): void {
    if (this.closed) {
      return;
    }

    this.clearReconnectTimer();
    this.streamState.set(
      this.reconnectAttempt === 0 ? 'connecting' : 'reconnecting',
    );

    let source: EventSource;
    try {
      source = this.eventSourceFactory.create(this.config.streamUrl);
    } catch (error) {
      console.error(
        '[SseOrderEventClient] No fue posible abrir el canal SSE.',
        error,
      );
      this.scheduleReconnect();
      return;
    }

    this.eventSource = source;

    source.onopen = () => {
      if (this.closed || this.eventSource !== source) {
        return;
      }
      this.reconnectAttempt = 0;
      this.streamState.set('connected');
    };

    source.onmessage = (event: MessageEvent) => {
      if (this.closed || this.eventSource !== source) {
        return;
      }
      this.handleMessage(event.data);
    };

    source.onerror = () => {
      if (this.closed || this.eventSource !== source) {
        return;
      }
      this.handleSourceError(source);
    };
  }

  private handleMessage(data: unknown): void {
    try {
      if (typeof data !== 'string' || data.trim().length === 0) {
        throw new Error('El mensaje no contiene un documento JSON.');
      }

      const parsed: unknown = JSON.parse(data);
      if (!this.isOrderEvent(parsed)) {
        throw new Error('El mensaje no cumple el contrato OrderEvent.');
      }

      this.eventsSubject.next(parsed);
    } catch (error) {
      console.error('[SseOrderEventClient] Mensaje SSE descartado.', error);
    }
  }

  private handleSourceError(source: EventSource): void {
    if (this.eventSource === source) {
      this.eventSource = null;
    }
    this.detachSource(source);

    if (!this.closed) {
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect(): void {
    if (this.closed || this.reconnectTimer !== null) {
      return;
    }

    const initialDelay = Math.max(0, this.config.initialReconnectDelayMs);
    const maximumDelay = Math.max(
      initialDelay,
      this.config.maxReconnectDelayMs,
    );
    const delay = Math.min(
      maximumDelay,
      initialDelay * Math.pow(2, this.reconnectAttempt),
    );
    this.reconnectAttempt += 1;
    this.streamState.set('reconnecting');

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.openConnection();
    }, delay);
  }

  private detachSource(source: EventSource): void {
    source.onopen = null;
    source.onmessage = null;
    source.onerror = null;
    source.close();
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private isOrderEvent(value: unknown): value is OrderEvent {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const candidate = value as Record<string, unknown>;
    const eventId = candidate['eventId'];
    const orderId = candidate['orderId'];
    const status = candidate['status'];
    const version = candidate['version'];
    const occurredAt = candidate['occurredAt'];

    return (
      typeof eventId === 'string' &&
      eventId.trim().length > 0 &&
      typeof orderId === 'string' &&
      orderId.trim().length > 0 &&
      this.isOrderStatus(status) &&
      typeof version === 'number' &&
      Number.isInteger(version) &&
      version > 0 &&
      typeof occurredAt === 'string' &&
      occurredAt.trim().length > 0 &&
      !Number.isNaN(Date.parse(occurredAt))
    );
  }

  private isOrderStatus(value: unknown): value is OrderStatus {
    return (
      typeof value === 'string' &&
      (ORDER_STATUSES as readonly string[]).includes(value)
    );
  }
}

// === ARCHIVO: client/src/app/features/orders/state/order-board.store.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  Inject,
  Injectable,
  Signal,
  computed,
  signal,
} from '@angular/core';
import { Subscription } from 'rxjs';
import {
  OrderBoardState,
  OrderRow,
  StreamState,
  createInitialOrderBoardState,
} from '../models/order-board.models';
import {
  LIVE_ORDER_GATEWAY,
  ORDER_EVENT_OPTIMIZER,
  LiveOrderGateway,
  OrderBoardViewModel,
  OrderEventOptimizer,
} from '../ports/order-board.ports';

@Injectable({ providedIn: 'root' })
export class OrderBoardStore implements OrderBoardViewModel {
  private readonly boardState = signal<OrderBoardState>(
    createInitialOrderBoardState(),
  );
  private readonly connectionOverride = signal<StreamState | null>(null);
  private readonly streamError = signal<string | null>(null);
  private eventsSubscription: Subscription | null = null;
  private connected = false;

  readonly state: Signal<OrderBoardState> = computed(() => {
    throw new Error('TODO(reto): computed');
  });

  readonly rows: Signal<readonly OrderRow[]> = computed(() =>
    Object.values(this.state().orders).sort((left, right) =>
      left.orderId.localeCompare(right.orderId),
    ),
  );

  constructor(
    @Inject(LIVE_ORDER_GATEWAY) private readonly gateway: LiveOrderGateway,
    @Inject(ORDER_EVENT_OPTIMIZER)
    private readonly optimizer: OrderEventOptimizer,
  ) {}

  connect(): void {
    throw new Error('TODO(reto): connect');
  }

  disconnect(): void {
    throw new Error('TODO(reto): disconnect');
  }

  private errorMessage(error: unknown): string {
    throw new Error('TODO(reto): errorMessage');
  }
}

// === ARCHIVO: client/src/app/features/orders/pages/orders-live-page/orders-live-page.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  Signal,
  inject,
} from '@angular/core';
import {
  OrderBoardState,
  OrderRow,
} from '../../models/order-board.models';
import {
  ORDER_BOARD_VIEW_MODEL,
  OrderBoardViewModel,
} from '../../ports/order-board.ports';

@Component({
  selector: 'app-orders-live-page',
  standalone: true,
  imports: [],
  templateUrl: undefined,
  template: `
    <section class="orders-live" aria-labelledby="orders-live-title">
      <header class="orders-live__header">
        <h1 id="orders-live-title">Órdenes en vivo</h1>
        <p
          class="orders-live__connection"
          data-testid="connection-status"
          role="status"
          aria-live="polite"
          [attr.data-state]="state().connection"
        >
          @switch (state().connection) {
            @case ('connected') {
              Conectado: recibiendo eventos en tiempo real.
            }
            @case ('connecting') {
              Conectando con el canal de eventos…
            }
            @case ('reconnecting') {
              Reconectando… se muestran los últimos datos disponibles.
            }
            @case ('error') {
              Error de conexión: se muestran los últimos datos disponibles.
            }
            @case ('disconnected') {
              Canal de eventos desconectado.
            }
          }
        </p>
        @if (state().lastError !== null) {
          <p
            class="orders-live__error"
            role="status"
            aria-live="polite"
          >
            {{ state().lastError }}
          </p>
        }
      </header>

      @if (rows().length === 0) {
        <p class="orders-live__empty" data-testid="empty-state">
          No hay órdenes para mostrar.
        </p>
      } @else {
        <div class="orders-live__table-wrapper">
          <table class="orders-live__table" data-testid="orders-table">
            <caption>Estado actual de las órdenes</caption>
            <thead>
              <tr>
                <th scope="col">Orden</th>
                <th scope="col">Estado</th>
                <th scope="col">Versión</th>
                <th scope="col">Ocurrido en</th>
              </tr>
            </thead>
            <tbody>
              @for (row of rows(); track row.orderId) {
                <tr
                  data-testid="order-row"
                  [attr.data-order-id]="row.orderId"
                >
                  <td>{{ row.orderId }}</td>
                  <td>{{ row.status }}</td>
                  <td>{{ row.version }}</td>
                  <td>
                    <time [attr.datetime]="row.occurredAt">
                      {{ row.occurredAt }}
                    </time>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        color: #172033;
        font-family: system-ui, sans-serif;
      }

      .orders-live {
        max-width: 72rem;
        margin: 0 auto;
        padding: 1.5rem;
      }

      .orders-live__header {
        margin-bottom: 1rem;
      }

      .orders-live__connection {
        margin: 0.5rem 0 0;
        color: #42526b;
      }

      .orders-live__connection[data-state='error'],
      .orders-live__connection[data-state='reconnecting'] {
        color: #8a4b00;
        font-weight: 600;
      }

      .orders-live__error {
        margin: 0.5rem 0 0;
        color: #a32121;
      }

      .orders-live__empty {
        padding: 2rem;
        border: 1px dashed #b8c2d1;
        border-radius: 0.5rem;
        text-align: center;
      }

      .orders-live__table-wrapper {
        overflow-x: auto;
      }

      .orders-live__table {
        width: 100%;
        border-collapse: collapse;
      }

      .orders-live__table caption {
        margin-bottom: 0.5rem;
        text-align: left;
        font-weight: 600;
      }

      .orders-live__table th,
      .orders-live__table td {
        padding: 0.75rem;
        border-bottom: 1px solid #dfe4ec;
        text-align: left;
      }

      .orders-live__table td:nth-child(3) {
        font-variant-numeric: tabular-nums;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdersLivePage implements OnInit, OnDestroy {
  readonly viewModel: OrderBoardViewModel = inject(ORDER_BOARD_VIEW_MODEL);
  readonly state: Signal<OrderBoardState> = this.viewModel.state;
  readonly rows: Signal<readonly OrderRow[]> = this.viewModel.rows;
  private started = false;
  private stopped = false;

  ngOnInit(): void {
    if (this.started) {
      return;
    }
    this.started = true;
    this.viewModel.connect();
  }

  ngOnDestroy(): void {
    throw new Error('TODO(reto): ngOnDestroy');
  }
}

// === ARCHIVO: client/src/app/features/orders/domain/order-event-reconciler.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  MAX_PROCESSED_EVENT_IDS,
  OrderBoardState,
  OrderEvent,
  OrderRow,
  ReconciliationResult,
} from '../models/order-board.models';
import { OrderEventOptimizer } from '../ports/order-board.ports';

export class OrderEventReconciler implements OrderEventOptimizer {
  private readonly capacity: number;

  constructor(capacity: number = MAX_PROCESSED_EVENT_IDS) {
    this.capacity = Number.isFinite(capacity)
      ? Math.max(1, Math.floor(capacity))
      : MAX_PROCESSED_EVENT_IDS;
  }

  reconcile(state: OrderBoardState, event: OrderEvent): ReconciliationResult {
    throw new Error('TODO(reto): reconcile');
  }

  private hasValidIdentityAndVersion(event: OrderEvent): boolean {
    throw new Error('TODO(reto): hasValidIdentityAndVersion');
  }
}

// === ARCHIVO: docker-compose.yml ===
# Infraestructura local del reto. SOLO desarrollo: credenciales de ejemplo (local-dev-only), puertos en loopback.
# Levantar: docker compose up -d --wait
name: infra-local
services:
  kafka:
    image: "apache/kafka:3.8.0"
    ports:
      - "127.0.0.1:9092:9092"
    environment:
      KAFKA_NODE_ID: "1"
      KAFKA_PROCESS_ROLES: "broker,controller"
      KAFKA_LISTENERS: "PLAINTEXT://:9092,CONTROLLER://:9093"
      KAFKA_ADVERTISED_LISTENERS: "PLAINTEXT://localhost:9092"
      KAFKA_CONTROLLER_LISTENER_NAMES: "CONTROLLER"
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: "CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT"
      KAFKA_CONTROLLER_QUORUM_VOTERS: "1@localhost:9093"
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: "1"
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: "1"
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: "1"
      KAFKA_GROUP_INITIAL_REBALANCE_DELAY_MS: "0"
    healthcheck:
      test: ["CMD-SHELL","/opt/kafka/bin/kafka-broker-api-versions.sh --bootstrap-server localhost:9092 > /dev/null 2>&1"]
      interval: 15s
      timeout: 10s
      retries: 10
      start_period: 30s


// === ARCHIVO: infra-local/README.md ===
# Infraestructura local

Servicios de soporte para el reto, definidos en `docker-compose.yml` (raiz del repo).

```bash
docker compose up -d --wait
```

| Servicio | Imagen | Puertos (host) |
|---|---|---|
| Apache Kafka (KRaft, un nodo) | `apache/kafka:3.8.0` | 9092 |

Credenciales: solo de desarrollo local (`local-dev-only`, `local`). No son secretos ni deben reutilizarse.
Los scripts de `infra-local/` (tablas, topics) se ejecutan con el compose en estado healthy.


// === ARCHIVO: infra-local/kafka/create-topics.sh ===
#!/usr/bin/env bash
# Crea los topics en Kafka local (idempotente). Ejecutar con el compose levantado y healthy.
set -euo pipefail

docker compose exec -T kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic app-events --partitions 1 --replication-factor 1

```
