# Frontend Guidelines

Anyone working on the frontend **must know and use** the tools below.

## Tailwind CSS
Use it for all styling.
- Style elements with Tailwind utility classes.
- Avoid custom CSS files and inline styles unless there is no reasonable alternative.
- Use the responsive prefixes (`sm:`, `md:`, `lg:`) to make layouts work on all screen sizes.

## shadcn/ui
Use it for UI components.
- Check whether shadcn/ui has a component before building your own.
- Add components with `npx shadcn@latest add <component-name>`.
- Import them from `@/components/ui` and customise them with Tailwind classes.

## Axios
Use it for all backend requests, **only through the API helper at `src/config/api.ts`**.
- Import the helper wherever you need to call the backend.
- Do not import `axios` directly to make requests, and do not use `fetch`.
- Keep shared settings (base URL, headers, auth token, interceptors) in the helper.

## TanStack Query
Use it to manage data from the backend.
- Use `useQuery` to read data and `useMutation` to create, update or delete it.
- Call the API helper inside your query and mutation functions.
- Give each query a clear, unique query key.
- After a successful mutation, invalidate the related queries so the UI stays up to date.
- Use the built-in loading and error states. Do not fetch data inside `useEffect`.

## react-hot-toast
Use it for toast notifications.
- Use `toast.success()` and `toast.error()` to report the result of an action.
- Use `toast.promise()` to show loading, success and error messages for one request.
- Do not use `alert()`.