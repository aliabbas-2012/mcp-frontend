import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_DIR = path.join(process.cwd(), 'database');
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

const DB_PATH = path.join(DB_DIR, 'kanban.db');

let dbInstance: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!dbInstance) {
    dbInstance = new Database(DB_PATH);
    dbInstance.pragma('journal_mode = WAL');
    dbInstance.pragma('foreign_keys = ON');
    initTables(dbInstance);
  }
  return dbInstance;
}

function initTables(db: Database.Database) {
  // Create tasks table
  db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'todo',
      priority TEXT NOT NULL DEFAULT 'medium',
      assignee TEXT NOT NULL DEFAULT 'Unassigned',
      tags TEXT NOT NULL DEFAULT '[]',
      due_date TEXT,
      position INTEGER NOT NULL DEFAULT 0,
      points INTEGER NOT NULL DEFAULT 3,
      subtasks TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // Migrate table if columns are missing
  try {
    const tableInfo = db.prepare("PRAGMA table_info(tasks)").all() as { name: string }[];
    const columnNames = tableInfo.map((c) => c.name);

    if (!columnNames.includes('points')) {
      db.exec("ALTER TABLE tasks ADD COLUMN points INTEGER NOT NULL DEFAULT 3");
    }
    if (!columnNames.includes('subtasks')) {
      db.exec("ALTER TABLE tasks ADD COLUMN subtasks TEXT NOT NULL DEFAULT '[]'");
    }
  } catch (err) {
    console.error('Migration error:', err);
  }

  // Create activity_logs table
  db.exec(`
    CREATE TABLE IF NOT EXISTS activity_logs (
      id TEXT PRIMARY KEY,
      task_id TEXT,
      action TEXT NOT NULL,
      actor TEXT NOT NULL DEFAULT 'USER',
      details TEXT NOT NULL,
      execution_ms INTEGER DEFAULT 0,
      timestamp TEXT NOT NULL
    );
  `);

  try {
    const logInfo = db.prepare("PRAGMA table_info(activity_logs)").all() as { name: string }[];
    const logCols = logInfo.map((c) => c.name);
    if (!logCols.includes('execution_ms')) {
      db.exec("ALTER TABLE activity_logs ADD COLUMN execution_ms INTEGER DEFAULT 0");
    }
  } catch {}

  // Seed sample tasks if database is empty
  const countRow = db.prepare('SELECT COUNT(*) as count FROM tasks').get() as { count: number };
  if (countRow.count === 0) {
    seedScenario(db, 'fintech');
  }
}

export const SCENARIOS: Record<string, { name: string; description: string; tasks: any[] }> = {
  fintech: {
    name: '💳 NextGen Fintech & Checkout Sprint',
    description: 'High-volume payment gateway integration, fraud detection, and 3D Secure 2.0 implementation.',
    tasks: [
      {
        id: 'task-101',
        title: 'Architect Stripe 3D Secure & Apple Pay Gateway',
        description: 'Design PCI-DSS compliant payment flow with seamless biometric fallback and webhook retry queue.',
        status: 'done',
        priority: 'high',
        assignee: 'Alice Chen',
        tags: ['billing', 'stripe', 'security'],
        due_date: '2026-08-20',
        points: 8,
        position: 0,
        subtasks: [
          { id: 'st-1', title: 'PCI-DSS Compliance Review', completed: true },
          { id: 'st-2', title: 'Stripe Elements SDK setup', completed: true },
          { id: 'st-3', title: 'Apple Pay merchant identity certificate', completed: true },
        ],
      },
      {
        id: 'task-102',
        title: 'Implement Webhook Idempotency & Replay Protection',
        description: 'Guarantee zero double-charging on network drops by tracking payment intent event hashes in Redis.',
        status: 'in_progress',
        priority: 'urgent',
        assignee: 'David Miller',
        tags: ['backend', 'redis', 'payments'],
        due_date: '2026-08-28',
        points: 5,
        position: 0,
        subtasks: [
          { id: 'st-4', title: 'Redis lock implementation', completed: true },
          { id: 'st-5', title: 'Dead-letter queue consumer', completed: false },
          { id: 'st-6', title: 'Synthetic chaos test for duplicate webhooks', completed: false },
        ],
      },
      {
        id: 'task-103',
        title: 'Build Interactive Checkout UI with Realtime Validation',
        description: 'Responsive multi-currency checkout modal with instant card type detection and currency conversion.',
        status: 'in_progress',
        priority: 'high',
        assignee: 'Sarah Connor',
        tags: ['frontend', 'react', 'tailwind'],
        due_date: '2026-08-29',
        points: 5,
        position: 1,
        subtasks: [
          { id: 'st-7', title: 'Multi-currency selector', completed: true },
          { id: 'st-8', title: 'Luhn algorithm client validation', completed: true },
          { id: 'st-9', title: 'Error state micro-animations', completed: false },
        ],
      },
      {
        id: 'task-104',
        title: 'Automated Fraud Anomaly Scoring Pipeline',
        description: 'Real-time velocity checks flagging IP hopping and high-frequency card testing attempts.',
        status: 'in_review',
        priority: 'high',
        assignee: 'Alex Wong',
        tags: ['ml', 'fraud', 'security'],
        due_date: '2026-08-30',
        points: 5,
        position: 0,
        subtasks: [
          { id: 'st-10', title: 'Velocity rule engine', completed: true },
          { id: 'st-11', title: 'Integration with MaxMind GeoIP', completed: true },
        ],
      },
      {
        id: 'task-105',
        title: 'Optimize Database Ledger Queries & Composite Indexes',
        description: 'Refactor transaction statement generation queries to achieve sub-15ms p99 execution time.',
        status: 'todo',
        priority: 'medium',
        assignee: 'David Miller',
        tags: ['database', 'sqlite', 'performance'],
        due_date: '2026-09-02',
        points: 3,
        position: 0,
        subtasks: [
          { id: 'st-12', title: 'Analyze EXPLAIN QUERY PLAN', completed: false },
          { id: 'st-13', title: 'Add compound index on (customer_id, created_at)', completed: false },
        ],
      },
      {
        id: 'task-106',
        title: 'Conduct Live MCP Client Integration Demo',
        description: 'Demonstrate Claude Desktop and Cursor controlling tasks via standard Model Context Protocol.',
        status: 'todo',
        priority: 'urgent',
        assignee: 'Alice Chen',
        tags: ['demo', 'mcp', 'presentation'],
        due_date: '2026-09-05',
        points: 2,
        position: 1,
        subtasks: [
          { id: 'st-14', title: 'Verify stdio JSON-RPC transport', completed: true },
          { id: 'st-15', title: 'Prepare live natural language prompt sheet', completed: false },
        ],
      },
    ],
  },
  cybersecurity: {
    name: '🛡️ Zero-Day Incident Response & Hardening',
    description: 'Rapid threat containment, credential rotation, and zero-trust perimeter enforcement.',
    tasks: [
      {
        id: 'sec-201',
        title: 'Isolate Compromised Node & Invalidate Session Tokens',
        description: 'Revoke active JWT refresh tokens and terminate suspicious session IDs across regional clusters.',
        status: 'done',
        priority: 'urgent',
        assignee: 'SecOps Team',
        tags: ['incident', 'auth', 'critical'],
        due_date: '2026-08-22',
        points: 8,
        position: 0,
        subtasks: [
          { id: 'sst-1', title: 'Global JWT key rotation', completed: true },
          { id: 'sst-2', title: 'Quarantine infected worker node', completed: true },
        ],
      },
      {
        id: 'sec-202',
        title: 'Patch OpenSSL CVE-2026 Vulnerability',
        description: 'Update base Docker container images and roll out zero-downtime rolling deployment to production.',
        status: 'in_progress',
        priority: 'urgent',
        assignee: 'DevOps Lead',
        tags: ['devops', 'patch', 'cve'],
        due_date: '2026-08-26',
        points: 5,
        position: 0,
        subtasks: [
          { id: 'sst-3', title: 'Rebuild container images with v3.3.1', completed: true },
          { id: 'sst-4', title: 'Canary rollout to staging cluster', completed: false },
        ],
      },
      {
        id: 'sec-203',
        title: 'Enforce RBAC Least-Privilege Access Controls',
        description: 'Audit service account permissions and restrict production database access to bastion jump hosts.',
        status: 'in_review',
        priority: 'high',
        assignee: 'Alice Chen',
        tags: ['rbac', 'iam', 'compliance'],
        due_date: '2026-08-29',
        points: 5,
        position: 0,
        subtasks: [
          { id: 'sst-5', title: 'Audit IAM policies', completed: true },
          { id: 'sst-6', title: 'Implement strict MCP permission tiers', completed: true },
        ],
      },
      {
        id: 'sec-204',
        title: 'Deploy Real-Time WAF Rate Limiting & Bot Shield',
        description: 'Configure Cloudflare / WAF custom rules to block automated credential stuffing bots.',
        status: 'todo',
        priority: 'medium',
        assignee: 'Sarah Connor',
        tags: ['waf', 'security', 'cloudflare'],
        due_date: '2026-09-01',
        points: 3,
        position: 0,
        subtasks: [
          { id: 'sst-7', title: 'Write regex rules for attack signatures', completed: false },
        ],
      },
    ],
  },
  mobile_saas: {
    name: '📱 SaaS Mobile App v1.0 Launch',
    description: 'Final sprint for cross-platform iOS/Android release with offline sync and push notifications.',
    tasks: [
      {
        id: 'app-301',
        title: 'Biometric FaceID & Fingerprint Authentication',
        description: 'Native biometric credential storage using iOS Keychain and Android Keystore hardware security.',
        status: 'done',
        priority: 'high',
        assignee: 'Mobile Engineer',
        tags: ['mobile', 'auth', 'security'],
        due_date: '2026-08-21',
        points: 5,
        position: 0,
        subtasks: [
          { id: 'ast-1', title: 'iOS LocalAuthentication binding', completed: true },
          { id: 'ast-2', title: 'Android BiometricPrompt integration', completed: true },
        ],
      },
      {
        id: 'app-302',
        title: 'Offline SQLite Cache & Delta Synchronization',
        description: 'Allow users to create and edit Kanban tasks offline with automatic conflict resolution upon reconnect.',
        status: 'in_progress',
        priority: 'urgent',
        assignee: 'David Miller',
        tags: ['offline', 'sync', 'sqlite'],
        due_date: '2026-08-27',
        points: 8,
        position: 0,
        subtasks: [
          { id: 'ast-3', title: 'CRDT conflict resolution engine', completed: true },
          { id: 'ast-4', title: 'Background sync worker', completed: false },
        ],
      },
      {
        id: 'app-303',
        title: 'FCM Push Notifications for AI Task Assignments',
        description: 'Notify engineers instantly on mobile when the MCP server or team lead assigns high-priority tickets.',
        status: 'in_review',
        priority: 'medium',
        assignee: 'Sarah Connor',
        tags: ['push', 'fcm', 'notifications'],
        due_date: '2026-08-30',
        points: 3,
        position: 0,
        subtasks: [
          { id: 'ast-5', title: 'Firebase Cloud Messaging setup', completed: true },
          { id: 'ast-6', title: 'Deep-link routing to task cards', completed: true },
        ],
      },
      {
        id: 'app-304',
        title: 'Submit Release Build to App Store & Google Play',
        description: 'Complete privacy policy questionnaires, capture high-res screenshots, and initiate app review.',
        status: 'todo',
        priority: 'high',
        assignee: 'Alice Chen',
        tags: ['release', 'appstore', 'playstore'],
        due_date: '2026-09-04',
        points: 3,
        position: 0,
        subtasks: [
          { id: 'ast-7', title: 'App Store review metadata', completed: false },
          { id: 'ast-8', title: 'Production release signing keys', completed: false },
        ],
      },
    ],
  },
};

export function seedScenario(db: Database.Database, scenarioKey: string) {
  const scenario = SCENARIOS[scenarioKey] || SCENARIOS.fintech;
  const now = new Date().toISOString();

  db.exec('DELETE FROM tasks');

  const insertTask = db.prepare(`
    INSERT INTO tasks (id, title, description, status, priority, assignee, tags, due_date, position, points, subtasks, created_at, updated_at)
    VALUES (@id, @title, @description, @status, @priority, @assignee, @tags, @due_date, @position, @points, @subtasks, @created_at, @updated_at)
  `);

  const insertMany = db.transaction((tasks) => {
    for (const t of tasks) {
      insertTask.run({
        ...t,
        tags: JSON.stringify(t.tags || []),
        subtasks: JSON.stringify(t.subtasks || []),
        points: t.points || 3,
        created_at: now,
        updated_at: now,
      });
    }
  });

  insertMany(scenario.tasks);

  // Insert log
  const insertLog = db.prepare(`
    INSERT INTO activity_logs (id, task_id, action, actor, details, execution_ms, timestamp)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  insertLog.run(
    `log-scenario-${Date.now()}`,
    null,
    'SCENARIO_LOAD',
    'USER',
    `Loaded preset scenario: "${scenario.name}" with ${scenario.tasks.length} enterprise tasks`,
    12,
    now
  );
}
