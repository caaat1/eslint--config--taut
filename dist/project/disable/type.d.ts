export type ProjectDisable = {
    readonly file: string;
    readonly line: number;
    readonly reason: string;
    readonly rule: readonly string[];
};
