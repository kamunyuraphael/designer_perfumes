export default function Story() {
  return (
    <section id="story" className="mx-auto max-w-[1440px] scroll-mt-20 px-5 py-20 md:px-10 lg:px-16 lg:py-28">
      <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:items-end">
        <div>
          <p className="eyebrow">Small bottle, big presence</p>
          <p className="mt-6 max-w-sm text-sm leading-6 text-[#706361]">
            A curated fragrance wardrobe for people who believe luxury is a feeling, not a price tag.
          </p>
        </div>
        <blockquote className="font-display text-4xl leading-[1.05] tracking-[-.035em] md:text-6xl">
          “Fragrance should move with you—through every mood, every room, every version of yourself.”
        </blockquote>
      </div>
    </section>
  )
}
