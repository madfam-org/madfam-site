/**
 * Runs `task` every `intervalMs` in this server process. A run never overlaps
 * the previous one, a failed run does not stop the next, and the timer does not
 * keep the process alive. Every pod runs its own: tasks claim their rows.
 */
export function runEvery(intervalMs: number, task: () => Promise<unknown>): void {
  let running = false;
  const timer = setInterval(() => {
    if (running) return;
    running = true;
    void task()
      .catch(() => undefined)
      .finally(() => {
        running = false;
      });
  }, intervalMs);
  timer.unref?.();
}
