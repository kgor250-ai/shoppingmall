'use client'

import React, { useState } from 'react'
import { AureliaTopNav } from '@/components/aurelia/AureliaTopNav'
import { InteractiveMallMap } from '@/components/aurelia/InteractiveMallMap'
import { StoreDetailModal } from '@/components/aurelia/StoreDetailModal'
import { BrandData } from '@/components/aurelia/StoreDiscovery'

export default function ExploreMallPage() {
  const [selectedStore, setSelectedStore] = useState<BrandData | null>(null)

  return (
    <div className="min-h-screen bg-[#070709] text-[#fbf8f3]">
      <AureliaTopNav />
      <main className="pb-16">
        <InteractiveMallMap onSelectStoreDetails={(s) => setSelectedStore(s)} />
      </main>
      <StoreDetailModal
        store={selectedStore}
        onClose={() => setSelectedStore(null)}
        onNavigateToMap={() => setSelectedStore(null)}
      />
    </div>
  )
}

