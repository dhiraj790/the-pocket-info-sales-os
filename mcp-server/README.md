# Sales OS Local MCP Server

Local Model Context Protocol (MCP) stdio server for **The Pocket Info – Sales OS**.  
It connects directly to your local SQLite CRM database (`%APPDATA%\PocketInfoSalesOS\custom.db`, or `DATABASE_URL` when overridden) and logs every write action to `Activity` and `AuditLog` with `source: "mcp"`.

## Client Configuration (Claude Desktop / Cursor)

### Using Bun (matches Settings -> MCP & AI)
```json
{
  "mcpServers": {
    "pocket-info-salesos": {
      "command": "bun",
      "args": ["<install-path>/mcp-server/index.ts"]
    }
  }
}
```

### Using Node.js (or bundled Electron without installing Bun)
```json
{
  "mcpServers": {
    "pocket-info-salesos": {
      "command": "node",
      "args": ["<install-path>/mcp-server/index.mjs"]
    }
  }
}
```

## Available Tools

- **Read**: `get_crm_summary`, `search_crm`, `list_leads`, `list_opportunities`, `list_followups`, `list_tasks`, `list_quotations`
- **Validated Writes (logged with `MCP` source badge)**: `create_lead`, `update_lead`, `update_opportunity_stage`, `create_followup`, `complete_followup`, `create_task`
