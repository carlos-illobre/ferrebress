// Lo que las vistas usan de este módulo (ADR-019): sus modelos, sus textos y las cuentas que
// muestran. Las vistas no importan nada más del módulo; index.ts es lo que va en el arranque.

export { useMenuCount, useMoreCount } from './counts.ts';
export { type ActionGroup, groupActions } from './kit/actions.ts';
export { shownFilters } from './kit/filters.ts';
export {
  type NoLongerAllowed,
  type NoPermission,
  useNoLongerAllowed,
  useNoPermission as useNoPermissionHere,
  useOffline,
} from './layout/access.ts';
export type { Area } from './layout/area.ts';
export { type Connection, cardOpen, type LightState, useConnection } from './layout/connection.ts';
export type { Mark, ShownOption, ShownPart, ShownTab } from './layout/shown.ts';
export type { Strip } from './layout/strip.ts';
export { layoutTexts } from './layout/texts.ts';
export { useEye, useThemeToggle } from './layout/use-appearance.ts';
export { type FrameInput, type FrameModel, type Measure, useFrame } from './layout/use-frame.ts';
export {
  allowed,
  exists,
  firstOption,
  goToFirst,
  insideAt,
  moreFor,
  moreOptions,
  type Option,
  openOption,
  optionAt,
  partsFor,
  unavailable,
} from './menu.ts';
export { initials, roleNames } from './names.ts';
export { words as noPermissionWords } from './no-permission-texts.ts';
export { type Crash, crash, saveReport } from './notices/crash/crash.ts';
export { dismissed, update } from './notices/update/update.ts';
export { useCrash, useOpened, useUpdateRequired, useVersionNotice } from './notices-model.ts';
export {
  type LostPermission,
  type NoPermissionModel,
  useLostPermission,
  useNoPermission,
  usePermissionLost,
  useWork,
} from './permission.ts';
export { permissionIcons } from './permission-icons.ts';
export {
  type PhotoRequestModel,
  usePhotoRequest,
} from './photo-request/use-photo-request.ts';
export { type ScannerModel, useScanner } from './scanner/use-scanner.ts';
export { frameSettings } from './settings.ts';
export {
  type AdministrationPanel,
  type AdministrationScreen,
  type CardEntry,
  checkSlots,
  type SettingsSection,
  type SlotEntry,
} from './slots/registry.ts';
export { useSlotCards } from './slots/use-slot-cards.ts';
export { texts } from './texts.ts';
export { useWaitNotice } from './wait.ts';
