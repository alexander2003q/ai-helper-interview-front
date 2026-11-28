export const MAX_TOPICS = 3

export const popularTopics = [
  "React",
  "Frontend",
  "JavaScript",
  "Python",
  "Product",
  "Data Science",
]

export const focusTopicsByDirection: Record<string, string[]> = {
  React: [
    "Хуки",
    "Состояние",
    "Списки и key",
    "useEffect",
    "Context",
    "useMemo и useCallback",
    "Рефы",
    "Формы",
    "Reconciliation",
    "Suspense",
    "Мемоизация",
    "Серверные компоненты",
  ],
  Frontend: [
    "Вёрстка",
    "Доступность",
    "Браузер",
    "Производительность",
    "Семантика",
    "Адаптив",
    "CSS Grid",
    "Flexbox",
    "Критический путь",
    "Кэширование",
    "События",
    "Изображения",
  ],
  JavaScript: [
    "Замыкания",
    "Промисы",
    "Прототипы",
    "Event loop",
    "this",
    "Области видимости",
    "Асинхронность",
    "Массивы",
    "Объекты",
    "Модули",
    "Классы",
    "Сборщик мусора",
  ],
}

export const topicGroups = [
  {
    title: "Разработка",
    topics: ["Vue", "Angular", "Node.js", "Java", "C#", "Go"],
  },
  {
    title: "Аналитика",
    topics: ["SQL", "Data Engineering", "Machine Learning"],
  },
  {
    title: "Дизайн",
    topics: ["UX/UI", "Product Design"],
  },
  {
    title: "Менеджмент",
    topics: ["QA", "DevOps", "System Design", "Project Management"],
  },
]
