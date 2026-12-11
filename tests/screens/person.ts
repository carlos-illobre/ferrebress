// Lo que tiene de roles la persona de las capturas: Administrador, con todos los permisos (02 · R7.4).
export const administrator = {
  roles: [{ id: '0190a000-0000-7000-8000-00000000a001', name: 'Administrador' }],
  permissions: [
    'users.view',
    'users.manage',
    'users.cut',
    'roles.manage',
    'offline.work',
    'settings.change',
    'keyboard-shortcuts.use',
  ],
  rolesChangedBy: null,
  rolesChangedAt: null,
};
