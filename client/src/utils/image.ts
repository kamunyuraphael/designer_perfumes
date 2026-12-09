// Cloudinary delivery URLs can carry a transformation between "/upload/" and the version.
// f_auto/q_auto pick the best format and quality for each browser, so photos stay small on mobile data.
interface Size {
  w: number
  // With a height the photo is cropped to exactly w x h (thumbnails).
  h?: number
  // Crops any photo (landscape ones included) to portrait 4:5, keeping the bottle in frame.
  portrait?: boolean
}

export const imageUrl = (url: string, { w, h, portrait }: Size): string => {
  if (!url.includes('/upload/')) return url
  // g_auto lets Cloudinary find the main subject (the bottle) and crop around it instead of the middle
  const crop = portrait ? ['c_fill', 'ar_4:5', 'g_auto'] : h ? ['c_fill', 'g_auto'] : ['c_limit']
  const transform = ['f_auto', 'q_auto', ...crop, `w_${w}`, h && !portrait ? `h_${h}` : ''].filter(Boolean).join(',')
  return url.replace('/upload/', `/upload/${transform}/`)
}

// 1x and 2x versions so sharp phone screens get a crisp photo without everyone downloading the big one
export const imageSrcSet = (url: string, w: number, h?: number): string =>
  `${imageUrl(url, { w, h })} 1x, ${imageUrl(url, { w: w * 2, h: h ? h * 2 : undefined })} 2x`
