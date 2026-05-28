"use client"

import { useEffect, useState } from "react"
import { AdminDB } from "@/lib/admin-db"
import { CONFIG } from "@/lib/config"
import {
  BedDouble,
  Save,
  X,
  Plus,
  Pencil,
  DollarSign,
  Users,
  Wifi,
  Snowflake,
  Bath,
  TreePalm,
  ParkingCircle,
  UtensilsCrossed,
  Upload,
  Image as ImageIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { toast } from "sonner"

const AMENITY_OPTIONS = [
  { value: "WiFi", icon: Wifi },
  { value: "A/C", icon: Snowflake },
  { value: "Baño", icon: Bath },
  { value: "Baño privado", icon: Bath },
  { value: "piscina", icon: TreePalm },
  { value: "Parqueo", icon: ParkingCircle },
  { value: "Acceso a Cocina", icon: UtensilsCrossed },
  { value: "Vista al jardín", icon: TreePalm },
]

function formatCRC(amount: number) {
  return new Intl.NumberFormat("es-CR", { style: "currency", currency: "CRC", minimumFractionDigits: 0 }).format(amount)
}

export default function AdminHabitaciones() {
  const [rooms, setRooms] = useState<any[]>([])
  const [editing, setEditing] = useState<any | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    pricePerNight: 0,
    maxPeople: 2,
    type: 'habitacion',
    features: [] as string[],
    images: [] as string[],
  })
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    loadRooms()
  }, [])

  async function loadRooms() {
    setLoading(true)
    try {
      const data = await AdminDB.getAllRooms()
      setRooms(data || [])
    } catch (err) {
      console.error("Error loading rooms:", err)
      toast.error("Error al cargar habitaciones")
    } finally {
      setLoading(false)
    }
  }

  function openEdit(room: any) {
    setEditing(room)
    setFormData({
      name: room.name || "",
      description: room.description || "",
      pricePerNight: room.price_per_night || 0,
      maxPeople: room.max_guests || 2,
      type: room.type || 'habitacion',
      features: room.amenities || [],
      images: room.images || [],
    })
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const path = `rooms/${Date.now()}-${file.name}`
      const url = await AdminDB.uploadImage(file, path)
      setFormData(prev => ({
        ...prev,
        images: [url, ...prev.images] // Add new image at the beginning
      }))
      toast.success("Imagen subida correctamente")
    } catch (err) {
      console.error("Error uploading room image:", err)
      toast.error("Error al subir imagen")
    } finally {
      setUploading(false)
    }
  }

  async function handleSave() {
    if (!editing) return
    setSaving(true)
    try {
      await AdminDB.updateRoom(editing.id, {
        name: formData.name,
        description: formData.description,
        price_per_night: formData.pricePerNight,
        max_guests: formData.maxPeople,
        type: formData.type,
        amenities: formData.features,
        images: formData.images,
      })
      toast.success(`"${formData.name}" actualizada exitosamente`)
      setEditing(null)
      loadRooms() // Refresh list
    } catch (err) {
      console.error("Error updating room:", err)
      toast.error("Error al actualizar habitación")
    } finally {
      setSaving(false)
    }
  }

  function toggleAmenity(amenity: string) {
    setFormData(prev => ({
      ...prev,
      features: prev.features.includes(amenity)
        ? prev.features.filter(f => f !== amenity)
        : [...prev.features, amenity],
    }))
  }

  return (
    <div className="p-6 lg:p-10 space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-serif text-3xl font-bold text-foreground">Habitaciones</h1>
        <p className="text-muted-foreground mt-1">Edita descripciones, precios y comodidades</p>
      </div>

      {/* Room Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {rooms.map((room) => (
          <div key={room.id} className="bg-card border border-border rounded-xl overflow-hidden hover:shadow-md transition-shadow group">
            {/* Image */}
            <div className="relative h-44 bg-secondary overflow-hidden">
              <img
                src={room.images[0]?.startsWith('http') ? room.images[0] : `/images/${room.images[0]}`}
                alt={room.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-3 right-3">
                <Badge variant="outline" className="bg-white/90 text-foreground backdrop-blur-sm text-xs font-bold">
                  {room.type === "cabina" ? "Cabaña" : "Habitación"}
                </Badge>
              </div>
            </div>

            {/* Info */}
            <div className="p-5 space-y-3">
              <h3 className="text-lg font-bold text-foreground">{room.name}</h3>
              <p className="text-sm text-muted-foreground line-clamp-2">{room.description}</p>

              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <DollarSign className="h-4 w-4" />
                  {formatCRC(room.price_per_night)}/noche
                </span>
                <span className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  Hasta {room.max_guests} personas
                </span>
              </div>

              {/* Amenities */}
              <div className="flex flex-wrap gap-1.5">
                {(room.amenities || []).map((f: string) => (
                  <Badge key={f} variant="secondary" className="text-[10px]">{f}</Badge>
                ))}
              </div>

              <Button
                variant="outline"
                className="w-full gap-2 mt-2"
                onClick={() => openEdit(room)}
              >
                <Pencil className="h-4 w-4" /> Editar
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editing} onOpenChange={() => setEditing(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">Editar Habitación</DialogTitle>
            <DialogDescription>Modifica los detalles de "{editing?.name}"</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            {/* Image Preview & Upload */}
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground mb-2 block">Imágenes</Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {formData.images.map((img, i) => (
                  <div key={i} className="relative w-24 h-24 rounded-lg overflow-hidden border border-border group">
                    <img 
                      src={img.startsWith('http') ? img : `/images/${img}`} 
                      alt="Room" 
                      className="w-full h-full object-cover" 
                    />
                    <button 
                      onClick={() => setFormData(p => ({ ...p, images: p.images.filter((_, idx) => idx !== i) }))}
                      className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                <label className="w-24 h-24 rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center gap-1 cursor-pointer hover:border-primary/30 hover:bg-primary/5 transition-all">
                  {uploading ? (
                    <div className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Plus className="h-5 w-5 text-muted-foreground" />
                      <span className="text-[10px] text-muted-foreground">Subir</span>
                    </>
                  )}
                  <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                </label>
              </div>
            </div>

            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Nombre</Label>
              <Input value={formData.name} onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Descripción</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData(p => ({ ...p, description: e.target.value }))}
                rows={3}
              />
            </div>
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground block mb-2">Tipo de Propiedad</Label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="radio" 
                    name="type" 
                    value="habitacion" 
                    checked={formData.type === 'habitacion'} 
                    onChange={() => setFormData(p => ({ ...p, type: 'habitacion' }))}
                    className="accent-primary"
                  />
                  <span className="text-sm">Habitación</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="radio" 
                    name="type" 
                    value="cabina" 
                    checked={formData.type === 'cabina'} 
                    onChange={() => setFormData(p => ({ ...p, type: 'cabina' }))}
                    className="accent-primary"
                  />
                  <span className="text-sm">Cabina Equipada</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Precio/Noche (₡)</Label>
                <Input
                  type="number"
                  value={formData.pricePerNight}
                  onChange={(e) => setFormData(p => ({ ...p, pricePerNight: parseInt(e.target.value) || 0 }))}
                />
              </div>
              <div>
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Máx. Personas</Label>
                <Input
                  type="number"
                  value={formData.maxPeople}
                  onChange={(e) => setFormData(p => ({ ...p, maxPeople: parseInt(e.target.value) || 1 }))}
                />
              </div>
            </div>

            {/* Amenities Toggle */}
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground mb-2 block">Comodidades</Label>
              <div className="flex flex-wrap gap-2">
                {AMENITY_OPTIONS.map((a) => {
                  const active = formData.features.includes(a.value)
                  const Icon = a.icon
                  return (
                    <button
                      key={a.value}
                      onClick={() => toggleAmenity(a.value)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                        active
                          ? "bg-primary/10 text-primary border-primary/30"
                          : "bg-secondary text-muted-foreground border-border hover:border-primary/20"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {a.value}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-border">
              <Button variant="outline" onClick={() => setEditing(null)}>Cancelar</Button>
              <Button onClick={handleSave} disabled={saving} className="gap-2">
                <Save className="h-4 w-4" />
                {saving ? "Guardando..." : "Guardar Cambios"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
