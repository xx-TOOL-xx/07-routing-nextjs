# 06-notehub-nextjs

Homework 6 for the "React and client-side SPA architecture" course: the NoteHub
notes app from homework 5, moved to Next.js (App Router). It now has several
pages, renders the notes list and the note details on the server and keeps the
interactive parts (search, pagination, creating and deleting notes) on the
client.

Live demo: VERCEL_URL

## Stack

- Next.js 16 (App Router), React 19, TypeScript
- TanStack Query: prefetch on the server, cache hydration on the client,
  mutations with cache invalidation
- `axios` for the NoteHub API, Formik + Yup for the note form, `use-debounce`,
  `react-paginate`, `react-hot-toast`
- CSS Modules and `modern-normalize`; ESLint and Prettier

## Running locally

The app needs a personal NoteHub token, which you can create in the backend
documentation: https://notehub-public.goit.study/api/docs

```bash
npm install
cp .env.example .env.local   # then put your token into NEXT_PUBLIC_NOTEHUB_TOKEN
npm run dev
```

Other scripts: `npm run build`, `npm start`, `npm run lint`, `npm run format`.

The token is read from `process.env.NEXT_PUBLIC_NOTEHUB_TOKEN`. Next.js inlines
`NEXT_PUBLIC_` variables into the bundle at build time, so on Vercel it is set
as a project environment variable before deploying.

## Routes

| Route         | Rendering                             | Content                                        |
| ------------- | ------------------------------------- | ---------------------------------------------- |
| `/`           | static                                | what NoteHub is                                |
| `/notes`      | server, on every request, then client | the notes list with search, pagination, create |
| `/notes/[id]` | server, on demand, then client        | the details of one note                        |

`Header` (links to Home and Notes) and `Footer` (developer contacts) are part
of the root layout, so every page has them. `TanStackProvider` wraps the whole
app in a `QueryClientProvider`.

### `/notes`

`app/notes/page.tsx` is a Server Component. It creates a `QueryClient`,
prefetches the first page of notes under the same key the client uses
(`["notes", 1, ""]`) and passes the dehydrated cache to `HydrationBoundary`.
`Notes.client.tsx` then reads that cache with `useQuery`, so the first page
arrives in the server HTML and needs no extra request. Search (debounced),
pagination, the "Create note +" modal and deleting work on the client as in
homework 5. The route is forced to be dynamic, because the list changes with
every created or deleted note.

### `/notes/[id]`

`app/notes/[id]/page.tsx` awaits the route `params`, prefetches the note with
`fetchNoteById` and hydrates it. `NoteDetails.client.tsx` takes the `id` with
`useParams()` and renders the note, or "Loading, please wait..." /
"Something went wrong." A missing note (4xx) is not retried. Dates are printed
in UTC, so the server and the browser render the same text.

### Loading and errors

- `app/loading.tsx` shows "Loading, please wait..." for every route.
- `app/notes/error.tsx`: "Could not fetch the list of notes." with the error
  message. The list query uses `throwOnError`, so a failed client request
  also lands here.
- `app/notes/[id]/error.tsx`: "Could not fetch note details." with the error
  message.

## Structure

```
app/
├── layout.tsx, page.tsx, loading.tsx, globals.css, Home.module.css
└── notes/
    ├── page.tsx, Notes.client.tsx, error.tsx, NotesPage.module.css
    ├── NoteDetails.client.tsx, NoteDetails.module.css
    └── [id]/page.tsx, [id]/error.tsx
components/   Header, Footer, TanStackProvider, NoteList, NoteForm, Modal,
              Pagination, SearchBox (each in its own folder with a CSS module)
lib/          api.ts (fetchNotes, fetchNoteById, createNote, deleteNote),
              constants.ts, formatDate.ts
types/        note.ts (Note, NoteTag, NewNote)
```

The styles come from the course's
[react-notehub-styles](https://github.com/goitacademy/react-notehub-styles)
repository (branch `hw-06`).
