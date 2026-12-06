import type { User } from '../lib/types.ts'

type Props = {
  user: Pick<User, 'fullName' | 'avatarUrl'>
  className?: string // size and text size, e.g. "size-8 text-sm"
}

// Round profile picture. Without an uploaded avatar: the first letter of the name.
export default function Avatar({ user, className = 'size-8 text-sm' }: Props) {
  if (user.avatarUrl) {
    return (
      <img
        src={user.avatarUrl}
        alt=""
        className={`shrink-0 rounded-full bg-slate-200 object-cover ${className}`}
      />
    )
  }
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full bg-brand-100 font-bold text-brand-700 ${className}`}
    >
      {user.fullName.trim().charAt(0).toUpperCase()}
    </span>
  )
}
