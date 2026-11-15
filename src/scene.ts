import artwork from './scene.svg?raw';
import lenaArtwork from './assets/lena.svg?raw';
import effectsArtwork from './assets/effects.svg?raw';
import { sceneLayout } from './scene-layout';
import { startAnimation } from './animation';
import { createFrameRenderer } from './scene-animation';

export function createScene() {
  const container = document.createElement('div');
  container.className = 'scene';
  // Trusted, local artwork only; runtime config is never inserted into markup.
  container.innerHTML = artwork;
  const svg = container.querySelector('svg')!;
  const sign = container.querySelector<SVGGElement>('#bar-sign')!;
  const parser = new DOMParser();
  const sprite = document.importNode(parser.parseFromString(lenaArtwork, 'image/svg+xml').documentElement, true);
  sprite.id = 'lena';
  sprite.setAttribute('x', '537.6');
  sprite.setAttribute('y', '412.8');
  sprite.setAttribute('width', '124.8');
  sprite.setAttribute('height', '291.2');
  container.querySelector('#lena')!.replaceWith(sprite);
  const effects = parser.parseFromString(effectsArtwork, 'image/svg+xml').documentElement;
  Array.from(effects.children).forEach((child) => svg.append(document.importNode(child, true)));
  const render = createFrameRenderer(svg);
  let stopAnimation: (() => void) | undefined;
  const observer = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (width <= 0 || height <= 0) return;
    const layout = sceneLayout(width, height);
    svg.setAttribute('viewBox', layout.viewBox);
    sign.setAttribute('transform', layout.signTransform);
    if (!stopAnimation) {
      stopAnimation = startAnimation({
        render,
        visibility: document,
        motion: matchMedia('(prefers-reduced-motion: reduce)'),
      });
    }
  });
  observer.observe(container);
  return {
    element: container,
    dispose: () => {
      observer.disconnect();
      stopAnimation?.();
    },
  };
}
