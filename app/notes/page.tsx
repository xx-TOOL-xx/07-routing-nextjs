import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { fetchNotes } from "@/lib/api";
import { NOTES_PER_PAGE } from "@/lib/constants";
import NotesClient from "./Notes.client";

// The list changes with every created or deleted note: render on each request.
export const dynamic = "force-dynamic";

export default async function Notes() {
  const queryClient = new QueryClient();

  // The same key and parameters as the first client query: page 1, no search.
  await queryClient.prefetchQuery({
    queryKey: ["notes", 1, ""],
    queryFn: () => fetchNotes({ page: 1, perPage: NOTES_PER_PAGE, search: "" }),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <NotesClient />
    </HydrationBoundary>
  );
}
