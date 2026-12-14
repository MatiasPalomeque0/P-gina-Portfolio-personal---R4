import type { Achievement, Education, Experience, Profile, Project, Skill } from '../tipos/portfolio'

export const profile: Profile = {
  name: 'Matías Palomeque',
  role: 'Estudiante de informática y desarrollador web',
  summary:
    'Construyo aplicaciones web mientras sigo fortaleciendo mis conocimientos de frontend, backend y bases de datos.',
  about: [
    'Soy estudiante de una escuela técnica con orientación informática y me interesa transformar problemas concretos en aplicaciones claras y funcionales.',
    'Trabajo con React, TypeScript, Node.js y MySQL, y quiero seguir creciendo en el desarrollo full-stack y el trabajo colaborativo.',
  ],
  location: 'Mar del Plata',
  institution: 'EEST N°5',
  avatarUrl: '/assets/perfil-matias.png',
  email: 'matiaspalomeque2008@gmail.com',
  githubUrl: 'https://github.com/MatiasPalomeque0',
}

export const experiences: Experience[] = [
  {
    period: 'R1',
    title: 'React + Vite',
    organization: 'Trabajo práctico de frontend',
    description:
      'Aplicación educativa para practicar componentes, props, estado, listas, formularios, navegación y estilos responsive.',
  },
  {
    period: 'R2',
    title: 'Manejo de Rutas',
    organization: 'Lista de tareas con React Router',
    description:
      'Aplicación de tareas con TypeScript, rutas reales, formulario de creación, detalle y descarga de datos en JSON.',
  },
  {
    period: 'R3',
    title: 'Sistema de Usuarios',
    organization: 'Proyecto full-stack',
    description:
      'Sistema con React, Express, API REST y MySQL, incluyendo autenticación, persistencia, validaciones y protección de sesión.',
  },
]

export const achievements: Achievement[] = [
  {
    title: 'Componentes, props y estado',
    period: 'R1',
    description: 'Construcción de una interfaz React con componentes reutilizables, estado local, formularios y listas.',
  },
  {
    title: 'Navegación SPA con rutas reales',
    period: 'R2',
    description: 'Implementación de React Router para separar listado, detalle y creación de tareas sin perder la navegación de la aplicación.',
  },
  {
    title: 'React + API REST + MySQL',
    period: 'R3',
    description: 'Conexión de un frontend React con un backend Express y persistencia de usuarios en MySQL.',
  },
]

export const education: Education = {
  title: 'Formación técnica',
  institution: 'EEST N°5',
  focus: 'Orientación Informática',
  subjects: ['Programación', 'Bases de Datos', 'Redes', 'Sistemas Operativos', 'Hardware'],
}

export const projects: Project[] = [
  {
    title: 'R1 — React + Vite',
    description: 'Aplicación educativa con ejercicios de componentes, props, estado, tareas, formularios, temas y navegación por anclas.',
    technologies: ['React', 'Vite', 'JavaScript', 'JSX', 'CSS'],
    status: 'Terminado',
    category: 'Frontend',
    githubUrl: 'https://github.com/MatiasPalomeque0/Inicio---R1',
  },
  {
    title: 'R2 — Manejo de Rutas',
    description: 'Lista de tareas con rutas para listado, detalle y creación, además de validación y descarga de datos.',
    technologies: ['React', 'TypeScript', 'Vite', 'React Router', 'Bootstrap'],
    status: 'Terminado',
    category: 'Navegación SPA',
    githubUrl: 'https://github.com/MatiasPalomeque0/Manejo-de-Rutas---R2',
  },
  {
    title: 'R3 — Sistema de Usuarios',
    description: 'Sistema full-stack con registro, login, panel protegido, API REST, sesiones seguras y persistencia en MySQL.',
    technologies: ['React', 'TypeScript', 'Express', 'API REST', 'MySQL'],
    status: 'Terminado',
    category: 'Full Stack',
    githubUrl: 'https://github.com/MatiasPalomeque0/Sistema-de-Usuarios---R3',
  },
  {
    title: 'R3 — Sistema de Usuarios Aiven',
    description: 'Variante con backend Express, autenticación JWT y persistencia remota. El repositorio es privado y no se expone desde el portfolio.',
    technologies: ['React', 'TypeScript', 'Express', 'JWT', 'MySQL'],
    status: 'Terminado',
    category: 'Full Stack',
  },
  {
    title: 'R4 — Portfolio personal',
    description: 'Portfolio responsive construido con React, TypeScript y una fuente local de contenido con fallback remoto opcional.',
    technologies: ['React', 'TypeScript', 'Vite', 'CSS'],
    status: 'En desarrollo',
    category: 'Frontend',
  },
]

export const skills: Skill[] = [
  { name: 'React', category: 'Frontend', description: 'Componentes, estado y composición de interfaces.' },
  { name: 'TypeScript', category: 'Frontend', description: 'Tipado estático para aplicaciones mantenibles.' },
  { name: 'Vite', category: 'Herramientas', description: 'Desarrollo y compilación de proyectos web.' },
  { name: 'Express', category: 'Backend', description: 'APIs REST y servicios de servidor.' },
  { name: 'MySQL', category: 'Datos', description: 'Persistencia relacional y consultas SQL.' },
]














