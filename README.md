# TastyTap - Платформа предварительного заказа в фастфуде

Веб-приложение для предварительного онлайн-заказа блюд в ресторанах быстрого питания с возможностью выбора времени получения заказа.

## Описание проекта

Система TastyTap позволяет клиентам заранее оформлять заказы в фастфуд-ресторанах, выбирать удобное время получения и оплачивать онлайн, минимизируя время ожидания в очереди.

## Технологический стек

- **Backend**: Java 17, Spring Boot 3.1.5
- **Frontend**: React 18.2.0
- **База данных**: PostgreSQL 14
- **Безопасность**: JWT Authentication
- **Контейнеризация**: Docker, Docker Compose
- **CI/CD**: Jenkins
- **Тестирование**: JUnit, Selenium WebDriver

## Структура проекта

```
fastfood-preorder/
├── backend/                      # Spring Boot приложение
├── frontend/                     # React приложение
├── docs/                         # Документация
├── docker-compose.yml            # Docker конфигурация
├── Jenkinsfile                   # CI/CD pipeline
├── .gitignore
└── README.md                     # Этот файл
```

## Быстрый старт

### Требования
- Docker и Docker Compose
- Java 17+ (для локальной разработки)
- Node.js 18+ (для локальной разработки)
- Maven 3.8+

### Запуск через Docker (Рекомендуется)

Это самый простой способ запустить проект:

```bash

# 1. Запустить все сервисы (база данных, backend, frontend)
docker-compose up -d

# 2. Проверить статус контейнеров
docker-compose ps

# 3. Просмотреть логи (опционально)
docker-compose logs -f
```

**Приложение будет доступно:**
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080
- **PostgreSQL**: localhost:5432 (пользователь: `postgres`, пароль: `postgres`)

**Остановка приложения:**
```bash
docker-compose down
```

**Полная очистка (включая данные БД):**
```bash
docker-compose down -v
```

### Локальная разработка (без Docker)

#### Шаг 1: Запуск базы данных PostgreSQL

Вам нужна запущенная база данных PostgreSQL. Можно использовать Docker:

```bash
docker run --name fastfood-postgres \
  -e POSTGRES_DB=fastfood_db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 \
  -d postgres:14
```

Или установить PostgreSQL локально и создать базу данных:
```sql
CREATE DATABASE fastfood_db;
```

#### Шаг 2: Запуск Backend

```bash
# Перейти в директорию backend
cd backend

# Установить зависимости и собрать проект
mvn clean install

# Запустить приложение
mvn spring-boot:run
```

**Backend будет доступен на:** http://localhost:8080

**Проверка работы:**
```bash
curl http://localhost:8080/api/health
```

#### Шаг 3: Запуск Frontend

Откройте новый терминал:

```bash
# Перейти в директорию frontend
cd frontend

# Установить зависимости
npm install

# Запустить dev сервер
npm start
```

**Frontend будет доступен на:** http://localhost:3000

Браузер должен автоматически открыться. Если нет, откройте http://localhost:3000 вручную.

### Переменные окружения

#### Frontend (`.env` файл в директории `frontend/`)
```env
REACT_APP_API_URL=http://localhost:8080
```

#### Backend (`application.properties` в `backend/src/main/resources/`)
```properties
# База данных
spring.datasource.url=jdbc:postgresql://localhost:5432/fastfood_db
spring.datasource.username=postgres
spring.datasource.password=postgres

# JWT
jwt.secret=your-secret-key-here-change-in-production
jwt.expiration=86400000

# Hibernate
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
```

### Первый запуск и тестовые данные

При первом запуске приложение автоматически создаст:
- Роли: GUEST, CUSTOMER, MANAGER, ADMIN
- Тестового пользователя:
  - Username: `user`
  - Пароль: `password`
  - Роль: CUSTOMER
- Категории меню: Бургеры, Пицца, Напитки, Десерты, Салаты, Комбо
- Несколько тестовых позиций меню в каждой категории

**Для входа в систему используйте:**
1. Тестовый пользователь: username `user`, пароль `password`
2. Или зарегистрируйте нового пользователя через форму регистрации

## Основные функции

### Для клиентов:
- Регистрация и авторизация с JWT
- Просмотр меню ресторанов с категориями
- Поиск блюд по названию и описанию
- Добавление блюд в корзину
- Выбор времени получения заказа
- Оформление предварительного заказа
- Отслеживание статуса заказа в реальном времени
- История всех заказов
- Отмена заказа (до подтверждения)

### Для менеджеров:
- Просмотр всех заказов
- Фильтрация заказов по статусу
- Обновление статуса заказа
- Статистика заказов (новые, в работе, готовые, выполненные)
- Управление временными слотами
- Уведомления клиентов

### Для администраторов:
- Управление меню (блюда, категории)
- Управление пользователями
- Просмотр аналитики
- Настройка системы

## Архитектура

### Backend (Spring Boot)

#### Слои приложения
- **Controller** - REST API endpoints
- **Service** - Бизнес-логика
- **Repository** - Доступ к данным (Spring Data JPA)
- **Entity** - JPA сущности
- **Security** - JWT аутентификация и авторизация

#### Основные компоненты
- `AuthController` - Регистрация и вход
- `MenuController` - Управление меню
- `OrderController` - Управление заказами
- `ManagerController` - Панель менеджера
- `HealthController` - Health check endpoint

### Frontend (React)

#### Технологии
- **React 18** - UI библиотека
- **React Router v6** - Маршрутизация
- **Axios** - HTTP клиент
- **Context API** - Управление состоянием (AuthContext)

#### Дизайн
- **Темная тема** - Темно-серый фон (#1A1A1A, #2A2A2A)
- **Золотые акценты** - Основной цвет (#FFD700)
- **Крупные шрифты** - 18-28px для удобства чтения
- **Высокий контраст** - Белый текст на темном фоне

#### Основные компоненты
- **Аутентификация**: Login, Register, AuthContext
- **Меню**: MenuCatalog, TimeSlotSelector
- **Заказы**: OrderHistory
- **Управление**: ManagerPanel
- **Общие**: Header

#### Маршруты
- `/login` - Страница входа
- `/register` - Страница регистрации
- `/` - Каталог меню (защищенный)
- `/orders` - История заказов (защищенный)
- `/manager` - Панель менеджера (только MANAGER/ADMIN)

### База данных (PostgreSQL)

#### Основные таблицы
- `users` - Пользователи
- `roles` - Роли
- `menu_categories` - Категории меню
- `menu_items` - Позиции меню
- `time_slots` - Временные слоты
- `pre_orders` - Заказы
- `order_items` - Позиции заказов
- `order_status_history` - История статусов

## CI/CD

Проект использует Jenkins для автоматизации

### Pipeline этапы
1. **Checkout** - Получение кода из репозитория
2. **Build Backend** - Сборка Maven проекта
3. **Run Backend Tests** - Запуск JUnit тестов
4. **Build Frontend** - Сборка React приложения
5. **Build Docker Images** - Создание Docker образов
6. **Run Integration Tests** - Интеграционные тесты
7. **Deploy to Staging** - Развертывание в staging (ветка develop)
8. **Deploy to Production** - Развертывание в production (ветка main)

## Документация

### Техническая документация
- [`docs/requirements.md`](docs/requirements.md) - Техническое задание
- [`docs/architecture.md`](docs/architecture.md) - Архитектура системы (ГОСТ 220)
- [`docs/services-api.md`](docs/services-api.md) - API документация (ГОСТ 230)
- [`docs/user-interface.md`](docs/user-interface.md) - UI документация (ГОСТ 240)

### Диаграммы
- [`docs/bpmn-diagrams.md`](docs/bpmn-diagrams.md) - BPMN диаграммы бизнес-процессов
- [`docs/sequence-diagrams.md`](docs/sequence-diagrams.md) - Sequence диаграммы взаимодействий
- [`docs/prototype.drawio.xml`](docs/prototype.drawio.xml) - Прототип интерфейса

### База данных
- [`docs/schema/README.md`](docs/schema/README.md) - Документация схемы БД
- [`docs/schema/database_diagram.md`](docs/schema/database_diagram.md) - Диаграмма БД

### Компоненты
- [`frontend/README.md`](frontend/README.md) - Документация frontend

## Безопасность

- JWT токены для аутентификации
- Аутентификация по username (не email)
- Хеширование паролей с BCrypt
- Проверка уникальности username при регистрации
- CORS настройки
- Защита от SQL инъекций (JPA)
- Валидация входных данных
- Ролевая модель доступа (GUEST, CUSTOMER, MANAGER, ADMIN)

## Производительность

- Индексы базы данных для быстрых запросов
- Кеширование статических ресурсов
- Оптимизированные Docker образы
- Nginx для обслуживания статики
- Lazy loading компонентов React