import { Link } from 'react-router-dom'

export default function NotFoundPage({ title = 'Page not found.', body = 'That page does not exist, but the scents do.' }: { title?: string; body?: string }) {
  return (
    <section className="mx-auto max-w-[1440px] px-5 py-32 text-center md:px-10">
      <p className="eyebrow justify-center">404</p>
      <h1 className="mt-5 font-display text-5xl md:text-7xl">{title}</h1>
      <p className="mx-auto mt-5 max-w-md text-sm leading-6 text-muted">{body}</p>
      <Link to="/#catalog" className="primary-button mt-8">
        Browse the collection
      </Link>
    </section>
  )
}
