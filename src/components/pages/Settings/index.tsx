import React from 'react'

import Expansions from './Expansions'
import Supply from './Supply'
import Language from './Language'
import ImportExport from './ImportExport'

const Settings = () => (
  <React.Fragment>
    <Expansions />
    <Supply />
    <Language />
    <ImportExport />
  </React.Fragment>
)

export default React.memo(Settings)
