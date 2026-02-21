import { trpc } from '../lib/trpc';

export function useFeed() {
  const query = trpc.news.feed.useInfiniteQuery(
    { limit: 10 },
    {
      getNextPageParam: (lastPage) =>
        lastPage.hasMore ? lastPage.nextCursor : undefined,
    }
  );

  const items = query.data?.pages.flatMap((page) => page.items) ?? [];

  return {
    items,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    fetchNextPage: query.fetchNextPage,
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    refetch: query.refetch,
  };
}

export function useFeedByCategory(category: string) {
  return trpc.news.byCategory.useQuery({ category });
}
