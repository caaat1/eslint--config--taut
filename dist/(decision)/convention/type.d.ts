export type DecisionConvention = {
    readonly files?: readonly string[];
    readonly kind: 'convention';
    readonly options: readonly unknown[];
    readonly rule: string;
};
