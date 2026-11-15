import type { DecisionCheckSubject } from './subject/type.ts';
import type { DecisionCheck } from './type.ts';
export declare function checkDecision(subject: DecisionCheckSubject): Promise<DecisionCheck>;
