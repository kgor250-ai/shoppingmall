'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { saveMallAsset, deleteMallAsset, toggleMallAsset } from '@/actions/assets'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Film, Trash2, CheckCircle2, XCircle, Plus } from 'lucide-react'

interface AssetManagerClientProps {
  role: 'ADMIN' | 'STORE_OWNER'
  assets: any[]
  stores: { id: string; name: string; storeNumber: string }[]
  floors: { code: string; name: string }[]
  products: { id: string; name: string; sku: string; storeId: string }[]
  lockedStoreId?: string
}

const ADMIN_ASSET_TYPES = [
  'MALL_IMAGE',
  'FLOOR_IMAGE',
  'ENTRANCE_IMAGE',
  'INTERIOR_IMAGE',
  'VIDEO',
  'CHARACTER_IMAGE',
  'PRODUCT_IMAGE',
  'PANORAMA_IMAGE',
  'FALLBACK',
]

const STORE_ASSET_TYPES = [
  'ENTRANCE_IMAGE',
  'INTERIOR_IMAGE',
  'VIDEO',
  'CHARACTER_IMAGE',
  'PRODUCT_IMAGE',
  'PANORAMA_IMAGE',
  'FALLBACK',
]

const VERIFIED_PRESETS = [
  { label: 'Aurelia Mall Cutaway', url: '/aurelia/mall-realistic-view.jpg' },
  { label: 'Fashion Atelier', url: '/aurelia/atelier.jpg' },
  { label: 'Fine Dining Lounge', url: '/aurelia/dining.jpg' },
  { label: 'High Jewellery Vitrine', url: '/aurelia/jewelry.jpg' },
  { label: 'Grand Atrium Hero', url: '/aurelia/hero.jpg' },
]

export function AssetManagerClient({
  role,
  assets,
  stores,
  floors,
  products,
  lockedStoreId,
}: AssetManagerClientProps) {
  const router = useRouter()
  const [scope, setScope] = useState<'MALL' | 'FLOOR' | 'STORE' | 'PRODUCT'>(
    role === 'STORE_OWNER' ? 'STORE' : 'STORE'
  )
  const [assetType, setAssetType] = useState<string>('INTERIOR_IMAGE')
  const [refId, setRefId] = useState<string>(
    lockedStoreId || stores[0]?.id || 'global'
  )
  const [title, setTitle] = useState<string>('')
  const [url, setUrl] = useState<string>('')
  const [posterUrl, setPosterUrl] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [success, setSuccess] = useState<string>('')
  const [submitting, setSubmitting] = useState<boolean>(false)

  const allowedTypes = role === 'ADMIN' ? ADMIN_ASSET_TYPES : STORE_ASSET_TYPES

  const handleScopeChange = (nextScope: 'MALL' | 'FLOOR' | 'STORE' | 'PRODUCT') => {
    setScope(nextScope)
    if (nextScope === 'MALL') setRefId('global')
    else if (nextScope === 'FLOOR') setRefId(floors[0]?.code || 'G')
    else if (nextScope === 'STORE') setRefId(lockedStoreId || stores[0]?.id || '')
    else if (nextScope === 'PRODUCT') setRefId(products[0]?.id || '')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    setSuccess('')

    const fd = new FormData()
    fd.append('scope', scope)
    fd.append('refId', refId)
    fd.append('assetType', assetType)
    fd.append('title', title)
    fd.append('url', url)
    if (posterUrl) fd.append('posterUrl', posterUrl)

    const res = await saveMallAsset(fd)
    if (res.error) {
      setError(res.error)
    } else {
      setSuccess('Asset saved successfully and synchronized with the interactive mall experience.')
      setTitle('')
      setUrl('')
      setPosterUrl('')
      router.refresh()
    }
    setSubmitting(false)
  }

  const handleToggle = async (id: string, current: boolean) => {
    await toggleMallAsset(id, !current)
    router.refresh()
  }

  const handleDelete = async (id: string) => {
    await deleteMallAsset(id)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Plus className="h-5 w-5 text-amber-600" />
            <span>Register Visual or Video Asset</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="scope">Asset Scope</Label>
                <select
                  id="scope"
                  value={scope}
                  onChange={(e) => handleScopeChange(e.target.value as any)}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                >
                  {role === 'ADMIN' && <option value="MALL">Mall-Wide</option>}
                  {role === 'ADMIN' && <option value="FLOOR">Floor Level</option>}
                  <option value="STORE">Store</option>
                  <option value="PRODUCT">Product</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="assetType">Asset Type</Label>
                <select
                  id="assetType"
                  value={assetType}
                  onChange={(e) => setAssetType(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                >
                  {allowedTypes.map((t) => (
                    <option key={t} value={t}>
                      {t.replace(/_/g, ' ')}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="refId">Target Reference</Label>
                {scope === 'MALL' ? (
                  <Input id="refId" value="global" readOnly />
                ) : scope === 'FLOOR' ? (
                  <select
                    id="refId"
                    value={refId}
                    onChange={(e) => setRefId(e.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                  >
                    {floors.map((f) => (
                      <option key={f.code} value={f.code}>
                        {f.name} ({f.code})
                      </option>
                    ))}
                  </select>
                ) : scope === 'STORE' ? (
                  <select
                    id="refId"
                    value={refId}
                    disabled={role === 'STORE_OWNER' && Boolean(lockedStoreId)}
                    onChange={(e) => setRefId(e.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                  >
                    {stores.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.storeNumber})
                      </option>
                    ))}
                  </select>
                ) : (
                  <select
                    id="refId"
                    value={refId}
                    onChange={(e) => setRefId(e.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                  >
                    {products.length === 0 ? (
                      <option value="">No products available</option>
                    ) : (
                      products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.sku})
                        </option>
                      ))
                    )}
                  </select>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Asset Title</Label>
                <Input
                  id="title"
                  placeholder="e.g., Flagship Interior Panorama"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="url">Asset URL (Local /aurelia/... or HTTPS URL)</Label>
                <Input
                  id="url"
                  placeholder="/aurelia/atelier.jpg or https://..."
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  required
                />
              </div>
            </div>

            {assetType === 'VIDEO' && (
              <div className="space-y-2">
                <Label htmlFor="posterUrl">Video Poster Image URL (Recommended for instant load)</Label>
                <Input
                  id="posterUrl"
                  placeholder="/aurelia/hero.jpg"
                  value={posterUrl}
                  onChange={(e) => setPosterUrl(e.target.value)}
                />
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs text-muted-foreground">Verified local presets:</span>
              {VERIFIED_PRESETS.map((p) => (
                <button
                  key={p.url}
                  type="button"
                  onClick={() => {
                    setUrl(p.url)
                    if (!title) setTitle(p.label)
                  }}
                  className="text-xs px-2.5 py-1 rounded-md border border-slate-200 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}
            {success && <p className="text-sm text-emerald-600">{success}</p>}

            <Button type="submit" disabled={submitting || !refId}>
              {submitting ? 'Saving Asset...' : 'Save Asset'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Managed Media Assets ({assets.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {assets.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">
              No custom assets registered yet. The interactive mall uses verified default assets until customized here.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {assets.map((asset) => (
                <div
                  key={asset.id}
                  className="border rounded-xl p-3 flex flex-col justify-between gap-3 bg-white dark:bg-zinc-900"
                >
                  <div className="space-y-2">
                    <div className="h-32 w-full rounded-lg overflow-hidden bg-slate-900 flex items-center justify-center relative">
                      {asset.assetType === 'VIDEO' ? (
                        <div className="text-slate-300 flex flex-col items-center gap-1 text-xs">
                          <Film className="h-6 w-6 text-amber-400" />
                          <span>Video Asset</span>
                        </div>
                      ) : (
                        <img
                          src={asset.url}
                          alt={asset.title}
                          className="w-full h-full object-cover"
                        />
                      )}
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/75 text-white text-[10px] font-semibold">
                        {asset.assetType}
                      </span>
                    </div>

                    <div>
                      <div className="font-semibold text-sm truncate">{asset.title}</div>
                      <div className="text-xs text-muted-foreground truncate">
                        {asset.scope} · {asset.refId}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">{asset.url}</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t">
                    <button
                      type="button"
                      onClick={() => handleToggle(asset.id, asset.isActive)}
                      className={`text-xs font-medium flex items-center gap-1 cursor-pointer ${
                        asset.isActive ? 'text-emerald-600' : 'text-slate-500'
                      }`}
                    >
                      {asset.isActive ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" /> Active
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3.5 w-3.5" /> Disabled
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(asset.id)}
                      className="text-red-500 hover:text-red-700 p-1 rounded cursor-pointer"
                      title="Delete Asset"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

