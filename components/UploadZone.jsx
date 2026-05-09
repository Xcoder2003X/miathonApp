'use client'

/**
 * UploadZone.jsx
 * Zone d'upload avec drag & drop + bouton caméra
 * Convertit l'image en base64 pour l'envoyer à l'API
 *
 * Doc FileReader API : https://developer.mozilla.org/en-US/docs/Web/API/FileReader
 * Doc Drag and Drop : https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API
 */

import { useState, useRef, useCallback } from 'react'

export default function UploadZone({ onImageReady, isLoading }) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [preview, setPreview]       = useState(null)
  const fileInputRef  = useRef(null)
  const cameraInputRef = useRef(null)

  // ── Convertit un File en base64 ─────────────────────────────────────────
  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload  = () => {
        // result = "data:image/jpeg;base64,XXXXX..."
        // On extrait uniquement la partie base64 après la virgule
        const base64 = reader.result.split(',')[1]
        resolve({ base64, mediaType: file.type })
      }
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  }

  // ── Traitement du fichier sélectionné ───────────────────────────────────
  const handleFile = useCallback(async (file) => {
    if (!file || !file.type.startsWith('image/')) {
      alert('Veuillez choisir une image (JPG, PNG, etc.)')
      return
    }

    // Aperçu local immédiat
    const objectUrl = URL.createObjectURL(file)
    setPreview(objectUrl)

    // Conversion en base64 et envoi au parent
    const { base64, mediaType } = await fileToBase64(file)
    onImageReady({ base64, mediaType, preview: objectUrl })
  }, [onImageReady])

  // ── Drag & Drop handlers ─────────────────────────────────────────────────
  const onDragOver  = (e) => { e.preventDefault(); setIsDragOver(true) }
  const onDragLeave = ()  => setIsDragOver(false)
  const onDrop      = (e) => {
    e.preventDefault()
    setIsDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  // ── Input file classique ─────────────────────────────────────────────────
  const onFileChange = (e) => {
    const file = e.target.files[0]
    if (file) handleFile(file)
  }

  return (
    <div className="w-full">
      {/* Zone drag & drop */}
      <div
        className={`upload-zone p-10 flex flex-col items-center justify-center gap-5 cursor-pointer
          ${isDragOver ? 'drag-over' : ''} ${isLoading ? 'opacity-60 pointer-events-none' : ''}`}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => fileInputRef.current?.click()}
        style={{ minHeight: '240px' }}
      >
        {/* Aperçu image */}
        {preview ? (
          <div className="relative w-full">
            <img
              src={preview}
              alt="Manuel scolaire"
              className="max-h-48 mx-auto rounded-xl object-contain shadow-lg"
            />
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center
                bg-ink/70 rounded-xl backdrop-blur-sm">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-10 h-10 border-3 border-violet-500 border-t-transparent
                    rounded-full animate-spin" style={{ borderWidth: '3px' }}/>
                  <span className="text-sm text-violet-400 font-medium">
                    Claude analyse la page...
                  </span>
                </div>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Icône upload */}
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl"
              style={{ background: 'rgba(127,119,221,0.12)', border: '1px solid rgba(127,119,221,0.2)' }}>
              📖
            </div>
            <div className="text-center">
              <p className="text-lg font-semibold text-white/90 mb-1">
                Glisse une page du manuel ici
              </p>
              <p className="text-sm text-white/40">
                ou clique pour choisir une photo
              </p>
            </div>
            {/* Formats acceptés */}
            <div className="flex gap-2 text-xs text-white/30">
              {['JPG', 'PNG', 'HEIC', 'WebP'].map(fmt => (
                <span key={fmt}
                  className="px-2 py-1 rounded-full"
                  style={{ background: 'rgba(255,255,255,0.05)' }}>
                  {fmt}
                </span>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Boutons sous la zone */}
      <div className="flex gap-3 mt-4">
        {/* Galerie */}
        <button
          className="btn-ghost flex-1 flex items-center justify-center gap-2"
          onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click() }}
        >
          🖼️ Galerie
        </button>
        {/* Caméra (mobile) */}
        <button
          className="btn-ghost flex-1 flex items-center justify-center gap-2"
          onClick={(e) => { e.stopPropagation(); cameraInputRef.current?.click() }}
        >
          📷 Caméra
        </button>
        {/* Reset */}
        {preview && (
          <button
            className="btn-ghost px-4"
            onClick={(e) => {
              e.stopPropagation()
              setPreview(null)
            }}
          >
            ✕
          </button>
        )}
      </div>

      {/* Inputs cachés */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onFileChange}
      />
      {/* capture="environment" ouvre la caméra arrière sur mobile */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={onFileChange}
      />
    </div>
  )
}