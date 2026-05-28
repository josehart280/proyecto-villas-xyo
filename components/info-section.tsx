import { Waves, TreePalm, Sun, Shield } from "lucide-react"

const features = [
  {
    icon: Waves,
    title: "Cerca de la Playa",
    description: "A pocos minutos de las mejores playas de Guanacaste, con acceso facil y rapido.",
  },
  {
    icon: TreePalm,
    title: "Naturaleza Tropical",
    description: "Rodeado de exuberante vegetacion tropical y jardines cuidadosamente mantenidos.",
  },
  {
    icon: Sun,
    title: "Clima Perfecto",
    description: "Disfruta del sol y el calor de la costa pacifica de Costa Rica durante todo el anho.",
  },
  {
    icon: Shield,
    title: "Seguridad Total",
    description: "Propiedad privada con seguridad las 24 horas para tu tranquilidad y bienestar.",
  },
]

export function InfoSection() {
  return (
    <section id="info" className="py-20 bg-background">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4 text-balance">
            Bienvenido a Villas Xyo
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
            Descubre el paraiso en Guanacaste, Costa Rica. Nuestras villas ofrecen la combinacion perfecta
            entre comodidad, naturaleza y aventura para unas vacaciones inolvidables.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="text-center p-6 rounded-lg bg-card border border-border hover:shadow-lg transition-shadow"
            >
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 mb-4">
                <feature.icon className="h-7 w-7 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
