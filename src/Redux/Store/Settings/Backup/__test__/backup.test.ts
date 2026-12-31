import { saveAs } from 'file-saver'
import { get, set } from 'idb-keyval'

import configureStore from 'Redux/configureStore'
import { actions, initialState } from 'Redux/Store'
import { getLatestMigrationVersion } from '../../SupplySetups/migrations'
import { createBackup, parseBackup } from '../backup'

const mockDb = new Map<string, unknown>()
jest.mock('idb-keyval', () => ({
  get: jest.fn(),
  set: jest.fn(),
}))
jest.mock('file-saver', () => ({ saveAs: jest.fn() }))

const flush = () => new Promise((resolve) => setTimeout(resolve, 50))

const readBlob = (blob: Blob) =>
  new Promise<string>((resolve) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.readAsText(blob)
  })

const toFile = (content: unknown) =>
  new Blob([typeof content === 'string' ? content : JSON.stringify(content)])

const defaultBackup = () => createBackup(initialState.Settings)

describe('Settings | Backup', () => {
  beforeEach(() => {
    mockDb.clear()
    ;(get as jest.Mock).mockImplementation(async (key) => mockDb.get(key))
    ;(set as jest.Mock).mockImplementation(async (key, value) => {
      mockDb.set(key, value)
    })
    ;(saveAs as jest.Mock).mockReset()
  })

  it('should accept an export of the default settings without changes', () => {
    const backup = defaultBackup()
    expect(parseBackup(JSON.stringify(backup))).toEqual(backup)
  })

  it('should restore exported settings into an empty app', async () => {
    const source = configureStore(initialState)
    const { Expansions, SupplySetups } = actions.Settings
    const expansionId = initialState.Settings.Expansions.Expansions.ids[0]
    const { Cards, Friends, Foes, Banners } = initialState.Settings.Expansions

    source.dispatch(Expansions.Expansions.selected.toggleExpansion(expansionId))
    source.dispatch(Expansions.Cards.selected.toggleCard(Cards.selected[0]))
    source.dispatch(Expansions.Friends.selected.toggle(Friends.selected[0]))
    source.dispatch(Expansions.Foes.selected.toggle(Foes.selected[0]))
    source.dispatch(Expansions.Banners.selected.toggle(Banners.selected[0]))
    source.dispatch(Expansions.Languages.select(expansionId, 'DE'))
    source.dispatch(Expansions.GlobalLanguage.select('CUSTOM'))
    source.dispatch(
      SupplySetups.saveCustomSetup({
        id: 'custom',
        name: 'My setup',
        type: 'custom',
        active: true,
        tiles: [{ type: 'Gem', operation: 'ANY' }],
        isNew: true,
      })
    )
    source.dispatch(actions.Settings.Backup.exportSettings())
    await flush()

    const exported = await readBlob((saveAs as jest.Mock).mock.calls[0][0])
    expect(source.getState().Snackbars.queue).toEqual([
      { type: 'success', message: 'Settings exported' },
    ])

    mockDb.clear()
    const target = configureStore(initialState)
    target.dispatch(actions.Settings.Backup.importSettings(toFile(exported)))
    await flush()

    // Import runs the same supply setup migration as loading from the DB
    const expected = JSON.parse(exported)
    expected.supplySetups.migrationVersion = getLatestMigrationVersion()
    expect(createBackup(target.getState().Settings)).toEqual(expected)
    expect(mockDb.size).toBe(13)
    expect(target.getState().Snackbars.queue).toEqual([
      { type: 'success', message: 'Settings imported' },
    ])

    // Simulate an app reload
    const reloaded = configureStore(initialState)
    reloaded.dispatch(actions.Main.getUserConfiguration())
    await flush()

    // The global language is not loaded on startup, it gets derived from the
    // expansion languages by the settings page
    expected.languages.global = initialState.Settings.Expansions.GlobalLanguage
    expect(createBackup(reloaded.getState().Settings)).toEqual(expected)
  })

  it.each([
    ['broken JSON', '{'],
    ['another JSON file', { name: 'an expedition' }],
    ['unknown version', { ...defaultBackup(), version: 99 }],
    [
      'missing supply setup',
      {
        ...defaultBackup(),
        supplySetups: {
          ...initialState.Settings.SupplySetups,
          Custom: { setups: {}, ids: ['nope'] },
        },
      },
    ],
  ])('should reject %s and keep current settings', async (_, content) => {
    const store = configureStore(initialState)
    store.dispatch(actions.Settings.Backup.importSettings(toFile(content)))
    await flush()

    expect(mockDb.size).toBe(0)
    expect(store.getState().Settings).toEqual(initialState.Settings)
    expect(store.getState().Snackbars.queue[0].type).toBe('error')
  })

  it('should drop ids which do not exist in the game data', () => {
    const backup = defaultBackup()
    backup.expansions = {
      ...backup.expansions,
      selectedExpansions: ['does-not-exist'],
    }

    expect(
      parseBackup(JSON.stringify(backup)).expansions.selectedExpansions
    ).toEqual([])
  })
})
