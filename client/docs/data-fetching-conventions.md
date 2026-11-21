# Data Fetching Conventions

The client is a single-page app. The browser calls Express directly at `/api/<VITE_API_VERSION>/...` on the app's own origin: nginx proxies `/api/` in production and the Vite dev server proxies it in development.

## Service Files

- One endpoint per file in `src/features/<feature>/services/`, named `<verb>-<resource>.ts` and exporting `<verbResource>()`. Examples: `get-booking-details.ts` exports `getBookingDetails`, `cancel-booking.ts` exports `cancelBooking`.
- Each file holds the endpoint's zod response schema, the ky call through `apiClient` from `@/lib/api-client`, and the types other code needs (`z.infer` of the schema). Export a type only when something uses it.
- Parse every JSON response with its schema before returning it. An endpoint that answers `204 No Content`, or whose body the UI does not use, does not call `.json()`.
- Keep timestamps as the strings the API sends (`z.string()`). Convert to `Date` only where the UI needs one, with an explicit transform; never use `z.coerce.date()`, because it turns `null` into 1970.
- Read functions take `signal?: AbortSignal` last and pass it to ky, so TanStack Query can cancel them.
- Inputs are plain typed arguments. Forms and route search schemas validate before the call, and Express validates again; services do not re-parse inputs.
- Wrap a request in `nullIfNotFound` (from `@/lib/api-error`) when a 404 is a normal "not found" state, and skip parsing when it returns `null`.
- Response sub-schemas shared by several endpoints of one feature live in that feature's schema folder (for example `bookings/schemas/booking-api.schema.ts`), not in `services/`.
- Endpoints under `/api/<version>/auth/*` live in `features/auth/services/`, even when another feature's hook calls them.

## Query Factory

- Each feature's `services/` folder has exactly one query factory, `<feature>.queries.ts`, and nothing else besides endpoint files and their tests.
- The factory builds every `queryOptions` for the feature's read endpoints: `queryFn: ({ signal }) => getX(args, signal)`.
- Mutations are not part of the factory. Hooks call the service function directly: `useMutation({ mutationFn: cancelBooking })`. Shared mutation keys, when another component observes a mutation, live in the feature's `constants/`.
- Admin has a single `admin.queries.ts` that nests `adminQueries.rooms`, `adminQueries.users` and `adminQueries.bookings`.

## Errors and Session

- `apiClient` turns HTTP failures into `ApiError` (`message`, `statusCode`, `response`): 4xx keeps the API's `{ message }`, 5xx and network failures use `SERVICE_UNAVAILABLE_MESSAGE` with a retryable status. Cancelled requests pass through unchanged.
- A query that fails with 401 ends the session: `endSession` in `@/lib/session` cancels queries, marks the session `null`, navigates to `/login`, and drops the rest of the cache. Mutations are excluded so a wrong password shows as a form error.
- Route guards (`requireAuthenticatedUser`, `requireAdminUser`, `redirectAuthenticatedUser`) read `authQueries.session()` through the router context's `queryClient`. After signing in or registering, remove that query before navigating.
