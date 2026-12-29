import { useEffect, useState } from 'react'

/** Формат, выбранный при записи. Его сохраняет BookingForm; при прямом заходе остаётся формат из макета. */
export function SelectedFormat() {
  const [format, setFormat] = useState('Точка входа · 30 минут · $50')
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('syntonia-format')
      if (saved) setFormat(saved)
    } catch { /* хранилище закрыто */ }
  }, [])
  return format
}
