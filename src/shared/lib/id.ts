const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';

export function createId(prefix: string): string {
  let suffix = '';
  for (let index = 0; index < 8; index += 1) {
    suffix += ALPHABET.charAt(Math.floor(Math.random() * ALPHABET.length));
  }
  return `${prefix}_${Date.now().toString(36)}${suffix}`;
}

export function createNumericCode(length: number): string {
  let code = '';
  for (let index = 0; index < length; index += 1) {
    code += Math.floor(Math.random() * 10).toString();
  }
  return code;
}
