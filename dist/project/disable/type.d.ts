export type ProjectDisable = Readonly<{
    file: string;
    line: number;
    reason: string;
    rule: readonly string[];
}>;
