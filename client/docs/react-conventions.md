# React Conventions

- This project uses React 19.
- Skip `useMemo`, `useCallback`, and `memo`; React Compiler handles memoization.
- For filter, sort, search, and pagination state, use URL search params (e.g. TanStack Router `useSearch`) instead of `useState`.
- Shared client state lives in xstate v5 state machines built with `setup({ ... }).createMachine(...)`. Do not use `@xstate/store` or zustand.
- Keep each machine in a React-free `*.machine.ts` file with unit tests, and expose it through `createActorContext` from `@xstate/react` in a separate `*.context.ts` file. Mount the context's `Provider` where the state is scoped.
- Read state with the context's `useSelector`. Return primitives or existing references and derive everything else during render; use `shallowEqual` from `@xstate/react` only when a selector must return a new object or array. Read context fields inline; export a selector from the machine file when it matches states or derives a value and more than one component uses it.
- Send events with `useActorRef().send(...)`. Components that only send events should not select state.
- Actor context hooks throw outside their `Provider`, so no extra guard is needed. Keep ordinary conditional rendering for valid empty states, such as a closed dialog with no selected booking.
