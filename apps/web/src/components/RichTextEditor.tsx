import { useEffect, useRef, useState } from 'react'
import { Bold, Heading1, Heading2, ImagePlus, Italic, Link2, List, ListOrdered, Pilcrow, Underline } from 'lucide-react'

type RichTextEditorProps = {
  label?: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  onImageUpload?: (file: File) => Promise<string>
}

type ToolbarAction = {
  label: string
  icon: typeof Bold
  run: () => void
}

const EMPTY_HTML_PATTERNS = [/^\s*$/, /^<p><br><\/p>$/i, /^<div><br><\/div>$/i]

const IMAGE_SIZE_PRESETS = [
  { label: 'S', width: '33%' },
  { label: 'M', width: '60%' },
  { label: 'L', width: '100%' },
] as const

const IMAGE_ALIGNMENT_PRESETS = [
  { label: 'Left', value: 'left' },
  { label: 'Center', value: 'center' },
  { label: 'Right', value: 'right' },
] as const

const normalizeEditorHtml = (value: string) => {
  const trimmed = value.trim()

  if (EMPTY_HTML_PATTERNS.some((pattern) => pattern.test(trimmed))) {
    return ''
  }

  return trimmed
}

const buildImageHtml = (src: string, alt: string) =>
  `<img src="${src}" alt="${alt.replace(/"/g, '&quot;')}" contenteditable="false" draggable="false" data-rich-text-image="true" style="max-width:100%;height:auto;border-radius:16px;display:block;margin:16px 0;cursor:pointer;" />`

const applyImageStyles = (image: HTMLImageElement, width?: string, align: 'left' | 'center' | 'right' = 'left') => {
  image.setAttribute('contenteditable', 'false')
  image.setAttribute('draggable', 'false')
  image.setAttribute('data-rich-text-image', 'true')
  image.style.width = width ?? '100%'
  image.style.maxWidth = '100%'
  image.style.height = 'auto'
  image.style.borderRadius = '16px'
  image.style.display = 'block'
  image.style.cursor = 'pointer'

  if (align === 'center') {
    image.style.margin = '16px auto'
    return
  }

  if (align === 'right') {
    image.style.margin = '16px 0 16px auto'
    return
  }

  image.style.margin = '16px 0'
}

export function RichTextEditor({
  label,
  value,
  onChange,
  placeholder = 'Write product description...',
  onImageUpload,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [selectedImage, setSelectedImage] = useState<HTMLImageElement | null>(null)

  useEffect(() => {
    if (!editorRef.current) {
      return
    }

    if (editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || ''
    }
  }, [value])

  const emitChange = () => {
    if (!editorRef.current) {
      return
    }

    onChange(normalizeEditorHtml(editorRef.current.innerHTML))
  }

  const runCommand = (command: string, argument?: string) => {
    editorRef.current?.focus()
    document.execCommand(command, false, argument)
    emitChange()
  }

  const handleImageSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (!file || !onImageUpload) {
      event.target.value = ''
      return
    }

    try {
      setUploadingImage(true)
      const src = await onImageUpload(file)
      const alt = file.name.replace(/\.[^.]+$/, '')
      runCommand('insertHTML', buildImageHtml(src, alt))
    } finally {
      setUploadingImage(false)
      event.target.value = ''
    }
  }

  const updateImageSize = (width: string) => {
    if (!selectedImage) {
      return
    }

    const align = getSelectedImageAlignment(selectedImage)
    applyImageStyles(selectedImage, width, align)
    emitChange()
  }

  const updateImageAlignment = (align: 'left' | 'center' | 'right') => {
    if (!selectedImage) {
      return
    }

    applyImageStyles(selectedImage, selectedImage.style.width || '100%', align)
    emitChange()
  }

  const removeSelectedImage = () => {
    if (!selectedImage) {
      return
    }

    selectedImage.remove()
    setSelectedImage(null)
    emitChange()
  }

  const getSelectedImageAlignment = (image: HTMLImageElement) => {
    const marginLeft = image.style.marginLeft
    const marginRight = image.style.marginRight

    if (marginLeft === 'auto' && marginRight === 'auto') {
      return 'center'
    }

    if (marginLeft === 'auto') {
      return 'right'
    }

    return 'left'
  }

  const actions: ToolbarAction[] = [
    { label: 'Paragraph', icon: Pilcrow, run: () => runCommand('formatBlock', 'p') },
    { label: 'Heading 1', icon: Heading1, run: () => runCommand('formatBlock', 'h1') },
    { label: 'Heading 2', icon: Heading2, run: () => runCommand('formatBlock', 'h2') },
    { label: 'Bold', icon: Bold, run: () => runCommand('bold') },
    { label: 'Italic', icon: Italic, run: () => runCommand('italic') },
    { label: 'Underline', icon: Underline, run: () => runCommand('underline') },
    { label: 'Bullet List', icon: List, run: () => runCommand('insertUnorderedList') },
    { label: 'Numbered List', icon: ListOrdered, run: () => runCommand('insertOrderedList') },
    {
      label: 'Link',
      icon: Link2,
      run: () => {
        const href = window.prompt('Enter link URL')?.trim()

        if (!href) {
          return
        }

        runCommand('createLink', href)
      },
    },
    {
      label: 'Image',
      icon: ImagePlus,
      run: () => fileInputRef.current?.click(),
    },
  ]

  return (
    <div className="rounded-xl border border-gray-300 bg-white shadow-sm">
      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageSelect} />

      {label ? <div className="border-b border-gray-200 px-4 py-3 text-sm font-medium text-gray-700">{label}</div> : null}

      <div className="flex flex-wrap gap-2 border-b border-gray-200 px-3 py-3">
        {actions.map((action) => {
          const Icon = action.icon

          return (
            <button
              key={action.label}
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={action.run}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-50 hover:text-gray-900"
              aria-label={action.label}
              title={action.label}
            >
              <Icon className="h-4 w-4" />
            </button>
          )
        })}

        {uploadingImage ? <div className="ml-2 inline-flex items-center text-xs font-medium text-blue-600">Uploading image...</div> : null}
      </div>

      {selectedImage ? (
        <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 bg-gray-50 px-3 py-3">
          <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Image Size</div>
          {IMAGE_SIZE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => updateImageSize(preset.width)}
              className="inline-flex min-w-10 items-center justify-center rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
            >
              {preset.label}
            </button>
          ))}
          <div className="ml-4 text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Align</div>
          {IMAGE_ALIGNMENT_PRESETS.map((preset) => (
            <button
              key={preset.value}
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => updateImageAlignment(preset.value)}
              className="inline-flex min-w-16 items-center justify-center rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={removeSelectedImage}
            className="ml-2 inline-flex items-center justify-center rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
          >
            Remove Image
          </button>
        </div>
      ) : null}

      <div className="relative px-4 py-4">
        {!value ? <div className="pointer-events-none absolute left-4 top-4 text-sm text-gray-400">{placeholder}</div> : null}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={emitChange}
          onMouseDown={(event) => {
            if (event.target instanceof HTMLImageElement) {
              event.preventDefault()
            }
          }}
          onClick={(event) => {
            const target = event.target

            if (target instanceof HTMLImageElement) {
              event.preventDefault()
              applyImageStyles(target, target.style.width || '100%', getSelectedImageAlignment(target))
              setSelectedImage(target)
              return
            }

            setSelectedImage(null)
          }}
          className="min-h-[180px] outline-none [&_a]:text-blue-600 [&_a]:underline [&_h1]:mb-3 [&_h1]:text-3xl [&_h1]:font-semibold [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_ol]:my-3 [&_ol]:pl-4 [&_p]:mb-3 [&_p]:leading-7 [&_ul]:my-3 [&_ul]:pl-4"
        />
      </div>
    </div>
  )
}