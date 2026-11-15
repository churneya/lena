import { readRuntimeConfig } from './config';
import { counterText, startCounter } from './counter';
import './style.css';

const app = document.querySelector<HTMLElement>('#app');
if (!app) throw new Error('Не найден корневой элемент приложения.');

const panel = document.createElement('section');
panel.className = 'placeholder';

try {
  const config = readRuntimeConfig(window.__LENA_CONFIG__);
  const heading = document.createElement('h1');
  heading.textContent = 'Кофе-рум';
  const counter = document.createElement('p');
  counter.className = 'counter';
  counter.setAttribute('role', 'status');
  counter.setAttribute('aria-live', 'polite');
  counter.setAttribute('aria-atomic', 'true');
  const status = document.createElement('p');
  status.textContent = 'Сцена и персонаж появятся на следующих этапах.';
  const settings = document.createElement('p');
  settings.className = 'settings';
  settings.textContent = `Дата начала: ${config.startDate} · Часовой пояс: ${config.timeZone}`;
  panel.append(heading, counter, status, settings);
  const stopCounter = startCounter(config, (days) => {
    const text = counterText(days);
    if (counter.textContent !== text) counter.textContent = text;
  });
  import.meta.hot?.dispose(stopCounter);
} catch (error) {
  panel.setAttribute('role', 'alert');
  panel.textContent = error instanceof Error ? error.message : 'Не удалось запустить приложение.';
}

app.append(panel);
