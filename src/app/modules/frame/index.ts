// El módulo del capítulo 00 en la aplicación: lo que hace el marco que rodea cada pantalla y sus
// avisos (la versión nueva, «Algo salió mal»). Su vista está en views/basic/frame.

export { setMenuCount, useMenuCount } from './counts.ts';
export { providePending } from './layout/connection.ts';
export { provideReport } from './layout/report.ts';
export { isMenuPath, moreOptions, parts } from './menu.ts';
export { forgetReport, watchCrashes } from './notices/crash/crash.ts';
export {
  announceUpdate,
  updateOnOpen,
  updateOnSignIn,
  watchBackground,
} from './notices/update/update.ts';
export { groupIcon, permissionIcons } from './permission-icons.ts';
export { checkMenu } from './registry/check.ts';
export { countsFor, type MenuCounts, useMenuCounts } from './registry/counts.ts';
export { type Fitted, fitTabs } from './registry/fit-tabs.ts';
export { type PhonePart, phoneParts, type StripTab } from './registry/phone.ts';
export {
  type Menu,
  type MenuPart,
  type MenuTab,
  type MoreOption,
  provideMenu,
  registeredMenu,
  type TabNeed,
} from './registry/registry.ts';
export { firstTab, isSoon, menuFor, tabAt } from './registry/visible.ts';
export {
  type AdministrationPanel,
  type AdministrationScreen,
  forgetSlots,
  registerSlot,
  slotEntries,
} from './slots/registry.ts';
export { discardWork, halfDone, registerWork, type Work } from './work.ts';
