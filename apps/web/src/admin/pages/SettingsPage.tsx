import { useEffect, useState } from 'react'
import { getSiteSettings, updateSiteSettings, type SiteSettings } from '../../services/siteSettingsApi'

export default function SettingsPage() {
  const [headScript, setHeadScript] = useState('')
  const [facebookPixelId, setFacebookPixelId] = useState('')
  const [facebookAccessToken, setFacebookAccessToken] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getSiteSettings()
      .then((data: SiteSettings) => {
        setHeadScript(data.headScript ?? '')
        setFacebookPixelId(data.facebookPixelId ?? '')
        setFacebookAccessToken(data.facebookAccessToken ?? '')
      })
      .catch(() => setError('Failed to load settings'))
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async () => {
    setSaving(true)
    setError(null)
    setSaved(false)
    try {
      await updateSiteSettings({
        headScript: headScript.trim() || null,
        facebookPixelId: facebookPixelId.trim() || null,
        facebookAccessToken: facebookAccessToken.trim() || null,
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch {
      setError('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-6 max-w-3xl">
      <h1 className="text-2xl font-semibold text-gray-900 mb-1">Page Settings</h1>
      <p className="text-sm text-gray-500 mb-8">
        Scripts added here are injected into the <code className="bg-gray-100 px-1 rounded">&lt;head&gt;</code> of every storefront page.
        Use this for Facebook Pixel, Google Analytics, or any other tracking/analytics code.
      </p>

      {loading ? (
        <div className="text-sm text-gray-500">Loading…</div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-4">
            <h2 className="text-sm font-semibold text-gray-900">Facebook Pixel</h2>
            <p className="mt-1 text-sm text-gray-600">
              Set the Pixel ID here for storefront tracking. The access token is stored for future
              server-side conversion events and is not exposed to the storefront.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Facebook Pixel ID</label>
            <input
              type="text"
              value={facebookPixelId}
              onChange={(e) => setFacebookPixelId(e.target.value)}
              placeholder="6835364276579394"
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Facebook Access Token</label>
            <input
              type="password"
              value={facebookAccessToken}
              onChange={(e) => setFacebookAccessToken(e.target.value)}
              placeholder="Enter Conversions API token"
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <p className="mt-1 text-xs text-gray-400">
              Stored securely in site settings. This token is not returned in storefront API responses.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Header Script
            </label>
            <textarea
              value={headScript}
              onChange={(e) => setHeadScript(e.target.value)}
              rows={16}
              spellCheck={false}
              className="w-full rounded-lg border border-gray-300 bg-gray-50 p-3 font-mono text-sm text-gray-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-y"
              placeholder={'<!-- Facebook Pixel -->\n<script>\n  !function(f,b,e,v,n,t,s) { ... }\n</script>\n\n<!-- Google Analytics -->\n<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXX"></script>'}
            />
            <p className="mt-1 text-xs text-gray-400">
              Optional raw HTML for extra scripts. Facebook Pixel now uses the dedicated fields above.
            </p>
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="flex items-center gap-3">
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
            {saved && (
              <span className="text-sm text-green-600 font-medium">Saved successfully</span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
