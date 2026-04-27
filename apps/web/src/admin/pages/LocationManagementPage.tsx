import { useEffect, useState } from 'react'
import { MapPinned } from 'lucide-react'
import { toast } from '@heroui/react'
import {
  createAdminPincode,
  deleteAdminPincode,
  getAdminPincodes,
  getAdminStates,
  importAdminPincodesCsv,
  updateAdminPincode,
  updateAdminPincodeStatus,
  updateAdminStateStatus,
  type AdminPincode,
  type AdminPincodeImportResult,
  type AdminState,
} from '../../services/locationStatesApi'

function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  URL.revokeObjectURL(url)
}

export default function LocationManagementPage() {
  const [activeTab, setActiveTab] = useState<'states' | 'pincodes'>('states')
  const [states, setStates] = useState<AdminState[]>([])
  const [selectedStateId, setSelectedStateId] = useState<number | null>(null)
  const [selectedStateName, setSelectedStateName] = useState<string>('')
  const [pincodes, setPincodes] = useState<AdminPincode[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingStateId, setUpdatingStateId] = useState<number | null>(null)
  const [loadingPincodes, setLoadingPincodes] = useState(false)
  const [updatingPincodeId, setUpdatingPincodeId] = useState<number | null>(null)
  const [newPincode, setNewPincode] = useState('')
  const [editingPincodeId, setEditingPincodeId] = useState<number | null>(null)
  const [editingPincodeCode, setEditingPincodeCode] = useState('')
  const [csvFile, setCsvFile] = useState<File | null>(null)
  const [importingCsv, setImportingCsv] = useState(false)
  const [importSummary, setImportSummary] = useState<AdminPincodeImportResult | null>(null)

  const loadStates = async () => {
    try {
      setLoading(true)
      const loadedStates = await getAdminStates()
      setStates(loadedStates)

      if (loadedStates.length > 0 && !selectedStateId) {
        setSelectedStateId(loadedStates[0].id)
        setSelectedStateName(loadedStates[0].name)
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load states'
      toast.danger(message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadStates()
  }, [])

  const loadPincodes = async (stateId: number) => {
    try {
      setLoadingPincodes(true)
      setPincodes(await getAdminPincodes(stateId))
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load pincodes'
      toast.danger(message)
    } finally {
      setLoadingPincodes(false)
    }
  }

  useEffect(() => {
    if (selectedStateId) {
      loadPincodes(selectedStateId)
    }
  }, [selectedStateId])

  const handleToggleState = async (state: AdminState) => {
    try {
      setUpdatingStateId(state.id)
      await updateAdminStateStatus(state.id, !state.isActive)
      setStates((prev) =>
        prev.map((item) => (item.id === state.id ? { ...item, isActive: !item.isActive } : item))
      )
      toast.success(`State ${state.isActive ? 'disabled' : 'enabled'} successfully`)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update state status'
      toast.danger(message)
    } finally {
      setUpdatingStateId(null)
    }
  }

  const handleSelectState = (state: AdminState) => {
    setSelectedStateId(state.id)
    setSelectedStateName(state.name)
    setEditingPincodeId(null)
    setEditingPincodeCode('')
    setImportSummary(null)
  }

  const handleCreatePincode = async () => {
    if (!selectedStateId) {
      toast.danger('Please select a state first')
      return
    }

    const code = newPincode.trim()
    if (!/^\d{6}$/.test(code)) {
      toast.danger('Pincode must be 6 digits')
      return
    }

    try {
      await createAdminPincode(selectedStateId, code, true)
      setNewPincode('')
      toast.success('Pincode created successfully')
      await loadPincodes(selectedStateId)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create pincode'
      toast.danger(message)
    }
  }

  const handleStartEditPincode = (pincode: AdminPincode) => {
    setEditingPincodeId(pincode.id)
    setEditingPincodeCode(pincode.code)
  }

  const handleSavePincode = async (pincodeId: number) => {
    const code = editingPincodeCode.trim()
    if (!/^\d{6}$/.test(code)) {
      toast.danger('Pincode must be 6 digits')
      return
    }

    try {
      await updateAdminPincode(pincodeId, { code })
      toast.success('Pincode updated successfully')
      setEditingPincodeId(null)
      setEditingPincodeCode('')
      if (selectedStateId) {
        await loadPincodes(selectedStateId)
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update pincode'
      toast.danger(message)
    }
  }

  const handleTogglePincodeStatus = async (pincode: AdminPincode) => {
    try {
      setUpdatingPincodeId(pincode.id)
      await updateAdminPincodeStatus(pincode.id, !pincode.isActive)
      setPincodes((prev) =>
        prev.map((item) => (item.id === pincode.id ? { ...item, isActive: !item.isActive } : item))
      )
      toast.success(`Pincode ${pincode.isActive ? 'disabled' : 'enabled'} successfully`)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update pincode status'
      toast.danger(message)
    } finally {
      setUpdatingPincodeId(null)
    }
  }

  const handleDeletePincode = async (pincodeId: number) => {
    try {
      await deleteAdminPincode(pincodeId)
      toast.success('Pincode deleted successfully')
      if (selectedStateId) {
        await loadPincodes(selectedStateId)
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete pincode'
      toast.danger(message)
    }
  }

  const handleImportPincodes = async () => {
    if (!csvFile) {
      toast.danger('Please choose a CSV file first')
      return
    }

    try {
      setImportingCsv(true)
      const summary = await importAdminPincodesCsv(selectedStateId, csvFile)
      setImportSummary(summary)
      setCsvFile(null)
      toast.success(`Imported ${summary.importedCount} pincodes successfully`)
      if (selectedStateId) {
        await loadPincodes(selectedStateId)
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to import pincodes'
      toast.danger(message)
    } finally {
      setImportingCsv(false)
    }
  }

  const handleDownloadSampleCsv = () => {
    downloadTextFile(
      'pincode-import-sample.csv',
      ['state_code,state_name,pincode', 'GJ,Gujarat,395006', 'MH,Maharashtra,400001', ',Gujarat,395007'].join('\n'),
      'text/csv;charset=utf-8'
    )
  }

  const handleDownloadImportErrors = () => {
    if (!importSummary?.invalidRows?.length) {
      toast.danger('No import errors to export')
      return
    }

    const csv = [
      'row_number,row_data,reason',
      ...importSummary.invalidRows.map((row) =>
        [row.rowNumber, row.rowData, row.reason]
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(',')
      ),
    ].join('\n')

    downloadTextFile('pincode-import-errors.csv', csv, 'text/csv;charset=utf-8')
  }

  return (
    <div className="min-h-full bg-gray-50 p-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <div>
          <div className="flex items-center gap-3">
            <MapPinned className="h-8 w-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">Location Management</h1>
          </div>
          <p className="mt-2 text-gray-600">States loaded from database.</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-2 shadow-sm inline-flex w-fit gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('states')}
            className={`rounded-md px-4 py-2 text-sm font-medium ${activeTab === 'states' ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100'}`}
          >
            States
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('pincodes')}
            className={`rounded-md px-4 py-2 text-sm font-medium ${activeTab === 'pincodes' ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100'}`}
          >
            Pincodes
          </button>
        </div>

        {activeTab === 'states' ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          {loading ? (
            <div className="py-10 text-center text-sm text-gray-500">Loading states...</div>
          ) : states.length === 0 ? (
            <div className="py-10 text-center text-sm text-gray-500">No states found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead>
                  <tr className="text-left text-gray-500">
                    <th className="py-3 pr-4 font-medium">ID</th>
                    <th className="py-3 pr-4 font-medium">Name</th>
                    <th className="py-3 pr-4 font-medium">Code</th>
                    <th className="py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {states.map((state) => (
                    <tr key={state.id}>
                      <td className="py-4 pr-4 text-gray-600">{state.id}</td>
                      <td className="py-4 pr-4 font-medium text-gray-900">{state.name}</td>
                      <td className="py-4 pr-4 text-gray-600">{state.code}</td>
                      <td className="py-4">
                        <span className={`rounded-full px-2 py-1 text-xs ${state.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                          {state.isActive ? 'Active' : 'Inactive'}
                        </span>
                        <button
                          type="button"
                          disabled={updatingStateId === state.id}
                          onClick={() => handleToggleState(state)}
                          className={`ml-3 rounded-md px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-60 ${state.isActive ? 'border border-red-200 text-red-700 hover:bg-red-50' : 'border border-emerald-200 text-emerald-700 hover:bg-emerald-50'}`}
                        >
                          {updatingStateId === state.id
                            ? 'Updating...'
                            : state.isActive
                              ? 'Disable'
                              : 'Enable'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        ) : null}

        {activeTab === 'pincodes' ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Pincode Management</h2>
              <p className="text-sm text-gray-600">
                {selectedStateId ? `Selected state: ${selectedStateName}` : 'Select a state to manage pincodes'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={selectedStateId ?? ''}
                onChange={(event) => {
                  const nextStateId = Number(event.target.value)
                  const state = states.find((item) => item.id === nextStateId)
                  if (state) {
                    handleSelectState(state)
                  }
                }}
                className="rounded-md border border-gray-300 px-3 py-2 text-sm"
              >
                <option value="" disabled>
                  Select state
                </option>
                {states.map((state) => (
                  <option key={state.id} value={state.id}>
                    {state.name} ({state.code})
                  </option>
                ))}
              </select>
              <input
                value={newPincode}
                onChange={(event) => setNewPincode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="Enter 6-digit pincode"
                className="rounded-md border border-gray-300 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={handleCreatePincode}
                disabled={!selectedStateId}
                className="rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
              >
                Add Pincode
              </button>
            </div>
          </div>

          <div className="mb-6 rounded-xl border border-dashed border-blue-200 bg-blue-50/50 p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h3 className="text-sm font-semibold text-gray-900">Import pincodes from CSV</h3>
                <p className="mt-1 text-xs text-gray-600">
                  Upload a CSV with <span className="font-semibold">pincode</span> plus optional <span className="font-semibold">state_code</span> or <span className="font-semibold">state_name</span>. If state columns are missing, the selected state is used as fallback.
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={handleDownloadSampleCsv}
                  className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                >
                  Download Sample CSV
                </button>
                <input
                  type="file"
                  accept=".csv,text/csv"
                  onChange={(event) => {
                    setCsvFile(event.target.files?.[0] ?? null)
                    setImportSummary(null)
                  }}
                  className="max-w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={handleImportPincodes}
                  disabled={!csvFile || importingCsv}
                  className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {importingCsv ? 'Importing...' : 'Import CSV'}
                </button>
              </div>
            </div>

            {importSummary ? (
              <div className="mt-3 space-y-3">
                <div className="grid gap-2 text-xs text-gray-700 sm:grid-cols-4">
                  <div className="rounded-md bg-white px-3 py-2">Rows: {importSummary.totalRows}</div>
                  <div className="rounded-md bg-white px-3 py-2">Imported: {importSummary.importedCount}</div>
                  <div className="rounded-md bg-white px-3 py-2">Duplicates: {importSummary.duplicateCount}</div>
                  <div className="rounded-md bg-white px-3 py-2">Invalid: {importSummary.invalidCount}</div>
                </div>

                {importSummary.invalidRows?.length ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadImportErrors}
                      className="rounded-md border border-red-200 bg-white px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50"
                    >
                      Download Error CSV
                    </button>
                    <span className="text-xs text-gray-600">
                      {importSummary.invalidRows.length} row(s) could not be imported.
                    </span>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>

          {loadingPincodes ? (
            <div className="py-10 text-center text-sm text-gray-500">Loading pincodes...</div>
          ) : !selectedStateId ? (
            <div className="py-10 text-center text-sm text-gray-500">Please select a state first.</div>
          ) : pincodes.length === 0 ? (
            <div className="py-10 text-center text-sm text-gray-500">No pincodes found for this state.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead>
                  <tr className="text-left text-gray-500">
                    <th className="py-3 pr-4 font-medium">ID</th>
                    <th className="py-3 pr-4 font-medium">Pincode</th>
                    <th className="py-3 pr-4 font-medium">Status</th>
                    <th className="py-3 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {pincodes.map((pincode) => (
                    <tr key={pincode.id}>
                      <td className="py-4 pr-4 text-gray-600">{pincode.id}</td>
                      <td className="py-4 pr-4 font-medium text-gray-900">
                        {editingPincodeId === pincode.id ? (
                          <input
                            value={editingPincodeCode}
                            onChange={(event) => setEditingPincodeCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                            className="rounded-md border border-gray-300 px-2 py-1 text-sm"
                          />
                        ) : (
                          pincode.code
                        )}
                      </td>
                      <td className="py-4 pr-4">
                        <span className={`rounded-full px-2 py-1 text-xs ${pincode.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                          {pincode.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          {editingPincodeId === pincode.id ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleSavePincode(pincode.id)}
                                className="rounded-md border border-blue-200 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-50"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingPincodeId(null)
                                  setEditingPincodeCode('')
                                }}
                                className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleStartEditPincode(pincode)}
                              className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
                            >
                              Edit
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={updatingPincodeId === pincode.id}
                            onClick={() => handleTogglePincodeStatus(pincode)}
                            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-60 ${pincode.isActive ? 'border border-red-200 text-red-700 hover:bg-red-50' : 'border border-emerald-200 text-emerald-700 hover:bg-emerald-50'}`}
                          >
                            {updatingPincodeId === pincode.id
                              ? 'Updating...'
                              : pincode.isActive
                                ? 'Disable'
                                : 'Enable'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePincode(pincode.id)}
                            className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        ) : null}
      </div>
    </div>
  )
}
