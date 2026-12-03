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

## Структура проекта

```
TastyTap/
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
- **PostgreSQL**: localhost:5432 (база `preorder_db`, пользователь `preorder_user`, пароль `fastfood_secure_2024`)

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
docker run --name preorder-db \
  -e POSTGRES_DB=preorder_db \
  -e POSTGRES_USER=preorder_user \
  -e POSTGRES_PASSWORD=fastfood_secure_2024 \
  -p 5432:5432 \
  -v ./docs/schema/preorder_schema.sql:/docker-entrypoint-initdb.d/init.sql \
  -d postgres:14
```

Или установить PostgreSQL локально: создать базу `preorder_db` и владельца `preorder_user` с паролем
`fastfood_secure_2024`, применить `docs/schema/preorder_schema.sql`.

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
curl http://localhost:8080/health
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
spring.datasource.url=jdbc:postgresql://localhost:5432/preorder_db
spring.datasource.username=preorder_user
spring.datasource.password=fastfood_secure_2024

# JWT
app.jwt.secret=<ключ подписи токенов в Base64>
app.jwt.expiration-ms=86400000

# Hibernate
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
```

В репозитории в `application.properties` лежат значения для локальной разработки. При развёртывании их переопределяют переменными окружения (`SPRING_DATASOURCE_PASSWORD`, `APP_JWT_SECRET`); для базы данных так сделано в `docker-compose.yml`.

### Первый запуск и тестовые данные

При первом запуске приложение автоматически создаст:
- Роли: GUEST, CUSTOMER, MANAGER, ADMIN
- Тестовых пользователей:

  | Логин | Пароль | Роль |
  |---|---|---|
  | `user` | `password` | CUSTOMER |
  | `customer` | `customer123` | CUSTOMER |
  | `manager` | `manager123` | MANAGER, CUSTOMER |
  | `admin` | `admin123` | ADMIN, CUSTOMER |
- Категории меню: Бургеры, Пицца, Напитки, Десерты, Салаты, Комбо
- Несколько тестовых позиций меню в каждой категории

**Для входа используйте любого из тестовых пользователей или зарегистрируйте нового.**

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
- `AuthController` - Регистрация, вход, профиль
- `MenuController` - Категории, блюда и свободные временные слоты
- `HealthController` - Health check endpoint

Сущности и репозитерии заказов (`PreOrder`, `OrderItem`, `OrderStatusHistory`) и экраны заказа и панели менеджера во фронтенде есть, REST-контроллеры для них в репозиторий не входят.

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

Манифесты `k8s/`, к которым обращаются этапы деплоя, в репозиторий не входят.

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