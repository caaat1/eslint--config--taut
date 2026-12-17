export function getPluginTautTypeReadonlyWrapEdit(range) {
    const [start, end] = range;
    return [
        { range: [start, start], text: 'Readonly<' },
        { range: [end, end], text: '>' },
    ];
}
