import type { IProject } from '@/types/projects.type'
import { Gamepad2, ListTodo, Radio } from 'lucide-vue-next'
import type { Component } from 'vue'

export const ProjectsData: (IProject & { icon: Component })[] = [
  {
    year: 2023,
    title: 'VALORY',
    description: 'Инструменты для стримеров',
    link: 'https://github.com/ValoryLabs/monorepo',
    icon: Radio,
    stage: 'In progress',
    dependencies: [
      'FastAPI',
      'Vue 3',
      'Pinia',
      'TypeScript',
      'PostgreSQL',
      'Redis',
      'SQLAlchemy',
      'Docker',
    ],
    color: '#000000',
  },
  {
    year: 2023,
    title: 'Avion',
    description: 'Список задач',
    link: 'https://github.com/haxgun/avion',
    icon: ListTodo,
    stage: 'In progress',
    dependencies: ['Flask', 'Pillow', 'Jinja2'],
    color: '#000000',
  },
  {
    year: 2022,
    title: 'GloryCanvas',
    description: 'Карточки игроков Dota 2',
    link: 'https://github.com/haxgun/GloryCanvas',
    icon: Gamepad2,
    stage: 'Done',
    dependencies: ['Flask', 'Pillow', 'Jinja2'],
    color: '#000000',
  },
]
