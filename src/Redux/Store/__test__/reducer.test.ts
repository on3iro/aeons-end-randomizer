import { Cmd, getCmd, ListCmd } from 'redux-loop'

import { actions, initialState, MainReducer } from '..'

describe('Root | MainReducer', () => {
  it('should fetch Friends, Foes and Banners on USER_CONFIGURATION_GET', () => {
    const result = MainReducer(
      initialState,
      actions.Main.getUserConfiguration()
    )

    const { cmds } = getCmd(result) as ListCmd
    const { Friends, Foes, Banners } = actions.Settings.Expansions

    expect(cmds).toContainEqual(Cmd.action(Friends.selected.fetchFromDB()))
    expect(cmds).toContainEqual(Cmd.action(Foes.selected.fetchFromDB()))
    expect(cmds).toContainEqual(Cmd.action(Banners.selected.fetchFromDB()))
  })
})
