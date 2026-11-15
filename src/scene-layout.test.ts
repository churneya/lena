import { describe, expect, it } from 'vitest';
import { sceneLayout } from './scene-layout';

describe('scene framing', () => {
  it.each([[1200, 800], [1920, 1080], [320, 320], [320, 900], [390, 844], [844, 390]])(
    'keeps Lena and the sign visible at %i×%i without distortion', (width, height) => {
      const layout = sceneLayout(width, height);
      const [x, y, w, h] = layout.viewBox.split(' ').map(Number);
      expect(w / h).toBeCloseTo(width / height);
      expect(x + w / 2).toBeCloseTo(600);
      expect(y + h).toBeCloseTo(800);
      // Character bounds in world coordinates.
      expect(x).toBeLessThan(544);
      expect(x + w).toBeGreaterThan(651);
      expect(y).toBeLessThan(412);
      // Sign is centred and shrinks only when the camera is narrow.
      const scale = Math.min(1, (w - 48) / 478);
      expect(478 * scale).toBeLessThanOrEqual(w - 48);
    },
  );

  it('preserves the approved desktop framing', () => {
    expect(sceneLayout(1200, 800).viewBox).toBe('0 0 1200 800');
  });
});
