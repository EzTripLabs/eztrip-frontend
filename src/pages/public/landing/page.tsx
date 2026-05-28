import { PublicFooter } from '@/pages/public/landing/_components/public-footer'
import { PublicNavbar } from '@/pages/public/landing/_components/public-navbar'
import { LandingSections } from './sections'

export const LandingPage = () => {
  return (
    <div className="flex min-h-dvh flex-col">
      <PublicNavbar />

      <main className="flex-1">
        <LandingSections />
      </main>

      <PublicFooter />
    </div>
  )
}
