# Secure Storage — Auth & Products (React Native)

React Native (Expo) app with DummyJSON auth: login, registration, secure token storage, automatic token refresh, and a protected products list with pagination.

![App demo](assets/demo.gif)

## Setup

```bash
npm install
```

- **iOS**: `npx expo run:ios` (or `npm run ios` then press `i` in the terminal). For a development build with native modules, run `npx expo prebuild` then `cd ios && pod install`.
- **Android**: `npx expo run:android` (or `npm run android`).

Test login: **username** `emilys`, **password** `emilyspass`.

## Architecture

- **API layer** (`src/api/`): Axios client with Bearer injection and a single 401 → refresh → retry flow. Refresh uses a dedicated HTTP client (no interceptors) to avoid loops. Only one refresh runs at a time; concurrent 401s wait on the same promise.
- **Auth state** (`src/store/authStore.ts`): Zustand store. Tokens and user live in memory; tokens are persisted with `expo-secure-store` (Keychain / EncryptedSharedPreferences). On app start we hydrate from secure storage and optionally validate with `/auth/me`; on failure we clear and show login.
- **Navigation** (`src/navigation/`): Root navigator switches between Auth stack (Login, Register) and App stack (Products) based on `user`. No business logic in screens beyond calling the store and showing loading/error.
- **Screens**: Login, Register, Products. Products: initial skeleton, paginated list (limit/skip), pull-to-refresh, error state with retry, infinite scroll.

## State management: Zustand

Zustand is used for auth (and could be extended for products/cache) because:

- Minimal API and no boilerplate; selectors avoid unnecessary re-renders.
- Works well with async and with modules that need to read state outside React (e.g. API client callbacks for token and logout).
- No provider wrapping; the API client is configured once at startup with getters that read from the store.

Alternatives considered: Context (would require wrapping and more code for the same behavior), Redux (heavier for this scope), Jotai (similar benefits; Zustand was chosen for simplicity and the need to call `getState()` from the interceptor).

## Tradeoffs and limitations

- **Expo**: Easiest way to get secure storage and a single codebase for iOS/Android. Ejection or prebuild is required for custom native code (e.g. some keychain tweaks).
- **Token refresh**: Proactive refresh runs 2 minutes before access token expiry (JWT `exp` is decoded; a timer schedules refresh). If that refresh fails, the user is logged out. Reactive refresh on 401 remains as a fallback.
- **Registration**: DummyJSON does not persist new users; the app treats a successful `POST /user/add` as success and then logs in with the same credentials so the flow is consistent.
- **Products**: Fetched from API with pagination; last response is cached (AsyncStorage) for offline display.
- **Biometric re-auth**: After the app is in the background for more than 2 minutes, Face ID / Touch ID (or device passcode) is required before showing protected screens. Implemented in `src/biometric/`. Requires a development build; not supported in Expo Go.
- **Offline cache**: The last products list is cached (AsyncStorage). When the device is offline or a request fails due to network, the app loads from cache and shows an offline banner. Network status uses `expo-network` (`getNetworkStateAsync` and `addNetworkStateListener`). See `src/cache/`, `src/network/`, and `OfflineBanner` in ProductsScreen.

## Network inspection (DevTools "multiple hosts" message)

In **Expo Go**, React Native DevTools may show: *"Network inspection is unavailable … multiple React Native hosts"* ([discussion #954](https://github.com/react-native-community/discussions-and-proposals/discussions/954)). Expo Go's shell counts as one host and your app as another, so the Network tab is disabled.

**Option A — Development build (single host, Network tab may work):**

```bash
npx expo run:ios
```

This builds and runs the app in the simulator **without** Expo Go. DevTools often sees a single host and can enable the Network tab. Use `npx expo start` afterward and connect from the dev client.

**Option B — Proxy (works in any setup):**

Use [Proxyman](https://proxyman.io/) or [Charles](https://www.charlesproxy.com/): install the app, install its SSL certificate for the iOS Simulator, then capture traffic. All requests (including to `dummyjson.com`) appear there regardless of DevTools.

## Testing

Unit tests for the token refresh flow live next to the source:

- **`src/store/__tests__/auth.refresh.test.ts`** — Proactive refresh: `getRefreshDelayMs`, timer scheduling/clearing, callback on success/failure/missing refresh token.
- **`src/store/__tests__/auth.session.test.ts`** — Secure storage: get/set/clear tokens (mocked `expo-secure-store`).
- **`src/store/__tests__/authStore.test.ts`** — Store: `setTokens`, `logout`, `hydrate` (with/without stored tokens, `auth/me` failure), `login`.
- **`src/api/__tests__/auth.test.ts`** — `authApi.refreshToken`: success (persist + return token), failure (null + no callback).

Run: `npm run test` or `npm run test:watch`. Jest preset: `jest-expo`; `testEnvironment: node` for these tests.

## Known limitations

- DummyJSON does not persist newly registered users, so the registration flow simulates login using the returned payload.
- Like and bookmark state is in-memory only (no persistence).
- Token refresh is proactive (scheduled before expiry) and reactive (on 401).

## Total time spent

About 5–6 hours, considering that extra features not required in the task were added.

**Extra / bonus work:**

- **Biometric re-authentication** — Face ID / Touch ID (or passcode) after app is backgrounded >2 minutes (bonus).
- **Offline support** — Cache last products list and show an offline banner when the device is offline (bonus).
- **Like / bookmark** — In-memory like and bookmark with optimistic-style UI (bonus).
- **Unit tests** — Auth store, session (secure storage), token refresh flow, and auth API (bonus).
- **Settings screen** — Test actions to invalidate access token, invalidate refresh token, and simulate access token expiry (not in task).
- **Light/dark theme** — Theming with system-aware light/dark mode (task did not require polished UI).
- **Demo GIF** — App demo in README.

## Assumptions

- DummyJSON is used as the backend; auth and products APIs are as documented.
- Biometric re-auth is required only after 2+ minutes in background.
- Like/bookmark are in-memory for the scope of this project.

## Improvements I would implement

- Persist like and bookmark state (e.g. AsyncStorage or secure store).
- Add E2E tests (e.g. Detox or Maestro) for login and products flow.
- Add error boundaries and optional crash reporting.
