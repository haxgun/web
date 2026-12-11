<script setup lang="ts">
import { FreelanceData } from '@/data/cv/Freelance.data'
import { ProjectsData } from '@/data/cv/Projects.data'
import { ArrowUpRightIcon, Download01Icon } from '@untitledui-icons/vue/line'
</script>

<template>
  <main id="cv" class="max-w-5xl px-6 pb-10 pt-16 antialiased w-full mx-auto md:px-10">
    <div class="mb-6 flex justify-end print:hidden">
      <a
        href="/cv/resume.pdf"
        download="Misha-Gusev-CV.pdf"
        class="inline-flex items-center gap-2 rounded-lg bg-secondary px-3 py-2 text-sm transition-colors hover:bg-accent"
      >
        <Download01Icon class="size-4 stroke-2" />
        Скачать PDF
      </a>
    </div>
    <div class="cv-columns flex flex-col gap-10 md:flex-row md:gap-20">
      <!-- Left Side -->
      <div class="flex flex-col gap-8">
        <!-- Hero -->
        <div class="flex flex-col gap-5">
          <div class="flex flex-col gap-2">
            <span class="text-3xl font-bold">Миша Гусев</span>
            <span class="text-xl">Full-Stack Разработчик</span>
            <span class="text-sm">Мужчина, 23 года, 31 декабря 2001 г.</span>
          </div>
          <ul class="flex flex-col gap-2 font-medium">
            <li>
              Создаю масштабируемые REST API с использованием FastAPI, а также разрабатываю
              современные веб-приложения на Vue.js с TailwindCSS.
            </li>
            <li>
              Постоянно изучаю новые технологии и улучшаю качество кода через рефакторинг и
              документирование
            </li>
            <li>Готов применить свои навыки в сложных проектах.</li>
          </ul>
        </div>
        <!-- Freelance -->
        <div class="flex flex-col gap-4">
          <span class="font-bold text-xl">Фриланс</span>
          <div class="flex flex-col gap-5">
            <div
              class="flex flex-col gap-3"
              v-for="freelance in FreelanceData"
              :key="freelance.title"
            >
              <div class="flex flex-col gap-px">
                <span class="font-bold text-lg">{{ freelance.title }}</span>
                <span class="text-sm">{{ freelance.description }}</span>
                <span class="text-xs italic uppercase mt-1">{{ freelance.year }} г.</span>
              </div>
              <ul class="flex flex-col gap-2 list-disc ml-4">
                <li class="pl-1" v-for="(item, index) in freelance.developed" :key="index">
                  {{ item }}
                </li>
              </ul>
            </div>
          </div>
        </div>
        <!-- Projects -->
        <div class="flex flex-col gap-4">
          <span class="font-bold text-xl">Собственные проекты</span>
          <div class="flex flex-col gap-5">
            <div class="flex flex-col gap-3" v-for="project in ProjectsData" :key="project.title">
              <div class="flex flex-col gap-px">
                <div class="inline-flex gap-2 items-center">
                  <span class="font-bold text-lg">
                    {{ project.title }}
                  </span>
                  <span
                    class="font-medium text-sm text-muted-foreground"
                    v-for="link in project.links"
                    :key="link"
                    >{{ link }}</span
                  >
                </div>
                <span class="text-sm">{{ project.description }}</span>
                <span class="text-xs italic uppercase mt-1">{{ project.year }}</span>
              </div>
              <ul class="flex flex-col gap-2 list-disc ml-4">
                <li class="pl-1" v-for="(item, index) in project.developed" :key="index">
                  {{ item }}
                </li>
              </ul>
            </div>
          </div>
        </div>
        <!-- Education -->
        <div class="flex flex-col gap-4">
          <span class="font-bold text-xl">Образование</span>
          <div class="flex flex-col gap-5">
            <div class="flex flex-col gap-3">
              <div class="flex flex-col gap-px">
                <span class="font-bold text-lg"
                  >Бакалавр, Информатика и вычислительная техника</span
                >
                <span class="text-base">
                  Пермский национальный исследовательский политехнический университет
                </span>
                <span class="text-xs italic uppercase mt-1">Сентябрь 2019 - Июль 2023</span>
              </div>
            </div>
          </div>
        </div>
        <!-- Courses -->
        <div class="flex flex-col gap-4">
          <span class="font-bold text-xl">Курсы</span>
          <div class="flex flex-col gap-5">
            <div class="flex flex-col gap-3">
              <div class="flex flex-col gap-px">
                <span class="font-bold text-lg">"Поколение Python": курс для начинающих</span>
                <span class="text-base"> Школа BEEGEEK </span>
              </div>
            </div>
          </div>

          <div class="flex flex-col gap-5">
            <div class="flex flex-col gap-3">
              <div class="flex flex-col gap-px">
                <span class="font-bold text-lg">Программирование на Python</span>
                <span class="text-base"> Bioinformatics Institute </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Side -->
      <div class="cv-sidebar flex w-full flex-col gap-5 md:w-lg">
        <div class="flex flex-col gap-10">
          <!-- Contacts -->
          <ul class="flex flex-col gap-2.5 w-full">
            <li class="inline-flex gap-1 items-center">
              <a class="hover:underline leading-none" href="mailto:misha@valory.su" target="_blank">
                misha@valory.su
              </a>
              <ArrowUpRightIcon class="size-4" />
            </li>
            <li class="inline-flex gap-1 items-center">
              <a class="hover:underline leading-none" href="https://t.me/haxgun" target="_blank">
                t.me/haxgun
              </a>
              <ArrowUpRightIcon class="size-4" />
            </li>
            <li class="inline-flex gap-1 items-center">
              <a
                class="hover:underline leading-none"
                href="https://github.com/haxgun"
                target="_blank"
              >
                github.com/haxgun
              </a>
              <ArrowUpRightIcon class="size-4" />
            </li>
            <li class="inline-flex gap-1 items-center">
              <a class="hover:underline leading-none" href="https://haxgun.ru" target="_blank"
                >haxgun.ru</a
              >
            </li>
            <li>Пермь</li>
          </ul>

          <!-- Skills -->
          <div class="flex flex-col gap-3">
            <div class="font-bold text-xl">Навыки</div>
            <ul class="flex flex-col list-disc ml-3 gap-2">
              <li>HTML5, CSS, SCSS, TailwindCSS</li>
              <li>JavaScript, TypeScript</li>
              <li>Python, Async/Await</li>
              <li>Windows, macOS, Linux</li>
            </ul>
          </div>
          <!-- Languages -->
          <div class="flex flex-col gap-3">
            <div class="font-bold text-xl">Языки</div>
            <ul class="flex flex-col list-disc ml-3 gap-2">
              <li>Английский язык - B1</li>
              <li>Русский - Родной</li>
            </ul>
          </div>
          <!-- Instruments -->
          <div class="flex flex-col gap-3">
            <div class="font-bold text-xl">Инструменты</div>
            <ul class="flex flex-col list-disc ml-3 gap-2">
              <li>Git, GitHub</li>
              <li>Figma, Photoshop</li>
              <li>PyCharm, Zed code</li>
              <li>Django, FastAPI, Flask</li>
              <li>Vue 3, Nuxt 3 и 4</li>
              <li>Redis, PostgreSQL, SQLAlchemy ORM</li>
              <li>aiogram, aiohttp</li>
              <li>Docker, Docker Compose, Nginx</li>
              <li>Bash, Zsh</li>
            </ul>
          </div>
          <!-- Hobbies -->
          <div class="flex flex-col gap-3">
            <div class="font-bold text-xl">Хобби</div>
            <ul class="flex flex-col list-disc ml-3 gap-2">
              <li>Баскетбол</li>
              <li>Чтение литературы</li>
              <li>Прослушивание музыки</li>
              <li>Изучение новых технологий</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<style>
@page {
  size: A4;
  margin: 10mm;
}

@media print {
  html[data-theme],
  html {
    color-scheme: light;
    --cv-print-width: 190mm;
    --cv-print-height: 277mm;
    --background: #fff;
    --foreground: #111;
    --muted-foreground: #444;
    font-size: 9pt;
  }

  body:has(#cv) {
    min-height: 0;
  }

  #cv {
    width: var(--cv-print-width);
    max-width: none;
    margin: 0;
    padding: 0;
    line-height: 1.3;
  }

  #cv .cv-columns {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
    gap: 7mm;
  }

  #cv .cv-sidebar {
    width: auto;
  }

  #cv :is(.gap-8, .gap-10) {
    row-gap: 2.5mm;
  }

  #cv :is(.gap-4, .gap-5) {
    row-gap: 1mm;
  }

  #cv :is(.gap-2, .gap-2\.5, .gap-3) {
    row-gap: 0.6mm;
  }

  #cv a {
    text-decoration: underline;
  }
}
</style>
