import { State as SupplySetupsState } from '../SupplySetups/types'
import { State as LanguagesState } from '../Expansions/Languages/types'
import { GlobalLanguageKey } from '../Expansions/types'

export const BACKUP_VERSION = 1

export type SettingsBackup = {
  version: number
  expansions: {
    selectedExpansions: string[]
    selectedCards: string[]
    selectedNemeses: string[]
    selectedMages: string[]
    selectedTreasures: string[]
    selectedBasicNemesisCards: string[]
    selectedUpgradedBasicNemesisCards: string[]
    selectedFriends: string[]
    selectedFoes: string[]
    selectedBanners: string[]
  }
  supplySetups: SupplySetupsState
  languages: {
    global: GlobalLanguageKey
    byExpansion: LanguagesState
  }
}
