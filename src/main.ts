import { readRuntimeConfig } from './config';
import './style.css';

const app = document.querySelector<HTMLElement>('#app');
if (!app) throw new Error('Не найден корневой элемент приложения.');

const panel = document.createElement('section');
panel.className = 'placeholder';

try {
  const config = readRuntimeConfig(window.__LENA_CONFIG__);
  const heading = document.createElement('h1');
  heading.textContent = 'Кофе-рум';
  const status = document.createElement('p');
  status.textContent = 'Каркас приложения готов. Счётчик и сцена появятся на следующих этапах.';
  const settings = document.createElement('p');
  settings.className = 'settings';
  settings.textContent = `Дата начала: ${config.startDate} · Часовой пояс: ${config.timeZone}`;
  panel.append(heading, status, settings);
} catch (error) {
  panel.setAttribute('role', 'alert');
  panel.textContent = error instanceof Error ? error.message : 'Не удалось запустить приложение.';
}

app.append(panel);
