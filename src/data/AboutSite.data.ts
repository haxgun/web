export const tools = {
  Astro: 'https://astro.build/',
  'Vue 3': 'https://vuejs.org/',
  TypeScript: 'https://www.typescriptlang.org/',
  'Tailwind CSS': 'https://tailwindcss.com/',
  'Reka UI': 'https://reka-ui.com/',
  GSAP: 'https://gsap.com/',
  Lucide: 'https://lucide.dev/',
  'Inter': 'https://fonts.google.com/specimen/Inter',
  'Geist Mono': 'https://vercel.com/font/mono',
  MDX: 'https://mdxjs.com/',
  Bun: 'https://bun.sh/',
  Docker: 'https://www.docker.com/',
  'Node.js': 'https://nodejs.org/',
  Vite: 'https://vite.dev/',
  Pinia: 'https://pinia.vuejs.org/',
  VueUse: 'https://vueuse.org/',
  ESLint: 'https://eslint.org/',
  Go: 'https://go.dev/',
  'Vue Router': 'https://router.vuejs.org/',
  Prettier: 'https://prettier.io/',
  Telegram: 'https://core.telegram.org/bots/api',
  ChatGPT: 'https://chatgpt.com/',
  Midjourney: 'https://www.midjourney.com/',
  Twir: 'https://twir.app/',
}

type Tool = keyof typeof tools

export const siteStack: [string, Tool[]][] = [
  ['Основа', ['Astro', 'Vue 3', 'TypeScript']],
  ['Интерфейс', ['Tailwind CSS', 'Reka UI', 'GSAP']],
  ['Шрифты', ['Inter', 'Geist Mono']],
  ['Иконки', ['Lucide']],
  ['Статьи', ['MDX']],
  ['Разработка', ['Bun']],
  ['Запуск', ['Node.js', 'Docker']],
]

export const collections: { title: string; hidden?: boolean; entries: [Tool, string, string][] }[] = [
  {
    title: 'Чем пользуюсь',
    entries: [
      ['Vue 3', 'Собираю интерфейсы из компонентов. Так устроены и портфолио, и панель стримера в VALORY.', 'Фронтенд'],
      ['Tailwind CSS', 'Задаю сетку, отступы и стили для разных экранов прямо в разметке.', 'Стили'],
      ['Bun', 'Устанавливаю зависимости и запускаю скрипты разработки и сборки.', 'Инструменты'],
      ['Vite', 'Собираю фронтенд и сразу вижу изменения компонентов в браузере.', 'Сборка'],
      ['TypeScript', 'Описываю данные из API и параметры компонентов, чтобы находить ошибки ещё в редакторе.', 'Язык'],
      ['Reka UI', 'Собираю меню и диалоги, которыми можно управлять с клавиатуры.', 'Компоненты'],
      ['Docker', 'Запускаю приложения и базы данных вместе через Docker Compose.', 'Инфраструктура'],
      ['Pinia', 'Храню общее состояние приложения, чтобы разные экраны работали с одними и теми же данными.', 'Состояние'],
      ['VueUse', 'Сохраняю настройки в браузере, отслеживаю размер окна и настраиваю горячие клавиши.', 'Библиотека'],
      ['ESLint', 'Проверяю код на ошибки и автоматически исправляю часть замечаний.', 'Анализ кода'],
      ['Go', 'Пишу серверные приложения, ботов и консольные утилиты.', 'Язык'],
      ['Vue Router', 'Настраиваю маршруты и переходы между экранами без перезагрузки страницы.', 'Навигация'],
      ['Prettier', 'Форматирую код по единым правилам во всём проекте.', 'Форматирование'],
    ],
  },
  {
    title: 'Сервисы, с которыми работал',
    hidden: true,
    entries: [
      ['Telegram', 'Делал ботов для публикации новостей и анализа отзывов о товарах.', 'telegram.org'],
      ['ChatGPT', 'Подключил к боту, который находит повторяющиеся жалобы в отзывах на Wildberries.', 'chatgpt.com'],
      ['Midjourney', 'Через собственный API автоматизировал создание иллюстраций для новостного канала.', 'midjourney.com'],
      ['Twir', 'Внёс несколько изменений в открытый проект для стримеров на Twitch.', 'twir.app'],
    ],
  },
]
