import { combineReducers, reduceReducers } from 'redux-loop'
import { LoopReducer, loop, Cmd } from 'redux-loop'
import { createAction, ActionsUnion } from '@martin_hotell/rex-tils'

import * as MainContentLoading from './MainContentLoading'
import * as Settings from './Settings'
import * as Randomizer from './Randomizer'
import * as TurnOrder from './TurnOrder'
import * as Expeditions from './Expeditions'
import * as Snackbars from './Snackbars'

import * as topLevelSelectors from './selectors'
import { ActionTypes as BackupActionTypes } from './Settings/Backup'
import { exportToFile, importFromFile } from './Settings/Backup/sideEffects'

export type RootState = {
  Settings: Settings.State
  MainContentLoading: MainContentLoading.State
  Randomizer: Randomizer.State
  TurnOrder: TurnOrder.State
  Expeditions: Expeditions.State
  Snackbars: Snackbars.State
}

export enum ActionTypes {
  USER_CONFIGURATION_GET = 'ROOT/USER_CONFIGURATION_GET',
}

export const mainActions = {
  getUserConfiguration: () => createAction(ActionTypes.USER_CONFIGURATION_GET),
}

export type MainAction = ActionsUnion<typeof mainActions>

export const actions = {
  Settings: Settings.actions,
  Main: mainActions,
  TurnOrder: TurnOrder.actions,
  Randomizer: Randomizer.actions,
  Expeditions: Expeditions.actions,
  Snackbars: Snackbars.actions,
}

export const selectors = {
  Settings: Settings.selectors,
  Main: {
    ContentLoading: MainContentLoading.selectors,
  },
  TurnOrder: TurnOrder.selectors,
  Randomizer: Randomizer.selectors,
  Expeditions: Expeditions.selectors,
  Snackbars: Snackbars.selectors,

  ...topLevelSelectors,
}

export type RootAction =
  | MainAction
  | Settings.Action
  | MainContentLoading.Action
  | Randomizer.Action
  | TurnOrder.Action
  | Expeditions.Action
  | Snackbars.Action

export const initialState = {
  Settings: Settings.initialState,
  MainContentLoading: MainContentLoading.initialState,
  Randomizer: Randomizer.initialState,
  TurnOrder: TurnOrder.initialState,
  Expeditions: Expeditions.initialState,
  Snackbars: Snackbars.initialState,
}

export const MainReducer: LoopReducer<RootState, RootAction> = (
  state: RootState = initialState,
  action: RootAction
) => {
  switch (action.type) {
    case ActionTypes.USER_CONFIGURATION_GET: {
      return loop(
        state,
        Cmd.list([
          Cmd.action(
            actions.Settings.Expansions.Expansions.selected.fetchFromDB()
          ),
          Cmd.action(actions.Settings.Expansions.Languages.fetchFromDB()),
          Cmd.action(actions.Settings.Expansions.Cards.selected.fetchFromDB()),
          Cmd.action(
            actions.Settings.Expansions.Nemeses.selected.fetchFromDB()
          ),
          Cmd.action(actions.Settings.Expansions.Mages.selected.fetchFromDB()),
          Cmd.action(
            actions.Settings.Expansions.BasicNemesisCards.selected.fetchFromDB()
          ),
          Cmd.action(
            actions.Settings.Expansions.UpgradedBasicNemesisCards.selected.fetchFromDB()
          ),
          Cmd.action(
            actions.Settings.Expansions.Treasures.selected.fetchFromDB()
          ),
          Cmd.action(
            actions.Settings.Expansions.Friends.selected.fetchFromDB()
          ),
          Cmd.action(actions.Settings.Expansions.Foes.selected.fetchFromDB()),
          Cmd.action(
            actions.Settings.Expansions.Banners.selected.fetchFromDB()
          ),
          Cmd.action(actions.Settings.SupplySetups.fetchFromDB()),
          Cmd.action(actions.TurnOrder.Configuration.fetchFromDB()),
          Cmd.action(actions.Expeditions.Expeditions.fetchFromDB()),
        ])
      )
    }

    case BackupActionTypes.EXPORT: {
      return loop(
        state,
        Cmd.run(exportToFile, {
          args: [state.Settings],
          successActionCreator: actions.Settings.Backup.exportSuccessful,
          failActionCreator: actions.Settings.Backup.exportFailed,
        })
      )
    }

    case BackupActionTypes.EXPORT_SUCCESS: {
      return loop(
        state,
        Cmd.action(
          actions.Snackbars.queue({
            type: 'success',
            message: 'Settings exported',
          })
        )
      )
    }

    case BackupActionTypes.EXPORT_FAILURE: {
      return loop(
        state,
        Cmd.action(
          actions.Snackbars.queue({
            type: 'error',
            message: `Settings export failed: ${action.payload.message}`,
          })
        )
      )
    }

    case BackupActionTypes.IMPORT: {
      return loop(
        state,
        Cmd.run(importFromFile, {
          args: [action.payload],
          successActionCreator: actions.Settings.Backup.importSuccessful,
          failActionCreator: actions.Settings.Backup.importFailed,
        })
      )
    }

    case BackupActionTypes.IMPORT_SUCCESS: {
      const { expansions, supplySetups, languages } = action.payload
      const { Expansions, SupplySetups } = actions.Settings

      // Replace the current state with the imported one, using the same
      // actions which are used to load the settings from the DB
      return loop(
        state,
        Cmd.list([
          Cmd.action(
            Expansions.Expansions.selected.fetchFromDBSuccessful(
              expansions.selectedExpansions
            )
          ),
          Cmd.action(
            Expansions.Cards.selected.fetchFromDBSuccessful(
              expansions.selectedCards
            )
          ),
          Cmd.action(
            Expansions.Nemeses.selected.fetchFromDBSuccessful(
              expansions.selectedNemeses
            )
          ),
          Cmd.action(
            Expansions.Mages.selected.fetchFromDBSuccessful(
              expansions.selectedMages
            )
          ),
          Cmd.action(
            Expansions.Treasures.selected.fetchFromDBSuccessful(
              expansions.selectedTreasures
            )
          ),
          Cmd.action(
            Expansions.BasicNemesisCards.selected.fetchFromDBSuccessful(
              expansions.selectedBasicNemesisCards
            )
          ),
          Cmd.action(
            Expansions.UpgradedBasicNemesisCards.selected.fetchFromDBSuccessful(
              expansions.selectedUpgradedBasicNemesisCards
            )
          ),
          Cmd.action(
            Expansions.Friends.selected.fetchFromDBSuccessful(
              expansions.selectedFriends
            )
          ),
          Cmd.action(
            Expansions.Foes.selected.fetchFromDBSuccessful(
              expansions.selectedFoes
            )
          ),
          Cmd.action(
            Expansions.Banners.selected.fetchFromDBSuccessful(
              expansions.selectedBanners
            )
          ),
          Cmd.action(SupplySetups.fetchFromDBSuccessful(supplySetups)),
          Cmd.action(
            Expansions.GlobalLanguage.fetchFromDBSuccessful(languages.global)
          ),
          Cmd.action(
            Expansions.Languages.fetchFromDBSuccessful(languages.byExpansion)
          ),
          Cmd.action(
            actions.Snackbars.queue({
              type: 'success',
              message: 'Settings imported',
            })
          ),
        ])
      )
    }

    case BackupActionTypes.IMPORT_FAILURE: {
      return loop(
        state,
        Cmd.action(
          actions.Snackbars.queue({
            type: 'error',
            message: `Settings import failed: ${action.payload.message}`,
          })
        )
      )
    }

    default: {
      return state
    }
  }
}

export const RootReducer = reduceReducers(
  MainReducer,
  combineReducers<RootState>({
    Settings: Settings.Reducer,
    MainContentLoading: MainContentLoading.Reducer,
    Randomizer: Randomizer.Reducer,
    TurnOrder: TurnOrder.Reducer,
    Expeditions: Expeditions.Reducer,
    Snackbars: Snackbars.Reducer,
  })
)
