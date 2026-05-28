"use client"

import { useEffect, useState, useRef } from "react"
import { AdminDB } from "@/lib/admin-db"
import {
  Upload,
  Trash2,
  Image as ImageIcon,
  FolderOpen,
  Plus,
  X,
  GripVertical,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { toast } from "sonner"

const FOLDERS = [
  { value: "gallery", label: "Galería" },
  { value: "rooms", label: "Habitaciones" },
  { value: "hero", label: "Hero / Portada" },
]

export default function AdminGaleria() {
  const [folder, setFolder] = useState("gallery")
  const [images, setImages] = useState<{ name: string; url: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    loadImages()
  }, [folder])

  async function loadImages() {
    setLoading(true)
    try {
      const data = await AdminDB.listImages(folder)
      setImages(data || [])
    } catch (err) {
      console.error("Error loading images:", err)
      // If bucket doesn't exist yet, show empty state
      setImages([])
    } finally {
      setLoading(false)
    }
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files || files.length === 0) return

    setUploading(true)
    try {
      for (const file of Array.from(files)) {
        const path = `${folder}/${Date.now()}-${file.name}`
        await AdminDB.uploadImage(file, path)
      }
      toast.success(`${files.length} imagen(es) subida(s) exitosamente`)
      loadImages()
    } catch (err) {
      console.error("Error uploading:", err)
      toast.error("Error al subir imagen(es)")
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await AdminDB.deleteImage(`${folder}/${deleteTarget}`)
      toast.success("Imagen eliminada")
      setDeleteTarget(null)
      loadImages()
    } catch (err) {
      toast.error("Error al eliminar imagen")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="p-6 lg:p-10 space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-serif text-3xl font-bold text-foreground">Galería</h1>
        <p className="text-muted-foreground mt-1">Gestiona las fotos del sitio web</p>
        <div className="mt-4 p-4 bg-primary/5 border border-primary/20 rounded-lg text-sm text-primary">
          <strong>💡 Tip:</strong> La imagen más reciente que subas en la carpeta <strong>"Hero / Portada"</strong> se convertirá automáticamente en la imagen principal de la página de inicio.
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <Select value={folder} onValueChange={setFolder}>
          <SelectTrigger className="w-[200px]">
            <FolderOpen className="h-4 w-4 mr-2 text-muted-foreground" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FOLDERS.map((f) => (
              <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex-1" />

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={handleUpload}
        />
        <Button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="gap-2"
        >
          {uploading ? (
            <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          {uploading ? "Subiendo..." : "Subir Imágenes"}
        </Button>
      </div>

      <p className="text-sm text-muted-foreground">
        {images.length} imagen{images.length !== 1 ? "es" : ""} en "{FOLDERS.find(f => f.value === folder)?.label}"
      </p>

      {/* Images Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : images.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((img) => (
            <div key={img.name} className="group relative bg-card border border-border rounded-xl overflow-hidden aspect-square hover:shadow-md transition-shadow">
              <img
                src={img.url}
                alt={img.name}
                className="w-full h-full object-cover cursor-pointer"
                onClick={() => setPreviewUrl(img.url)}
              />
              {/* Overlay */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-end justify-between p-2 opacity-0 group-hover:opacity-100">
                <span className="text-[10px] text-white bg-black/50 px-2 py-0.5 rounded truncate max-w-[70%]">{img.name}</span>
                <button
                  onClick={(e) => { e.stopPropagation(); setDeleteTarget(img.name) }}
                  className="bg-red-500 text-white p-1.5 rounded-lg hover:bg-red-600 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}

          {/* Upload tile */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-border rounded-xl aspect-square flex flex-col items-center justify-center gap-2 text-muted-foreground hover:border-primary/30 hover:text-primary/70 transition-colors"
          >
            <Plus className="h-8 w-8" />
            <span className="text-xs font-medium">Agregar</span>
          </button>
        </div>
      ) : (
        <div className="py-20 text-center">
          <ImageIcon className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
          <p className="text-muted-foreground mb-4">No hay imágenes en esta carpeta</p>
          <Button onClick={() => fileInputRef.current?.click()} variant="outline" className="gap-2">
            <Upload className="h-4 w-4" /> Subir primera imagen
          </Button>
        </div>
      )}

      {/* Preview Dialog */}
      <Dialog open={!!previewUrl} onOpenChange={() => setPreviewUrl(null)}>
        <DialogContent className="max-w-3xl p-0 overflow-hidden bg-black/95">
          <DialogHeader className="sr-only">
            <DialogTitle>Vista previa</DialogTitle>
            <DialogDescription>Vista previa de imagen</DialogDescription>
          </DialogHeader>
          {previewUrl && (
            <img src={previewUrl} alt="Preview" className="w-full h-auto max-h-[85vh] object-contain" />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar imagen?</AlertDialogTitle>
            <AlertDialogDescription>Esta acción no se puede deshacer.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Eliminando..." : "Eliminar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
