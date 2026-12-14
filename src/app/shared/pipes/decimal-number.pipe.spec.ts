import { DecimalNumberPipe } from './decimal-number.pipe';

describe('DecimalNumberPipe', () => {
  const pipe = new DecimalNumberPipe();

  it('shows up to 2 decimals', () => {
    expect(pipe.transform(0.03)).toBe('0.03');
    expect(pipe.transform(1.5)).toBe('1.5');
    expect(pipe.transform(2)).toBe('2');
  });

  it('groups thousands', () => {
    expect(pipe.transform(1234.5)).toBe('1,234.5');
  });
});
