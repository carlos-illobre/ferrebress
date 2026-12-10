// Los atajos de arranque de Usuarios y de los roles (Zócalo 13 · R3, R4.1), como los deja normalizeCombo.
// «Borrar el alta» y «Dar de baja» comparten la B porque una persona tiene uno o el otro, nunca los dos.
// «Nuevo rol» va con N porque Alt + O es el modo claro u oscuro en toda la aplicación (R3.5).
export const keys: Record<string, string> = {
  'users.authorize': 'Alt+Z',
  'users.lost': 'Alt+I',
  'users.activate': 'Alt+L',
  'users.remove': 'Alt+B',
  'users.deactivate': 'Alt+B',
  'users.closeAll': 'Alt+D',
  'users-roles.newRole': 'Alt+N',
  'role.back': 'Alt+L',
  'role.duplicate': 'Alt+U',
  'role.remove': 'Alt+B',
  'role.save': 'Alt+G',
  'role.giveTo': 'Alt+R',
  'role-discard.discard': 'Alt+T',
};
