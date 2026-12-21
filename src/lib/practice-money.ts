const SCALE = BigInt("1000000");

export function toPracticeAtomic(
    value: string
): bigint | null {
    if (!/^\d+(?:\.\d{1,6})?$/.test(value)) {
        return null;
    }

    const [whole, fraction = ""] = value.split(".");

    return (
        BigInt(whole) * SCALE +
        BigInt(fraction.padEnd(6, "0"))
    );
}

export function fromPracticeAtomic(
    value: bigint
): string {
    const negative = value < BigInt(0);
    const absolute = negative ? -value : value;

    const whole = absolute / SCALE;

    const fraction = (absolute % SCALE)
        .toString()
        .padStart(6, "0");

    return `${negative ? "-" : ""}${whole}.${fraction}`;
}

export function hasSufficientPracticeBalance(
    available: string,
    fee: string
): boolean {
    const balanceAtomic = toPracticeAtomic(available);
    const feeAtomic = toPracticeAtomic(fee);

    return (
        balanceAtomic !== null &&
        feeAtomic !== null &&
        balanceAtomic >= feeAtomic
    );
}

export function subtractPracticeAmounts(
    available: string,
    fee: string
): string | null {
    const balanceAtomic = toPracticeAtomic(available);
    const feeAtomic = toPracticeAtomic(fee);

    if (balanceAtomic === null || feeAtomic === null) {
        return null;
    }

    return fromPracticeAtomic(balanceAtomic - feeAtomic);
}