"use client"

import { useEffect, useState } from "react"
import { Star, ChevronLeft, ChevronRight, Users, User, Heart } from "lucide-react"
import { DB } from "@/lib/db"

interface Review {
  id: string
  userName: string
  avatar: string
  rating: number
  title: string
  comment: string
  date: string
  location: string
  travelType: string
  visitDate: string
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${
            i < rating ? "fill-emerald-500 text-emerald-500" : "fill-none text-emerald-800"
          }`}
        />
      ))}
    </div>
  )
}

function getTravelIcon(type: string) {
  switch (type) {
    case "En familia":
      return Users
    case "Con amigos":
      return Heart
    default:
      return User
  }
}

export function ReviewsSection() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const data = await DB.getReviews()
        if (data) {
          const formatted = data.map((r: any) => ({
            id: r.id,
            userName: r.profiles?.nombre || "Invitado",
            avatar: (r.profiles?.nombre || "I")[0].toUpperCase(),
            rating: r.calificacion || 5,
            title: r.titulo || "Reseña",
            comment: r.comentario,
            date: new Date(r.created_at).toLocaleDateString(),
            location: r.profiles?.ciudad || "Costa Rica",
            travelType: r.tipo_viaje || "En pareja",
            visitDate: r.visit_date || "Reciente",
          }))
          setReviews(formatted)
        }
      } catch (err) {
        console.error("Error fetching reviews:", err)
      } finally {
        setLoading(false)
      }
    }
    fetchReviews()
  }, [])

  const perPage = 3
  const totalPages = Math.ceil(reviews.length / perPage)
  const currentReviews = reviews.slice(page * perPage, page * perPage + perPage)

  return (
    <section className="py-20 bg-villa-dark">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-10">
          <div className="lg:w-64 shrink-0">
            <h2 className="font-[var(--font-playfair)] text-3xl md:text-4xl font-bold text-white mb-2">Opiniones</h2>
            <p className="text-white/60 text-sm mb-4">Comentarios de nuestros clientes</p>
            <div className="flex items-center gap-2">
              <StarRating rating={5} />
              <span className="text-white/80 text-sm">{reviews.length} reseñas</span>
            </div>
          </div>

          <div className="flex-1">
            {loading ? (
              <div className="text-white/40">Cargando reseñas...</div>
            ) : reviews.length === 0 ? (
                <div className="text-white/40">No hay reseñas todavía.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {currentReviews.map((review) => {
                  const TravelIcon = getTravelIcon(review.travelType)
                  return (
                    <div key={review.id} className="bg-white/5 border border-white/10 rounded-lg p-5 flex flex-col">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white font-bold text-sm">{review.avatar}</div>
                        <div>
                          <p className="text-white font-medium text-sm">{review.userName}</p>
                          <StarRating rating={review.rating} />
                        </div>
                      </div>
                      <h4 className="text-white font-semibold text-sm mb-2">{review.title}</h4>
                      <p className="text-white/60 text-xs leading-relaxed line-clamp-4 mb-3 flex-1">{review.comment}</p>
                      <div className="border-t border-white/10 pt-3 flex flex-col gap-1.5">
                        <p className="text-white/50 text-xs">{review.date}</p>
                        <div className="flex items-center gap-1 text-white/50 text-xs"><span>{review.location}</span></div>
                        <div className="flex items-center justify-between">
                          <span className="text-white/50 text-xs">{review.visitDate}</span>
                          <span className="text-xs bg-white/10 text-white/80 px-2 py-0.5 rounded-full flex items-center gap-1"><TravelIcon className="h-3 w-3" />{review.travelType}</span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-6">
                <button onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0} className="text-white/60 hover:text-white disabled:opacity-30"><ChevronLeft className="h-5 w-5" /></button>
                {Array.from({ length: totalPages }, (_, i) => (
                  <button key={i} onClick={() => setPage(i)} className={`w-2.5 h-2.5 rounded-full transition-colors ${i === page ? "bg-white" : "bg-white/30"}`} />
                ))}
                <button onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={page === totalPages - 1} className="text-white/60 hover:text-white disabled:opacity-30"><ChevronRight className="h-5 w-5" /></button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
