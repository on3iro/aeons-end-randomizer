import React, { useCallback, useRef, useState } from 'react'
import { connect } from 'react-redux'

import { actions } from 'Redux/Store'
import useExpansionHandling from 'hooks/useExpansionHandling'
import { usePrompt } from 'hooks/useModal'

import ExpansionPanel from 'components/molecules/ExpansionPanel'
import Button from 'components/atoms/Button'
import H2 from 'components/atoms/H2'
import ButtonWrapper from './ButtonWrapper'

const mapDispatchToProps = {
  importSettings: actions.Settings.Backup.importSettings,
  exportSettings: actions.Settings.Backup.exportSettings,
}

type Props = typeof mapDispatchToProps

const ImportExport = ({ importSettings, exportSettings }: Props) => {
  const { expanded, createExpansionHandler } = useExpansionHandling()
  const expansionKey = 'importExport'
  const expansionHandler = createExpansionHandler(expansionKey)

  const fileInput = useRef<HTMLInputElement>(null)

  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const importPrompt = usePrompt()

  const openFileDialog = useCallback(() => fileInput.current?.click(), [])

  const handleFileSelection = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.currentTarget.files?.[0]

      if (file) {
        setSelectedFile(file)
        importPrompt.show()
      }

      // Reset, so that the same file can be selected again
      e.currentTarget.value = ''
    },
    [importPrompt]
  )

  const confirmImport = () => {
    if (selectedFile) {
      importSettings(selectedFile)
    }

    importPrompt.hide()
  }

  return (
    <React.Fragment>
      <ExpansionPanel
        expanded={expanded}
        expansionHandler={expansionHandler}
        expansionKey={expansionKey}
        summary="Import / Export Settings"
        data-test="ImportExport"
      >
        <ButtonWrapper>
          <Button
            color="primary"
            variant="outlined"
            onClick={openFileDialog}
            aria-label="Import"
            data-test="btn-import-settings"
          >
            Import
          </Button>
          <Button
            color="primary"
            variant="outlined"
            onClick={exportSettings}
            aria-label="Export"
            data-test="btn-export-settings"
          >
            Export
          </Button>
          <input
            ref={fileInput}
            type="file"
            accept=".json"
            onChange={handleFileSelection}
            style={{ display: 'none' }}
            data-test="input-import-settings"
          />
        </ButtonWrapper>
      </ExpansionPanel>
      <importPrompt.RenderPrompt
        titleColor="#333"
        titleLabel="Import settings"
        yesHandler={confirmImport}
        noHandler={importPrompt.hide}
      >
        <H2>
          Importing will replace your current settings. Do you really want to
          continue?
        </H2>
      </importPrompt.RenderPrompt>
    </React.Fragment>
  )
}

export default connect(null, mapDispatchToProps)(React.memo(ImportExport))
