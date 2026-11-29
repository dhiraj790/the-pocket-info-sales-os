import { startMcpServer } from './core.mjs';

startMcpServer().catch((err) => {
  console.error('[mcp-server] fatal error:', err);
  process.exit(1);
});
