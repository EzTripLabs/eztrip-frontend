/** biome-ignore-all lint/correctness/useUniqueElementIds: intentional anchor target for scroll navigation */
import { Link } from '@tanstack/react-router'
import {
  CalendarCheck2Icon,
  CircleDollarSignIcon,
  LuggageIcon,
  RefreshCcwIcon,
  SparklesIcon,
  UsersIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

export const LandingSections = () => {
  const { t } = useTranslation()

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-b from-primary/5 via-primary/2 to-background pointer-events-none" />

        <div className="relative mx-auto max-w-7xl px-4 md:px-8 pt-32 pb-20 md:pb-32">
          <div className="mx-auto max-w-200 text-center">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight">
              <span className="bg-linear-to-r from-[#a681ff] to-[#6626ff] bg-clip-text text-transparent">
                {t('Plan trips together')}
              </span>
            </h1>

            <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-160 mx-auto leading-relaxed">
              {t('Organize every step together')}
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" className="w-full sm:w-auto px-8 text-base" asChild>
                <Link to="/register">{t('Get Started')}</Link>
              </Button>

              <Button variant="outline" size="lg" className="w-full sm:w-auto px-8 text-base" asChild>
                <a href="#features">{t('Learn More')}</a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <FeaturesSection />

      <HowItWorksSection />

      <section className="bg-linear-to-b from-primary/5 to-background">
        <div className="mx-auto max-w-200 px-4 md:px-8 py-20 md:py-28 text-center">
          <h2 className="text-3xl md:text-4xl font-bold">{t('Ready to plan your next trip?')}</h2>

          <p className="mt-4 text-lg text-muted-foreground max-w-140 mx-auto">
            {t('Create your free account and start organizing trips your group will love.')}
          </p>

          <Button size="lg" className="mt-10 px-8 text-base" asChild>
            <Link to="/register">{t('Create your account')} &rarr;</Link>
          </Button>
        </div>
      </section>
    </>
  )
}

const FeaturesSection = () => {
  const { t } = useTranslation()

  return (
    <section id="features" className="scroll-mt-20">
      <div className="mx-auto max-w-7xl px-4 md:px-8 py-20 md:py-28">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold">{t('Everything your group needs')}</h2>

          <p className="mt-4 text-muted-foreground text-lg max-w-160 mx-auto">
            {t('From the first idea to the last souvenir')}
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <FeatureItemCard
            Icon={CalendarCheck2Icon}
            title={t('Trip Planning')}
            description={t(
              'Invite your group, set the dates, choose the destination. EzTrip gives everyone a shared view of the plan.',
            )}
          />

          <FeatureItemCard
            Icon={CircleDollarSignIcon}
            title={t('Expense Splitting')}
            description={t(
              'Track who paid what and split costs fairly. Everyone sees the balance in real time — no more spreadsheets.',
            )}
          />

          <FeatureItemCard
            Icon={SparklesIcon}
            title={t('AI Itinerary')}
            description={t(
              'Tell EzTrip your destination and interests. Our AI builds a personalized itinerary in seconds.',
            )}
          />

          <FeatureItemCard
            Icon={LuggageIcon}
            title={t('Packing Lists')}
            description={t(
              'Create shared checklists with ready-made templates. Assign items so nothing gets left behind.',
            )}
          />

          <FeatureItemCard
            Icon={RefreshCcwIcon}
            title={t('Real-time Sync')}
            description={t(
              'Every change syncs instantly. Added an expense? Updated the itinerary? Everyone sees it right away.',
            )}
          />

          <FeatureItemCard
            Icon={UsersIcon}
            title={t('Group Collaboration')}
            description={t(
              'Invite participants, manage roles, and control permissions. Everyone contributes, no one gets left out.',
            )}
          />
        </div>
      </div>
    </section>
  )
}

const FeatureItemCard = ({
  Icon,
  title,
  description,
}: {
  Icon: React.ElementType
  title: string
  description: string
}) => {
  return (
    <div className="group relative bg-card border border-border rounded-xl p-6 transition-all hover:shadow-xl hover:-translate-y-1 overflow-hidden">
      <div className="size-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
        <Icon className="text-primary" />
      </div>

      <h3 className="text-lg font-semibold mb-2">{title}</h3>

      <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
    </div>
  )
}

const HowItWorksSection = () => {
  const { t } = useTranslation()

  return (
    <section id="how-it-works" className="scroll-mt-20 bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 md:px-8 py-20 md:py-28">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold">{t('How it works')}</h2>

          <p className="mt-4 text-muted-foreground text-lg max-w-160 mx-auto">
            {t('Three simple steps to plan your next group trip.')}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 md:gap-12">
          <HowItWorksItem
            step={1}
            title={t('Set up your trip')}
            description={t('Choose the destination, pick the dates, and invite your group. Everyone joins in one tap.')}
          />

          <HowItWorksItem
            step={2}
            title={t('Plan together')}
            description={t('Build the itinerary, split expenses, and organize the packing list — all collaboratively.')}
          />

          <HowItWorksItem
            step={3}
            title={t('Enjoy the ride')}
            description={t(
              'Everything stays synced in real time. Focus on making memories, not on coordinating logistics.',
            )}
          />
        </div>
      </div>
    </section>
  )
}

const HowItWorksItem = ({ step, title, description }: { step: number; title: string; description: string }) => {
  return (
    <div className="text-center">
      <div className="mx-auto size-16 rounded-full bg-linear-to-br from-[#a681ff] to-[#6626ff] flex items-center justify-center mb-6">
        <span className="text-2xl font-bold text-white">{step}</span>
      </div>

      <h3 className="text-xl font-semibold mb-3">{title}</h3>

      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </div>
  )
}
