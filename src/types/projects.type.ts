export interface IProject {
  year: number
  title: string
  description?: string
  preview?: string
  thumbnail?: string
  link?: string
  stage: 'In progress' | 'Done' | 'Deferred'
  dependencies?: string[]
  color?: string
}
