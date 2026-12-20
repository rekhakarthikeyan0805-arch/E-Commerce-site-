export const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PINCODE_REGEX = /^[A-Za-z0-9\s-]{4,12}$/;
export const PHONE_REGEX = /^[+\d][\d\s()-]{6,18}$/;

export function isValidId(value: unknown): value is string {
  return typeof value === 'string' && OBJECT_ID_REGEX.test(value);
}

export function cleanString(value: unknown, maxLen = 500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function isSafeImageUrl(value: string): boolean {
  if (!value) return true; // Empty allowed (UI shows clean fallback)
  if (value.startsWith('/src/assets/') && !value.includes('..')) {
    return true;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export interface ValidationResult<T> {
  ok: boolean;
  error?: string;
  data?: T;
}

export function validateProductInput(
  body: unknown,
  partial = false
): ValidationResult<{
  name?: string;
  price?: number;
  description?: string;
  category?: string;
  stock?: number;
  image?: string;
}> {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Invalid request payload.' };
  }
  const input = body as Record<string, unknown>;
  const data: {
    name?: string;
    price?: number;
    description?: string;
    category?: string;
    stock?: number;
    image?: string;
  } = {};

  if (!partial || input.name !== undefined) {
    const name = cleanString(input.name, 120);
    if (name.length < 2) {
      return { ok: false, error: 'Product name must be at least 2 characters.' };
    }
    data.name = name;
  }

  if (!partial || input.price !== undefined) {
    const price = Number(input.price);
    if (!Number.isFinite(price) || price < 0 || price > 1_000_000) {
      return { ok: false, error: 'Price must be a valid non-negative number.' };
    }
    data.price = Math.round(price * 100) / 100;
  }

  if (!partial || input.description !== undefined) {
    const description = cleanString(input.description, 2000);
    if (description.length < 5) {
      return { ok: false, error: 'Description must be at least 5 characters.' };
    }
    data.description = description;
  }

  if (!partial || input.category !== undefined) {
    const category =
      input.category !== undefined && input.category !== ''
        ? cleanString(input.category, 60)
        : 'Essentials';
    if (category.length < 2) {
      return { ok: false, error: 'Category must be at least 2 characters.' };
    }
    data.category = category;
  }

  if (!partial || input.stock !== undefined) {
    const stock =
      input.stock !== undefined && input.stock !== '' ? Number(input.stock) : 10;
    if (!Number.isInteger(stock) || stock < 0 || stock > 100_000) {
      return { ok: false, error: 'Stock must be a non-negative whole number.' };
    }
    data.stock = stock;
  }

  if (!partial || input.image !== undefined) {
    const image = cleanString(input.image, 600);
    if (!isSafeImageUrl(image)) {
      return {
        ok: false,
        error: 'Image URL must start with http://, https://, or /src/assets/.',
      };
    }
    data.image = image;
  }

  if (Object.keys(data).length === 0) {
    return { ok: false, error: 'No valid fields provided for update.' };
  }

  return { ok: true, data };
}
