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