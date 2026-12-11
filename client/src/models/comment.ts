import { api } from '../services/api'
import type { Paged } from './admin'

export const COMMENT_MAX = 500
export const COMMENT_MIN = 2

export interface Comment {
  _id: string
  // The author's account id, used only to show a Delete button on your own comments
  author: string
  // First name and last initial
  authorName: string
  text: string
  createdAt: string
}

export interface AdminComment {
  _id: string
  perfumeCode: string
  authorName: string
  text: string
  createdAt: string
  author: { _id: string; name: string; email: string } | null
}

export const commentApi = {
  async list(code: string, page = 1): Promise<Paged<Comment>> {
    const { data } = await api.get<Paged<Comment>>(`/perfumes/${code}/comments`, { params: { page, limit: 20 } })
    return data
  },
  async add(code: string, text: string): Promise<Comment> {
    const { data } = await api.post<{ data: Comment }>(`/perfumes/${code}/comments`, { text })
    return data.data
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/comments/${id}`)
  },
  async listAll(page = 1): Promise<Paged<AdminComment>> {
    const { data } = await api.get<Paged<AdminComment>>('/comments', { params: { page, limit: 20 } })
    return data
  },
}
