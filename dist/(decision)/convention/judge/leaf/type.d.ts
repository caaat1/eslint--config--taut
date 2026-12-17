export type DecisionConventionJudgeLeaf = Readonly<{
    at: string;
    verdict: 'departed' | 'same' | 'unjudged';
}>;
