export interface TestComponentProps {
  message?: string
}

export function TestComponent({ message }: TestComponentProps) {
  const displayMessage = message ?? "Prueba exitosa - SDD workflow funcionando"

  return (
    <div className="bg-villa-warm border border-villa-gold/30 rounded-lg p-8 text-center">
      <h1 className="text-2xl md:text-3xl font-serif font-semibold text-villa-dark mb-4">
        {displayMessage}
      </h1>
      <p className="text-muted-foreground text-sm md:text-base">
        Componente de prueba para validar el flujo SDD
      </p>
    </div>
  )
}
