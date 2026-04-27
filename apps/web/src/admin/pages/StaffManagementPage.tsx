import { useEffect, useMemo, useState } from 'react'
import { ShieldCheck, UserPlus, Users } from 'lucide-react'
import { toast } from '@heroui/react'
import { useAuthStore } from '../../store/authStore'
import {
  createStaffUser,
  deleteStaffUser,
  getStaffUsers,
  updateStaffUser,
  type StaffUser,
} from '../../services/staffApi'

type StaffFormState = {
  fullName: string
  email: string
  password: string
  role: 'super_admin' | 'staff'
  isActive: boolean
}

const initialFormState: StaffFormState = {
  fullName: '',
  email: '',
  password: '',
  role: 'staff',
  isActive: true,
}

export default function StaffManagementPage() {
  const currentUser = useAuthStore((state) => state.user)
  const canManageStaff = currentUser?.role === 'super_admin'
  const [staff, setStaff] = useState<StaffUser[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState<StaffFormState>(initialFormState)
  const [editingUserId, setEditingUserId] = useState<number | null>(null)

  const activeCount = useMemo(() => staff.filter((item) => item.isActive).length, [staff])

  const loadStaff = async () => {
    try {
      setLoading(true)
      setStaff(await getStaffUsers())
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load staff'
      toast.danger(message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadStaff()
  }, [])

  const resetForm = () => {
    setForm(initialFormState)
    setEditingUserId(null)
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!form.fullName.trim() || !form.email.trim()) {
      toast.danger('Name and email are required')
      return
    }

    if (!editingUserId && !form.password.trim()) {
      toast.danger('Password is required for new staff user')
      return
    }

    try {
      setSubmitting(true)

      if (editingUserId) {
        await updateStaffUser(editingUserId, {
          fullName: form.fullName.trim(),
          role: form.role,
          isActive: form.isActive,
          ...(form.password.trim() ? { password: form.password } : {}),
        })
        toast.success('Staff user updated')
      } else {
        await createStaffUser({
          fullName: form.fullName.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
          role: form.role,
          isActive: form.isActive,
        })
        toast.success('Staff user created')
      }

      resetForm()
      await loadStaff()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to save staff user'
      toast.danger(message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (item: StaffUser) => {
    setEditingUserId(item.id)
    setForm({
      fullName: item.fullName ?? '',
      email: item.email,
      password: '',
      role: item.role,
      isActive: item.isActive,
    })
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteStaffUser(id)
      toast.success('Staff user deleted')
      await loadStaff()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete staff user'
      toast.danger(message)
    }
  }

  return (
    <div className="min-h-full bg-gray-50 p-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <Users className="h-8 w-8 text-blue-600" />
              <h1 className="text-3xl font-bold text-gray-900">Staff Management</h1>
            </div>
            <p className="mt-2 text-gray-600">Create and manage admin users.</p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
            <div className="text-sm text-gray-600">Active staff</div>
            <div className="text-2xl font-bold text-gray-900">{activeCount}</div>
          </div>
        </div>

        {canManageStaff ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900">
              <UserPlus className="h-5 w-5" />
              {editingUserId ? 'Edit Staff User' : 'Add Staff User'}
            </div>

            <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
              <label className="flex flex-col gap-2 text-sm text-gray-700">
                Full Name
                <input
                  value={form.fullName}
                  onChange={(event) => setForm((prev) => ({ ...prev, fullName: event.target.value }))}
                  className="rounded-lg border border-gray-300 px-3 py-2"
                  placeholder="Enter full name"
                />
              </label>

              <label className="flex flex-col gap-2 text-sm text-gray-700">
                Email
                <input
                  value={form.email}
                  disabled={Boolean(editingUserId)}
                  onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
                  className="rounded-lg border border-gray-300 px-3 py-2 disabled:bg-gray-100"
                  placeholder="name@company.com"
                />
              </label>

              <label className="flex flex-col gap-2 text-sm text-gray-700">
                Password {editingUserId ? '(optional)' : ''}
                <input
                  type="password"
                  value={form.password}
                  onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
                  className="rounded-lg border border-gray-300 px-3 py-2"
                  placeholder={editingUserId ? 'Leave empty to keep current password' : 'Create password'}
                />
              </label>

              <label className="flex flex-col gap-2 text-sm text-gray-700">
                Role
                <select
                  value={form.role}
                  onChange={(event) => setForm((prev) => ({ ...prev, role: event.target.value as 'super_admin' | 'staff' }))}
                  className="rounded-lg border border-gray-300 px-3 py-2"
                >
                  <option value="super_admin">Super Admin</option>
                  <option value="staff">Staff</option>
                </select>
              </label>

              <label className="flex items-center gap-2 text-sm text-gray-700 md:col-span-2">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(event) => setForm((prev) => ({ ...prev, isActive: event.target.checked }))}
                />
                Active account
              </label>

              <div className="md:col-span-2 flex gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {submitting ? 'Saving...' : editingUserId ? 'Update Staff' : 'Create Staff'}
                </button>
                {editingUserId ? (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                  >
                    Cancel Edit
                  </button>
                ) : null}
              </div>
            </form>
          </div>
        ) : null}

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900">
            <ShieldCheck className="h-5 w-5" />
            Staff Users
          </div>

          {loading ? (
            <div className="py-10 text-center text-sm text-gray-500">Loading staff...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead>
                  <tr className="text-left text-gray-500">
                    <th className="py-3 pr-4 font-medium">Name</th>
                    <th className="py-3 pr-4 font-medium">Email</th>
                    <th className="py-3 pr-4 font-medium">Role</th>
                    <th className="py-3 pr-4 font-medium">Status</th>
                    <th className="py-3 pr-4 font-medium">Last Login</th>
                    {canManageStaff ? <th className="py-3 font-medium">Actions</th> : null}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {staff.map((item) => (
                    <tr key={item.id}>
                      <td className="py-4 pr-4 text-gray-900 font-medium">{item.fullName || '-'}</td>
                      <td className="py-4 pr-4 text-gray-600">{item.email}</td>
                      <td className="py-4 pr-4 text-gray-600">{item.role}</td>
                      <td className="py-4 pr-4">
                        <span className={`rounded-full px-2 py-1 text-xs ${item.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                          {item.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-4 pr-4 text-gray-600">
                        {item.lastLoginAt ? new Date(item.lastLoginAt).toLocaleString('en-IN') : 'Never'}
                      </td>
                      {canManageStaff ? (
                        <td className="py-4">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleEdit(item)}
                              className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(item.id)}
                              className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      ) : null}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
