# BPMN Диаграммы

BPMN для ключевых бизнес-процессов платформы предварительного заказа в фастфуде TastyTap.

## 1. Процесс оформления заказа клиентом

```mermaid
graph TD
    Start([Клиент заходит на платформу]) --> CheckAuth{Авторизован?}
    CheckAuth -->|Нет| Login[Вход/Регистрация]
    Login --> BrowseMenu[Просмотр каталога меню]
    CheckAuth -->|Да| BrowseMenu

    BrowseMenu --> SelectItems[Выбор позиций меню]
    SelectItems --> AddToCart[Добавление в корзину]
    AddToCart --> MoreItems{Добавить ещё?}
    MoreItems -->|Да| SelectItems
    MoreItems -->|Нет| ReviewCart[Просмотр корзины]

    ReviewCart --> SelectTimeSlot[Выбор времени получения]
    SelectTimeSlot --> CheckAvailability{Слот доступен?}
    CheckAvailability -->|Нет| SelectTimeSlot
    CheckAvailability -->|Да| ConfirmOrder[Подтверждение заказа]

    ConfirmOrder --> ProcessPayment[Обработка оплаты]
    ProcessPayment --> PaymentSuccess{Оплата успешна?}
    PaymentSuccess -->|Нет| PaymentFailed[Показать ошибку]
    PaymentFailed --> ProcessPayment

    PaymentSuccess -->|Да| CreateOrder[Создание предзаказа]
    CreateOrder --> SendConfirmation[Отправка подтверждения]
    SendConfirmation --> End([Заказ успешно оформлен])
```

**Описание процесса:**
- Клиент просматривает меню и добавляет блюда в корзину
- Выбирает удобное время получения заказа
- Подтверждает заказ и производит оплату
- Система создаёт предзаказ и отправляет подтверждение

**Ключевые точки принятия решений:**
- Проверка аутентификации
- Валидация доступности временного слота
- Успешность обработки платежа

---

## 2. Процесс управления заказами (Персонал)

```mermaid
graph TD
    Start([Получен новый заказ]) --> NotifyStaff[Уведомление персонала]
    NotifyStaff --> ReviewOrder[Просмотр деталей заказа]
    ReviewOrder --> CheckCapacity{Загрузка кухни OK?}

    CheckCapacity -->|Нет| RejectOrder[Отклонить заказ]
    RejectOrder --> RefundPayment[Возврат средств]
    RefundPayment --> NotifyCustomer1[Уведомить клиента]
    NotifyCustomer1 --> End1([Заказ отменён])

    CheckCapacity -->|Да| ConfirmOrder[Подтвердить заказ]
    ConfirmOrder --> UpdateStatus1[Статус: ПОДТВЕРЖДЁН]
    UpdateStatus1 --> SchedulePreparation[Запланировать приготовление]

    SchedulePreparation --> WaitForTime{Время приготовления?}
    WaitForTime -->|Ещё нет| WaitForTime
    WaitForTime -->|Да| StartPreparation[Начать приготовление]

    StartPreparation --> UpdateStatus2[Статус: ГОТОВИТСЯ]
    UpdateStatus2 --> PrepareItems[Приготовление блюд]
    PrepareItems --> QualityCheck{Контроль качества?}

    QualityCheck -->|Нет| PrepareItems
    QualityCheck -->|Да| PackageOrder[Упаковка заказа]
    PackageOrder --> UpdateStatus3[Статус: ГОТОВ]
    UpdateStatus3 --> NotifyCustomer2[Уведомить клиента]

    NotifyCustomer2 --> WaitPickup{Клиент пришёл?}
    WaitPickup -->|Ожидание| WaitPickup
    WaitPickup -->|Да| HandoverOrder[Выдача заказа]
    HandoverOrder --> UpdateStatus4[Статус: ВЫПОЛНЕН]
    UpdateStatus4 --> End2([Заказ завершён])
```

**Описание процесса:**
- Персонал получает и проверяет новые заказы
- Подтверждает заказ на основе загрузки кухни
- Планирует и готовит заказ согласно времени получения
- Уведомляет клиента о готовности
- Завершает заказ при выдаче

**Ключевые точки принятия решений:**
- Проверка загрузки кухни
- Валидация контроля качества
- Подтверждение прибытия клиента

---

## 3. Процесс управления меню (Администратор)

```mermaid
graph TD
    Start([Действие администратора]) --> SelectAction{Тип действия?}

    SelectAction -->|Добавить позицию| EnterDetails[Ввод данных позиции]
    EnterDetails --> SelectCategory[Выбор категории]
    SelectCategory --> SetPrice[Установка цены]
    SetPrice --> UploadImage[Загрузка изображения]
    UploadImage --> SetAvailability[Установка доступности]
    SetAvailability --> ValidateData{Данные валидны?}
    ValidateData -->|Нет| EnterDetails
    ValidateData -->|Да| SaveNewItem[Сохранение позиции]
    SaveNewItem --> End1([Позиция добавлена])

    SelectAction -->|Обновить позицию| SelectItem[Выбор позиции]
    SelectItem --> ModifyDetails[Изменение данных]
    ModifyDetails --> ValidateUpdate{Данные валидны?}
    ValidateUpdate -->|Нет| ModifyDetails
    ValidateUpdate -->|Да| SaveChanges[Сохранение изменений]
    SaveChanges --> End2([Позиция обновлена])

    SelectAction -->|Изменить доступность| SelectItem2[Выбор позиции]
    SelectItem2 --> ChangeStatus[Изменение статуса]
    ChangeStatus --> UpdateInventory[Обновление наличия]
    UpdateInventory --> End3([Статус изменён])

    SelectAction -->|Удалить позицию| SelectItem3[Выбор позиции]
    SelectItem3 --> ConfirmDelete{Подтвердить удаление?}
    ConfirmDelete -->|Нет| End4([Отменено])
    ConfirmDelete -->|Да| CheckOrders{Активные заказы?}
    CheckOrders -->|Да| CannotDelete[Нельзя удалить]
    CannotDelete --> End5([Удаление заблокировано])
    CheckOrders -->|Нет| SoftDelete[Мягкое удаление]
    SoftDelete --> End6([Позиция удалена])
```

**Описание процесса:**
- Администратор управляет позициями меню (добавление, обновление, удаление)
- Валидирует данные перед сохранением
- Контролирует статус доступности позиций
- Предотвращает удаление позиций с активными заказами

**Ключевые точки принятия решений:**
- Проверки валидации данных
- Проверка активных заказов перед удалением
- Управление статусом доступности

---

## 4. Процесс управления временными слотами

```mermaid
graph TD
    Start([Инициализация системы]) --> LoadConfig[Загрузка конфигурации]
    LoadConfig --> GenerateSlots[Генерация временных слотов]
    GenerateSlots --> SetCapacity[Установка лимитов вместимости]

    SetCapacity --> MonitorOrders[Мониторинг заказов]
    MonitorOrders --> OrderReceived{Новый заказ?}
    OrderReceived -->|Нет| MonitorOrders
    OrderReceived -->|Да| CheckSlot[Проверка выбранного слота]

    CheckSlot --> SlotAvailable{Слот доступен?}
    SlotAvailable -->|Нет| RejectSlot[Отклонить - слот занят]
    RejectSlot --> MonitorOrders

    SlotAvailable -->|Да| ReserveSlot[Резервирование слота]
    ReserveSlot --> DecrementCapacity[Уменьшение вместимости]
    DecrementCapacity --> CheckThreshold{Ниже порога?}

    CheckThreshold -->|Да| AlertStaff[Оповещение персонала]
    AlertStaff --> MonitorOrders
    CheckThreshold -->|Нет| MonitorOrders

    MonitorOrders --> OrderCancelled{Заказ отменён?}
    OrderCancelled -->|Да| ReleaseSlot[Освобождение слота]
    ReleaseSlot --> IncrementCapacity[Увеличение вместимости]
    IncrementCapacity --> MonitorOrders
    OrderCancelled -->|Нет| MonitorOrders

    MonitorOrders --> EndOfDay{Конец дня?}
    EndOfDay -->|Нет| MonitorOrders
    EndOfDay -->|Да| ArchiveSlots[Архивация слотов]
    ArchiveSlots --> End([День завершён])
```

**Описание процесса:**
- Система генерирует временные слоты с лимитами вместимости
- Мониторит и управляет доступностью слотов
- Обрабатывает резервирование и отмену слотов
- Оповещает персонал при достижении пороговых значений

**Ключевые точки принятия решений:**
- Проверка доступности слота
- Мониторинг пороговых значений вместимости
- Обработка отмены заказов

---

## 5. Процесс аутентификации пользователя

```mermaid
graph TD
    Start([Доступ пользователя]) --> HasAccount{Есть аккаунт?}

    HasAccount -->|Нет| RegisterForm[Заполнение формы регистрации]
    RegisterForm --> ValidateReg{Данные валидны?}
    ValidateReg -->|Нет| ShowRegError[Показать ошибки]
    ShowRegError --> RegisterForm
    ValidateReg -->|Да| CheckEmail{Email существует?}
    CheckEmail -->|Да| EmailTaken[Email уже зарегистрирован]
    EmailTaken --> RegisterForm
    CheckEmail -->|Нет| CreateAccount[Создание аккаунта]
    CreateAccount --> AssignRole[Назначение роли CUSTOMER]
    AssignRole --> SendWelcome[Отправка приветствия]
    SendWelcome --> AutoLogin[Автоматический вход]
    AutoLogin --> End1([Регистрация завершена])

    HasAccount -->|Да| LoginForm[Ввод учётных данных]
    LoginForm --> ValidateLogin{Формат валиден?}
    ValidateLogin -->|Нет| ShowLoginError[Показать ошибки формата]
    ShowLoginError --> LoginForm
    ValidateLogin -->|Да| CheckCredentials{Данные совпадают?}

    CheckCredentials -->|Нет| IncrementAttempts[Увеличение счётчика попыток]
    IncrementAttempts --> CheckAttempts{Макс. попыток?}
    CheckAttempts -->|Да| LockAccount[Временная блокировка]
    LockAccount --> End2([Аккаунт заблокирован])
    CheckAttempts -->|Нет| InvalidCreds[Неверные данные]
    InvalidCreds --> LoginForm

    CheckCredentials -->|Да| CheckStatus{Аккаунт активен?}
    CheckStatus -->|Нет| AccountDisabled[Аккаунт отключён]
    AccountDisabled --> End3([Доступ запрещён])
    CheckStatus -->|Да| GenerateToken[Генерация JWT токена]
    GenerateToken --> LoadProfile[Загрузка профиля]
    LoadProfile --> SetSession[Установка сессии]
    SetSession --> End4([Вход выполнен])
```

**Описание процесса:**
- Новые пользователи регистрируются с email и паролем
- Существующие пользователи входят с учётными данными
- Система валидирует данные и проверяет статус аккаунта
- Генерирует JWT токен для аутентифицированных сессий
- Реализует меры безопасности (лимиты попыток, блокировка)

**Ключевые точки принятия решений:**
- Проверка существования аккаунта
- Валидация учётных данных
- Порог неудачных попыток
- Проверка статуса аккаунта

---

## Метрики и KPI процессов

### Процесс оформления заказа
- **Среднее время**: 3-5 минут
- **Целевой показатель успеха**: >95%
- **Процент отказов**: <10%

### Процесс управления заказами
- **Время подтверждения заказа**: <2 минут
- **Время приготовления**: 10-20 минут (зависит от заказа)
- **Процент своевременной выдачи**: >90%

### Процесс управления меню
- **Частота обновления позиций**: Ежедневно
- **Время обновления доступности**: <1 минуты
- **Успешность валидации данных**: >98%

### Управление временными слотами
- **Целевая загрузка слотов**: 70-85%
- **Процент перебронирования**: <2%
- **Процент отмен**: <5%

### Процесс аутентификации
- **Успешность регистрации**: >90%
- **Успешность входа**: >95%
- **Процент блокировок аккаунтов**: <1%

---

## Примечания

- Все процессы включают механизмы обработки ошибок и отката
- Уведомления отправляются на ключевых этапах процессов
- Ведутся журналы аудита для всех критических операций
- Процессы спроектированы для масштабируемости и высокой доступности