import { readRuntimeConfig } from './config';
import { formatDays, startCounter } from './counter';
import { createScene } from './scene';
import './style.css';

const app = document.querySelector<HTMLElement>('#app');
if (!app) throw new Error('Не найден корневой элемент приложения.');

try {
  const config = readRuntimeConfig(window.__LENA_CONFIG__);
  const scene = createScene();
  const panel = document.createElement('section');
  panel.className = 'counter-panel';
  const heading = document.createElement('h1');
  heading.textContent = 'Кофе-рум';
  heading.className = 'sr-only';
  const counter = document.createElement('p');
  counter.className = 'counter';
  counter.setAttribute('role', 'status');
  counter.setAttribute('aria-live', 'polite');
  counter.setAttribute('aria-atomic', 'true');
  const daysLabel = document.createElement('span');
  daysLabel.className = 'counter-days';
  const phrase = document.createElement('span');
  phrase.className = 'counter-phrase';
  phrase.textContent = 'Лена не получала по ебалу';
  counter.append(daysLabel, document.createTextNode(' '), phrase);
  panel.append(heading, counter);
  app.append(scene.element, panel);
  const stopCounter = startCounter(config, (days) => {
    const text = formatDays(days);
    if (daysLabel.textContent !== text) daysLabel.textContent = text;
  });
  import.meta.hot?.dispose(() => {
    stopCounter();
    scene.dispose();
  });
} catch (error) {
  app.replaceChildren();
  const panel = document.createElement('section');
  panel.className = 'error-panel';
  panel.setAttribute('role', 'alert');
  panel.textContent = error instanceof Error ? error.message : 'Не удалось запустить приложение.';
  app.append(panel);
}
