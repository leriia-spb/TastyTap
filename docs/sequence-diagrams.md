# Sequence Диаграммы - Платформа предварительного заказа TastyTap

Sequence диаграммы, иллюстрирующие взаимодействия между компонентами системы для ключевых сценариев использования.

## 1. Процесс регистрации пользователя

```mermaid
sequenceDiagram
    actor User as Клиент
    participant UI as Веб-интерфейс
    participant Auth as AuthController
    participant Service as AuthService
    participant UserRepo as UserRepository
    participant RoleRepo as RoleRepository
    participant DB as База данных

    User->>UI: Заполняет форму регистрации
    UI->>UI: Валидация на клиенте
    UI->>Auth: POST /api/auth/register
    Auth->>Service: registerUser(signUpRequest)

    Service->>UserRepo: existsByEmail(email)
    UserRepo->>DB: SELECT * FROM users WHERE email=?
    DB-->>UserRepo: Результат
    UserRepo-->>Service: boolean

    alt Email уже существует
        Service-->>Auth: throw EmailAlreadyExistsException
        Auth-->>UI: 400 Bad Request
        UI-->>User: Показать ошибку
    else Email доступен
        Service->>Service: hashPassword(password)
        Service->>UserRepo: save(newUser)
        UserRepo->>DB: INSERT INTO users
        DB-->>UserRepo: user_id

        Service->>RoleRepo: findByRoleName("CUSTOMER")
        RoleRepo->>DB: SELECT * FROM roles WHERE role_name=?
        DB-->>RoleRepo: Role
        RoleRepo-->>Service: Role

        Service->>UserRepo: assignRole(user, role)
        UserRepo->>DB: INSERT INTO user_roles
        DB-->>UserRepo: Успех

        Service->>Service: generateJwtToken(user)
        Service-->>Auth: AuthResponse(token, user)
        Auth-->>UI: 201 Created
        UI->>UI: Сохранить токен
        UI-->>User: Перенаправление на главную
    end
```

**Ключевые взаимодействия:**
- Валидация на клиенте перед отправкой запроса
- Проверка существования email в базе данных
- Хеширование пароля перед сохранением
- Автоматическое назначение роли CUSTOMER
- Генерация JWT токена для немедленного входа

---

## 2. Процесс аутентификации пользователя

```mermaid
sequenceDiagram
    actor User as Клиент
    participant UI as Веб-интерфейс
    participant Auth as AuthController
    participant Service as AuthService
    participant UserDetails as UserDetailsService
    participant UserRepo as UserRepository
    participant JWT as TokenProvider
    participant DB as База данных

    User->>UI: Вводит учётные данные
    UI->>Auth: POST /api/auth/login
    Auth->>Service: authenticateUser(loginRequest)

    Service->>UserDetails: loadUserByUsername(email)
    UserDetails->>UserRepo: findByEmail(email)
    UserRepo->>DB: SELECT * FROM users WHERE email=?
    DB-->>UserRepo: User данные
    UserRepo-->>UserDetails: Optional<User>

    alt Пользователь не найден
        UserDetails-->>Service: throw UsernameNotFoundException
        Service-->>Auth: throw BadCredentialsException
        Auth-->>UI: 401 Unauthorized
        UI-->>User: Показать ошибку
    else Пользователь найден
        UserDetails->>UserDetails: Загрузить роли
        UserDetails-->>Service: UserDetails

        Service->>Service: validatePassword(raw, hashed)

        alt Пароль неверный
            Service-->>Auth: throw BadCredentialsException
            Auth-->>UI: 401 Unauthorized
            UI-->>User: Показать ошибку
        else Пароль верный
            Service->>JWT: generateToken(userDetails)
            JWT->>JWT: Создать JWT с claims
            JWT-->>Service: token

            Service-->>Auth: AuthResponse(token, user)
            Auth-->>UI: 200 OK
            UI->>UI: Сохранить токен в localStorage
            UI->>UI: Установить заголовок Authorization
            UI-->>User: Перенаправление на главную
        end
    end
```

**Ключевые взаимодействия:**
- Загрузка данных пользователя и ролей из базы данных
- Валидация пароля с использованием BCrypt
- Генерация JWT токена с информацией о пользователе
- Безопасное хранение токена на клиенте
- Обработка ошибок аутентификации

---

## 3. Процесс просмотра и добавления в корзину

```mermaid
sequenceDiagram
    actor User as Клиент
    participant UI as Веб-интерфейс
    participant MenuCtrl as MenuController
    participant MenuSvc as MenuService
    participant CartCtrl as CartController
    participant CartSvc as CartService
    participant MenuRepo as MenuItemRepository
    participant CartRepo as CartRepository
    participant DB as База данных

    User->>UI: Открывает каталог меню
    UI->>MenuCtrl: GET /api/menu/items
    MenuCtrl->>MenuSvc: getAllAvailableItems()
    MenuSvc->>MenuRepo: findByIsAvailableTrue()
    MenuRepo->>DB: SELECT * FROM menu_items WHERE is_available=true
    DB-->>MenuRepo: Список позиций
    MenuRepo-->>MenuSvc: List<MenuItem>
    MenuSvc-->>MenuCtrl: List<MenuItemDTO>
    MenuCtrl-->>UI: 200 OK + JSON
    UI-->>User: Отображение позиций меню

    User->>UI: Выбирает позицию
    UI->>MenuCtrl: GET /api/menu/items/{id}
    MenuCtrl->>MenuSvc: getItemById(id)
    MenuSvc->>MenuRepo: findById(id)
    MenuRepo->>DB: SELECT * FROM menu_items WHERE item_id=?
    DB-->>MenuRepo: MenuItem
    MenuRepo-->>MenuSvc: Optional<MenuItem>
    MenuSvc-->>MenuCtrl: MenuItemDTO
    MenuCtrl-->>UI: 200 OK + JSON
    UI-->>User: Показать детали

    User->>UI: Нажимает "Добавить в корзину"
    UI->>CartCtrl: POST /api/cart/items
    Note over UI,CartCtrl: {itemId: 1, quantity: 2}

    CartCtrl->>CartSvc: addItemToCart(userId, itemId, quantity)
    CartSvc->>CartRepo: findByUserId(userId)
    CartRepo->>DB: SELECT * FROM shopping_carts WHERE user_id=?
    DB-->>CartRepo: ShoppingCart
    CartRepo-->>CartSvc: Optional<ShoppingCart>

    alt Корзина не существует
        CartSvc->>CartRepo: save(newCart)
        CartRepo->>DB: INSERT INTO shopping_carts
        DB-->>CartRepo: cart_id
    end

    CartSvc->>MenuRepo: findById(itemId)
    MenuRepo->>DB: SELECT * FROM menu_items WHERE item_id=?
    DB-->>MenuRepo: MenuItem
    MenuRepo-->>CartSvc: MenuItem

    CartSvc->>CartSvc: Проверить доступность
    CartSvc->>CartRepo: addOrUpdateItem(cart, item, quantity)
    CartRepo->>DB: INSERT/UPDATE cart_items
    DB-->>CartRepo: Успех
    CartRepo-->>CartSvc: CartItem

    CartSvc-->>CartCtrl: CartDTO
    CartCtrl-->>UI: 200 OK
    UI->>UI: Обновить счётчик корзины
    UI-->>User: Показать уведомление
```

**Ключевые взаимодействия:**
- Загрузка только доступных позиций меню
- Автоматическое создание корзины при первом добавлении
- Проверка доступности позиции перед добавлением
- Обновление количества для существующих позиций
- Обновление UI в реальном времени

---

## 4. Процесс оформления заказа

```mermaid
sequenceDiagram
    actor User as Клиент
    participant UI as Веб-интерфейс
    participant OrderCtrl as OrderController
    participant OrderSvc as OrderService
    participant CartSvc as CartService
    participant TimeSlotSvc as TimeSlotService
    participant OrderRepo as OrderRepository
    participant CartRepo as CartRepository
    participant DB as База данных

    User->>UI: Нажимает "Оформить заказ"
    UI->>UI: Показать выбор времени
    User->>UI: Выбирает временной слот

    UI->>OrderCtrl: POST /api/orders/checkout
    Note over UI,OrderCtrl: {pickupTime: "2024-01-15T14:00"}

    OrderCtrl->>OrderSvc: createOrder(userId, checkoutRequest)

    OrderSvc->>CartSvc: getCartByUserId(userId)
    CartSvc->>CartRepo: findByUserId(userId)
    CartRepo->>DB: SELECT * FROM shopping_carts WHERE user_id=?
    DB-->>CartRepo: Cart + Items
    CartRepo-->>CartSvc: Cart
    CartSvc-->>OrderSvc: CartDTO

    alt Корзина пуста
        OrderSvc-->>OrderCtrl: throw EmptyCartException
        OrderCtrl-->>UI: 400 Bad Request
        UI-->>User: Показать ошибку
    else Корзина содержит позиции
        OrderSvc->>TimeSlotSvc: validateTimeSlot(pickupTime)
        TimeSlotSvc->>TimeSlotSvc: Проверить доступность

        alt Слот недоступен
            TimeSlotSvc-->>OrderSvc: throw TimeSlotUnavailableException
            OrderSvc-->>OrderCtrl: Exception
            OrderCtrl-->>UI: 400 Bad Request
            UI-->>User: Выбрать другое время
        else Слот доступен
            OrderSvc->>OrderSvc: calculateTotal(cartItems)
            OrderSvc->>OrderRepo: save(newOrder)
            OrderRepo->>DB: INSERT INTO orders
            DB-->>OrderRepo: order_id

            loop Для каждой позиции в корзине
                OrderSvc->>OrderRepo: saveOrderItem(orderItem)
                OrderRepo->>DB: INSERT INTO order_items
                DB-->>OrderRepo: Успех
            end

            OrderSvc->>TimeSlotSvc: reserveSlot(pickupTime)
            TimeSlotSvc->>DB: UPDATE time_slot_capacity
            DB-->>TimeSlotSvc: Успех

            OrderSvc->>CartSvc: clearCart(userId)
            CartSvc->>CartRepo: deleteAllItems(cartId)
            CartRepo->>DB: DELETE FROM cart_items WHERE cart_id=?
            DB-->>CartRepo: Успех

            OrderSvc->>OrderSvc: sendConfirmationEmail(order)
            OrderSvc-->>OrderCtrl: OrderDTO
            OrderCtrl-->>UI: 201 Created
            UI->>UI: Очистить корзину
            UI-->>User: Показать подтверждение
        end
    end
```

**Ключевые взаимодействия:**
- Валидация непустой корзины
- Проверка доступности временного слота
- Расчёт итоговой суммы заказа
- Атомарное создание заказа и позиций заказа
- Резервирование временного слота
- Очистка корзины после успешного заказа
- Отправка email подтверждения

---

## 5. Процесс управления заказом

```mermaid
sequenceDiagram
    actor Staff as Персонал
    participant UI as Панель управления
    participant OrderCtrl as OrderController
    participant OrderSvc as OrderService
    participant NotifSvc as NotificationService
    participant OrderRepo as OrderRepository
    participant DB as База данных

    Staff->>UI: Открывает панель заказов
    UI->>OrderCtrl: GET /api/orders/pending
    OrderCtrl->>OrderSvc: getPendingOrders()
    OrderSvc->>OrderRepo: findByStatus("PENDING")
    OrderRepo->>DB: SELECT * FROM orders WHERE order_status='PENDING'
    DB-->>OrderRepo: Список заказов
    OrderRepo-->>OrderSvc: List<Order>
    OrderSvc-->>OrderCtrl: List<OrderDTO>
    OrderCtrl-->>UI: 200 OK
    UI-->>Staff: Показать ожидающие заказы

    Staff->>UI: Выбирает заказ
    UI->>OrderCtrl: GET /api/orders/{id}
    OrderCtrl->>OrderSvc: getOrderDetails(id)
    OrderSvc->>OrderRepo: findByIdWithItems(id)
    OrderRepo->>DB: SELECT orders + order_items
    DB-->>OrderRepo: Order + Items
    OrderRepo-->>OrderSvc: Order
    OrderSvc-->>OrderCtrl: OrderDTO
    OrderCtrl-->>UI: 200 OK
    UI-->>Staff: Показать детали

    Staff->>UI: Подтверждает заказ
    UI->>OrderCtrl: PUT /api/orders/{id}/status
    Note over UI,OrderCtrl: {status: "CONFIRMED"}

    OrderCtrl->>OrderSvc: updateOrderStatus(id, status)
    OrderSvc->>OrderRepo: findById(id)
    OrderRepo->>DB: SELECT * FROM orders WHERE order_id=?
    DB-->>OrderRepo: Order
    OrderRepo-->>OrderSvc: Order

    OrderSvc->>OrderSvc: validateStatusTransition()
    OrderSvc->>OrderRepo: updateStatus(order, "CONFIRMED")
    OrderRepo->>DB: UPDATE orders SET order_status='CONFIRMED'
    DB-->>OrderRepo: Успех

    OrderSvc->>NotifSvc: notifyCustomer(order, "CONFIRMED")
    NotifSvc->>NotifSvc: Отправить email/push
    NotifSvc-->>OrderSvc: Успех

    OrderSvc-->>OrderCtrl: OrderDTO
    OrderCtrl-->>UI: 200 OK
    UI-->>Staff: Обновить статус

    Note over Staff,DB: Позже, когда заказ готов...

    Staff->>UI: Отмечает как готовый
    UI->>OrderCtrl: PUT /api/orders/{id}/status
    Note over UI,OrderCtrl: {status: "READY"}

    OrderCtrl->>OrderSvc: updateOrderStatus(id, "READY")
    OrderSvc->>OrderRepo: updateStatus(order, "READY")
    OrderRepo->>DB: UPDATE orders SET order_status='READY'
    DB-->>OrderRepo: Успех

    OrderSvc->>NotifSvc: notifyCustomer(order, "READY")
    NotifSvc-->>OrderSvc: Успех
    OrderSvc-->>OrderCtrl: OrderDTO
    OrderCtrl-->>UI: 200 OK
    UI-->>Staff: Показать уведомление
```

**Ключевые взаимодействия:**
- Загрузка ожидающих заказов для персонала
- Просмотр полных деталей заказа с позициями
- Валидация переходов статусов
- Уведомление клиентов при изменении статуса
- Отслеживание жизненного цикла заказа

---

## 6. Процесс управления меню

```mermaid
sequenceDiagram
    actor Admin as Администратор
    participant UI as Панель администратора
    participant MenuCtrl as MenuController
    participant MenuSvc as MenuService
    participant CategoryRepo as CategoryRepository
    participant MenuRepo as MenuItemRepository
    participant DB as База данных

    Admin->>UI: Открывает управление меню
    UI->>MenuCtrl: GET /api/menu/admin/items
    MenuCtrl->>MenuSvc: getAllItems()
    MenuSvc->>MenuRepo: findAll()
    MenuRepo->>DB: SELECT * FROM menu_items
    DB-->>MenuRepo: Все позиции
    MenuRepo-->>MenuSvc: List<MenuItem>
    MenuSvc-->>MenuCtrl: List<MenuItemDTO>
    MenuCtrl-->>UI: 200 OK
    UI-->>Admin: Показать все позиции

    Admin->>UI: Нажимает "Добавить позицию"
    UI-->>Admin: Показать форму

    Admin->>UI: Заполняет форму
    UI->>MenuCtrl: POST /api/menu/admin/items
    Note over UI,MenuCtrl: {name, description, price, categoryId, imageUrl}

    MenuCtrl->>MenuSvc: createMenuItem(createRequest)
    MenuSvc->>CategoryRepo: findById(categoryId)
    CategoryRepo->>DB: SELECT * FROM menu_categories WHERE category_id=?
    DB-->>CategoryRepo: Category
    CategoryRepo-->>MenuSvc: Category

    alt Категория не найдена
        MenuSvc-->>MenuCtrl: throw CategoryNotFoundException
        MenuCtrl-->>UI: 404 Not Found
        UI-->>Admin: Показать ошибку
    else Категория существует
        MenuSvc->>MenuSvc: validateMenuItemData()
        MenuSvc->>MenuRepo: save(newMenuItem)
        MenuRepo->>DB: INSERT INTO menu_items
        DB-->>MenuRepo: item_id
        MenuRepo-->>MenuSvc: MenuItem

        MenuSvc-->>MenuCtrl: MenuItemDTO
        MenuCtrl-->>UI: 201 Created
        UI->>UI: Обновить список
        UI-->>Admin: Показать успех
    end

    Note over Admin,DB: Позже, обновление позиции...

    Admin->>UI: Выбирает позицию для редактирования
    UI->>MenuCtrl: GET /api/menu/admin/items/{id}
    MenuCtrl->>MenuSvc: getItemById(id)
    MenuSvc->>MenuRepo: findById(id)
    MenuRepo->>DB: SELECT * FROM menu_items WHERE item_id=?
    DB-->>MenuRepo: MenuItem
    MenuRepo-->>MenuSvc: MenuItem
    MenuSvc-->>MenuCtrl: MenuItemDTO
    MenuCtrl-->>UI: 200 OK
    UI-->>Admin: Заполнить форму

    Admin->>UI: Изменяет данные
    UI->>MenuCtrl: PUT /api/menu/admin/items/{id}
    MenuCtrl->>MenuSvc: updateMenuItem(id, updateRequest)
    MenuSvc->>MenuRepo: findById(id)
    MenuRepo->>DB: SELECT * FROM menu_items WHERE item_id=?
    DB-->>MenuRepo: MenuItem

    MenuSvc->>MenuSvc: applyUpdates(item, request)
    MenuSvc->>MenuRepo: save(updatedItem)
    MenuRepo->>DB: UPDATE menu_items SET ...
    DB-->>MenuRepo: Успех
    MenuRepo-->>MenuSvc: MenuItem

    MenuSvc-->>MenuCtrl: MenuItemDTO
    MenuCtrl-->>UI: 200 OK
    UI-->>Admin: Показать успех

    Note over Admin,DB: Изменение доступности...

    Admin->>UI: Переключает доступность
    UI->>MenuCtrl: PATCH /api/menu/admin/items/{id}/availability
    MenuCtrl->>MenuSvc: toggleAvailability(id)
    MenuSvc->>MenuRepo: updateAvailability(id, newStatus)
    MenuRepo->>DB: UPDATE menu_items SET is_available=?
    DB-->>MenuRepo: Успех
    MenuRepo-->>MenuSvc: MenuItem
    MenuSvc-->>MenuCtrl: MenuItemDTO
    MenuCtrl-->>UI: 200 OK
    UI-->>Admin: Обновить статус
```

**Ключевые взаимодействия:**
- Загрузка всех позиций меню для администратора
- Валидация существования категории при создании
- Валидация данных позиции меню
- Обновление существующих позиций
- Быстрое переключение доступности
- Обработка ошибок и валидация