export interface Env {
  HEALTH_CHECK_URL: string;
}

export default {
  async scheduled(
    _controller: ScheduledController,
    env: Env,
    _ctx: ExecutionContext,
  ): Promise<void> {
    const url = env.HEALTH_CHECK_URL?.trim();
    if (!url) {
      throw new Error('HEALTH_CHECK_URL environment variable is not configured.');
    }

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent': 'postgres-keepalive-worker',
      },
    });

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      const detail = body ? ` - ${body.slice(0, 200)}` : '';
      console.error(
        `Keepalive check failed: ${response.status} ${response.statusText}${detail}`,
      );
      throw new Error(
        `Health check returned HTTP ${response.status} ${response.statusText}`,
      );
    }

    console.log(`Keepalive check succeeded: ${response.status} ${response.statusText}`);
  },
};
