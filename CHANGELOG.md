# Changelog

All notable changes to Valory are documented here.
Pre-releases (`v2.0.0-beta.x`) ship from `dev`; stable releases (`v2.0.0+`) ship from `main`.
## v2.0.0-beta.1 (2026-12-20)

chrome

- Add configs

- Add type moodule for overlay.js in overlay/index


cutover

- **api:** Удаляем Python runtime, включаем Go backend в Docker/compose

- **web:** Перенос веб-приложения на Nuxt 5


fox

- Codegen script


ref

- Refactor overlay style reset logic

- Move map thumbnails to preview_thumbnails folder

- GetStarted layout for improved centering and layering

- Footer to use useI18n and improve social links

- Stores

- Updare directories

- Update directories


wip

- **api:** Начало переноса backend на Go (Fiber/Huma/GORM/godotenv)


♻️ Improvements

- Optimization and fix

- Prettier

- Migrate eslint config

- Prettier

- Rename view files and update import paths for consistency

- Rename HomeView to Configurator and update related components and routes

- Simplify overlay style conditions and remove unused progress color props

- Rename files and update import paths for consistency

- Update styles for improved consistency and usability across components

- Update color variables to use oklch for improved color management

- Update background color and add backdrop blur for dropdown, popover, and select components

- Reorganize sections and improve layout for better readability in settings

- Font selection and update placeholders for i18n

- Overlay component selection using computed property

- App and Footer components for improved structure and performance

- Restructure Profile component and remove outdated instructions for clarity

- Standardize import formatting across multiple components

- Clean up imports and remove unused privacy link in FooterNav

- Remove redundant padding from button class in TabsList.vue

- Remove console log for successful overlay settings save

- Reorder imports for consistency and remove blank lines

- Update get_session to return AsyncGenerator type

- Enhance DAO classes with type hints, error handling, and documentation

- Rename files and update import paths for consistency

- Clean up formatting and improve class binding in SelectContent component

- Improve formatting and update styles in ColorPicker component for consistency

- Remove unnecessary class from span in Streamers component for cleaner markup

- Remove unused figure styles from StreamersCard component

- Reorganize component imports and update paths for consistency

- Update layout styles and improve component structure in Configurator, LeftSidebar, ProfileMenu, and RightSidebar

- Update layout styles and improve component structure in Configurator, LeftSidebar, ProfileMenu, and RightSidebar

- Update fullscreen handling in Configurator, LeftSidebar, and RightSidebar components

- Update fullscreen handling and improve user data fetching logic

- Improve loading state handling and update avatar display in ProfileMenu component

- Simplify layout styles and improve component structure in Configurator, LeftSidebar, RightSidebar, and Content components

- Enhance accordion functionality and improve layout in Configuration components

- Replace loading spinner with new loading icon in Overlay component

- Adjust layout structure in ProfileMenu component for improved readability

- Standardize import statements and improve formatting across multiple components

- Remove unused fullscreen reference in Configurator component

- Simplify layout structure in ConfiguratorLayout and adjust sidebar positioning

- Improve layout structure and styling in Content, LeftSidebar, and RightSidebar components

- Streamline layout structure and remove unused styles in main components

- Standardize import statements in main.css for consistency

- Adjust layout classes in Content, LeftSidebar, and RightSidebar components for improved styling

- Enhance background styling in Content component for improved visual appeal

- Enhance background styling in Content component for improved visual appeal

- Simplify title styling in main.css for better readability

- Improve layout and styling in Content, LeftSidebar, and RightSidebar components for enhanced user experience

- Adjust alignment in kbd.vue for improved layout consistency

- Add new thumbnail for 'Corrode' in Preview component

- Update API base URL to point to the beta environment

- Enhance loading state in ProfileMenu with skeleton components and add line-clamp styles

- Enhance styling in LanguageSelector and TabsList components for improved visual consistency

- Update routing logic to redirect authenticated users to configurator-home

- Reorganize configuration components and update import paths for better structure

- Simplify LeftSidebar layout and improve styling for better usability

- Update styling in Footer, Hero, and Valory components for improved consistency

- Update loading indicator with a new progress bar and simplify transition logic

- Remove unnecessary max-width from Settings component for improved layout

- Update import paths and clean up button text in multiple languages

- **web:** Beta modal

- **api:** Миграции goose, обновлённый контракт и 18 пресетов Valorant

- **web:** Перенос в app/, 18 пресетов Valorant и маршрут /studio


⚡ Performance

- Preload font and image

- Add some optimization


🆕 New

- Remove opacity for "rating"

- Temporarily disable regular expression checking for a nickname

- Delete the withdrawal of percentages to tenths

- Add color changes for text

- Add footer

- Add icon for last match pts

- Update bg.png

- Remove default value for nickname input

- Make the border-radius smaller for the gradient

- Rework main.js and add nickname validator

- Add vite for static site

- Move all executable files to src and all public files to public

- Remove region

- Transfer html overlay to js

- Add scss

- Change css to scss

- Remove overlay.css in overlay/index.html

- Add darkening and blur at the preview

- Add gradient for prewiew

- Add meta and edit multiple descriptions

- Add "loading" when loading the overlay

- **landing:** Add alert if something went wrong

- **landing:** Fix a few errors and add an insturction

- **overlay:** Remove "loading"

- Add live preview

- **landing:** Add change preview background

- **landing:** Add more preview bg

- Image optimization

- **landing:** Add an outline when hovering over the thumbnail

- **landing:** Remove MAGICX#1337 in nickname input

- Add postcss and autoprefixer

- **CI/CD:** Rm github actions

- Add compression

- Add alias in vite, base dir, rm normalize.css and add modern-normalize, update eslint, prettier, add more scripts

- Output leaderboard only for top-500

- Rm vite compression

- Redesign with vue

- Add localization for configurator

- Add overlay style change

- Add localization for select style

- Add localization for select style

- Add icon for generate button

- Add icon for reset and show configurator

- Add new and old overlay

- Add customization for old overlay

- Add lang change in html

- Remove html lang switcher

- Change favicon

- Add customization for new overlay

- Add instruction for api key

- Add generate

- Add loading state to search button and improve transitions

- Add @vueuse/router dependency and refactor code

- Add URL generation for overlay settings in Generate.vue

- Remove Atom icon component and add tooltip components

- Add overlay view and refactor overlay logic

- Add localization for sidebar generate component

- Add toggleGenerate method and refactor button click handlers

- Add minimal overlay style option

- Enhance overlay configuration with conditional rendering and style variables

- Update layout and styling for Content and Overlay components

- Refactor Overlay and Content components for improved structure and readability

- Add new overlay style option and update related configurations

- Update background color and opacity for overlay effect in Content component

- Update HTML structure and add preload attribute to images

- Enhance overlay styles with drop shadows and blur effects

- Add blur effect and drop shadows to images in NewOverlay and NewV2Overlay components

- Refactor ColorPicker and Input components for improved styling and accessibility

- Update README with new logo, features, and social media links

- Update analytics image in README

- Update font family to Geist and adjust related styles in Input and Tailwind config

- Add NotFoundView component and update router for 404 handling

- Enhance styling in App and MiniOverlay components for improved layout and hover effects

- Add win and lose color options in Configurator with translations

- Refactor layout components and integrate mesh gradient for enhanced visuals

- Update component imports and add StreamersMarquee for enhanced layout

- Update footer text and integrate LanguageSwitcher component for improved accessibility

- Update configuration

- Add glow effect toggle to overlay settings and localization

- Implement generate page and update routing for configurator

- Enhance button variants with improved shadow effects and transitions

- Shuffle streamers in StreamersMarquee.vue for dynamic display

- Configure server and preview settings in vite.config.ts

- Add start script to package.json for easier previewing

- Add start script to package.json for easier previewing

- Add Profile component and update routing in Configurator

- Enhance routing transitions and improve layout in Configurator and Generate components

- Enhance layout in Generate component with flexbox styling

- Update button size properties for consistency across components

- Add dynamic dimensions display based on overlay style in Generate component

- Add type prop to InputWithIcon and Input components for enhanced flexibility

- Implement user and API key validation with axios integration

- Add new trabslation

- Add new streamer

- Add password visibility toggle to InputWithIcon component

- Implement PatternBackground component with customizable animations and styles

- Add dynamic gradient background with transition effects and interval updates

- Update to tailwindcss v4 and reku ui

- Implement smooth gradient transition with updated interval and animation

- Improve settings UI with new components and styles

- Update scrollbar styles and refactor Content.vue

- Add drop shadow to SwitchToggle checked state

- Add new color variable and update input selection style

- Add font selection to overlay settings and components

- Update sidebar and configurator styles for consistency

- Add disabled border functionality to overlays and buttons

- Add preview component and update background images

- Remove PatternBackground component and add draggable preview

- Remove drop shadow from preview element

- Update font list and remove extra gap in Settings.vue

- Add Rajdhani font to the project

- Add Gabarito font and draggable preview overlay

- Upgrade dependencies and add preview images

- Add draggable overlay instructions and translations

- Update transitions and styles for configurator and preview

- Add TiltCard component with hover effect

- Add TiltCard component to Preview.vue

- Refactor sidebar components and update styles

- Refactor sidebar components and update routing structure

- Add button shadow, update styles and translations

- Add new settings components and refactor sidebar components

- Update sidebar titles with gradient text and refine locale strings

- Add toggle sidebar functionality and UI improvements

- Add overlay dimensions tracking and display

- Add new overlay images and update overlay selection UI

- Add reset button and update button styles

- Add keyboard shortcuts and toast notifications

- Add loading state and transition for router readiness

- Add dynamic page titles using useHead

- Add showHeader state to user store and conditionally render header

- Enable configuratorActive check for sidebar and overlay actions

- Add secondary color and improve UI consistency

- Add localization for overlays and tooltips

- Add reset button with tooltip to Configuration.vue

- Add dynamic rank stats to overlay components

- Simplify match result styling and classes

- Add player data props and remove unused progress props

- Add leaderboard API and random player selection

- Update tooltip styles and add fullscreen UI state

- Replace ICO favicon with SVG version

- Add account and MMR information fetching

- Update Riot ID validation and add match tracking features

- Add link in overlay page

- Add backend

- Add Twitch authentication flow

- Update home page layout and streamers display

- Add peak rank display to minimal overlay

- Move Preview and Generate components to left sidebar

- Add leaderboard place and peak RR to mini overlay

- Split peak rank toggle into icon and RR controls

- Add Kick and YouTube social icons and login dialog

- Update reka-ui to v2.2.1 and refactor Login component

- Add CarouselOverlay component and update overlays

- Update footer text and add route guard for configurator

- Refactor home components and update layout

- **main:** Add number flow for github star count

- Add features section

- Add hover effects and shuffle logic to UI components

- Mock user profile menu

- Add user authentication and profile fetching

- Refactor settings components and improve configuration structure

- Add overlay ID to user data and update overlay URL logic

- Improve layout and accessibility across settings components

- Add user management routes and update profile settings localization

- Update language switcher icon to globe and adjust button styling

- Simplify header layout and update language switcher button styling

- Enhance profile menu localization and improve social icons import structure

- Adjust padding in switch component for improved layout

- Add cursor pointer to settings toggle button for better UX

- Enhance 404 page and login experience with new icons and improved messaging

- Update authentication and localization for improved user experience

- Implement error handling in user store and update ProfileMenu for better user experience

- Improve localization handling and default language detection in i18n setup

- Implement dynamic layout handling and introduce new layout components

- Add Russian README, Docker ignore file, and Contributor Covenant Code of Conduct

- Update access token creation to include expiration time

- Optimize component imports by implementing async loading for Footer, OpenSource, and Streamers

- Add endpoints to set Riot ID and HDEV API key for the current user

- Refactor Profile.vue for improved code consistency and readability

- Update Riot ID input to enable/disable based on API key length

- Update import paths in Profile.vue for consistency and clarity

- Add Terms of Service page and related content components

- Update Login.vue to navigate to Terms of Service and improve link formatting

- Implement user data update functionality in backend and integrate with user validation

- Enhance overlay settings management with debounced saving and API integration

- Update styles in Content, Preview, and Settings components for improved layout and visual consistency

- Refactor layout in Configurator, Content, and LeftSidebar components for improved responsiveness and visual clarity

- Update font selection in SelectFont component and enhance font loading in index.html

- Enhance user data update and overlay retrieval with improved validation, error handling, and retry logic

- Enhance loading indication in Overlay component with animated loader and improve logging in backend

- Enhance user schema with detailed validation and improved field descriptions

- Enhance Twitch OAuth schemas with detailed validation, normalization, and expiration handling

- Enhance Overlay and User models with detailed attributes, validation, and relationships

- Update overlay_style options in SOverlay schema to include new variants

- Remove X-Requested-With header from backend request for CSRF protection

- Update README with virtual environment setup and adjust installation steps

- Add example environment configuration file

- Update environment configuration and README with new settings

- Add example backend URL to environment configuration

- Refactor Terms of Service layout with new components for header and container

- Improve layout spacing in SelectLayout component for better responsiveness

- Implement SignIn page and update header for navigation

- Enhance Content component background handling based on preview image state

- Adjust overlay dimensions in Content component to account for additional height

- Update LanguageSwitcher component to support variant prop for styling

- Add shortcuts management for user actions and enhance UI components

- Add broadcaster type to user model and update profile menu display

- Add Docker support with Dockerfile and docker-compose.yml

- Add Docker support for frontend with Dockerfile and docker-compose.yml

- Update Dockerfile to use frozen-lockfile for bun install

- Update Dockerfile to use frozen-lockfile for bun install

- Add internationalization support with new language files for multiple languages

- Refactor Kbd component for improved key display and styling

- Implement GitHub stars fetching with caching in useGitHubStars composable

- Update API base URL and enhance README with project details and Docker commands

- Update docker-compose to add restart policy and remove network mode

- Update docker-compose to change frontend port mapping from 3000 to 3005

- Update Vite configuration for Vue 3 support and build optimizations

- Update docker-compose and Vite configuration for improved HMR and build optimizations

- Remove unnecessary volume mappings from docker-compose.yml

- Simplify Vite configuration by removing redundant options and optimizing plugin usage

- Update docker-compose and Vite configuration to change port mapping from 3000 to 3005

- Add Docker networking and optimize build configs

- Update port mappings and optimize Docker configuration

- Update port mapping from 8000 to 8005 in Docker configuration

- Remove app-network configuration from Docker Compose

- Update SignIn background image path and optimize Vite build configuration

- Enhance Dockerfile and Vite configuration for production build optimization

- Update port mapping in Docker Compose and adjust chunk size warning limit in Vite configuration

- Add resource limits and reservations for services in Docker Compose and adjust Node.js memory settings in Dockerfile

- Update port exposure and application startup port in Dockerfile

- Set cookie domain and path for access token in auth.py

- Update cookie handling and CORS configuration in auth.py and main.py

- Fix cookie domain setting based on debug mode in auth.py

- Remove debug print statement in auth.py

- Update SameSite attribute for cookies in auth.py

- Update CORS middleware configuration in main.py

- Adjust server configuration for reduced concurrency and request limits

- Update SameSite attribute for cookies and adjust cookie deletion logic in auth.py

- Refactor CarouselOverlay to use static slides and simplify props handling

- Add new streamer entries and update Riot ID and HDEV API key format constraints

- Update CORS middleware to allow all origins in debug mode and remove Riot ID and HDEV API key format constraints

- Add robots.txt to manage web crawler access and specify crawl delays

- Update index.html with SEO meta tags and Open Graph properties for Valorant stream overlay

- Update index.html with SEO meta tags and Open Graph properties for Valorant stream overlay

- Enhance project structure by adding AppLayout component, updating routing, and improving ESLint and Prettier configurations

- Implement loading state and transition effects in App.vue, integrate layout components in various views

- Integrate Aptabase SDK and update dependencies in App.vue and package.json

- Add Aptabase plugin integration and initialize in main application

- Integrate Umami analytics plugin and update application configuration

- Add user identification on component mount in App.vue

- Add utils router with ping endpoint for health check

- Add Redis integration with connection management and update database import paths

- Implement Redis caching for user and overlay data access, enhancing performance and scalability

- Add Twitch API integration for streamers, including caching and response models

- Implement streamer update scheduler with logging and Redis integration

- Add sorting functionality for streamers with new API endpoints and update related components

- Add StreamersCardMock component and update StreamersMarquee to use it

- Update Content and Preview components to remove unused code and add new image option

- Implement LanguageSelector component and integrate it into ProfileMenu

- Add MotionGrid component and integrate MotionPlugin for animations

- Add custom thin scrollbar styles and apply to RightSidebar component

- Streamline configuration layout and navigation components for improved user experience

- Enhance sidebar components with improved styling and fullscreen toggle functionality

- Implement overlay data fetching and MMR updates with improved component structure

- Update navigation links with new icons and color properties for improved UI

- Implement fullscreen toggle functionality using magic keys in ConfiguratorLayout

- Add configurator home content and enhance navigation links with descriptions and statuses

- Add descriptions for overlay features in multiple languages

- Add back-to-top button and improve hero section accessibility

- Implement scroll-to-top button with visibility toggle based on scroll position

- Extract skeleton card into separate component

- Add Counter-Strike and Fortnite overlays with corresponding icons and descriptions

- Add crosshairs and settings links with descriptions and icons to navigation

- Include additional links from CONFIGURATOR_NAV_DATA for enhanced feature navigation

- Add 'digisaka' to the list of streamers

- Refactor color picker and input components

- Update hero section

- Add not supported page and router middleware

- Refactor configurator structure and add Spotify overlay

- Implement sidebar visibility toggle for left and right sidebars

- Add logout option to profile menu

- Enhance NavigationLink component with improved icon sizing and styling

- Replace logout button with ChevronsUpDown icon in ProfileMenu

- Add full social icon variants and update SignIn page styling

- Refactor streamers section and add vertical marquee

- Add FeaturesCardBadge component and show user welcome message

- Add GetStarted section to home page with interactive button

- Add Caddyfile.dev and update dev scripts for local development

- Add planned status for feature cards and navigation links

- Update configuration home page

- Add codegen and scripts with codegen

- Add mock spotify settings tab

- If there is no coverurl, output a disco icon.

- Update bun.lock

- Better monorep

- Back to old dockerfile

- Add configuration for spotify

- Add turborepo and refactoring project

- Change vue-i18n package and add i18n types

- **turbo:** Add lint task

- **lint:** Add eslint disable for env.d and i18n

- **ref:** Add prettier ignore for openapi

- **codegen:** Add codegen for henrik api

- **backend:** Add scalar docs

- **backend:** Add scheme for users/me router

- **turbo:** Add format in tasks

- **frontend:** Add modal component and settings modal

- **web:** Update footer

- **web:** Rework footer and header

- **web:** Add preload link preview and update footer

- **web:** Update header, footer and language switcher comp

- **web:** Rm all white drop-shadow

- **web:** Update link preview comp

- **web:** Adaptive for mobile

- **web:** Optimization

- **docker:** Update port for web

- **docker:** Update docker ports again

- **docker:** Update ports again x2

- **docker:** Update ports again x3

- **docker:** Update ports again x4

- **docker:** Update port for backend

- Use bun monorep instead turborepo

- Add docker-compose.dev.yml

- **api:** Update packages

- Valory.su instead beta.valory.su

- **web:** Add beta notification in configurator

- **web:** Add header hiding when scrolling down

- **web:** Rybbit instead umami

- **web:** Авторизованное состояние в header лендинга

- **api:** Overlay_type — категория оверлея в схеме и ручках

- **web:** Клиентский пайплайн данных оверлея с сессионным подсчётом

- **overlays:** Add Geist Mono and Inter Tight to selector, Google Fonts URL and allowlist

- **api:** Новые настройки оверлея, локализация и пресеты delta_split/act_triangle

- **web:** Пул случайных игроков из Premier и превью истории матчей

- **web:** Локализация оверлеев, утилиты, ассеты и новые поля в сторе

- **web:** Обновление оверлеев, конфигуратора и живых превью пресетов

- **web:** Add preview presets, scenario mocks, and persisted settings

- **web:** Redesign studio preview stage, toolbar, and fullscreen mode

- **api:** Add stage 2 presets, auto accent, event settings, and multiple overlays

- **web:** Add themes, contrast check, share codes, role icons, and PNG export utils

- **web:** Add new presets, event popups, overlay manager, and redesigned Generate tab


🐛 Fixes

- Fix for github page

- Fix for github page

- Update information

- Remove opacity for "rating"

- Win/lose proccent

- Win rate

- Footer position after submit

- Color for "last match" text

- Favicon

- Favicon

- Winrate percent

- Last match id

- Win/lose

- **landing:** Triggered by enter

- Update key and query routers

- Errors that prevented it from working correctly

- "null" if nickname, tag and api key not in local storage

- Win/lose double plus and optimize

- Show success message in toast

- Change border radius for color picker trigger

- Localization and generate button

- Max-height for sidebar content

- Title

- Import statements and format button click handlers

- Standardize quotation marks in vite.config.ts for consistency

- Update style v2 naming in English and Russian localization files

- Remove conditional rendering for configurator button in Settings.vue

- Adjust button styles and spacing in Settings.vue

- Increase footer gap and enhance button shadow effect in index.ts

- Remove unnecessary blur effect from color picker input

- Adjust layout width in Home.vue and StreamersMarquee.vue for better responsiveness

- Update URL generation to use window.location.origin for consistency

- Update font links in index.html to include Russo One

- Simplify fade transition effects in Configurator component

- Update .gitignore to exclude specific VSCode settings files

- Update import paths and router navigation for consistency

- Adjust layout and spacing in Header component for improved design

- Update build configuration in vite.config.ts for improved chunking

- Enhance data validation in Profile component by adding API key check

- Correct indentation in English locale JSON file

- Reset PUUID value when Riot ID format is invalid or account data is missing

- Change transition class for password visibility toggle for smoother effect

- Styles for toast

- Update button styles in Footer and LanguageSwitcher components

- Add w-full class to MiniOverlay container

- Incorrect image path in Hero component

- Umami link

- Correct syntax error in HTTPException detail message

- Correct button rendering logic in ProfileMenu component

- Update button rendering logic in ProfileMenu to handle loading and error states

- Refactor button rendering logic in ProfileMenu to improve loading and error state handling

- Remove Aptabase integration and clean up related configurations

- Correct syntax for VueUmamiPlugin usage in main.ts

- Update favicon link to use ICO format for better compatibility

- Simplify button rendering logic based on authentication state in LoginOrConfigurator.vue

- Add title attribute to Valory status badge and improve background image rendering in Hero component

- Preload rank preview image for improved loading performance

- Remove preload link for rank preview image to streamline HTML structure

- Refactor localization files and update import paths for i18n module

- Refactor API import paths to use services directory for better organization

- Optimize Marquee component for better performance and readability

- Update import paths to use 'app.db' for better organization

- Pearl.webp

- Enhance hover effect on FeaturesAvatar component for better user interaction

- Add cursor pointer to FeaturesCard for better user interaction

- Adjust icon sizes and margins in Hero component for better alignment

- Update feature descriptions for clarity and consistency in multiple languages

- Remove unsupported locales from AVAILABLE_LOCALES array

- Switch toggles in configuration page

- Text color

- Button color for panel

- Add 'planned' option to status prop in FeaturesCard

- Add missing packages

- Tsconfig

- V2

- Backend

- For prod and local

- **i18n:** Auto-detect language

- **configurator:** Hide scroll

- **web:** Footer social icons

- **web:** Rm unused const and add z-100 in header

- **web/configurator:** Avatar in sidebar

- Port mapping

- Favicon.ico

- Docker ports

- Urls

- Alembic models :c

- **web:** Stats display

- **api:** Выравниваем контракт httpapi с прежним Python-бэкендом

- **api:** Cookie-Path и схема redirect после Twitch-логина

- **web:** Относительный импорт resolveLocale в overlayI18n

- **web:** Use relative import for valorantOverlayDefaults in overlayShareCode


📚 Documentation

- Add README.md

- Update README.md

- Update README.md

- Update README.md

- Update README.md

- Update README.md

- Update README.md

- Update README.md

- Update README.md

- Update README.md

- Update README.md

- Update readme

- Update logo for readme

- Require English commit messages in AGENTS.md

- Translate AGENTS.md to English and add local skills

- Switch README badges to shieldcn.dev and add ES/DE translations

- Style shieldcn.dev badges with outline xs geist and dark/light modes


🔧 Maintenance

- Add linter and build for node

- **actions:** Update

- Add set-interval-async

- Delete package-lock.json

- **meta:** Remove edge rounding in meta preview

- **landing:** Remove "Valorant" in overlay title

- **overlay:** Add an error handler for data validation

- **actions:** Rename

- **meta:** Redo the preview

- **landing:** Overlays to overlay in title

- **vite:** Add __dirname

- **vite:** Add clearScreen false

- **landing:** Add more keywords

- Add key.html

- "nickname" and "tag" in local storage replace with "riotId"

- Add pnpm-lock.yaml to gitignore

- Fix leaderboard

- Change made year

- Add umami

- Add umami

- Change text size for reset and show button

- Rm unused components

- Change border radius

- Return to old border radius

- Add type i18n for i18n.ts

- Search icon move left

- Ring white/10 for select trigger

- Font-bold for instruction

- Off switch for background gradient for new style

- Rm umami (add after release)

- Rm cn for classes in old overlay

- Rm cn for classes in old overlay

- Rm cn for classes in old overlay

- Remove unused icon components and replace with lucide-vue-next icons

- Add transition keys to Sidebar component elements

- Update default color for overlay

- Simplify build script to use Vite directly

- Update Toaster component styles for improved visibility

- Remove unused grid image and related preload link from index.html

- Add drop shadow to preview container for improved visibility

- Increase gradient update interval from 10s to 30s for performance optimization

- Update gradient refresh interval to 30 seconds for improved performance

- Add localization for SwitchToggle component

- Add check icon to selected preview image in sidebar

- Remove meshgrad dependency and related code

- Update Configuration.vue and locale files for better i18n support

- Remove StreamersMarquee from home page

- Update Russian translation for "minimal"

- Add pointer-events-none class to images in TiltCard components

- Add font-medium class to winrate span in NewV2Overlay

- Add Oxanium font to project

- Add pointer cursor to settings reset button and change favicon

- Add translation keys for tooltip text

- Update UI styling and border treatments

- Add Umami analytics and fix preview domain

- Replace preload with fetchpriority on rank images

- Adjust header height and fix responsive layout

- Add arrow icons to indicate ELO point changes

- Add documentation to API client configuration

- Move user data fetch to Overlay component

- Move frontend files to dedicated directory

- Add Configurator button icon and adjust Twitch size

- Update peak tier ID to support string & number types

- Add right padding to non-fullscreen content container

- Update styles for carousel container

- Add text color props to CarouselOverlay slides

- Add Login component and remove unused border styling

- Update Features section layout and add subtitles

- Disable features component in home page

- **i18n:** Remove newline from profile description in localization files for clarity

- **i18n:** Sort

- Update signin image

- Add margin top for features card section

- Remove border classes from Skeleton components

- Update configurator home title and translations

- Update TypeScript config paths and baseUrl settings

- Update header "beta" badge to "dev"

- Conditionally load Umami analytics script in production

- Update TypeScript compiler options for stricter checks

- Update home previews and tabs, remove unused images

- Move overlay images to valorant/overlay_previews folder

- Move signin.webp to auth folder and update SignIn.vue references

- Refactor component imports to use shared icons and features structure

- Remove shortcuts tab from Settings.vue and clean up imports

- Refactor Settings.vue to use dynamic tabs and improve i18n integration and remove shortcuts

- Update favicon

- Use router.resolve and anchor tags for navigation buttons

- Update Get Started section text and background colors

- Change style FeaturesCard

- Add gradient for streamers skeleton

- **deps:** Bump starlette from 0.46.2 to 0.47.2 in /apps/backend

- **deps:** Bump aiohttp from 3.11.18 to 3.12.14 in /apps/backend

- **frontend/api:** Update openapi.ts

- **ui:** Change shortcut key for login

- **frontend:** Add cursor pointer to dropdown menu item

- Gitignore

- **web:** Change items alight

- **web:** Change valory logo size

- **web:** Change z index for dropdown content

- **web:** Change antialiased

- Update volumes

- Rm comments in web/dockerfile, update package

- **web:** Add VALORY text in footer and update Valory logo component

- **web:** Add discord link in hero

- **web:** Hide all tabs except valorant and move title to tab list

- **web:** Change hero height in header

- **web:** Update dashboard locale for ru

- **web:** Add number flow in stats

- **web:** Add mobile adaptation for stats

- **caddy:** Удаляем dev-прокси на Caddy

- Обновление docker-compose, зависимостей и конфигов

- **web:** Обновить сгенерированный тип backend-openapi.ts

- Add automated release notes and changelog workflow


🧪 Tests

- **api:** Тесты валидации и round-trip новых настроек оверлея

- **web:** Юнит-тесты capsuleColor, overlayI18n и пресетов

- **api:** Учитывать /api/utils/ready в TestOpenAPIAndDocs

- **web:** Add unit tests for valorantPreview helpers and scenarios

- **api:** Cover stage 2 settings, multi-overlay CRUD, and OpenAPI routes

- **web:** Add tests for contrast, share codes, roles, themes, and overlay i18n


