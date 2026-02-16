// Role-Based Access Control Scaffolding
const ROLES = {
    ADMIN: 'admin',
    ANALYST: 'analyst',
    VIEWER: 'viewer'
};

const PERMISSIONS = {
    [ROLES.ADMIN]: ['read', 'write', 'delete', 'export', 'ai_chat'],
    [ROLES.ANALYST]: ['read', 'write', 'export', 'ai_chat'],
    [ROLES.VIEWER]: ['read']
};

export const checkPermission = (userRole, action) => {
    if (!userRole) return false;
    const userPermissions = PERMISSIONS[userRole] || [];
    return userPermissions.includes(action);
};

export const mockUser = {
    id: 'u1',
    name: 'Demo Admin',
    role: ROLES.ADMIN
};
