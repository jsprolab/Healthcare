// A minimal in-process semaphore. Used to cap how many concurrent DB queries
// a single build/runtime process can issue at once, regardless of how many
// async tasks are scheduled in parallel around it.
export function createConcurrencyLimiter(maxConcurrent: number) {
  let active = 0;
  const queue: (() => void)[] = [];

  return async function withLimit<T>(fn: () => Promise<T>): Promise<T> {
    if (active >= maxConcurrent) {
      await new Promise<void>((resolve) => queue.push(resolve));
    }
    active++;
    try {
      return await fn();
    } finally {
      active--;
      queue.shift()?.();
    }
  };
}
