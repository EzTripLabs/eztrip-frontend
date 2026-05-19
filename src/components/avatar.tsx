import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import type { Avatar as AvatarType } from '@/types/avatar-types'
import { resolveMediaUrl } from '@/utils/resolve-media-url'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'

const avatarVariants = cva('relative flex shrink-0 overflow-hidden rounded-full', {
  variants: {
    size: {
      xs: 'size-5 text-[10px]',
      sm: 'size-6 text-[10px]',
      md: 'size-7 text-xs',
      lg: 'size-9 text-xs',
      xl: 'size-10 text-base',
      '2xl': 'size-12 text-base',
      '3xl': 'size-20 text-3xl',
      '4xl': 'size-40 text-5xl',
    },
  },
  defaultVariants: {
    size: 'md',
  },
})

type AppAvatarProps = VariantProps<typeof avatarVariants> & {
  avatar: AvatarType
  className?: string
  alt?: string
  fallback?: React.ReactNode
  src?: string
}

export const AppAvatar = ({ avatar, size, className, alt, fallback, src: srcProp, ...props }: AppAvatarProps) => {
  const src = srcProp ?? resolveMediaUrl(avatar.url, avatar.updatedAt)

  return (
    <Avatar data-slot="avatar" className={cn(avatarVariants({ size }), className)} {...props}>
      {src && (
        <AvatarImage
          data-slot="avatar-image"
          className="object-cover aspect-square size-full"
          src={src}
          alt={alt ?? avatar.initials}
        />
      )}

      <AvatarFallback
        data-slot="avatar-fallback"
        className="flex size-full items-center justify-center font-medium rounded-full"
        style={{ backgroundColor: avatar.color }}
      >
        {fallback ?? avatar.initials}
      </AvatarFallback>
    </Avatar>
  )
}
