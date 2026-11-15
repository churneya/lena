import artwork from './scene.svg?raw';
import { sceneLayout } from './scene-layout';

export function createScene() {
  const container = document.createElement('div');
  container.className = 'scene';
  // Trusted, local artwork only; runtime config is never inserted into markup.
  container.innerHTML = artwork;
  const svg = container.querySelector('svg')!;
  const sign = container.querySelector<SVGGElement>('#bar-sign')!;
  const observer = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (width <= 0 || height <= 0) return;
    const layout = sceneLayout(width, height);
    svg.setAttribute('viewBox', layout.viewBox);
    sign.setAttribute('transform', layout.signTransform);
  });
  observer.observe(container);
  return { element: container, dispose: () => observer.disconnect() };
}
