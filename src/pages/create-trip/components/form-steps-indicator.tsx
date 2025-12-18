import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

export function FormStepsIndicator({ step, maxStep }: { step: number; maxStep: number }) {
  const progress = (step / (maxStep - 1)) * 100

  return (
    <div className="relative min-h-6 mx-3">
      {/* Linha de Progresso */}
      <Progress value={progress} className="absolute top-1/2 -translate-y-1/2" />

      {/* Pontos */}
      {Array.from({ length: maxStep }, (_, i) => {
        const percent = (i / (maxStep - 1)) * 100

        const isActive = i <= step

        return (
          <div
            key={i.toString()}
            data-active={isActive}
            className={cn(
              'absolute top-1/2 size-6 rounded-full border-2 transition-colors',
              isActive ? 'bg-primary border-primary' : 'bg-muted border-muted',
            )}
            style={{
              left: `${percent}%`,
              transform: 'translate(-50%, -50%)',
            }}
            data-testid="progress-bar-step-indicator"
          />
        )
      })}
    </div>
  )
}
