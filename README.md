# Balance Configurator

Це мій мобільний застосунок для лабораторної роботи. Ідея застосунку - простий конфігуратор ігрового балансу, де можна редагувати персонажів, зброю та рівні. Головна увага тут не на дизайні, а на технічній основі: моделі даних, навігація, локальне сховище, repository layer, WebSocket, біометрія і тести.

Проєкт зроблений на React Native / Expo з TypeScript.

## Як запустити

```bash
npm install
npm start
```

Після запуску Expo можна відкрити застосунок на Android :

```bash
npm run android
npm run ios
npm run web
```

Тести запускаються так:

```bash
npm test
```

## Основна структура проєкту

```text
App.tsx
src/
  api/                 - mock API шар
  biometrics/          - BiometricManager і mock для біометрії
  context/             - глобальний стан застосунку
  data/                - стартові дані для першого запуску
  dsl/                 - парсери текстового DSL для редагування конфігів
  models/              - ключові сутності застосунку
  navigation/          - нижні вкладки і stack-навігація
  repository/          - Repository, який об'єднує storage і API
  screens/             - екрани застосунку
  socket/              - WebSocket manager і mock socket
  storage/             - локальне сховище через AsyncStorage
__tests__/             - автоматизовані тести
```

## 1. Скелет застосунку

У застосунку визначено 3 ключові сутності. Вони лежать у папці `src/models`.

| Модель | Файл | Що представляє |
| --- | --- | --- |
| `CharacterConfig` | `src/models/CharacterConfig.ts` | Конфігурація персонажа гри |
| `WeaponConfig` | `src/models/WeaponConfig.ts` | Конфігурація зброї |
| `LevelConfig` | `src/models/LevelConfig.ts` | Конфігурація рівня |

Кожна модель має кілька полів різних типів:

- `string`: `id`, `name`, `title`
- `number`: `health`, `speed`, `exp`, `damage`, `range`, `difficulty`
- `boolean`: `isBoss`, `isRanged`, `hasBoss`
- `Date`: `updatedAt`
- union type: `syncStatus: "pending" | "synced" | "error"`

Також у кожної моделі є конструктор, через який створюється об'єкт.

## Навігація та екрани

Навігація зроблена через `@react-navigation/native`.

У `src/navigation/RootTabs.tsx` реалізована нижня панель вкладок:

- `Home` - головний екран
- `Characters` - розділ персонажів
- `Weapons` - розділ зброї
- `Levels` - розділ рівнів
- `LiveEvents` - live-події з WebSocket
- `ConnectionStatus` - стан WebSocket-з'єднання
- `BiometricLock` - екран входу через біометрію
- `SecuritySettings` - налаштування безпеки

Для основних сутностей є окремі stack-навігатори:

- `CharactersStack.tsx`
- `WeaponsStack.tsx`
- `LevelsStack.tsx`

Наприклад, у розділі персонажів є:

- `CharactersScreen` - екран списку персонажів
- `CharacterEditorScreen` - екран деталей і редагування одного персонажа

Така сама логіка є для зброї та рівнів. Зі списку можна перейти на екран деталі, а назад повернення працює стандартно через stack-навігацію.

## Зв'язок моделей з UI

Дані на екранах не є просто текстом у JSX. Вони беруться з моделей через спільний стан `BalanceContext`.

Схема така:

```text
UI screen
  -> useBalance()
  -> BalanceContext
  -> balanceRepository
  -> balanceStorage / balanceApi
```

Наприклад, `CharactersScreen` показує масив `characters`, а `CharacterEditorScreen` знаходить конкретного персонажа за `characterId`.

## 2. Локальне сховище

Для локального сховища я використано AsyncStorage, бо для цієї лабораторної достатньо key-value сховища: дані невеликі, немає складних SQL-запитів або зв'язків між таблицями.

Файл локального сховища:

```text
src/storage/balanceStorage.ts
```

Для кожної сутності реалізовано 4 операції:

| Сутність | Save | Read list | Read one | Delete |
| --- | --- | --- | --- | --- |
| Characters | `saveCharacters` | `readCharacters` | `readCharacterById` | `deleteCharacterById` |
| Weapons | `saveWeapons` | `readWeapons` | `readWeaponById` | `deleteWeaponById` |
| Levels | `saveLevels` | `readLevels` | `readLevelById` | `deleteLevelById` |

Дані зберігаються в AsyncStorage під ключами:

- `balance_characters`
- `balance_weapons`
- `balance_levels`

Після перезапуску застосунку дані читаються з AsyncStorage, тому створені або змінені записи не губляться.

## Стратегія роботи без інтернету

Я обрав стратегію offline-first.

Це означає:

1. Застосунок спочатку читає дані з локального сховища.
2. Якщо локальних даних ще немає, тоді записуються стартові mock-дані з `src/data/mockData.ts`.
3. При зміні запису UI оновлюється одразу.
4. Дані зберігаються локально.
5. Потім застосунок пробує синхронізувати зміну з API.
6. У моделі є поле `syncStatus`, яке показує стан синхронізації.

Можливі стани:

- `pending` - зміна вже збережена локально, але ще не синхронізована
- `synced` - синхронізація успішна
- `error` - синхронізація не вдалася

Таким чином, без інтернету користувач все одно може бачити і редагувати дані. Якщо сервер недоступний, локальні дані залишаються на пристрої.

## Repository layer

Repository реалізовано у файлі:

```text
src/repository/balanceRepository.ts
```

Цей модуль об'єднує:

- `balanceStorage` - локальне сховище
- `balanceApi` - mock API

Приклад логіки оновлення:

```text
updateCharacter()
  -> прочитати локальний список
  -> змінити потрібний об'єкт
  -> поставити syncStatus = "pending"
  -> зберегти локально
  -> викликати mock API
  -> якщо успішно, поставити syncStatus = "synced"
  -> якщо помилка, поставити syncStatus = "error"
```

Це відповідає вимозі, що є сценарій, де дані читаються з локального сховища, а після успішного API-запиту оновлюються.

## API-контракт

Справжнього сервера поки немає, тому API зроблено як mock-сервіс із затримкою через `delay`.

Файл:

```text
src/api/balanceApi.ts
```

Обраний підхід - REST.

| Метод | Шлях | Що робить | Тіло / параметри | Повертає |
| --- | --- | --- | --- | --- |
| `GET` | `/characters` | Отримати список персонажів | Немає | `CharacterConfig[]` |
| `PUT` | `/characters/:id` | Оновити персонажа | `Partial<CharacterConfig>` | `CharacterConfig` |
| `DELETE` | `/characters/:id` | Видалити персонажа | `id` у path | `{ success: boolean }` |
| `GET` | `/weapons` | Отримати список зброї | Немає | `WeaponConfig[]` |
| `PUT` | `/weapons/:id` | Оновити зброю | `Partial<WeaponConfig>` | `WeaponConfig` |
| `DELETE` | `/weapons/:id` | Видалити зброю | `id` у path | `{ success: boolean }` |
| `GET` | `/levels` | Отримати список рівнів | Немає | `LevelConfig[]` |
| `PUT` | `/levels/:id` | Оновити рівень | `Partial<LevelConfig>` | `LevelConfig` |
| `DELETE` | `/levels/:id` | Видалити рівень | `id` у path | `{ success: boolean }` |

У майбутньому цей файл можна замінити на реальні `fetch` або `axios` запити, а UI і repository майже не треба буде змінювати.

## 3. WebSocket

Для WebSocket реалізовано два класи:

```text
src/socket/SocketManager.ts
src/socket/MockSocketManager.ts
```

`SocketManager` - це основа для реального WebSocket. Він має методи:

- `connect(url)` - відкрити з'єднання
- `disconnect()` - закрити з'єднання
- `send(message)` - надіслати повідомлення
- `onMessage(handler)` - підписатися на повідомлення

Оскільки реального WebSocket-сервера немає, у застосунку використовується `MockSocketManager`.

MockSocket:

- імітує підключення
- кожні 4 секунди генерує live-подію
- може імітувати розрив з'єднання
- після розриву переходить у `reconnecting`
- автоматично перепідключається через 2 секунди

Стани з'єднання описані в `src/socket/socketTypes.ts`:

```ts
type ConnectionStatus =
  | "disconnected"
  | "connecting"
  | "connected"
  | "reconnecting";
```

Вхідні повідомлення мають тип `BalanceSocketEvent`. Наприклад:

- `character_exp_updated`
- `character_updated`
- `system_message`

## Real-time оновлення UI

WebSocket підключений у `BalanceContext`.

Коли приходить подія:

- вона додається в список `liveEvents`
- екран `LiveEventsScreen` одразу показує її без перезавантаження
- якщо подія змінює персонажа, масив `characters` оновлюється через `setCharacters`
- список персонажів теж бачить зміни автоматично

Окремий екран `ConnectionStatusScreen` показує поточний стан socket-з'єднання і має кнопку для імітації розриву.

## 4. Біометрична автентифікація

Для біометрії додано:

```text
src/biometrics/BiometricManager.ts
src/biometrics/MockBiometricManager.ts
src/biometrics/biometricTypes.ts
src/context/BiometricContext.tsx
```

Реальний `BiometricManager` використовує `expo-local-authentication`.

Він має методи:

- `checkAvailability()` - перевіряє, чи є датчик і чи налаштована біометрія
- `authenticate(reason: string)` - запускає біометричну перевірку
- `isEnabledByUser()` - читає збережене налаштування користувача
- `setEnabledByUser(value)` - зберігає вибір користувача

Для тестування і роботи без реального датчика є `MockBiometricManager`. У застосунку зараз використовується mock, щоб UI можна було перевірити навіть на емуляторі без біометричного профілю.

Стани автентифікації описані в `biometricTypes.ts`:

```ts
type BiometricAuthState =
  | "Idle"
  | "Authenticating"
  | "Success"
  | "Failed"
  | "Unavailable";
```

## Інтеграція біометрії в UI

Біометрія підключена через `BiometricContext`.

Є такі екрани:

- `BiometricLockScreen` - екран блокування / входу через біометрію
- `SecuritySettingsScreen` - екран налаштувань безпеки

У налаштуваннях безпеки можна:

- увімкнути або вимкнути біометричний вхід
- побачити тип біометрії, який підтримується
- перевірити доступність датчика
- заблокувати застосунок вручну

Вибір користувача зберігається локально в AsyncStorage під ключем:

```text
biometric_enabled
```

У `App.tsx` є логіка:

```text
якщо біометрія увімкнена і застосунок не розблокований
  -> показати BiometricLockScreen
інакше
  -> показати основну навігацію
```

Також біометрія використовується для критичної дії: видалення персонажа може вимагати підтвердження через біометрію, якщо біометричний вхід увімкнений.

## Додатковий DSL-редактор

У редакторах персонажів, зброї та рівнів є простий DSL-формат. Це додаткова логіка застосунку, щоб можна було редагувати конфігурації як текст.

Приклад для персонажа:

```text
name = Warrior
health = 150
speed = 6
exp = 120
isBoss = false
```

Парсери лежать у папці:

```text
src/dsl/
```

Вони перевіряються окремими тестами.

## Автоматизовані тести

Тести лежать у папці:

```text
__tests__/
```

У проєкті є тести для:

- парсерів DSL
- helper-функцій DSL
- екранів списків
- екранів редакторів
- mock WebSocket manager
- mock Biometric manager
- biometric context

Основні файли тестів:

```text
__tests__/MockSocketManager.test.ts
__tests__/MockBiometricManager.test.ts
__tests__/BiometricContext.test.tsx
__tests__/CharactersScreen.test.tsx
__tests__/CharacterEditorScreen.test.tsx
__tests__/WeaponsScreen.test.tsx
__tests__/WeaponEditorScreen.test.tsx
__tests__/LevelsScreen.test.tsx
__tests__/LevelEditorScreen.test.tsx
__tests__/parseCharacterDSL.test.ts
__tests__/parseWeaponDSL.test.ts
__tests__/parseLevelDSL.test.ts
__tests__/dslHelpers.test.ts
```

Запуск:

```bash
npm test
```

## Як це відповідає завданню

| Вимога | Де реалізовано |
| --- | --- |
| 2-3 ключові сутності | `src/models/CharacterConfig.ts`, `WeaponConfig.ts`, `LevelConfig.ts` |
| Мінімум 4 поля різних типів | У кожній моделі є `string`, `number`, `boolean`, `Date`, `syncStatus` |
| Конструктор моделі | У кожному класі моделі |
| Список об'єктів | `CharactersScreen`, `WeaponsScreen`, `LevelsScreen` |
| Детальний екран | `CharacterEditorScreen`, `WeaponEditorScreen`, `LevelEditorScreen` |
| Додаткові екрани | `HomeScreen`, `LiveEventsScreen`, `ConnectionStatusScreen`, `SecuritySettingsScreen`, `BiometricLockScreen` |
| Нижня панель вкладок | `src/navigation/RootTabs.tsx` |
| Локальне сховище | `src/storage/balanceStorage.ts` |
| CRUD-операції для storage | save, read list, read one, delete для всіх сутностей |
| Repository pattern | `src/repository/balanceRepository.ts` |
| API-контракт | `src/api/balanceApi.ts` і таблиця в README |
| Offline-first стратегія | `balanceRepository.ts`, поле `syncStatus` |
| WebSocket manager | `src/socket/SocketManager.ts` |
| Mock WebSocket | `src/socket/MockSocketManager.ts` |
| Real-time UI | `BalanceContext`, `LiveEventsScreen`, `ConnectionStatusScreen` |
| Біометрія | `BiometricManager`, `MockBiometricManager`, `BiometricContext` |
| Екран налаштувань безпеки | `SecuritySettingsScreen` |
| Екран блокування | `BiometricLockScreen` |
| Автоматизовані тести | папка `__tests__` |
