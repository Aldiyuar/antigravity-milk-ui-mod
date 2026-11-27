<div align="center">

<img src="./wallpapers/lg_15_tahoe_emerald.jpg" alt="Antigravity Liquid Glass & Milk UI Mod Hero" width="100%" />

<br />

# 🧊 Antigravity Liquid Glass & Milk UI Mod

**Две полноценные темы оформления (`Liquid Glass` в стиле iOS 26 / macOS Tahoe и `MilkUI` Obsidian-Crimson), 28 встроенных обоев с живыми частицами, Dynamic Island + YouTube Music с караоке, телеметрия токенов, инспектор контекста и карта роя субагентов для Google Antigravity IDE**

<p>
  <img src="https://img.shields.io/badge/Themes-Liquid%20Glass%20%2B%20MilkUI-0d2230?style=for-the-badge&labelColor=1e6f8c" alt="Liquid Glass + MilkUI" />
  <img src="https://img.shields.io/badge/Platform-Windows%2010%20%2F%2011-0b131e?style=for-the-badge&labelColor=2563eb" alt="Windows 10/11" />
  <img src="https://img.shields.io/badge/Antigravity-v2.33%20--%20v2.35%2B%20%7C%20Electron%2044%2B-0d2230?style=for-the-badge&labelColor=0ea5e9" alt="Antigravity v2.35+" />
  <img src="https://img.shields.io/badge/Wallpapers-28%20(16%20Liquid%20Glass%20%2B%2012%20MilkUI)-0b131e?style=for-the-badge&labelColor=10b981" alt="28 Wallpapers" />
</p>

<p>
  <a href="#-темы-оформления">Темы</a> •
  <a href="#-возможности">Возможности</a> •
  <a href="#-галерея-обоев">Галерея обоев</a> •
  <a href="#-быстрая-установка">Быстрая установка</a> •
  <a href="#-инструкция-для-ии-агента">Для ИИ-агента</a> •
  <a href="#-техническая-спецификация">Архитектура</a>
</p>

</div>

---

## 🫧 Темы оформления

Переключение между темами выполняется в один клик через кнопку **`Styles`** внизу левого сайдбара (без перезапуска IDE):

| 🧊 Liquid Glass (`iOS 26 / macOS Tahoe`) | 🩸 MilkUI (`Obsidian-Crimson`) |
|---|---|
| Парящий скруглённый сайдбар, прозрачная верхняя панель и стеклянные карточки поверх полноэкранных обоев | Фирменная тёмно-багровая палитра (`#c6343c` / `#f8e0c0`) с живыми сценами и CRT/VHS-эффектами |
| **Стеклянный интерфейс:** карточки чата, поле ввода, правая панель `Overview` и просмотра файлов (`[data-side-panel-body]`), поповеры и меню Base UI / Radix (`[data-hover-card-popup]`, `[role="menu"]`, `[role="dialog"]`), карта роя субагентов | **Полное оформление оболочки:** сайдбар с 1px активной рамкой, верхний тулбар, оверлеи Monaco/Radix, тонкие скроллбары и опциональная подложка чата |
| **Защита встроенного браузера:** `syncBrowserHoleCutout()` вырезает точный `clip-path` под `[data-browser-hole]`, поэтому встроенный браузер (`WebContentsView`) никогда не перекрывается обоями и блюром | **Атмосфера:** 240 пиксельных частиц, параллакс, тёплый спотлайт, CRT-сканлайны на Home и VHS-переключение сцен |
| **Гибкая настройка стекла:** ползунки *Затемнение фона*, *Прозрачность стекла*, *Прозрачность сообщений*, *Blur (0–36px)*, *Масштаб и сдвиг X/Y*, режим частиц (*Авто / Снег / Пузыри / Дождь / Блики*) и зимний сугроб над композером | **Раздельные пины:** независимое закрепление сцен для `Home` и `Чата` с сохранением всех настроек в `fx_prefs.json` |
| **16 сцен `lg_*`:** включая 6 тёмных волн в стиле macOS Tahoe (Полночь, Океан, Обсидиан, Индиго, Изумруд, Аметист) | **12 FHD-сцен:** 11 PNG 1920×1080 + 1 анимированный MP4 loop (`12_milk_room_blink.mp4`) |

---

## ✨ Возможности

<table>
<tr>
<td width="50%" valign="top">

### 🎵 Dynamic Island + YouTube Music + Караоке
- **Стеклянная капсула сверху экрана:** отображает текущий трек или синхронную строку текста, 6-полосный эквалайзер и кнопку паузы по клику на обложку.
- **Мини-плеер поповер и полноэкранный режим:** плавающий плеер под островком и полноэкранный театр текста с ambient-подсветкой из обложки.
- **Синхронное караоке через `LRCLIB`:** автоматический поиск таймкодов, выделение **целыми словами** в реальном времени (фазово-сглаженные часы на 60fps без джиттера), детект длинных инструментальных проигрышей (`• • •`) и подстройка сдвига `−0.5s / +0.5s`.
- **Постоянная сессия `persist:ytmusic`:** импорт сессии из браузера (cURL / fetch / Cookie / `cookies.txt`), зеркалирование Google SSO-кук (`.youtube.com` ↔ `.google.com`), чистый Chrome User-Agent и встроенное окно **Плейлисты / Любимые / Поиск**.

</td>
<td width="50%" valign="top">

### 📊 Телеметрия, инспектор и граф роя
- **Полоса статистики в стиле темы:** `turns`, `steps`, скорость `tok/s`, текущий контекст, `Cache Hit %`, суммарные токены (`+sub`), стоимость по API (`$`) и активное время ИИ.
- **Минималистичный поповер «Монитор сессии»:** открывается поверх композера (`position: fixed`), показывает только точные данные, которых нет на нижней панели (заполнение окна `k / 1M`, разбивка `In / Кэш / Out` по токенам и стоимости, график динамики скорости `мин / пик`, копирование ID чата и **Инспектор контекста** по инструментам и файлам).
- **Интерактивная SVG-карта роя субагентов:** дерево вызовов `invoke_subagent` с авто-вписыванием под любое число узлов, масштабированием колёсиком, перетаскиванием и клавиатурной навигацией.
- **Горячая перезагрузка:** все правки `tools/antigravity_core_mod.js` применяются без пересборки `app.asar` через `Ctrl+Shift+P` → `Developer: Reload Window`.

</td>
</tr>
</table>

> **Поддержка моделей в детекторе и прайсинге:** **Gemini 3.8 Flash**, **Gemini 4 Hydrogen**, **Gemini 4 Neon**, **Gemini 4 Argon**, **Gemini 4 Carbon** (контекст `1M`, с автоматическим разделением стоимости чата и субагентов).

---

## 🖼 Галерея обоев

### 🧊 Liquid Glass — 16 сцен (`wallpapers/lg_*.jpg`)

| 11 · Tahoe Полночь | 12 · Tahoe Океан | 13 · Tahoe Обсидиан | 14 · Tahoe Индиго |
| :---: | :---: | :---: | :---: |
| <img src="./wallpapers/lg_11_tahoe_midnight.jpg" alt="Tahoe Полночь" width="210" /><br /><sub>`lg_11_tahoe_midnight.jpg`</sub> | <img src="./wallpapers/lg_12_tahoe_abyss_teal.jpg" alt="Tahoe Океан" width="210" /><br /><sub>`lg_12_tahoe_abyss_teal.jpg`</sub> | <img src="./wallpapers/lg_13_tahoe_obsidian.jpg" alt="Tahoe Обсидиан" width="210" /><br /><sub>`lg_13_tahoe_obsidian.jpg`</sub> | <img src="./wallpapers/lg_14_tahoe_indigo.jpg" alt="Tahoe Индиго" width="210" /><br /><sub>`lg_14_tahoe_indigo.jpg`</sub> |

| 15 · Tahoe Изумруд | 16 · Tahoe Аметист | 01 · Tahoe Waves (Светлая) | 03 · Чистое Стекло |
| :---: | :---: | :---: | :---: |
| <img src="./wallpapers/lg_15_tahoe_emerald.jpg" alt="Tahoe Изумруд" width="210" /><br /><sub>`lg_15_tahoe_emerald.jpg`</sub> | <img src="./wallpapers/lg_16_tahoe_plum.jpg" alt="Tahoe Аметист" width="210" /><br /><sub>`lg_16_tahoe_plum.jpg`</sub> | <img src="./wallpapers/lg_01_tahoe_waves.jpg" alt="Tahoe Waves" width="210" /><br /><sub>`lg_01_tahoe_waves.jpg`</sub> | <img src="./wallpapers/lg_03_prism_dark.jpg" alt="Чистое Стекло" width="210" /><br /><sub>`lg_03_prism_dark.jpg`</sub> |

| 05 · Северное Сияние | 06 · Зимний Фудзи | 07 · Зимняя Ночь | 10 · Кибер-дождь |
| :---: | :---: | :---: | :---: |
| <img src="./wallpapers/lg_05_aurora_glass.jpg" alt="Северное Сияние" width="210" /><br /><sub>`lg_05_aurora_glass.jpg`</sub> | <img src="./wallpapers/lg_06_fuji_twilight.jpg" alt="Зимний Фудзи" width="210" /><br /><sub>`lg_06_fuji_twilight.jpg`</sub> | <img src="./wallpapers/lg_07_winter_night_crossing.jpg" alt="Зимняя Ночь" width="210" /><br /><sub>`lg_07_winter_night_crossing.jpg`</sub> | <img src="./wallpapers/lg_10_cyber_rain_glass.jpg" alt="Кибер-дождь" width="210" /><br /><sub>`lg_10_cyber_rain_glass.jpg`</sub> |

| 02 · Poolrooms Свет | 08 · Dreamcore Бассейн | 04 · Летний Луг | 09 · Dreamcore Луг |
| :---: | :---: | :---: | :---: |
| <img src="./wallpapers/lg_02_poolrooms_glass.jpg" alt="Poolrooms Свет" width="210" /><br /><sub>`lg_02_poolrooms_glass.jpg`</sub> | <img src="./wallpapers/lg_08_poolrooms_colorful.jpg" alt="Dreamcore Бассейн" width="210" /><br /><sub>`lg_08_poolrooms_colorful.jpg`</sub> | <img src="./wallpapers/lg_04_dreamcore_meadow.jpg" alt="Летний Луг" width="210" /><br /><sub>`lg_04_dreamcore_meadow.jpg`</sub> | <img src="./wallpapers/lg_09_dreamcore_hill.jpg" alt="Dreamcore Луг" width="210" /><br /><sub>`lg_09_dreamcore_hill.jpg`</sub> |

<details>
<summary><b>🩸 MilkUI — 12 FHD-сцен (нажмите, чтобы раскрыть)</b></summary>

<br />

| 01 · Комната (Pixel Art FHD) | 02 · У зеркала (Щётка) | 03 · Взгляд в зеркало |
| :---: | :---: | :---: |
| <img src="./wallpapers/01_milk_room.png" alt="01_milk_room" width="270" /><br /><sub>`01_milk_room.png`</sub> | <img src="./wallpapers/02_milk_mirror_brush.png" alt="02_milk_mirror_brush" width="270" /><br /><sub>`02_milk_mirror_brush.png`</sub> | <img src="./wallpapers/03_milk_mirror_look.png" alt="03_milk_mirror_look" width="270" /><br /><sub>`03_milk_mirror_look.png`</sub> |

| 04 · Балкон (Ночной город) | 05 · На полу | 06 · Заправка и светлячки |
| :---: | :---: | :---: |
| <img src="./wallpapers/04_milk_balcony.png" alt="04_milk_balcony" width="270" /><br /><sub>`04_milk_balcony.png`</sub> | <img src="./wallpapers/05_milk_floor.png" alt="05_milk_floor" width="270" /><br /><sub>`05_milk_floor.png`</sub> | <img src="./wallpapers/06_milk_azs_fireflies.png" alt="06_milk_azs_fireflies" width="270" /><br /><sub>`06_milk_azs_fireflies.png`</sub> |

| 07 · Комната (Крупный план) | 08 · Комната (В полный рост) | 09 · Спальник |
| :---: | :---: | :---: |
| <img src="./wallpapers/07_milk_chan_room.png" alt="07_milk_chan_room" width="270" /><br /><sub>`07_milk_chan_room.png`</sub> | <img src="./wallpapers/08_milk_fullbody_room.png" alt="08_milk_fullbody_room" width="270" /><br /><sub>`08_milk_fullbody_room.png`</sub> | <img src="./wallpapers/09_milk_sleepingbag.png" alt="09_milk_sleepingbag" width="270" /><br /><sub>`09_milk_sleepingbag.png`</sub> |

| 10 · Спираль (Mosquito) | 11 · Портретная рамка | 12 · Анимированная комната (MP4 Loop) |
| :---: | :---: | :---: |
| <img src="./wallpapers/10_milk_mosquito.png" alt="10_milk_mosquito" width="270" /><br /><sub>`10_milk_mosquito.png`</sub> | <img src="./wallpapers/11_milk_portrait_frame.png" alt="11_milk_portrait_frame" width="270" /><br /><sub>`11_milk_portrait_frame.png`</sub> | <a href="./wallpapers/12_milk_room_blink.mp4"><img src="./wallpapers/01_milk_room.png" alt="12_milk_room_blink.mp4 preview" width="270" /></a><br /><sub>🎬 <a href="./wallpapers/12_milk_room_blink.mp4"><b>12_milk_room_blink.mp4</b></a> · 1920×1080 Loop</sub> |

</details>

---

## ⚡ Быстрая установка

### Требования
- **Windows 10 / 11**
- Установленный **Antigravity** (протестировано на **v2.33 – v2.35+**) в `%LOCALAPPDATA%\Programs\Antigravity`
- **Node.js** (LTS, команды `node` и `npx` в `PATH`)

### Установка и включение Liquid Glass
1. Клонируйте репозиторий:
   ```powershell
   git clone https://github.com/Aldiyuar/antigravity-milk-ui-mod.git
   cd antigravity-milk-ui-mod
   ```
2. Запустите установщик (он разложит скрипты и все 28 обоев, соберёт патч, сделает бэкап `app.asar.bak` и перезапустит Antigravity):
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\install.ps1
   ```
3. В левом нижнем углу Antigravity нажмите **`Styles`** → выберите карточку **`Liquid Glass`** и при желании выберите любую из тёмных Tahoe-сцен (`Tahoe Полночь`, `Tahoe Океан`, `Tahoe Обсидиан`, `Tahoe Индиго`, `Tahoe Изумруд`, `Tahoe Аметист`).

### Команды `Apply_AG_UI_Mods.bat`
| Команда | Что делает |
|---|---|
| `Apply_AG_UI_Mods.bat` | Закрывает Antigravity, ставит или быстро применяет кэш-патч `app.asar.patched` и запускает IDE |
| `Apply_AG_UI_Mods.bat -Rebuild` | Принудительно пересобирает `app.asar.patched` (после обновления Antigravity или изменения `update_antigravity_mods.ps1`) |
| `Apply_AG_UI_Mods.bat -BuildOnly` | Собирает `app.asar.patched` без закрытия работающего Antigravity |
| `Apply_AG_UI_Mods.bat -Restore` | Полностью откатывает интерфейс к стоковому `app.asar.bak` |

---

## 🤖 Инструкция для ИИ-агента

Если вы хотите, чтобы ваш ИИ-агент (внутри самого Antigravity или из внешнего терминала) **самостоятельно скачал, установил, проверил и активировал тему Liquid Glass**, просто отправьте ему этот промпт:

```text
Изучи README.md из https://github.com/Aldiyuar/antigravity-milk-ui-mod и установи тему Liquid Glass в мой локальный Antigravity на Windows:
1. Клонируй (или обнови) репозиторий и проверь наличие %LOCALAPPDATA%\Programs\Antigravity\resources\app.asar и Node.js/npx.
2. Скопируй tools\* в %USERPROFILE%\.gemini\antigravity\tools\, все обои wallpapers\* в %USERPROFILE%\.gemini\antigravity\wallpapers\ и Apply_AG_UI_Mods.bat на Рабочий стол (или выполни install.ps1 -NoPatch).
3. Проверь синтаксис через node --check для %USERPROFILE%\.gemini\antigravity\tools\antigravity_core_mod.js.
4. Не убивай процесс Antigravity, если ты работаешь внутри него: собери патч командой powershell -NoProfile -ExecutionPolicy Bypass -File "%USERPROFILE%\.gemini\antigravity\tools\update_antigravity_mods.ps1" -BuildOnly (или -Rebuild -BuildOnly, если app.asar.patched устарел).
5. Активируй тему Liquid Glass по умолчанию в %USERPROFILE%\.gemini\antigravity\fx_prefs.json (activeThemeId: "liquid-glass", с рекомендуемыми параметрами стекла 10/10/85/10px и тёмными обоями, например lg_11_tahoe_midnight.jpg или lg_15_tahoe_emerald.jpg), не удаляя остальные пользовательские ключи если файл уже есть.
6. Подскажи мне, что нужно закрыть Antigravity и запустить Apply_AG_UI_Mods.bat (или restart_and_apply.ps1) для применения app.asar — а при дальнейших обновлениях antigravity_core_mod.js достаточно Ctrl+Shift+P → Developer: Reload Window.
```

### Пошаговый чеклист для агента (без участия пользователя на этапе сборки)

1. **Проверить окружение (PowerShell):**
   ```powershell
   node -v; npx --version
   Test-Path "$env:LOCALAPPDATA\Programs\Antigravity\resources\app.asar"
   ```
2. **Разложить файлы без принудительного закрытия запущенной IDE (`-NoPatch`):**
   ```powershell
   git clone https://github.com/Aldiyuar/antigravity-milk-ui-mod.git "$env:TEMP\agy-ui-mod"
   powershell -NoProfile -ExecutionPolicy Bypass -File "$env:TEMP\agy-ui-mod\install.ps1" -NoPatch
   node --check "$env:USERPROFILE\.gemini\antigravity\tools\antigravity_core_mod.js"
   ```
3. **Собрать пропатченный `app.asar.patched` в безопасном режиме `-BuildOnly`:**
   > [!IMPORTANT]
   > Если агент запущен **внутри самого Antigravity**, **НЕ вызывайте** `update_antigravity_mods.ps1 -ForceClose` и `Stop-Process -Name Antigravity` — это убьёт хост-процесс самого агента. Всегда используйте `-BuildOnly`, а затем попросите пользователя один раз закрыть IDE и запустить `Apply_AG_UI_Mods.bat` (или `%USERPROFILE%\.gemini\antigravity\tools\restart_and_apply.ps1`).
   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File "$env:USERPROFILE\.gemini\antigravity\tools\update_antigravity_mods.ps1" -BuildOnly -Rebuild
   ```
   Убедитесь, что созданы файлы:
   - `%USERPROFILE%\.gemini\antigravity\tools\app.asar.patched`
   - `%USERPROFILE%\.gemini\antigravity\tools\app.asar.patched.ver`
4. **Активировать тему `Liquid Glass` в `fx_prefs.json`:**
   Создайте или аккуратно обновите `%USERPROFILE%\.gemini\antigravity\fx_prefs.json` (UTF-8 без BOM), сохранив существующие поля пользователя:
   ```json
   {
     "activeThemeId": "liquid-glass",
     "lgScrimOpacity": 10,
     "lgGlassAlpha": 10,
     "lgMessageOpacity": 85,
     "lgGlassBlur": 10,
     "lgParticles": true,
     "lgSnowdrift": true,
     "lgParticleMode": "auto",
     "lgHomeWpFile": "lg_11_tahoe_midnight.jpg",
     "lgChatWpFile": "lg_11_tahoe_midnight.jpg"
   }
   ```
   *(Если уже был пропатчен `app.asar` от старой версии, где уже подключён `antigravity_core_mod.js`, но нет новых IPC или прозрачного заголовка — обязателен шаг с `-Rebuild` и последующий перезапуск через `Apply_AG_UI_Mods.bat`.)*
5. **Финализация:** сообщите пользователю, какие файлы скопированы и проверены, попросите закрыть Antigravity и запустить `Apply_AG_UI_Mods.bat` с Рабочего стола (подтвердив UAC, если попросит). В дальнейшем правки `antigravity_core_mod.js` применяются мгновенно через `Ctrl+Shift+P` → `Developer: Reload Window`.

---

## 🔧 Техническая спецификация

<details>
<summary><b>Архитектура мода, точки патча (v2.33–v2.35+) и IPC-мост (нажмите, чтобы раскрыть)</b></summary>

### 1. Схема взаимодействия модулей

```mermaid
flowchart LR
  U["dist/utils.js\n(Electron Main)"] -->|executeJavaScript при did-finish-load| C["tools/antigravity_core_mod.js\n(Liquid Glass + MilkUI + YTM + Telemetry)"]
  C <-->|contextBridge: antigravityTokenBridge| P["dist/preload.js\n(12 IPC методов)"]
  P <-->|ipcRenderer / ipcMain.handle| I["dist/ipcHandlers.js\n(Telemetry, Wallpapers, Prefs, YTM, LRCLIB)"]
  I -->|инкрементальный парсинг + subagents| T["brain/{convId}/.../transcript.jsonl"]
  I -->|whitelist + basename guard| W["%USERPROFILE%/.gemini/antigravity/wallpapers/"]
  I <-->|чтение / запись настроек тем и FX| F["%USERPROFILE%/.gemini/antigravity/fx_prefs.json"]
  C <-->|webview partition: persist:ytmusic| Y["YouTube Music Guest\n(window.__agyYtmApi)"]
```

### 2. Файлы проекта
- `tools/antigravity_core_mod.js` — единый клиентский модуль для Electron Renderer:
  - Реестр тем `THEME_REGISTRY` (`liquid-glass`, `milk-ui`) и 16 сцен `LG_SCENE_PRESETS`;
  - Обои (`#antigravity-wallpaper-layer`) + вырез под встроенный браузер (`syncBrowserHoleCutout()` по `[data-browser-hole]:not([data-browser-hole="false"])`);
  - Стилизация нативных оверлеев Base UI (`[data-hover-card-popup]`, `[data-select-popup]`, `.agy-overlay`) и Radix UI без поломки порталов;
  - Стекло для правой панели файлов (`[data-side-panel-body]`) с жёсткой изоляцией `WebContentsView`;
  - Верхний **Dynamic Island**, мини-плеер, полноэкранный режим текста и 60fps цельнословный караоке-движок;
  - Полоса телеметрии, фиксированный поповер «Монитор сессии» (Обзор + Инспектор) и SVG-граф роя субагентов.
- `tools/update_antigravity_mods.ps1` — распаковывает `app.asar` через `npx --yes @electron/asar`, идемпотентно патчит `dist/utils.js`, `dist/customWindowControls.js`, `dist/preload.js`, `dist/ipcHandlers.js`, проверяет синтаксис через `node` и собирает кэш `app.asar.patched` + `.unpacked` + `.ver`.
- `tools/restart_and_apply.ps1` — быстрая установка собранного `app.asar.patched` и перезапуск IDE.
- `Apply_AG_UI_Mods.bat` — Windows-обёртка с UAC-элевацией и пробросом `-BuildOnly` / `-Rebuild` / `-Restore`.
- `install.ps1` — раскладывает скрипты, все обои (Liquid Glass + MilkUI) и ярлык установки (`-NoPatch`, `-BuildOnly`, `-SkipWallpapers`).

### 3. Точки интеграции внутри `app.asar`
1. **`dist/utils.js`** (`// Antigravity Core Mod Loader BEGIN` ... `END`):
   - Устанавливает прозрачный `titleBarOverlay` (`color: '#00000000'`);
   - На `did-finish-load` (`hubContents || win?.webContents`) подгружает `%USERPROFILE%\.gemini\antigravity\tools\antigravity_core_mod.js` напрямую с диска.
2. **`dist/customWindowControls.js`**:
   - Включает HTML window controls (`return true;`), чтобы системный заголовок не перекрывал верхний прозрачный фон и Dynamic Island.
3. **`dist/preload.js`** (`// Antigravity Token Bridge BEGIN` ... `END`):
   - Пробрасывает 12 методов в `window.antigravityTokenBridge`:
     - Телеметрия и файлы: `getStats`, `listWallpapers`, `readWallpaper`, `openWallpapersDir`, `getFxPrefs`, `setFxPrefs`
     - Музыка и тексты: `musicInitSession`, `musicOpenAuth`, `musicImportCookies`, `musicOpenExternalYtm`, `musicSignOut`, `musicGetLyrics`
4. **`dist/ipcHandlers.js`** (`// Antigravity Token Stats IPC Handler BEGIN` ... `END`):
   - Встраивается внутри `registerIpcHandlers` перед финальным `return { ... }`;
   - Инкрементально читает `transcript.jsonl` основного чата и субагентов;
   - Настраивает изолированную сессию `persist:ytmusic`, зеркалирование Google SSO-кук, импорт cookies и проксированный поиск синхронной лирики через `lrclib.net`.

</details>
