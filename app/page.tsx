import { Navbar } from "@/components/navbar"
import { HeroSection } from "@/components/hero-section"
import { SectionNav } from "@/components/section-nav"
import { InfoSection } from "@/components/info-section"
import { GallerySection } from "@/components/gallery-section"
import { RoomsSection } from "@/components/rooms-section"
import { LocationSection } from "@/components/location-section"
import { ReviewsSection } from "@/components/reviews-section"
import { Footer } from "@/components/footer"

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <SectionNav />
        <InfoSection />
        <GallerySection />
        <RoomsSection />
        <LocationSection />
        <ReviewsSection />
      </main>
      <Footer />
    </>
  )
}
