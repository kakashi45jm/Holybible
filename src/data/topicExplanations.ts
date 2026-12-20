import {
  TOPIC_EXPLANATIONS_PART_1,
  type LocalizedExplanation,
  type TopicExplanation,
} from './topicExplanationsPart1';
import { TOPIC_EXPLANATIONS_PART_2 } from './topicExplanationsPart2';
import { TOPIC_EXPLANATIONS_PART_3 } from './topicExplanationsPart3';

export type { LocalizedExplanation, TopicExplanation };

export const TOPIC_EXPLANATIONS: Record<string, TopicExplanation> = {
  ...TOPIC_EXPLANATIONS_PART_1,
  ...TOPIC_EXPLANATIONS_PART_2,
  ...TOPIC_EXPLANATIONS_PART_3,
};
