import { formatClock, formatDistance, formatPace } from '@/utils/units';

describe('units', () => {
  it('formats distance in km and miles', () => {
    expect(formatDistance(5000, 'km')).toBe('5.00');
    expect(formatDistance(1609.344, 'mi')).toBe('1.00');
  });
  it('formats clock times', () => {
    expect(formatClock(754)).toBe('12:34');
    expect(formatClock(3725)).toBe('1:02:05');
  });
  it('formats pace, and shows dashes with no data', () => {
    expect(formatPace(0.36, 'km')).toBe('6:00'); // 0.36 s/m = 6:00 per km
    expect(formatPace(null, 'km')).toBe('--:--');
    expect(formatPace(Infinity, 'mi')).toBe('--:--');
  });
});
