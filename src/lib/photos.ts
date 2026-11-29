import { getSupabase, newId, put, remove, useEntries } from './store'
import { showToast } from './toast'

export interface Photo {
  path: string
  url: string
  at: string
}

const KIND = 'photos'
const BUCKET = 'photos'
const MAX_SIDE = 1600

async function compress(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('compress failed'))), 'image/jpeg', 0.82))
}

export function usePhotos(owner: string): Photo[] {
  return useEntries<{ items: Photo[] }>(KIND)[owner]?.items ?? []
}

export async function addPhotos(owner: string, current: Photo[], files: FileList | File[]) {
  const supabase = getSupabase()
  if (!supabase) return showToast('사진은 공유 저장소가 연결돼야 올릴 수 있어요')
  if (!navigator.onLine) return showToast('오프라인이라 사진을 올릴 수 없어요')
  const added: Photo[] = []
  for (const file of Array.from(files)) {
    try {
      const blob = await compress(file)
      const path = `${owner.replace(/[^a-z0-9-]/gi, '_')}/${newId()}.jpg`
      const { error } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: 'image/jpeg' })
      if (error) throw error
      const url = supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
      added.push({ path, url, at: new Date().toISOString() })
    } catch {
      showToast('사진 하나를 올리지 못했어요')
    }
  }
  if (added.length) put(KIND, owner, { items: [...current, ...added] })
}

export async function removePhoto(owner: string, current: Photo[], photo: Photo) {
  const rest = current.filter((p) => p.path !== photo.path)
  if (rest.length) put(KIND, owner, { items: rest })
  else remove(KIND, owner)
  await getSupabase()?.storage.from(BUCKET).remove([photo.path])
}
