import { KafkaTopicDescription, KafkaTopicSettings } from '../models/kafka-settings.models';

export const KAFKA_ADMIN = Symbol('KAFKA_ADMIN');

export interface KafkaAdmin {
  describeTopic(topic: string): Promise<KafkaTopicDescription | null>;
  createTopic(settings: KafkaTopicSettings): Promise<void>;
}