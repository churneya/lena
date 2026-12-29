import artwork from './scene.svg?raw';
import lenaArtwork from './assets/lena.svg?raw';
import effectsArtwork from './assets/effects.svg?raw';
import carArtwork from './assets/bmw.svg?raw';
import guardrailArtwork from './assets/guardrail.svg?raw';
import { sceneLayout } from './scene-layout';
import { startAnimation } from './animation';
import { createFrameRenderer } from './scene-animation';
import { startNewYearSeason } from './new-year-season';

export function createScene() {
  const container = document.createElement('div');
  container.className = 'scene';
  // Trusted, local artwork only; runtime config is never inserted into markup.
  container.innerHTML = artwork;
  const svg = container.querySelector('svg')!;
  const sign = container.querySelector<SVGGElement>('#bar-sign')!;
  const parser = new DOMParser();
  const car = document.importNode(parser.parseFromString(carArtwork, 'image/svg+xml').documentElement, true);
  car.id = 'bmw';
  const guardrail = document.importNode(parser.parseFromString(guardrailArtwork, 'image/svg+xml').documentElement, true);
  guardrail.id = 'guardrail';
  const characterLayer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  characterLayer.id = 'character-layer';
  const sprite = document.importNode(parser.parseFromString(lenaArtwork, 'image/svg+xml').documentElement, true);
  sprite.id = 'lena';
  sprite.setAttribute('x', '537.6');
  sprite.setAttribute('y', '412.8');
  sprite.setAttribute('width', '124.8');
  sprite.setAttribute('height', '291.2');
  container.querySelector('#lena')!.replaceWith(car);
  svg.insertBefore(guardrail, car);
  svg.append(characterLayer);
  characterLayer.append(sprite);
  const effects = parser.parseFromString(effectsArtwork, 'image/svg+xml').documentElement;
  Array.from(effects.children).forEach((child) => characterLayer.append(document.importNode(child, true)));
  const snow = document.createElement('div');
  snow.className = 'snowfall';
  snow.setAttribute('aria-hidden', 'true');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'lena-hit-target';
  button.setAttribute('aria-label', 'Бросить бутылку в Лену');
  button.title = 'Нажми на Лену';
  container.append(snow, button);
  const stopSeason = startNewYearSeason((active) => container.classList.toggle('scene--new-year', active));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const drawFrame = createFrameRenderer(svg);
  const render: Parameters<typeof startAnimation>[0]['render'] = (frame) => {
    drawFrame(frame);
    button.setAttribute('aria-disabled', String(motion.matches || frame.phase !== 'idle'));
  };
  let stopAnimation: (() => void) | undefined;
  const observer = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (width <= 0 || height <= 0) return;
    const layout = sceneLayout(width, height);
    svg.setAttribute('viewBox', layout.viewBox);
    sign.setAttribute('transform', layout.signTransform);
    characterLayer.setAttribute('transform', `translate(${layout.lenaOffset} 0)`);
    svg.dataset.lenaOffset = String(layout.lenaOffset);
    svg.querySelector('#lena-shadow')!.setAttribute('transform', `translate(${layout.lenaOffset} 0)`);
    for (const [name, value] of Object.entries(layout.car)) car.setAttribute(name, String(value));
    for (const [name, value] of Object.entries(layout.guardrail)) guardrail.setAttribute(name, String(value));
    const camera = svg.viewBox.baseVal;
    button.style.left = `${(537.6 + layout.lenaOffset - camera.x) / camera.width * 100}%`;
    button.style.setProperty('--lena-top', `${(412.8 - camera.y) / camera.height * 100}%`);
    // The cap reaches 20 sprite units above the normal sprite viewport.
    button.style.setProperty('--lena-winter-top', `${(412.8 - 20 * 1.3 - camera.y) / camera.height * 100}%`);
    button.style.width = `${124.8 / camera.width * 100}%`;
    button.style.bottom = `${(camera.y + camera.height - 704) / camera.height * 100}%`;
    if (!stopAnimation) {
      stopAnimation = startAnimation({
        render,
        visibility: document,
        motion,
        trigger: button,
      });
    }
  });
  observer.observe(container);
  return {
    element: container,
    dispose: () => {
      observer.disconnect();
      stopAnimation?.();
      stopSeason();
    },
  };
}
