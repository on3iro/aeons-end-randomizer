import { saveAs } from 'file-saver'
import { set as setToDb } from 'idb-keyval'

import { State as SettingsState } from '..'
import { SUPPLY_DB_KEY } from '../SupplySetups/constants'
import { BANNERS_DB_KEY } from '../Expansions/Banners/constants'
import { BASIC_NEMESIS_CARDS_DB_KEY } from '../Expansions/BasicNemesisCards/constants'
import { CARDS_DB_KEY } from '../Expansions/Cards/constants'
import { EXPANSIONS_DB_KEY } from '../Expansions/Expansions/constants'
import { FOES_DB_KEY } from '../Expansions/Foes/constants'
import { FRIENDS_DB_KEY } from '../Expansions/Friends/constants'
import { GLOBAL_LANGUAGE_DB_KEY } from '../Expansions/GlobalLanguage/constants'
import { LANGUAGE_DB_KEY } from '../Expansions/Languages/constants'
import { MAGES_DB_KEY } from '../Expansions/Mages/constants'
import { NEMESES_DB_KEY } from '../Expansions/Nemeses/constants'
import { TREASURES_DB_KEY } from '../Expansions/Treasures/constants'
import { UPGRADED_BASIC_NEMESIS_CARDS_DB_KEY } from '../Expansions/UpgradedBasicNemesisCards/constants'
import { createBackup, parseBackup } from './backup'

export const BACKUP_FILE_NAME = 'aeons-end-randomizer-settings.json'

export const exportToFile = (settings: SettingsState) => {
  const json = JSON.stringify(createBackup(settings), undefined, 4)
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' })

  saveAs(blob, BACKUP_FILE_NAME)
}

const readFile = (file: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error('The file could not be read.'))
    reader.readAsText(file)
  })

export const importFromFile = async (file: Blob) => {
  const backup = parseBackup(await readFile(file))
  const { expansions, supplySetups, languages } = backup

  await Promise.all([
    setToDb(EXPANSIONS_DB_KEY, expansions.selectedExpansions),
    setToDb(CARDS_DB_KEY, expansions.selectedCards),
    setToDb(NEMESES_DB_KEY, expansions.selectedNemeses),
    setToDb(MAGES_DB_KEY, expansions.selectedMages),
    setToDb(TREASURES_DB_KEY, expansions.selectedTreasures),
    setToDb(BASIC_NEMESIS_CARDS_DB_KEY, expansions.selectedBasicNemesisCards),
    setToDb(
      UPGRADED_BASIC_NEMESIS_CARDS_DB_KEY,
      expansions.selectedUpgradedBasicNemesisCards
    ),
    setToDb(FRIENDS_DB_KEY, expansions.selectedFriends),
    setToDb(FOES_DB_KEY, expansions.selectedFoes),
    setToDb(BANNERS_DB_KEY, expansions.selectedBanners),
    setToDb(SUPPLY_DB_KEY, supplySetups),
    setToDb(GLOBAL_LANGUAGE_DB_KEY, languages.global),
    setToDb(LANGUAGE_DB_KEY, languages.byExpansion),
  ])

  return backup
}
