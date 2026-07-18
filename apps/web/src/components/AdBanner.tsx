'use client'
import { useEffect, useState } from 'react'
import Script from 'next/script'

interface Props {
  slot: string
  format?: 'auto' | 'rectangle' | 'horizontal'
}

export function AdBanner({ slot, format = 'auto' }: Props) {
  const [consent, setConsent] = useState<string | null>(null)
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID

  useEffect(() => {
    setConsent(localStorage.getItem('consent'))
  }, [])

  if (consent !== 'accepted' || !clientId) return null

  return (
    <>
      <Script
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`}
        strategy="lazyOnload"
        crossOrigin="anonymous"
      />
      <ins
        className="adsbygoogle block"
        style={{ display: 'block' }}
        data-ad-client={clientId}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </>
  )
}
