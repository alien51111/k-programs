/**
 * Iraqi phone number validation and formatting.
 *
 * Iraqi mobile carriers:
 * - Asiacell:  077x
 * - Zain:      078x, 079x
 * - Korek:     075x
 */

const IRAQI_PHONE_REGEX = /^\+?964\s?7[5-9]\d[\s-]?\d{3}[\s-]?\d{4}$/;
const IRAQI_LOCAL_REGEX = /^07[5-9]\d[\s-]?\d{3}[\s-]?\d{4}$/;

export function validateIraqiPhone(phone: string): boolean {
    const cleaned = phone.replace(/[\s-()]/g, "");
    return IRAQI_PHONE_REGEX.test(phone.trim()) ||
        IRAQI_LOCAL_REGEX.test(phone.trim()) ||
        /^\+?964[7][5-9]\d{8}$/.test(cleaned) ||
        /^0?7[5-9]\d{8}$/.test(cleaned);
}

export function formatIraqiPhone(phone: string): string {
    const digits = phone.replace(/\D/g, "");
    // Normalize to +964 format
    let normalized: string;
    if (digits.startsWith("964")) {
        normalized = digits.slice(3);
    } else if (digits.startsWith("0")) {
        normalized = digits.slice(1);
    } else {
        normalized = digits;
    }

    if (normalized.length !== 10) return phone; // can't format

    return `+964 ${normalized.slice(0, 3)} ${normalized.slice(3, 6)} ${normalized.slice(6)}`;
}

export function getCarrier(phone: string): string | null {
    const digits = phone.replace(/\D/g, "");
    let prefix: string;
    if (digits.startsWith("964")) {
        prefix = digits.slice(3, 6);
    } else if (digits.startsWith("0")) {
        prefix = digits.slice(1, 4);
    } else {
        prefix = digits.slice(0, 3);
    }

    if (prefix.startsWith("77")) return "Asiacell";
    if (prefix.startsWith("78") || prefix.startsWith("79")) return "Zain";
    if (prefix.startsWith("75")) return "Korek";
    return null;
}
