import { createAction, ActionsUnion } from '@martin_hotell/rex-tils'

import { SettingsBackup } from './types'

export * from './types'

export enum ActionTypes {
  EXPORT = 'Settings/Backup/EXPORT',
  EXPORT_SUCCESS = 'Settings/Backup/EXPORT_SUCCESS',
  EXPORT_FAILURE = 'Settings/Backup/EXPORT_FAILURE',
  IMPORT = 'Settings/Backup/IMPORT',
  IMPORT_SUCCESS = 'Settings/Backup/IMPORT_SUCCESS',
  IMPORT_FAILURE = 'Settings/Backup/IMPORT_FAILURE',
}

export const actions = {
  exportSettings: () => createAction(ActionTypes.EXPORT),
  exportSuccessful: () => createAction(ActionTypes.EXPORT_SUCCESS),
  exportFailed: (error: Error) =>
    createAction(ActionTypes.EXPORT_FAILURE, error),
  importSettings: (file: Blob) => createAction(ActionTypes.IMPORT, file),
  importSuccessful: (backup: SettingsBackup) =>
    createAction(ActionTypes.IMPORT_SUCCESS, backup),
  importFailed: (error: Error) =>
    createAction(ActionTypes.IMPORT_FAILURE, error),
}

export type Action = ActionsUnion<typeof actions>
