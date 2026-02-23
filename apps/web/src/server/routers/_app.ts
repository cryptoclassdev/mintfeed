import { router } from '../trpc';
import { newsRouter } from './news';

export const appRouter = router({
  news: newsRouter,
});

export type AppRouter = typeof appRouter;
