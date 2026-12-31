import Ajv from 'ajv'
import AERData from 'aer-data/src/index'

import { State as SettingsState } from '..'
import { schema } from './schema'
import { BACKUP_VERSION, SettingsBackup } from './types'

export const createBackup = ({
  Expansions,
  SupplySetups,
}: SettingsState): SettingsBackup => ({
  version: BACKUP_VERSION,
  expansions: {
    selectedExpansions: Expansions.Expansions.selected,
    selectedCards: Expansions.Cards.selected,
    selectedNemeses: Expansions.Nemeses.selected,
    selectedMages: Expansions.Mages.selected,
    selectedTreasures: Expansions.Treasures.selected,
    selectedBasicNemesisCards: Expansions.BasicNemesisCards.selected,
    selectedUpgradedBasicNemesisCards:
      Expansions.UpgradedBasicNemesisCards.selected,
    selectedFriends: Expansions.Friends.selected,
    selectedFoes: Expansions.Foes.selected,
    selectedBanners: Expansions.Banners.selected,
  },
  supplySetups: SupplySetups,
  languages: {
    global: Expansions.GlobalLanguage,
    byExpansion: Expansions.Languages,
  },
})

const data = AERData.normalizedData.ENG

const knownIds: {
  [K in keyof SettingsBackup['expansions']]: ReadonlyArray<string>
} = {
  selectedExpansions: data.expansionIds,
  selectedCards: data.cardIds,
  selectedNemeses: data.nemesisIds,
  selectedMages: data.mageIds,
  selectedTreasures: data.treasureIds,
  selectedBasicNemesisCards: data.basicNemesisCardIds,
  selectedUpgradedBasicNemesisCards: data.upgradedBasicNemesisCardIds,
  selectedFriends: data.friendIds,
  selectedFoes: data.foeIds,
  selectedBanners: data.bannerIds,
}

/**
 * Parses and validates the content of an exported settings file.
 * Throws if the content can not be used.
 */
export const parseBackup = (json: string): SettingsBackup => {
  let backup: SettingsBackup

  try {
    backup = JSON.parse(json)
  } catch {
    throw new Error('The file is not valid JSON.')
  }

  const validator = new Ajv()

  if (!validator.validate(schema, backup)) {
    const error = validator.errors && validator.errors[0]
    throw new Error(
      `The file is not a valid settings export (${error?.dataPath} ${error?.message}).`
    )
  }

  const { Predefined, Custom } = backup.supplySetups
  const hasMissingSetup = [Predefined, Custom].some(({ setups, ids }) =>
    ids.some((id) => !setups[id])
  )

  if (hasMissingSetup) {
    throw new Error('The file references a missing supply setup.')
  }

  // Ids which do not exist in the game data would crash the app,
  // so we drop them
  const expansions = { ...backup.expansions }
  const keys = Object.keys(knownIds) as Array<keyof typeof knownIds>
  keys.forEach((key) => {
    expansions[key] = expansions[key].filter((id) => knownIds[key].includes(id))
  })

  return { ...backup, expansions }
}
