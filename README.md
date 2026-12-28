# DUEL 1.4 — Expanded Combat

Самостоятельная браузерная FPS-игра 1 на 1. Сервер Node.js и WebSocket, клиент WebGL. Никаких внешних CDN, зависимостей или платных игровых ресурсов. Карта и модели — оригинальная низкополигональная геометрия; звуки синтезируются в браузере из оригинальных процедурных профилей.

## Быстрый запуск

1. Установите Node.js 22 или новее.
2. Распакуйте архив, откройте терминал в папке `duel`.
3. Выполните `npm start`.
4. Откройте http://localhost:3000 в браузере.

Для локальной проверки откройте две вкладки, создайте комнату в первой, введите код или откройте ссылку во второй. На одном компьютере играть одновременно мышью неудобно. В локальной сети другой компьютер может подключаться по IP компьютера-сервера и порту 3000, если разрешён входящий трафик. localhost-ссылка работает только на компьютере, где запущен сервер.

## Публичный доступ через Render (или другой Node.js-хостинг)

1. Создайте новый репозиторий GitHub и загрузите **содержимое папки duel** в его корень (package.json, server.js, render.yaml, public и test.mjs).
2. В Render создайте Web Service из этого репозитория (можно использовать Blueprint из render.yaml).
3. Runtime: Node. Build Command: `npm install`. Start Command: `npm start`. Укажите Node 22+.
4. После запуска откройте HTTPS-адрес, который выдаст хостинг. Нажмите «Создать комнату» и скопируйте ссылку с кодом. Друг открывает её, вводит ник и выбирает «Войти».
5. Сервер слушает переменную PORT хостинга и 0.0.0.0. WebSocket использует тот же домен, WSS при HTTPS.

Не размещайте только папку public на статическом хостинге: для мультиплеера требуется постоянно работающий Node.js-процесс с поддержкой WebSocket. Комнаты находятся в памяти процесса, поэтому нужен один экземпляр сервера; перезапуск сбрасывает матчи. На хостингах с засыпанием первый запуск может потребовать ожидания.

## Управление

- WASD — движение, мышь — обзор.
- ЛКМ — выстрел (автоматическое оружие — удержание).
- ПКМ — прицеливание через мушку/целик, коллиматор или оптический прицел.
- 1–9 — выбор доступного оружия; R — перезарядка; F — осмотр.
- B — магазин во время закупки Classic; Q/E — тактический наклон; G — выбор гранаты; H — удерживать для набора силы, отпустить для броска (короткое нажатие — слабый бросок).
- Shift — медленная бесшумная ходьба; Ctrl — присесть; Space — прыжок.
- Escape — освободить указатель. Нажмите «Продолжить» для возврата.
- Для игры необходим браузер с WebGL, клавиатура и мышь.

## Правила и реализация

До 13 выигранных раундов, лимит раунда 90 секунд. При истечении времени выигрывает игрок с большим HP; при равенстве — ничья. Смена стартовых сторон после 12 раундов. В конце матча оба игрока должны выбрать реванш (в тренировке бот принимает автоматически).

### Tactical Update
- Две оригинальные карты: индустриальная The Foundry и песчаная Dust District. Карта выбирается создателем комнаты и синхронизируется сервером.
- Classic: 12 секунд закупки, начальный баланс $800, награда $3250 за победу или $1900 за поражение/ничью, лимит $16000. Выживший сохраняет экипировку, погибший начинает с базовым пистолетом и ножом. Четыре гранаты, броня и шлем. Покупки проверяются сервером.
- Aim Duel: выбранное создателем оружие у обоих, без магазина. Gun Game: девять ступеней, победа в раунде переводит на следующее оружие, последняя ступень — нож.
- Vandal R7, Spectre M4, Longshot X, Iron .50, Phantom S, Hammer 12, Titan MG, Sidekick 9 и Edge. Оригинальные модели, отдача, анимация смены, перезарядки и осмотра.
- Осколочная граната наносит игровой урон, световая ослепляет с учётом расстояния и видимости, дым создаёт ограничивающую видимость зону, зажигательная создаёт зону периодического урона.
- Баллистика условная, не модель реального оружия. Сервер определяет координаты, столкновения, стрельбу, расход боезапаса, урон и счёт. Нет разрушаемых объектов. Пространственный звук использует стереопанораму и затухание по расстоянию. Удары отображаются ограниченным числом частиц, следы исчезают со временем.

Бот ищет маршрут по сетке, обходит укрытия и стреляет при наличии прямой видимости. Интерфейс и карта не копируют CS:GO; графика стилизованная, без использования ресурсов Valve.

## Combat & Visual Overhaul 1.3

- 12 вариантов шагов (песок, камень/бетон, металл), отдельные мягкие огибающие и звуковые слои. Движение у стены без изменения позиции не вызывает звук. Shift бесшумен. Удалённые эффекты затухают по расстоянию и приглушаются за стенами.
- Оригинальные гранёные модели оружия, отдельные руки в перчатках, магазины и подвижные части. Перезарядка привязана к серверной оставшейся длительности; слышны стадии извлечения/вставки и действия затвора. Дробовик и пулемёт имеют отличающиеся визуальные стадии.
- Серверная игровая физика гранат: непрерывная проверка движения через расширенные AABB, отражение от нормали, трение, гравитация, затухание, вращение, ограничение силы. Клиент сглаживает координаты гранат. Огонь и дым, как ранее, серверные зоны.
- Dust District: квартал, площадь, несколько переулков, арки, декоративные фасады, балконы и две симметричные доступные по ступеням площадки. Балконы и крыши декоративные; это не полный многоэтажный уровень. Геометрия и условные контактные тени по-прежнему объединены в один статический буфер на карту.
- Не добавлены новые режимы, разрушаемые объекты, скины или платные ресурсы.

## Проверка

`npm test`: имитатор WebGL для обоих статических буферов и всех моделей, коллизии и баллистика; реальные WebSocket-клиенты проверяют комнаты, движение, попадания, реванш, магазин, экономику, выдачу оружия в режимах, гранаты. Отдельно проверяются отражение и остановка гранаты, диапазон силы, доступность обеих лестниц, отличающиеся меши и позы перезарядки, измеримые характеристики звуков. Тестовые переменные сокращают время закупки и число побед; обычный запуск не использует эти параметры.

Ограничения: один сервер, нет аккаунтов, рейтинга, постоянной статистики, полноценного античита и реконнекта. Нет серверной перемотки истории для компенсации высокого пинга. Графика стилизованная и рассчитана на браузер. Бесплатный Render может засыпать и задерживать первое подключение.

## Версия 1.1 — производительность

- Статическая геометрия объединена в один буфер и один вызов отрисовки вместо отдельных кубов.
- Убрано MSAA, добавлено динамическое разрешение и ограничение FPS меню.
- HUD обновляется примерно 10 раз в секунду и не пересоздаёт карточки оружия при неизменном выборе.
- Сглаживание противника и коррекции локального предсказания, непосредственная реакция на нажатие выстрела (сервер остаётся авторитетным для попадания).
- WebSocket TCP_NODELAY, однократное кодирование снимка на комнату, ограничение очереди, одноразовые сетевые события; бот пересчитывает направление 6–7 раз в секунду.
- В нижней строке отображается фактический RTT к игровому серверу и приблизительный FPS. Реальный GPU/FPS и RTT после публичного развёртывания пока не измерены.

## 1.4 Expanded Combat

Пять карт, у каждой день и ночь. Frost — снежная горная станция с двумя доступными поднятыми позициями, бункерными укрытиями и радиолокационной установкой; Rooftop — крыша с вентиляцией, Metro — подземная станция с вагонами. На Frost отдельные шаги по снегу, снегопад и петля ветра. T включает фонарик, состояние передаётся обоим игрокам. Свет без карт теней (возможна засветка через препятствия).

AWP Only — снайперская винтовка и нож; Random — одинаковое случайное оружие на раунд; Deathmatch — 20 убийств или 180 секунд, возрождение через 2 секунды, все оружия доступны. Все режимы доступны с ботом и через комнату. Нож: ЛКМ быстрый удар, ПКМ тяжёлый, бонус за удар сзади. Пять бесплатных цветовых схем оружия сохраняются локально. Bodycam использует видимое тело, инерционную анимацию, регулировку интенсивности, вес оружия и плавное приседание; сервер и клиент используют общую модель движения. Смерть — направленное падение и сброшенное оружие, задержка результата 2,4 с, без замедления игрового времени. Это процедурная анимация без физического скелета и полноценного ragdoll.

Статические карты по-прежнему пакетируются в один буфер; снег ограничен 28 частицами. Реальная производительность зависит от устройства и расстояния до сервера.

## DUEL 1.5 — Tactical Operations & Outbreak
- Seven original maps, including indoor two-level Office and long-range Overwatch. All previous arenas add traversable elevated positions. Shared server/client stairs, ladder (V), vault (forward + Space), impact damage after high falls. Office floors use solid slabs and actual rooms; no destructibles.
- Custom lobby: host creates room, invites friends using code or link, chooses teams/format (1–3 players per side), bot fill, difficulty, friendly fire, round limits and day/night. Press Start when ready. Bot practice starts immediately; co-op against bots requires the desired team sizes. PvE supports 1–3 allies. Reconnect token is per browser session, valid for up to 60 s.
- Existing six modes plus Bomb Defusal (X near abstract charge site), King of the Hill, Capture the Flag, Pistol Only, Blackout, Roulette, Survival, Endless, Extraction (two terminals and evacuation using X), Infection. Zombie waves have 12 active enemy cap, four types, kill rewards, wave purchase phase, ammo/equipment purchase, teammate revival (hold X near downed ally) and respawn next wave. Extraction is objective-based, no real-world explosive simulation.
- Bot difficulty affects reaction cadence and accuracy; behavior roles differ by positioning, weapon distance, support and flanking. Cached multi-height navigation, hearing, sight, memory and shared route fields. J attack, K hold, L follow; Z world marker; TAB cycles living teammates when dead.
- Performance is default; Balanced and Quality use the same lightweight pipeline with different adaptive resolution caps. No new expensive effects. First-person body render skips torso intersection with camera; lower legs render only looking down.
- Match state remains process-local; no rank, persistence, full anti-cheat, shadow maps or skeletal ragdoll. Browser/GPU/network speed varies. World geometry is procedural and simplified; AI is rule-based. No real-world ballistics data.

### Tests in 1.5
`npm test`: legacy regressions, elevation and fall physics, objective-state rules and concurrent genuine WebSocket sessions with 3v3/12 active infected (accelerated local test spawn only). `npm run test:client`: client module, mock DOM/WebGL/Audio, actual local WebSocket server and Survival lobby. `npm run test:graphics`: capture original WebGL commands for seven day and seven night scenes, first-person/defeat and 12-zombie scenes; output JSON in /tmp/duel15-gl.json for independent OpenGL playback. Browser hardware FPS is not asserted by these tests.

## DUEL 1.5.1 — Menu refresh
The home screen separates match creation, room joining, solo/bot play and personal settings. Match configuration shows only mode-relevant fields; advanced rules are collapsed. Invite links open the join screen automatically. No map, rendering, server or gameplay changes.

## DUEL 1.5.2 — Tactical Navigation
- Two separate match pickers: seven original isometric geometry previews and four categories containing all 16 modes, each with a short description.
- New collision/visual route partitions on every arena create distinct central and flank passages while retaining spawn access and existing ascents; original geometry is shared by the server, client, radar and bot navigation. A grid test checks at least two separate routes across every central strip.
- North-up minimap shows the local player, living teammates and fixed objectives. Enemy firearms reveal the last confirmed shot origin for two seconds, never an updated position; knife actions and non-shooting enemies do not reveal a marker. Office has a floor-aware plan. The background is cached; update cadence follows the approximately 10 Hz HUD. This is a UI rule, not a network anti-cheat guarantee.
- Menu remains navigable if WebGL is unavailable; starting a match still requires WebGL.

## DUEL 1.6.0 — Tactical & Graphics Overhaul
- Original passable interiors replace selected solid buildings on Foundry, Dust, Frost, Rooftop, Metro and Overwatch: actual shell walls, door and window openings, roof slabs, trim and alternate routes. Office wings get additional divided rooms and furniture. Existing elevation routes and server/client collision remain shared.
- Procedural world-space surface materials (masonry, concrete, steel, tile, timber, snow) with deterministic patterns, contact shadows, rounded cover, baked architecture details and round pipe runs. No external texture files, dynamic shadow maps or additional static draw calls.
- Rounded character shapes, armor and head equipment, revised original weapon/hand details, distance-based mesh LOD and rear-camera actor culling. Performance/Balanced/Quality change procedural material detail, actor mesh complexity, snow count and existing adaptive resolution caps. Performance remains default. No skeletal rig, true baked lightmaps, general room occlusion or measured hardware FPS guarantee.
- Wider map gallery with cutaway previews; all modes and radar behavior remain.
- Run `npm test`, `npm run test:client`, `npm run test:graphics`. Optional real shader/geometry playback on Linux Mesa: `python graphics-verify.py` (EGL/GLES2 and Pillow required), produces /tmp/duel16-contact.png.

## DUEL 1.6.1 — Weapon & Lean

- Q/E: hold to lean left/right; release to return. Both keys cancel. Walls constrain head and shoulder movement; jumping disables lean. Server uses the same lean simulation for hits and projectile origins.
- G selects grenades, H holds/releases (replaces E).
- Nine original redesigned viewmodels, separate animated parts and aligned sights; map geometry and adaptive rendering unchanged.

## DUEL 1.7.0 — Field Interface
- Operator HUD: compact pose-linked weapon and health instrumentation; no new game mechanics.
- Original sky, weathered material treatment, baked ground lighting, rounded hard-surface profiles, facade trim and collidable arch segments.
- Q/E now align camera roll with lateral lean. Substepped movement, solid support surfaces, ceiling clearance, arena boundaries and overlap recovery share the authoritative client/server simulation.
