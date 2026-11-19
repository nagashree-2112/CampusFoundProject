import { supabase } from '../lib/supabaseClient'

const PUBLIC_ITEM_COLUMNS =
  'id, created_at, type, title, category, location_zone, description, image_url, verification_question, finder_name, finder_usn, status'

function throwIfError({ data, error }) {
  if (error) throw error
  return data
}

export async function fetchItems() {
  const { data, error } = await supabase
    .from('items')
    .select(PUBLIC_ITEM_COLUMNS)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const image = new Image()

    image.onload = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(image)
    }
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Unable to read the selected image.'))
    }
    image.src = objectUrl
  })
}

function canvasToJpeg(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob)
        else reject(new Error('Unable to compress the selected image.'))
      },
      'image/jpeg',
      0.8,
    )
  })
}

function sanitizeFilename(filename) {
  const baseName = filename.replace(/\.[^.]*$/, '')
  const sanitized = baseName
    .normalize('NFKD')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100)

  return sanitized || 'image'
}

export async function uploadItemImage(file) {
  if (!file) throw new Error('An image file is required.')

  const image = await loadImage(file)
  const scale = Math.min(1, 1080 / image.width)
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))

  const context = canvas.getContext('2d')
  if (!context) throw new Error('Unable to prepare the image for upload.')
  context.drawImage(image, 0, 0, canvas.width, canvas.height)

  const compressedImage = await canvasToJpeg(canvas)
  const path = `public/${Date.now()}-${sanitizeFilename(file.name)}.jpg`
  const { data, error } = await supabase.storage
    .from('item-images')
    .upload(path, compressedImage, { contentType: 'image/jpeg', upsert: false })

  if (error) throw error

  const { data: publicUrlData } = supabase.storage
    .from('item-images')
    .getPublicUrl(data.path)

  return publicUrlData.publicUrl
}

export async function createItem(payload) {
  const { data, error } = await supabase
    .from('items')
    .insert({
      ...payload,
      verification_answer: payload.verification_answer,
      resolve_pin: payload.resolve_pin,
    })
    .select(PUBLIC_ITEM_COLUMNS)
    .single()

  if (error) throw error
  return data
}

export async function verifyItemClaim(itemId, answer) {
  const result = await supabase.rpc('verify_claim', {
    p_item_id: itemId,
    p_answer: answer,
  })

  return throwIfError(result)
}

export async function resolveItemWithPin(itemId, pin) {
  const result = await supabase.rpc('resolve_item_with_pin', {
    p_item_id: itemId,
    p_pin: pin,
  })

  return throwIfError(result)
}

export async function deleteItemWithPin(itemId, pin) {
  const { data, error } = await supabase.rpc('delete_item_with_pin', {
    p_item_id: itemId,
    p_pin: pin,
  })

  if (error) throw error
  if (!data) return false

  const imageUrl = typeof data === 'string' ? data : JSON.stringify(data)
  const marker = '/item-images/'
  const imagePathStart = imageUrl.indexOf(marker)
  if (imagePathStart !== -1) {
    const filePath = decodeURIComponent(imageUrl.slice(imagePathStart + marker.length).split(/[?#]/)[0])
    if (filePath) {
      await supabase.storage.from('item-images').remove([filePath])
    }
  }

  return true
}
