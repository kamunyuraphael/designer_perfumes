import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuthStore } from '../../controllers/useAuthStore'
import { toast } from '../../controllers/useToastStore'
import { COMMENT_MAX, COMMENT_MIN, commentApi, type Comment } from '../../models/comment'
import { getErrorMessage } from '../../services/api'
import { timeAgo } from '../../utils/format'

// Customer comments on one scent. Anyone can read; posting needs an account.
export default function Comments({ code }: { code: string }) {
  const user = useAuthStore((s) => s.user)
  const location = useLocation()
  const [state, setState] = useState<{ code: string; comments: Comment[]; total: number; page: number } | null>(null)
  const [failed, setFailed] = useState(false)
  const [text, setText] = useState('')
  const [posting, setPosting] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)

  // The list belongs to one scent. When the route changes to another scent, the old list is ignored.
  const current = state?.code === code ? state : null

  useEffect(() => {
    let cancelled = false
    commentApi
      .list(code)
      .then((res) => !cancelled && (setFailed(false), setState({ code, comments: res.data, total: res.total, page: 1 })))
      .catch(() => !cancelled && setFailed(true))
    return () => {
      cancelled = true
    }
  }, [code])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const clean = text.trim()
    if (clean.length < COMMENT_MIN) return
    setPosting(true)
    try {
      const created = await commentApi.add(code, clean)
      setState((s) => (s && s.code === code ? { ...s, comments: [created, ...s.comments], total: s.total + 1 } : s))
      setText('')
    } catch (error) {
      toast.error(getErrorMessage(error, 'We could not post your comment.'))
    } finally {
      setPosting(false)
    }
  }

  const remove = async (id: string) => {
    try {
      await commentApi.remove(id)
      setState((s) => (s ? { ...s, comments: s.comments.filter((c) => c._id !== id), total: s.total - 1 } : s))
    } catch (error) {
      toast.error(getErrorMessage(error, 'We could not delete that comment.'))
    }
  }

  const loadMore = useCallback(async () => {
    if (!current) return
    setLoadingMore(true)
    try {
      const res = await commentApi.list(code, current.page + 1)
      setState({ code, comments: [...current.comments, ...res.data], total: res.total, page: current.page + 1 })
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setLoadingMore(false)
    }
  }, [code, current])

  const isStaff = user?.role === 'owner' || user?.role === 'admin'

  return (
    <section className="mx-auto max-w-[1440px] px-5 pb-16 pt-6 md:px-10 lg:px-16" aria-labelledby="comments-title">
      <div className="max-w-3xl border-t border-ink/10 pt-12">
        <p className="eyebrow">Comments</p>
        <h2 id="comments-title" className="mt-4 font-display text-4xl tracking-[-.03em] md:text-5xl">
          What others say{current && current.total > 0 ? ` (${current.total})` : ''}
        </h2>

        {user ? (
          <form onSubmit={submit} className="mt-8">
            <label htmlFor="comment-text" className="sr-only">
              Your comment
            </label>
            <textarea
              id="comment-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={COMMENT_MAX}
              rows={3}
              placeholder="How does it wear? How long does it last? Where do you wear it?"
              className="field w-full resize-y"
            />
            <div className="mt-3 flex items-center justify-between gap-4">
              <span className="text-xs text-faint">
                Posting as {user.name.split(' ')[0]} · {text.length}/{COMMENT_MAX}
              </span>
              <button type="submit" disabled={posting || text.trim().length < COMMENT_MIN} className="primary-button">
                {posting ? 'Posting…' : 'Post comment'}
              </button>
            </div>
          </form>
        ) : (
          <p className="mt-8 border border-dashed border-ink/20 p-5 text-sm text-muted">
            <Link to={`/login?next=${encodeURIComponent(location.pathname)}`} className="font-semibold text-burgundy underline underline-offset-4">
              Log in
            </Link>{' '}
            or{' '}
            <Link to={`/register?next=${encodeURIComponent(location.pathname)}`} className="font-semibold text-burgundy underline underline-offset-4">
              create an account
            </Link>{' '}
            to leave a comment.
          </p>
        )}

        <div className="mt-8" aria-live="polite">
          {failed && !current && <p className="text-sm text-muted">Comments could not be loaded right now.</p>}
          {!failed && !current && <div className="skeleton h-20" aria-busy="true" />}
          {current && current.comments.length === 0 && <p className="text-sm text-muted">No comments yet. Be the first to share how this one wears.</p>}
          {current && current.comments.length > 0 && (
            <ul className="divide-y divide-ink/10">
              {current.comments.map((c) => (
                <li key={c._id} className="py-5">
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="text-sm font-semibold">{c.authorName}</p>
                    <time dateTime={c.createdAt} className="shrink-0 text-xs text-faint">
                      {timeAgo(c.createdAt)}
                    </time>
                  </div>
                  <p className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-[#5f5554]">{c.text}</p>
                  {(user?._id === c.author || isStaff) && (
                    <button type="button" onClick={() => void remove(c._id)} className="mt-2 text-xs text-muted underline underline-offset-4 hover:text-burgundy">
                      Delete
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
          {current && current.comments.length < current.total && (
            <button type="button" onClick={() => void loadMore()} disabled={loadingMore} className="secondary-button mt-4">
              {loadingMore ? 'Loading…' : 'Show more comments'}
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
