import { LANGUAGE_KEYS } from '../Expansions/types'
import { BACKUP_VERSION } from './types'

const object = (properties: { [key: string]: object }) => ({
  type: 'object',
  properties,
  required: Object.keys(properties),
})

const stringList = { type: 'array', items: { type: 'string' } }

const setup = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    name: { type: 'string' },
    active: { type: 'boolean' },
    tiles: {
      type: 'array',
      items: object({
        type: { enum: ['ANY', 'EMPTY', 'Gem', 'Relic', 'Spell'] },
      }),
    },
  },
  required: ['id', 'name', 'active', 'tiles'],
}

const marketSetups = object({
  setups: { type: 'object', additionalProperties: setup },
  ids: stringList,
})

export const schema = object({
  version: { enum: [BACKUP_VERSION] },
  expansions: object({
    selectedExpansions: stringList,
    selectedCards: stringList,
    selectedNemeses: stringList,
    selectedMages: stringList,
    selectedTreasures: stringList,
    selectedBasicNemesisCards: stringList,
    selectedUpgradedBasicNemesisCards: stringList,
    selectedFriends: stringList,
    selectedFoes: stringList,
    selectedBanners: stringList,
  }),
  supplySetups: object({
    Predefined: marketSetups,
    Custom: marketSetups,
    migrationVersion: { type: 'number' },
  }),
  languages: object({
    global: { enum: [...LANGUAGE_KEYS, 'CUSTOM'] },
    byExpansion: {
      type: 'object',
      additionalProperties: { enum: LANGUAGE_KEYS },
    },
  }),
})
