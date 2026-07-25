import { applyTemplate } from './apply-template';

describe('applyTemplate', () => {
  it('подставляет известные переменные', () => {
    expect(
      applyTemplate('Здравствуйте, {name}! Код: {code}.', { name: 'Алина', code: '123456' }),
    ).toBe('Здравствуйте, Алина! Код: 123456.');
  });

  it('оставляет неизвестные плейсхолдеры без изменений', () => {
    expect(applyTemplate('Заказ №{order} для {name}', { name: 'Тимур' })).toBe(
      'Заказ №{order} для Тимур',
    );
  });

  it('не трогает текст без плейсхолдеров', () => {
    expect(applyTemplate('Просто текст', { name: 'Алина' })).toBe('Просто текст');
  });
});
