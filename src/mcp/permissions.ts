import { PermissionLevel } from '../lib/types';

export function getCurrentPermissionLevel(): PermissionLevel {
  const envLevel = process.env.MCP_PERMISSION_LEVEL?.toUpperCase();
  if (envLevel === 'READ_ONLY' || envLevel === 'RESTRICTED' || envLevel === 'ADMIN') {
    return envLevel;
  }
  return 'ADMIN'; // Default to ADMIN for local demo flexibility
}

export interface PermissionCheckResult {
  allowed: boolean;
  reason?: string;
  currentLevel: PermissionLevel;
}

export function checkPermission(
  requiredAction: 'READ' | 'WRITE' | 'DELETE'
): PermissionCheckResult {
  const currentLevel = getCurrentPermissionLevel();

  if (requiredAction === 'READ') {
    // Read is allowed in all levels
    return { allowed: true, currentLevel };
  }

  if (requiredAction === 'WRITE') {
    if (currentLevel === 'READ_ONLY') {
      return {
        allowed: false,
        currentLevel,
        reason: `Operation rejected: The MCP Server is running in READ_ONLY mode. Mutation operations (create/update/move) are disabled. Current level: [${currentLevel}].`,
      };
    }
    return { allowed: true, currentLevel };
  }

  if (requiredAction === 'DELETE') {
    if (currentLevel === 'READ_ONLY' || currentLevel === 'RESTRICTED') {
      return {
        allowed: false,
        currentLevel,
        reason: `Operation rejected: Deletion requires ADMIN permission. The MCP Server is currently running in [${currentLevel}] mode.`,
      };
    }
    return { allowed: true, currentLevel };
  }

  return { allowed: true, currentLevel };
}
