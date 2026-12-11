export function normalizeDatabaseId(value: string | number | bigint): number {
    const text = String(value);

    if (!/^\d+$/.test(text)) {
        throw new Error(`Database ID must be a positive integer: ${text}`);
    }

    const id = Number(text);

    if (!Number.isSafeInteger(id) || id <= 0) {
        throw new Error(`Database ID is outside the supported safe range: ${text}`);
    }

    return id;
}
