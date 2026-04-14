export interface RateLimiter {
  check(ip: string): string | null;
  track(ip: string): void;
  release(ip: string): void;
}

export class InMemoryRateLimiter implements RateLimiter {
  private activeRequests = new Map<string, number>();
  private requestCounts = new Map<string, { count: number; resetAt: number }>();

  constructor(
    private maxConcurrent = 3,
    private maxPerMinute = 10,
  ) {}

  check(ip: string): string | null {
    const concurrent = this.activeRequests.get(ip) ?? 0;
    if (concurrent >= this.maxConcurrent) {
      return "Too many concurrent requests. Please wait.";
    }

    const now = Date.now();
    const entry = this.requestCounts.get(ip);
    if (entry && entry.resetAt > now && entry.count >= this.maxPerMinute) {
      return "Rate limit exceeded. Try again in a minute.";
    }

    return null;
  }

  track(ip: string): void {
    this.activeRequests.set(ip, (this.activeRequests.get(ip) ?? 0) + 1);

    const now = Date.now();
    const entry = this.requestCounts.get(ip);
    if (!entry || entry.resetAt <= now) {
      this.requestCounts.set(ip, { count: 1, resetAt: now + 60000 });
    } else {
      entry.count++;
    }
  }

  release(ip: string): void {
    const current = this.activeRequests.get(ip) ?? 1;
    if (current <= 1) {
      this.activeRequests.delete(ip);
    } else {
      this.activeRequests.set(ip, current - 1);
    }
  }
}
