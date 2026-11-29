import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SERVER_DIR = process.env.SALESOS_SERVER_DIR
  ? path.resolve(process.env.SALESOS_SERVER_DIR)
  : path.join(ROOT_DIR, 'resources', 'app', 'server');

function resolveDefaultDbPath() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  const appData = process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming');
  const dbPath = path.join(appData, 'PocketInfoSalesOS', 'custom.db');
  return 'file:' + dbPath.split(path.sep).join('/');
}

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = resolveDefaultDbPath();
}

const windowsEngine = path.join(
  SERVER_DIR,
  'node_modules',
  '.prisma',
  'client',
  'query_engine-windows.dll.node'
);
if (!process.env.PRISMA_QUERY_ENGINE_LIBRARY && process.platform === 'win32' && fs.existsSync(windowsEngine)) {
  process.env.PRISMA_QUERY_ENGINE_LIBRARY = windowsEngine;
}

const require = createRequire(import.meta.url);
const prismaClientPath = path.join(SERVER_DIR, 'node_modules', '@prisma', 'client');
const { PrismaClient } = require(prismaClientPath);

const db = new PrismaClient();

function assertString(val, field, required = false, maxLen = 500) {
  if (val === undefined || val === null) {
    if (required) throw new Error(`Missing required string field: ${field}`);
    return undefined;
  }
  if (typeof val !== 'string') throw new Error(`Field ${field} must be a string`);
  const trimmed = val.trim();
  if (required && !trimmed) throw new Error(`Field ${field} cannot be empty`);
  if (trimmed.length > maxLen) throw new Error(`Field ${field} exceeds max length (${maxLen})`);
  return trimmed;
}

function assertInt(val, field, min = 0, max = 1000000000) {
  if (val === undefined || val === null) return undefined;
  if (typeof val !== 'number' || !Number.isInteger(val) || val < min || val > max) {
    throw new Error(`Field ${field} must be an integer between ${min} and ${max}`);
  }
  return val;
}

async function nextCode(kind) {
  const row = await db.setting.findUnique({ where: { id: 'counters' } });
  const counters = row && row.value ? JSON.parse(row.value) : {};
  counters[kind] = (counters[kind] || 0) + 1;
  if (row) {
    await db.setting.update({ where: { id: 'counters' }, data: { value: JSON.stringify(counters) } });
  } else {
    await db.setting.create({ data: { id: 'counters', value: JSON.stringify(counters) } });
  }
  const seq = counters[kind];
  const year = new Date().getFullYear();
  switch (kind) {
    case 'lead':
      return `LD-${String(seq).padStart(6, '0')}`;
    case 'quotation':
      return `QT-${year}-${String(seq).padStart(4, '0')}`;
    case 'project':
      return `PRJ-${String(seq).padStart(4, '0')}`;
    default:
      return `PP-${year}-${String(seq).padStart(3, '0')}`;
  }
}

async function logMcpWrite(type, entity, entityId, entityName, description, action, payload) {
  await Promise.all([
    db.activity.create({
      data: {
        type,
        entity,
        entityId: entityId || null,
        entityName: entityName || null,
        description: `via MCP: ${description}`,
        source: 'mcp',
      },
    }),
    db.auditLog.create({
      data: {
        action,
        entity,
        entityId: entityId || null,
        payload: payload ? JSON.stringify(payload) : null,
        source: 'mcp',
      },
    }),
  ]);
}

const TOOLS = [
  {
    name: 'get_crm_summary',
    description: 'Get live counts across leads, open opportunities, quotations, follow-ups, tasks, customers, and payments.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'search_crm',
    description: 'Search leads, companies, contacts, opportunities, and quotations by keyword.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search keyword (min 2 chars)' },
        limit: { type: 'integer', minimum: 1, maximum: 50 },
      },
      required: ['query'],
      additionalProperties: false,
    },
  },
  {
    name: 'list_leads',
    description: 'List active CRM leads with optional status or search filters.',
    inputSchema: {
      type: 'object',
      properties: {
        status: { type: 'string' },
        search: { type: 'string' },
        limit: { type: 'integer', minimum: 1, maximum: 100 },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'create_lead',
    description: 'Create a new lead in Sales OS (validated and logged to Activity History with MCP badge).',
    inputSchema: {
      type: 'object',
      properties: {
        contactName: { type: 'string' },
        businessName: { type: 'string' },
        email: { type: 'string' },
        phone: { type: 'string' },
        websiteUrl: { type: 'string' },
        serviceInterest: { type: 'string' },
        source: { type: 'string' },
        temperature: { type: 'string', enum: ['Hot', 'Warm', 'Cold'] },
        expectedValueMinor: { type: 'integer', minimum: 0 },
        currency: { type: 'string' },
        notes: { type: 'string' },
      },
      required: ['contactName'],
      additionalProperties: false,
    },
  },
  {
    name: 'update_lead',
    description: 'Update an existing lead status, temperature, follow-up date, or notes.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Lead ID or code (e.g. LD-000001)' },
        status: { type: 'string' },
        temperature: { type: 'string', enum: ['Hot', 'Warm', 'Cold'] },
        notes: { type: 'string' },
      },
      required: ['id'],
      additionalProperties: false,
    },
  },
  {
    name: 'list_opportunities',
    description: 'List sales pipeline opportunities filtered by status (open, won, lost).',
    inputSchema: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: ['open', 'won', 'lost'] },
        limit: { type: 'integer', minimum: 1, maximum: 100 },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'update_opportunity_stage',
    description: 'Move an opportunity to another pipeline stage.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        stage: { type: 'string' },
        nextAction: { type: 'string' },
      },
      required: ['id', 'stage'],
      additionalProperties: false,
    },
  },
  {
    name: 'list_followups',
    description: 'List scheduled follow-ups filtered by status (pending, completed, cancelled).',
    inputSchema: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: ['pending', 'completed', 'cancelled'] },
        limit: { type: 'integer', minimum: 1, maximum: 100 },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'create_followup',
    description: 'Schedule a new follow-up for a lead or opportunity.',
    inputSchema: {
      type: 'object',
      properties: {
        leadId: { type: 'string' },
        opportunityId: { type: 'string' },
        dueAt: { type: 'string', description: 'ISO-8601 date/time string' },
        channel: { type: 'string' },
        purpose: { type: 'string' },
        priority: { type: 'string', enum: ['Low', 'Medium', 'High', 'Urgent'] },
        notes: { type: 'string' },
      },
      required: ['dueAt', 'purpose'],
      additionalProperties: false,
    },
  },
  {
    name: 'complete_followup',
    description: 'Mark a pending follow-up as completed with an optional outcome note.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        outcome: { type: 'string' },
      },
      required: ['id'],
      additionalProperties: false,
    },
  },
  {
    name: 'list_tasks',
    description: 'List CRM tasks filtered by status (pending, completed, cancelled).',
    inputSchema: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: ['pending', 'completed', 'cancelled'] },
        limit: { type: 'integer', minimum: 1, maximum: 100 },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'create_task',
    description: 'Create a new CRM task.',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        description: { type: 'string' },
        leadId: { type: 'string' },
        dueAt: { type: 'string' },
        priority: { type: 'string', enum: ['Low', 'Medium', 'High', 'Urgent'] },
        category: { type: 'string' },
      },
      required: ['title'],
      additionalProperties: false,
    },
  },
  {
    name: 'list_quotations',
    description: 'List quotations with optional status filter.',
    inputSchema: {
      type: 'object',
      properties: {
        status: { type: 'string' },
        limit: { type: 'integer', minimum: 1, maximum: 100 },
      },
      additionalProperties: false,
    },
  },
];

async function callTool(name, args = {}) {
  switch (name) {
    case 'get_crm_summary': {
      const [leads, openOpps, quotations, pendingFollowUps, pendingTasks, customers, payments] = await Promise.all([
        db.lead.count({ where: { deletedAt: null } }),
        db.opportunity.aggregate({ where: { status: 'open' }, _count: { _all: true }, _sum: { valueMinor: true } }),
        db.quotation.count(),
        db.followUp.count({ where: { status: 'pending' } }),
        db.task.count({ where: { status: 'pending' } }),
        db.customer.count(),
        db.payment.aggregate({ where: { status: 'Paid' }, _sum: { amountMinor: true } }),
      ]);
      return {
        leads,
        openOpportunities: openOpps._count._all,
        openPipelineValueMinor: openOpps._sum.valueMinor || 0,
        quotations,
        pendingFollowUps,
        pendingTasks,
        customers,
        revenueReceivedMinor: payments._sum.amountMinor || 0,
      };
    }

    case 'search_crm': {
      const q = assertString(args.query, 'query', true, 120);
      if (q.length < 2) throw new Error('query must be at least 2 characters');
      const take = assertInt(args.limit, 'limit', 1, 50) || 10;
      const [leads, companies, contacts, opportunities, quotations] = await Promise.all([
        db.lead.findMany({
          where: {
            deletedAt: null,
            OR: [{ contactName: { contains: q } }, { businessName: { contains: q } }, { email: { contains: q } }, { code: { contains: q } }],
          },
          take,
          select: { id: true, code: true, contactName: true, businessName: true, status: true },
        }),
        db.company.findMany({ where: { name: { contains: q } }, take, select: { id: true, name: true, industry: true } }),
        db.contact.findMany({ where: { OR: [{ name: { contains: q } }, { email: { contains: q } }] }, take, select: { id: true, name: true, email: true } }),
        db.opportunity.findMany({ where: { name: { contains: q } }, take, select: { id: true, name: true, stage: true, status: true } }),
        db.quotation.findMany({
          where: { OR: [{ number: { contains: q } }, { customerName: { contains: q } }, { companyName: { contains: q } }] },
          take,
          select: { id: true, number: true, customerName: true, status: true },
        }),
      ]);
      return { leads, companies, contacts, opportunities, quotations };
    }

    case 'list_leads': {
      const status = assertString(args.status, 'status', false, 60);
      const search = assertString(args.search, 'search', false, 120);
      const take = assertInt(args.limit, 'limit', 1, 100) || 25;
      return db.lead.findMany({
        where: {
          deletedAt: null,
          ...(status ? { status } : {}),
          ...(search ? { OR: [{ contactName: { contains: search } }, { businessName: { contains: search } }, { email: { contains: search } }] } : {}),
        },
        orderBy: { createdAt: 'desc' },
        take,
      });
    }

    case 'create_lead': {
      const contactName = assertString(args.contactName, 'contactName', true, 160);
      const businessName = assertString(args.businessName, 'businessName', false, 160);
      const email = assertString(args.email, 'email', false, 160);
      const phone = assertString(args.phone, 'phone', false, 60);
      const websiteUrl = assertString(args.websiteUrl, 'websiteUrl', false, 240);
      const serviceInterest = assertString(args.serviceInterest, 'serviceInterest', false, 160);
      const source = assertString(args.source, 'source', false, 80) || 'MCP';
      const temperature = assertString(args.temperature, 'temperature', false, 20) || 'Warm';
      if (!['Hot', 'Warm', 'Cold'].includes(temperature)) throw new Error('temperature must be Hot, Warm, or Cold');
      const expectedValueMinor = assertInt(args.expectedValueMinor, 'expectedValueMinor', 0, 1000000000);
      const currency = assertString(args.currency, 'currency', false, 10) || 'INR';
      const notes = assertString(args.notes, 'notes', false, 4000);

      const code = await nextCode('lead');
      const lead = await db.lead.create({
        data: {
          code,
          contactName,
          businessName: businessName || null,
          email: email || null,
          phone: phone || null,
          websiteUrl: websiteUrl || null,
          serviceInterest: serviceInterest || null,
          source,
          temperature,
          expectedValueMinor: expectedValueMinor ?? null,
          currency,
          notes: notes || null,
        },
      });
      await logMcpWrite('created', 'lead', lead.id, `${code} - ${contactName}`, `created lead ${code} (${contactName})`, 'lead.create', { code, contactName, businessName });
      return lead;
    }

    case 'update_lead': {
      const idOrCode = assertString(args.id, 'id', true, 80);
      const existing = await db.lead.findFirst({
        where: { deletedAt: null, OR: [{ id: idOrCode }, { code: idOrCode }] },
      });
      if (!existing) throw new Error(`Lead not found: ${idOrCode}`);
      const data = {};
      if (args.status !== undefined) data.status = assertString(args.status, 'status', true, 60);
      if (args.temperature !== undefined) {
        const t = assertString(args.temperature, 'temperature', true, 20);
        if (!['Hot', 'Warm', 'Cold'].includes(t)) throw new Error('temperature must be Hot, Warm, or Cold');
        data.temperature = t;
      }
      if (args.notes !== undefined) data.notes = assertString(args.notes, 'notes', false, 4000) || null;
      const updated = await db.lead.update({ where: { id: existing.id }, data });
      await logMcpWrite('updated', 'lead', existing.id, `${existing.code} - ${existing.contactName}`, `updated lead ${existing.code}`, 'lead.update', data);
      return updated;
    }

    case 'list_opportunities': {
      const status = assertString(args.status, 'status', false, 20);
      const take = assertInt(args.limit, 'limit', 1, 100) || 25;
      return db.opportunity.findMany({
        where: status ? { status } : {},
        orderBy: { valueMinor: 'desc' },
        take,
      });
    }

    case 'update_opportunity_stage': {
      const id = assertString(args.id, 'id', true, 80);
      const stageName = assertString(args.stage, 'stage', true, 80);
      const stageDef = await db.pipelineStage.findUnique({ where: { name: stageName } });
      if (!stageDef) throw new Error(`Unknown pipeline stage: ${stageName}`);
      const nextAction = assertString(args.nextAction, 'nextAction', false, 300);
      const opp = await db.opportunity.update({
        where: { id },
        data: {
          stage: stageDef.name,
          probability: stageDef.probability,
          status: stageDef.kind,
          ...(nextAction !== undefined ? { nextAction } : {}),
        },
      });
      await logMcpWrite('stage_changed', 'opportunity', opp.id, opp.name, `moved ${opp.name} to ${stageDef.name}`, 'opportunity.stage', { stage: stageDef.name });
      return opp;
    }

    case 'list_followups': {
      const status = assertString(args.status, 'status', false, 20);
      const take = assertInt(args.limit, 'limit', 1, 100) || 25;
      return db.followUp.findMany({
        where: status ? { status } : {},
        orderBy: { dueAt: 'asc' },
        take,
        include: { lead: { select: { code: true, contactName: true, businessName: true } } },
      });
    }

    case 'create_followup': {
      const dueStr = assertString(args.dueAt, 'dueAt', true, 64);
      const dueAt = new Date(dueStr);
      if (Number.isNaN(dueAt.getTime())) throw new Error(`Invalid ISO date for dueAt: ${dueStr}`);
      const purpose = assertString(args.purpose, 'purpose', true, 300);
      const channel = assertString(args.channel, 'channel', false, 40) || 'Email';
      const priority = assertString(args.priority, 'priority', false, 20) || 'Medium';
      const leadId = assertString(args.leadId, 'leadId', false, 80);
      const opportunityId = assertString(args.opportunityId, 'opportunityId', false, 80);
      const notes = assertString(args.notes, 'notes', false, 2000);
      const fu = await db.followUp.create({
        data: { dueAt, purpose, channel, priority, leadId: leadId || null, opportunityId: opportunityId || null, notes: notes || null },
      });
      await logMcpWrite('created', 'followup', fu.id, purpose, `scheduled follow-up: ${purpose}`, 'followup.create', { dueAt: dueAt.toISOString(), channel });
      return fu;
    }

    case 'complete_followup': {
      const id = assertString(args.id, 'id', true, 80);
      const outcome = assertString(args.outcome, 'outcome', false, 1000);
      const fu = await db.followUp.update({
        where: { id },
        data: { status: 'completed', completedAt: new Date(), ...(outcome !== undefined ? { outcome } : {}) },
      });
      await logMcpWrite('status_changed', 'followup', fu.id, fu.purpose || 'Follow-up', `completed follow-up ${fu.id}`, 'followup.complete', { outcome });
      return fu;
    }

    case 'list_tasks': {
      const status = assertString(args.status, 'status', false, 20);
      const take = assertInt(args.limit, 'limit', 1, 100) || 25;
      return db.task.findMany({ where: status ? { status } : {}, orderBy: { dueAt: 'asc' }, take });
    }

    case 'create_task': {
      const title = assertString(args.title, 'title', true, 240);
      const description = assertString(args.description, 'description', false, 2000);
      const leadId = assertString(args.leadId, 'leadId', false, 80);
      const dueStr = assertString(args.dueAt, 'dueAt', false, 64);
      const dueAt = dueStr ? new Date(dueStr) : null;
      if (dueAt && Number.isNaN(dueAt.getTime())) throw new Error(`Invalid ISO date for dueAt: ${dueStr}`);
      const priority = assertString(args.priority, 'priority', false, 20) || 'Medium';
      const category = assertString(args.category, 'category', false, 60);
      const task = await db.task.create({
        data: { title, description: description || null, leadId: leadId || null, dueAt, priority, category: category || null },
      });
      await logMcpWrite('created', 'task', task.id, title, `created task: ${title}`, 'task.create', { title, priority });
      return task;
    }

    case 'list_quotations': {
      const status = assertString(args.status, 'status', false, 40);
      const take = assertInt(args.limit, 'limit', 1, 100) || 25;
      return db.quotation.findMany({
        where: status ? { status } : {},
        orderBy: { createdAt: 'desc' },
        take,
        include: { items: true },
      });
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

function writeMessage(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

async function handleRequest(msg) {
  if (!msg || typeof msg !== 'object') return;
  const { id, method, params } = msg;

  // Notifications have no id and expect no reply
  if (id === undefined || id === null) {
    return;
  }

  try {
    switch (method) {
      case 'initialize':
        return writeMessage({
          jsonrpc: '2.0',
          id,
          result: {
            protocolVersion: '2024-11-05',
            capabilities: { tools: {} },
            serverInfo: { name: 'pocket-info-salesos', version: '0.9.0' },
          },
        });
      case 'ping':
        return writeMessage({ jsonrpc: '2.0', id, result: {} });
      case 'tools/list':
        return writeMessage({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
      case 'tools/call': {
        const toolName = params && params.name;
        const toolArgs = (params && params.arguments) || {};
        try {
          const data = await callTool(toolName, toolArgs);
          return writeMessage({
            jsonrpc: '2.0',
            id,
            result: { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] },
          });
        } catch (err) {
          return writeMessage({
            jsonrpc: '2.0',
            id,
            result: {
              isError: true,
              content: [{ type: 'text', text: err instanceof Error ? err.message : String(err) }],
            },
          });
        }
      }
      default:
        return writeMessage({
          jsonrpc: '2.0',
          id,
          error: { code: -32601, message: `Method not found: ${method}` },
        });
    }
  } catch (err) {
    return writeMessage({
      jsonrpc: '2.0',
      id,
      error: { code: -32603, message: err instanceof Error ? err.message : 'Internal error' },
    });
  }
}

export async function startMcpServer() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  let queue = Promise.resolve();

  rl.on('line', (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    queue = queue.then(async () => {
      let parsed;
      try {
        parsed = JSON.parse(trimmed);
      } catch {
        writeMessage({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
        return;
      }
      await handleRequest(parsed);
    });
  });

  rl.on('close', async () => {
    await queue.catch(() => {});
    await db.$disconnect().catch(() => {});
    process.exit(0);
  });
}
