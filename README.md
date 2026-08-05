# StatsMobile (LolMobile)

Мобильное приложение для просмотра и анализа статистики игроков **League of Legends**.

Позволяет искать игроков, смотреть историю матчей, детальную статистику, mastery чемпионов, timeline событий, предметы и руны.

---

## Стек технологий

### Frontend (`NativeApp/`)
- **React Native** + **Expo**
- **TypeScript**
- **Expo Router** (file-based routing)
- **NativeWind** (Tailwind CSS)
- **TanStack Query** — работа с API и кэширование
- **Zustand** — управление состоянием
- **React Native Gifted Charts** — графики
- **React Native Reanimated** — анимации

### Backend (`backend/`)
- **FastAPI**
- **SQLModel**
- **Redis**
- **httpx**

---

## Возможности

- Поиск игрока по Riot ID
- Просмотр основной информации об аккаунте
- История матчей
- Детальная статистика матча
- Карточки игроков с полной информацией
- Превью предметов и рун
- Timeline событий матча
- Статистика мастерства чемпионов
