import { Link } from '@tanstack/react-router'
import { EzTripIcon } from '../eztrip-icon'
import { Button } from '../ui/button'

export const RouteFeedbackLayout = ({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action: string
}) => (
  <main className="h-dvh mx-6 relative">
    <section className="absolute top-3/10 left-1/2 -translate-1/2 w-full max-w-140 p-6 flex flex-col items-center gap-4 bg-card border border-border rounded-xl shadow-[0px_10px_18px_0px] shadow-black/50 text-center">
      <EzTripIcon className="h-16 w-auto" />

      <h1>{title}</h1>

      <p className="text-muted-foreground">{description}</p>

      <Button asChild className="w-full max-w-56">
        <Link to="/trips">{action}</Link>
      </Button>
    </section>
  </main>
)
