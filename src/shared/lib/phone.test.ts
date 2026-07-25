import {
  formatPhone,
  isValidPhone,
  maskPhone,
  normalizePhone,
  toKgE164Digits,
  toKgNational,
  toWhatsAppRecipient,
} from './phone';

describe('normalizePhone', () => {
  it('оставляет только цифры', () => {
    expect(normalizePhone('+996 (700) 123-456')).toBe('996700123456');
  });

  it('возвращает пустую строку для строки без цифр', () => {
    expect(normalizePhone('телефон')).toBe('');
  });
});

describe('toKgNational', () => {
  it.each([
    ['996700123456', '700123456'],
    ['+996 700 123 456', '700123456'],
    ['0700123456', '700123456'],
    ['700123456', '700123456'],
    ['996555001122', '555001122'],
    ['996221334455', '221334455'],
    ['996990112233', '990112233'],
  ])('приводит %s к национальному номеру', (input, expected) => {
    expect(toKgNational(input)).toBe(expected);
  });

  it('отклоняет городские коды Кыргызстана', () => {
    expect(toKgNational('996312881234')).toBeNull();
    expect(toKgNational('996622334455')).toBeNull();
  });

  it('отклоняет номера других стран', () => {
    expect(toKgNational('79262555166')).toBeNull();
    expect(toKgNational('77012345678')).toBeNull();
  });

  it.each(['', '12345', '99670012345', '9967001234567'])('отклоняет %s по длине', (value) => {
    expect(toKgNational(value)).toBeNull();
  });
});

describe('isValidPhone', () => {
  it('принимает мобильные номера Кыргызстана', () => {
    expect(isValidPhone('996700123456')).toBe(true);
    expect(isValidPhone('0555001122')).toBe(true);
  });

  it('отклоняет всё остальное', () => {
    expect(isValidPhone('996312881234')).toBe(false);
    expect(isValidPhone('79262555166')).toBe(false);
    expect(isValidPhone('')).toBe(false);
  });
});

describe('toKgE164Digits', () => {
  it('дополняет национальный номер кодом страны', () => {
    expect(toKgE164Digits('700123456')).toBe('996700123456');
    expect(toKgE164Digits('0700123456')).toBe('996700123456');
    expect(toKgE164Digits('996700123456')).toBe('996700123456');
  });

  it('возвращает null для невалидного номера', () => {
    expect(toKgE164Digits('79262555166')).toBeNull();
  });
});

describe('toWhatsAppRecipient', () => {
  it('приводит кыргызский номер к формату E.164 без плюса', () => {
    expect(toWhatsAppRecipient('0700 123 456')).toBe('996700123456');
  });

  it('не трогает готовый JID', () => {
    expect(toWhatsAppRecipient('996700123456@s.whatsapp.net')).toBe('996700123456@s.whatsapp.net');
  });

  it('для иностранного номера отдаёт цифры как есть', () => {
    expect(toWhatsAppRecipient('+7 926 255 51 66')).toBe('79262555166');
  });
});

describe('formatPhone', () => {
  it('группирует кыргызский номер по три цифры', () => {
    expect(formatPhone('996700123456')).toBe('+996 700 123 456');
    expect(formatPhone('700123456')).toBe('+996 700 123 456');
  });

  it('иностранный номер показывает как есть', () => {
    expect(formatPhone('79262555166')).toBe('+79262555166');
  });

  it('возвращает пустую строку для пустого ввода', () => {
    expect(formatPhone('')).toBe('');
  });
});

describe('maskPhone', () => {
  it('скрывает середину кыргызского номера', () => {
    expect(maskPhone('996700123456')).toBe('+996 700 ••• 456');
  });

  it('не маскирует то, что не является номером КР', () => {
    expect(maskPhone('1234')).toBe('+1234');
  });
});
