# REST API Документация

## Base URL
```
http://localhost:8080
```

## Аутентификация

Большинство endpoint'ов требуют JWT токен в заголовке:
```
Authorization: Bearer <jwt_token>
```

---

## Аутентификация

### Регистрация
```http
POST /auth/register
```

**Request:**
```json
{
  "username": "string",
  "email": "string",
  "password": "string",
  "phoneNumber": "string"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "User registered successfully",
  "email": "user@example.com"
}
```

---

### Вход
```http
POST /auth/login
```

**Request:**
```json
{
  "username": "string",
  "password": "string"
}
```

**Response:** `200 OK`
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "username": "string",
    "email": "string",
    "roles": ["ROLE_CUSTOMER"]
  }
}
```

---

### Профиль пользователя
```http
GET /auth/profile
```

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "phoneNumber": "+1234567890"
}
```

---

## Меню

### Список всех позиций меню
```http
GET /menu/items
```

**Response:** `200 OK`
```json
[
  {
    "itemId": 1,
    "itemName": "Classic Cheeseburger",
    "description": "Beef patty with cheese, lettuce, tomato",
    "price": 8.99,
    "category": {
      "categoryId": 1,
      "categoryName": "Burgers"
    },
    "imageUrl": "/images/burger.jpg",
    "preparationTimeMinutes": 10,
    "isAvailable": true,
    "createdAt": "2024-01-01T00:00:00"
  }
]
```

---

### Позиция меню по ID
```http
GET /menu/items/{id}
```

**Response:** `200 OK` - аналогично элементу из списка

---

### Список категорий
```http
GET /menu/categories
```

**Response:** `200 OK`
```json
[
  {
    "categoryId": 1,
    "categoryName": "Burgers",
    "description": "Delicious burgers with various toppings"
  }
]
```

---

### Позиции по категории
```http
GET /menu/categories/{categoryId}/items
```

**Response:** `200 OK` - список позиций меню

---

## Временные слоты

### Доступные слоты на дату
```http
GET /timeslots/available?date=2024-01-15
```

**Response:** `200 OK`
```json
[
  {
    "slotId": 1,
    "slotDate": "2024-01-15",
    "startTime": "12:00:00",
    "endTime": "12:15:00",
    "maxCapacity": 10,
    "availableCapacity": 7,
    "isActive": true
  }
]
```

---

### Все слоты на дату
```http
GET /timeslots?date=2024-01-15
```

**Headers:** `Authorization: Bearer <token>` (Manager/Admin)

**Response:** `200 OK` - список всех слотов включая занятые

---

## Заказы

### Создать предзаказ
```http
POST /orders
```

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "timeSlotId": 1,
  "items": [
    {
      "menuItemId": 1,
      "quantity": 2
    },
    {
      "menuItemId": 3,
      "quantity": 1
    }
  ]
}
```

**Response:** `201 Created`
```json
{
  "orderId": 1,
  "totalAmount": 26.97,
  "status": "PENDING",
  "timeSlot": {
    "slotDate": "2024-01-15",
    "startTime": "12:00:00",
    "endTime": "12:15:00"
  },
  "items": [
    {
      "itemName": "Classic Cheeseburger",
      "quantity": 2,
      "unitPrice": 8.99,
      "subtotal": 17.98
    }
  ],
  "createdAt": "2024-01-14T10:30:00"
}
```

---

### Мои заказы
```http
GET /orders/my-orders
```

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
[
  {
    "orderId": 1,
    "totalAmount": 26.97,
    "status": "CONFIRMED",
    "timeSlot": {
      "slotDate": "2024-01-15",
      "startTime": "12:00:00"
    },
    "createdAt": "2024-01-14T10:30:00"
  }
]
```

---

### Детали заказа
```http
GET /orders/{orderId}
```

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "orderId": 1,
  "totalAmount": 26.97,
  "status": "READY",
  "timeSlot": {
    "slotDate": "2024-01-15",
    "startTime": "12:00:00",
    "endTime": "12:15:00"
  },
  "items": [
    {
      "itemName": "Classic Cheeseburger",
      "quantity": 2,
      "unitPrice": 8.99,
      "subtotal": 17.98
    }
  ],
  "statusHistory": [
    {
      "oldStatus": null,
      "newStatus": "PENDING",
      "changedAt": "2024-01-14T10:30:00",
      "changedBy": "customer@example.com"
    },
    {
      "oldStatus": "PENDING",
      "newStatus": "CONFIRMED",
      "changedAt": "2024-01-14T10:35:00",
      "changedBy": "manager@fastfood.com"
    }
  ],
  "createdAt": "2024-01-14T10:30:00"
}
```

---

### Отменить заказ
```http
DELETE /orders/{orderId}
```

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "message": "Order cancelled successfully"
}
```

---

## Управление заказами (Manager/Admin)

### Все заказы
```http
GET /manager/orders
GET /manager/orders?status=PENDING
GET /manager/orders?date=2024-01-15
```

**Headers:** `Authorization: Bearer <token>` (Manager/Admin)

**Response:** `200 OK` - список заказов

---

### Обновить статус заказа
```http
PUT /manager/orders/{orderId}/status
```

**Headers:** `Authorization: Bearer <token>` (Manager/Admin)

**Request:**
```json
{
  "status": "CONFIRMED"
}
```

**Response:** `200 OK`
```json
{
  "orderId": 1,
  "status": "CONFIRMED",
  "updatedAt": "2024-01-14T10:35:00"
}
```

**Допустимые переходы статусов:**
- `PENDING` → `CONFIRMED` или `CANCELLED`
- `CONFIRMED` → `PREPARING` или `CANCELLED`
- `PREPARING` → `READY` или `CANCELLED`
- `READY` → `COMPLETED`

---

## Админ-панель

**Требуется роль `ROLE_ADMIN`**

### Создать позицию меню
```http
POST /admin/menu/items
```

**Headers:** `Authorization: Bearer <admin_token>`

**Request:**
```json
{
  "itemName": "Double Bacon Burger",
  "description": "Two beef patties with bacon",
  "price": 12.99,
  "categoryId": 1,
  "imageUrl": "/images/double-burger.jpg",
  "preparationTimeMinutes": 12,
  "isAvailable": true
}
```

**Response:** `201 Created`

---

### Обновить позицию меню
```http
PUT /admin/menu/items/{id}
```

**Headers:** `Authorization: Bearer <admin_token>`

**Request:** аналогично созданию

**Response:** `200 OK`

---

### Удалить позицию меню
```http
DELETE /admin/menu/items/{id}
```

**Headers:** `Authorization: Bearer <admin_token>`

**Response:** `200 OK`

---

### Создать категорию
```http
POST /admin/menu/categories
```

**Headers:** `Authorization: Bearer <admin_token>`

**Request:**
```json
{
  "categoryName": "Desserts",
  "description": "Sweet treats and ice cream"
}
```

**Response:** `201 Created`

---

### Создать временные слоты
```http
POST /admin/timeslots
```

**Headers:** `Authorization: Bearer <admin_token>`

**Request:**
```json
{
  "slotDate": "2024-01-20",
  "startTime": "12:00:00",
  "endTime": "12:15:00",
  "maxCapacity": 10
}
```

**Response:** `201 Created`

---

### Список пользователей
```http
GET /admin/users
```

**Headers:** `Authorization: Bearer <admin_token>`

**Response:** `200 OK`
```json
[
  {
    "userId": 1,
    "username": "johndoe",
    "email": "john@example.com",
    "phoneNumber": "+1234567890",
    "roles": ["ROLE_CUSTOMER"],
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00"
  }
]
```

---

## Health Check

```http
GET /health
```

**Response:** `200 OK`
```json
{
  "status": "UP",
  "service": "Fast Food Pre-order API",
  "timestamp": "2024-01-14T10:00:00"
}
```

---

## Формат ошибок

```json
{
  "timestamp": "2024-01-14T10:00:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Detailed error message",
  "path": "/orders"
}
```

## HTTP коды

- `200 OK` - Успешно
- `201 Created` - Создано
- `400 Bad Request` - Неверные данные
- `401 Unauthorized` - Требуется авторизация
- `403 Forbidden` - Недостаточно прав
- `404 Not Found` - Не найдено
- `409 Conflict` - Конфликт (например, слот занят)
- `423 Locked` - Ресурс заблокирован
- `500 Internal Server Error` - Ошибка сервера

## Примеры использования

### Полный цикл заказа

1. **Просмотр меню**
```bash
curl http://localhost:8080/menu/items
```

2. **Регистрация**
```bash
curl -X POST http://localhost:8080/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"johndoe","email":"john@example.com","password":"password123","phoneNumber":"+1234567890"}'
```

3. **Вход**
```bash
curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"johndoe","password":"password123"}'
```

4. **Просмотр доступных слотов**
```bash
curl http://localhost:8080/timeslots/available?date=2024-01-15
```

5. **Создание заказа**
```bash
curl -X POST http://localhost:8080/orders \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"timeSlotId":1,"items":[{"menuItemId":1,"quantity":2}]}'
```

6. **Просмотр заказов**
```bash
curl http://localhost:8080/orders/my-orders \
  -H "Authorization: Bearer <token>"