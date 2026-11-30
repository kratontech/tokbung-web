import { useEffect } from 'react'
import { storeConfig } from '../config/store'

// Judul tab per halaman: "Tentang | Nama Toko". Tanpa argumen = hanya nama toko.
export function usePageTitle(page) {
  useEffect(() => {
    document.title = page ? `${page} | ${storeConfig.name}` : storeConfig.name
  }, [page])
}
