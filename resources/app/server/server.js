const fs = require('fs');
const fsp = require('fs/promises');
const http = require('http');
const os = require('os');
const path = require('path');

const dir = path.join(__dirname);

process.env.NODE_ENV = 'production';
process.chdir(__dirname);

const currentPort = parseInt(process.env.PORT, 10) || 3000;
const hostname = process.env.HOSTNAME || '0.0.0.0';

let keepAliveTimeout = parseInt(process.env.KEEP_ALIVE_TIMEOUT, 10);
const nextConfig = {"distDir":"./.next-salesos","cacheComponents":false,"htmlLimitedBots":"[\\w-]+-Google|Google-[\\w-]+|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight","assetPrefix":"","output":"standalone","trailingSlash":false,"images":{"deviceSizes":[640,750,828,1080,1200,1920,2048,3840],"imageSizes":[32,48,64,96,128,256,384],"path":"/_next/image","loader":"default","loaderFile":"","domains":[],"disableStaticImages":false,"minimumCacheTTL":14400,"formats":["image/webp"],"maximumRedirects":3,"dangerouslyAllowLocalIP":false,"dangerouslyAllowSVG":false,"contentSecurityPolicy":"script-src 'none'; frame-src 'none'; sandbox;","contentDispositionType":"attachment","localPatterns":[{"pathname":"**","search":""}],"remotePatterns":[],"qualities":[75],"unoptimized":false},"reactMaxHeadersLength":6000,"cacheLife":{"default":{"stale":300,"revalidate":900,"expire":4294967294},"seconds":{"stale":30,"revalidate":1,"expire":60},"minutes":{"stale":300,"revalidate":60,"expire":3600},"hours":{"stale":300,"revalidate":3600,"expire":86400},"days":{"stale":300,"revalidate":86400,"expire":604800},"weeks":{"stale":300,"revalidate":604800,"expire":2592000},"max":{"stale":300,"revalidate":2592000,"expire":31536000}},"basePath":"","expireTime":31536000,"generateEtags":true,"poweredByHeader":true,"cacheHandlers":{},"cacheMaxMemorySize":52428800,"compress":true,"i18n":null,"httpAgentOptions":{"keepAlive":true},"pageExtensions":["tsx","ts","jsx","js"],"useFileSystemPublicRoutes":true,"experimental":{"ppr":false,"staleTimes":{"dynamic":0,"static":300},"dynamicOnHover":false,"inlineCss":false,"authInterrupts":false,"fetchCacheKeyPrefix":"","isrFlushToDisk":true,"optimizeCss":false,"nextScriptWorkers":false,"disableOptimizedLoading":false,"largePageDataBytes":128000,"serverComponentsHmrCache":true,"caseSensitiveRoutes":false,"validateRSCRequestHeaders":false,"useSkewCookie":false,"preloadEntriesOnStart":true,"hideLogsAfterAbort":false,"removeUncaughtErrorAndRejectionListeners":false,"imgOptConcurrency":null,"imgOptMaxInputPixels":268402689,"imgOptSequentialRead":null,"imgOptSkipMetadata":null,"imgOptTimeoutInSeconds":7,"proxyClientMaxBodySize":10485760,"trustHostHeader":false,"isExperimentalCompile":false}};

process.env.__NEXT_PRIVATE_STANDALONE_CONFIG = JSON.stringify(nextConfig);

// Share one PrismaClient instance across server routes so database restore
// can cleanly disconnect and release the Windows SQLite file lock before swap.
const { PrismaClient } = require('@prisma/client');
if (!globalThis.prisma) {
  globalThis.prisma = new PrismaClient({ log: ['query'] });
}

require('next');
const { getRequestHandlers } = require('next/dist/server/lib/start-server');

if (
  Number.isNaN(keepAliveTimeout) ||
  !Number.isFinite(keepAliveTimeout) ||
  keepAliveTimeout < 0
) {
  keepAliveTimeout = undefined;
}

const MAX_BODY_BYTES = 64 * 1024 * 1024; // 64 MB cap for backup restore payloads
const SQLITE_HEADER = 'SQLite format 3';

function sendJson(res, status, body) {
  const json = JSON.stringify(body);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(json);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error('Request payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf-8');
        resolve(raw ? JSON.parse(raw) : null);
      } catch {
        resolve(null);
      }
    });
    req.on('error', reject);
  });
}

function resolveDatabasePath() {
  const raw = (process.env.DATABASE_URL || '').replace(/^file:/, '');
  if (!raw) return '';
  return path.isAbsolute(raw) ? raw : path.resolve(process.cwd(), raw);
}

function hasValidZaiConfig() {
  const candidates = [
    path.join(process.cwd(), '.z-ai-config'),
    path.join(os.homedir(), '.z-ai-config'),
    '/etc/.z-ai-config',
  ];
  for (const fp of candidates) {
    try {
      if (!fs.existsSync(fp)) continue;
      const cfg = JSON.parse(fs.readFileSync(fp, 'utf-8'));
      if (cfg && cfg.baseUrl && cfg.apiKey) return true;
    } catch {
      // Ignore unreadable or malformed config files
    }
  }
  return false;
}

function formatCurrencyMinor(minor, currency) {
  const value = (Number(minor || 0) / 100).toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  switch (currency) {
    case 'USD':
      return `$${value}`;
    case 'GBP':
      return `£${value}`;
    case 'EUR':
      return `€${value}`;
    default:
      return `₹${value}`;
  }
}

async function handleWindowsSafeRestore(req, res) {
  const payload = await readJsonBody(req);
  const b64 = payload && payload.data;
  if (!b64 || typeof b64 !== 'string') {
    return sendJson(res, 400, { ok: false, error: 'Missing backup file data (base64 string expected)' });
  }

  let buf;
  try {
    buf = Buffer.from(b64, 'base64');
  } catch {
    return sendJson(res, 400, { ok: false, error: 'Invalid base64 backup data' });
  }
  if (!buf.length) {
    return sendJson(res, 400, { ok: false, error: 'Backup file is empty' });
  }
  if (buf.subarray(0, SQLITE_HEADER.length).toString('latin1') !== SQLITE_HEADER) {
    return sendJson(res, 400, { ok: false, error: 'Not a valid SQLite database file' });
  }

  const dbPath = resolveDatabasePath();
  if (!dbPath) {
    return sendJson(res, 500, { ok: false, error: 'DATABASE_URL is not configured' });
  }

  const tmpPath = `${dbPath}.restore`;
  await fsp.writeFile(tmpPath, buf);

  // Release Prisma's SQLite file handle on Windows before replacing custom.db
  await globalThis.prisma.$disconnect();

  let swapped = false;
  let lastErr = null;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      for (const suffix of ['-wal', '-shm', '-journal']) {
        const sidecar = `${dbPath}${suffix}`;
        if (fs.existsSync(sidecar)) {
          await fsp.unlink(sidecar).catch(() => {});
        }
      }
      await fsp.copyFile(tmpPath, dbPath);
      await fsp.unlink(tmpPath).catch(() => {});
      swapped = true;
      break;
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 150));
    }
  }

  await globalThis.prisma.$connect();

  if (!swapped) {
    return sendJson(res, 500, {
      ok: false,
      error: lastErr instanceof Error ? lastErr.message : 'Failed to replace database file',
    });
  }

  try {
    await globalThis.prisma.activity.create({
      data: {
        type: 'restore',
        entity: 'database',
        entityName: 'SQLite database',
        description: `Database restored from backup (${(buf.length / 1024).toFixed(1)} KB)`,
        source: 'app',
      },
    });
  } catch (err) {
    console.error('[restore] failed to log activity', err);
  }

  return sendJson(res, 200, {
    ok: true,
    data: {
      restored: true,
      note: 'Database restored and reloaded cleanly.',
    },
  });
}

async function buildOfflineSnapshot() {
  const db = globalThis.prisma;
  const now = new Date();
  const startToday = new Date(now);
  startToday.setHours(0, 0, 0, 0);
  const endToday = new Date(now);
  endToday.setHours(23, 59, 59, 999);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [
    totalLeads,
    newLeads7d,
    qualifiedLeads,
    openOppsAgg,
    offersSent,
    offersAccepted,
    revenueAgg,
    followUpsDueToday,
    overdueFollowUps,
    overdueTasks,
    topOpps,
    followUpsDue,
    newestLeads,
    projects,
    latestQuotations,
  ] = await Promise.all([
    db.lead.count({ where: { deletedAt: null } }),
    db.lead.count({ where: { deletedAt: null, createdAt: { gte: sevenDaysAgo } } }),
    db.lead.count({ where: { deletedAt: null, status: 'Qualified' } }),
    db.opportunity.aggregate({ where: { status: 'open' }, _count: { _all: true }, _sum: { valueMinor: true } }),
    db.quotation.count({ where: { status: { in: ['Sent', 'Viewed'] } } }),
    db.quotation.count({ where: { status: 'Accepted' } }),
    db.payment.aggregate({ where: { status: 'Paid' }, _sum: { amountMinor: true } }),
    db.followUp.count({ where: { status: 'pending', dueAt: { gte: startToday, lte: endToday } } }),
    db.followUp.count({ where: { status: 'pending', dueAt: { lt: startToday } } }),
    db.task.count({ where: { status: 'pending', dueAt: { lt: startToday } } }),
    db.opportunity.findMany({
      where: { status: 'open' },
      orderBy: { valueMinor: 'desc' },
      take: 8,
      select: { name: true, stage: true, valueMinor: true, currency: true, probability: true, nextAction: true },
    }),
    db.followUp.findMany({
      where: { status: 'pending', dueAt: { lte: endToday } },
      orderBy: { dueAt: 'asc' },
      take: 15,
      select: { purpose: true, channel: true, dueAt: true, lead: { select: { contactName: true, businessName: true } } },
    }),
    db.lead.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: { contactName: true, businessName: true, status: true, source: true },
    }),
    db.project.findMany({
      select: {
        name: true,
        currency: true,
        agreedAmountMinor: true,
        payments: { where: { status: 'Paid' }, select: { amountMinor: true } },
        customer: { select: { name: true, companyName: true } },
      },
    }),
    db.quotation.findMany({
      orderBy: { createdAt: 'desc' },
      take: 3,
      select: { number: true, status: true, totalMinor: true, currency: true },
    }),
  ]);

  const outstandingBalances = projects
    .map((p) => {
      const paid = p.payments.reduce((acc, item) => acc + item.amountMinor, 0);
      return {
        project: p.name,
        customer: (p.customer && (p.customer.companyName || p.customer.name)) || 'Unknown',
        currency: p.currency,
        agreedMinor: p.agreedAmountMinor,
        paidMinor: paid,
        outstandingMinor: p.agreedAmountMinor - paid,
      };
    })
    .filter((p) => p.outstandingMinor > 0)
    .sort((a, b) => b.outstandingMinor - a.outstandingMinor)
    .slice(0, 5);

  const summary = {
    totalLeads,
    newLeads7d,
    qualifiedLeads,
    openOpportunities: openOppsAgg._count._all,
    pipelineValueMinor: openOppsAgg._sum.valueMinor || 0,
    offersSent,
    offersAccepted,
    revenueReceivedMinor: revenueAgg._sum.amountMinor || 0,
    outstandingMinor: outstandingBalances.reduce((acc, p) => acc + p.outstandingMinor, 0),
    followUpsDueToday,
    overdueFollowUps,
    overdueTasks,
  };

  return { summary, topOpps, followUpsDue, newestLeads, outstandingBalances, latestQuotations };
}

function formatOfflineReply(question, snap) {
  const q = question.toLowerCase();
  const lines = [];

  if (q.includes('contact') || q.includes('follow') || q.includes('today')) {
    lines.push('**Follow-ups due or overdue:**');
    if (!snap.followUpsDue.length) {
      lines.push('- No pending follow-ups due today or overdue.');
    } else {
      for (const f of snap.followUpsDue.slice(0, 8)) {
        const who = (f.lead && (f.lead.contactName || f.lead.businessName)) || 'Unassigned';
        lines.push(`- **${who}** (${f.channel}) — ${f.purpose || 'Follow-up'} (due ${f.dueAt.toISOString().slice(0, 10)})`);
      }
    }
  } else if (q.includes('payment') || q.includes('overdue') || q.includes('balance') || q.includes('revenue')) {
    lines.push('**Outstanding project balances:**');
    if (!snap.outstandingBalances.length) {
      lines.push('- No outstanding balances across tracked projects.');
    } else {
      for (const b of snap.outstandingBalances) {
        lines.push(`- **${b.customer}** (${b.project}): ${formatCurrencyMinor(b.outstandingMinor, b.currency)} outstanding (${formatCurrencyMinor(b.paidMinor, b.currency)} paid of ${formatCurrencyMinor(b.agreedMinor, b.currency)})`);
      }
    }
  } else if (q.includes('opportunit') || q.includes('highest') || q.includes('deal') || q.includes('pipeline')) {
    lines.push(`**Open pipeline (${snap.summary.openOpportunities} deals):**`);
    if (!snap.topOpps.length) {
      lines.push('- No open opportunities found.');
    } else {
      for (const o of snap.topOpps) {
        lines.push(`- **${o.name}** — ${o.stage} (${o.probability}%) · ${formatCurrencyMinor(o.valueMinor, o.currency)}${o.nextAction ? ` · Next: ${o.nextAction}` : ''}`);
      }
    }
  } else {
    lines.push('**Live Local CRM Summary:**');
    lines.push(`- **Leads**: ${snap.summary.totalLeads} total (${snap.summary.qualifiedLeads} qualified, ${snap.summary.newLeads7d} added in last 7 days)`);
    lines.push(`- **Open Pipeline**: ${snap.summary.openOpportunities} opportunities · Offers sent: ${snap.summary.offersSent} · Accepted: ${snap.summary.offersAccepted}`);
    lines.push(`- **Follow-ups & Tasks**: ${snap.summary.followUpsDueToday} follow-ups due today, ${snap.summary.overdueFollowUps} overdue follow-ups, ${snap.summary.overdueTasks} overdue tasks`);
    if (snap.topOpps.length) {
      lines.push(`- **Top Open Opportunity**: ${snap.topOpps[0].name} (${snap.topOpps[0].stage}, ${formatCurrencyMinor(snap.topOpps[0].valueMinor, snap.topOpps[0].currency)})`);
    }
    if (snap.outstandingBalances.length) {
      const b = snap.outstandingBalances[0];
      lines.push(`- **Largest Outstanding Balance**: ${b.customer} (${formatCurrencyMinor(b.outstandingMinor, b.currency)})`);
    }
  }

  lines.push('');
  lines.push('_Offline local snapshot mode (no external `.z-ai-config` configured). Read-only advisor — nothing was modified._');
  return lines.join('\n');
}

async function handleOfflineAiChat(req, res) {
  const payload = await readJsonBody(req);
  if (!payload || typeof payload !== 'object') {
    return sendJson(res, 400, { ok: false, error: 'Invalid chat payload' });
  }
  const msgs = Array.isArray(payload.messages) ? payload.messages.filter((m) => m && typeof m.content === 'string' && m.content.trim()) : [];
  const question = typeof payload.question === 'string' ? payload.question.trim() : '';
  const lastUser = question || ([...msgs].reverse().find((m) => m.role === 'user') || {}).content || '';
  if (!lastUser.trim()) {
    return sendJson(res, 400, { ok: false, error: 'Ask a question to start the conversation' });
  }

  const snap = await buildOfflineSnapshot();
  return sendJson(res, 200, {
    ok: true,
    data: {
      reply: formatOfflineReply(lastUser, snap),
      snapshotSummary: snap.summary,
      mode: 'local-offline',
    },
  });
}

async function main() {
  let requestHandler = null;
  let upgradeHandler = null;
  let nextServer = null;
  let readyPromiseResolve;
  let readyPromiseReject;
  const readyPromise = new Promise((resolve, reject) => {
    readyPromiseResolve = resolve;
    readyPromiseReject = reject;
  });

  const server = http.createServer(async (req, res) => {
    try {
      const reqPath = (req.url || '').split('?')[0];
      if (req.method === 'POST' && reqPath === '/api/settings/restore') {
        await handleWindowsSafeRestore(req, res);
        return;
      }
      if (req.method === 'POST' && reqPath === '/api/ai/chat' && !hasValidZaiConfig()) {
        await handleOfflineAiChat(req, res);
        return;
      }
      if (!requestHandler) {
        await readyPromise;
      }
      await requestHandler(req, res);
    } catch (err) {
      console.error('[server] request error:', err);
      if (!res.headersSent) {
        res.statusCode = 500;
        res.end('Internal Server Error');
      }
    }
  });

  if (keepAliveTimeout !== undefined) {
    server.keepAliveTimeout = keepAliveTimeout;
  }

  server.on('upgrade', async (req, socket, head) => {
    try {
      if (!upgradeHandler) await readyPromise;
      await upgradeHandler(req, socket, head);
    } catch (err) {
      socket.destroy();
      console.error('[server] upgrade error:', err);
    }
  });

  server.on('error', (err) => {
    console.error('[server] failed to listen:', err);
    process.exit(1);
  });

  server.listen(currentPort, hostname, async () => {
    try {
      const initResult = await getRequestHandlers({
        dir,
        port: currentPort,
        isDev: false,
        server,
        hostname,
        keepAliveTimeout,
      });
      requestHandler = initResult.requestHandler;
      upgradeHandler = initResult.upgradeHandler;
      nextServer = initResult.server;
      readyPromiseResolve();
      console.log(`Sales OS server ready on http://${hostname}:${currentPort}`);
    } catch (err) {
      readyPromiseReject(err);
      console.error('[server] failed to initialize Next.js:', err);
      process.exit(1);
    }
  });

  const shutdown = async () => {
    try {
      await globalThis.prisma.$disconnect();
      if (nextServer && typeof nextServer.close === 'function') {
        await nextServer.close();
      }
    } finally {
      server.close(() => process.exit(0));
    }
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
