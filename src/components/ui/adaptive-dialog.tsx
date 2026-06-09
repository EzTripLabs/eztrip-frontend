import { XIcon } from 'lucide-react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import * as React from 'react'
import { Drawer as DrawerPrimitive } from 'vaul'
import { useMediaQuery } from '@/hooks/helpers/use-media-query'
import { cn } from '@/lib/utils'
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from './dialog'
import {
  Drawer,
  DrawerClose,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  DrawerPortal,
  DrawerTitle,
  DrawerTrigger,
} from './drawer'

/* ───── Root ───── */

type AdaptiveDialogRootProps = {
  children: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  defaultOpen?: boolean
  direction?: 'bottom' | 'right'
}

export function AdaptiveDialogRoot({
  children,
  open,
  onOpenChange,
  defaultOpen,
  direction = 'bottom',
}: AdaptiveDialogRootProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const isRightDirection = direction === 'right'

  if (isRightDirection || !isDesktop) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange} defaultOpen={defaultOpen} direction={direction}>
        {children}
      </Drawer>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange} defaultOpen={defaultOpen}>
      {children}
    </Dialog>
  )
}

/* ───── Trigger ───── */

type AdaptiveDialogTriggerProps = React.ComponentProps<'button'> & {
  asChild?: boolean
}

export function AdaptiveDialogTrigger({ children, asChild, ...props }: AdaptiveDialogTriggerProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)')

  if (isDesktop) {
    return (
      <DialogTrigger asChild={asChild} {...props}>
        {children}
      </DialogTrigger>
    )
  }

  return (
    <DrawerTrigger asChild={asChild} {...props}>
      {children}
    </DrawerTrigger>
  )
}

/* ───── Close ───── */

type AdaptiveDialogCloseProps = {
  children: React.ReactNode
  asChild?: boolean
  className?: string
}

export function AdaptiveDialogClose({ children, asChild, className }: AdaptiveDialogCloseProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)')

  if (isDesktop) {
    return (
      <DialogClose className={className} asChild={asChild}>
        {children}
      </DialogClose>
    )
  }

  return (
    <DrawerClose className={className} asChild={asChild}>
      {children}
    </DrawerClose>
  )
}

/* ───── Portal ───── */

type AdaptiveDialogPortalProps = {
  children: React.ReactNode
}

export function AdaptiveDialogPortal({ children }: AdaptiveDialogPortalProps) {
  return <DrawerPrimitive.Portal>{children}</DrawerPrimitive.Portal>
}

/* ───── Content ───── */

type AdaptiveDialogContentProps = React.ComponentProps<'div'>

export function AdaptiveDialogContent({ className, children, ...props }: AdaptiveDialogContentProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)')

  if (isDesktop) {
    return (
      <DialogPortal data-slot="dialog-portal">
        <DialogOverlay />
        <DialogPrimitive.Content
          data-slot="dialog-content"
          className={cn(
            'bg-background data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 fixed top-[50%] left-[50%] z-50 grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border p-6 shadow-lg duration-200 outline-none sm:max-w-lg',
            className,
          )}
          {...props}
        >
          {children}
          <DialogClose
            data-slot="dialog-close"
            className="ring-offset-background focus:ring-ring data-[state=open]:bg-accent data-[state=open]:text-muted-foreground absolute top-4 right-6 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-6"
          >
            <XIcon />
            <span className="sr-only">Close</span>
          </DialogClose>
        </DialogPrimitive.Content>
      </DialogPortal>
    )
  }

  return (
    <DrawerPortal data-slot="drawer-portal">
      <DrawerOverlay />
      <DrawerPrimitive.Content
        data-slot="drawer-content"
        className={cn(
          'group/drawer-content bg-background fixed z-50 flex h-auto flex-col',
          'data-[vaul-drawer-direction=top]:inset-x-0 data-[vaul-drawer-direction=top]:top-0 data-[vaul-drawer-direction=top]:mb-24 data-[vaul-drawer-direction=top]:max-h-[80vh] data-[vaul-drawer-direction=top]:rounded-b-lg data-[vaul-drawer-direction=top]:border-b',
          'data-[vaul-drawer-direction=bottom]:inset-x-0 data-[vaul-drawer-direction=bottom]:bottom-0 data-[vaul-drawer-direction=bottom]:mt-24 data-[vaul-drawer-direction=bottom]:max-h-[80vh] data-[vaul-drawer-direction=bottom]:rounded-t-lg data-[vaul-drawer-direction=bottom]:border-t',
          'data-[vaul-drawer-direction=right]:inset-y-0 data-[vaul-drawer-direction=right]:right-0 data-[vaul-drawer-direction=right]:w-3/4 data-[vaul-drawer-direction=right]:border-l data-[vaul-drawer-direction=right]:sm:max-w-sm',
          'data-[vaul-drawer-direction=left]:inset-y-0 data-[vaul-drawer-direction=left]:left-0 data-[vaul-drawer-direction=left]:w-3/4 data-[vaul-drawer-direction=left]:border-r data-[vaul-drawer-direction=left]:sm:max-w-sm',
          className,
        )}
        {...props}
      >
        <div className="bg-muted mx-auto mt-4 hidden h-2 w-25 shrink-0 rounded-full group-data-[vaul-drawer-direction=bottom]/drawer-content:block" />
        {children}
      </DrawerPrimitive.Content>
    </DrawerPortal>
  )
}

/* ───── Header ───── */

type AdaptiveDialogHeaderProps = React.ComponentProps<'div'>

export function AdaptiveDialogHeader({ className, ...props }: AdaptiveDialogHeaderProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)')

  if (isDesktop) {
    return <DialogHeader {...props} />
  }

  return <DrawerHeader {...props} />
}

/* ───── Footer ───── */

type AdaptiveDialogFooterProps = React.ComponentProps<'div'>

export function AdaptiveDialogFooter({ className, ...props }: AdaptiveDialogFooterProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)')

  if (isDesktop) {
    return <DialogFooter {...props} />
  }

  return <DrawerFooter {...props} />
}

/* ───── Title ───── */

type AdaptiveDialogTitleProps = React.ComponentProps<typeof DialogPrimitive.Title> &
  React.ComponentProps<typeof DrawerPrimitive.Title>

export function AdaptiveDialogTitle({ ...props }: AdaptiveDialogTitleProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)')

  if (isDesktop) {
    return <DialogTitle {...(props as React.ComponentProps<typeof DialogPrimitive.Title>)} />
  }

  return <DrawerTitle {...(props as React.ComponentProps<typeof DrawerPrimitive.Title>)} />
}

/* ───── Description ───── */

type AdaptiveDialogDescriptionProps = React.ComponentProps<typeof DialogPrimitive.Description> &
  React.ComponentProps<typeof DrawerPrimitive.Description>

export function AdaptiveDialogDescription({ ...props }: AdaptiveDialogDescriptionProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)')

  if (isDesktop) {
    return <DialogDescription {...(props as React.ComponentProps<typeof DialogPrimitive.Description>)} />
  }

  return <DrawerDescription {...(props as React.ComponentProps<typeof DrawerPrimitive.Description>)} />
}

/* ───── Compound export ───── */

export const AdaptiveDialog = Object.assign(AdaptiveDialogRoot, {
  Root: AdaptiveDialogRoot,
  Trigger: AdaptiveDialogTrigger,
  Close: AdaptiveDialogClose,
  Content: AdaptiveDialogContent,
  Header: AdaptiveDialogHeader,
  Footer: AdaptiveDialogFooter,
  Title: AdaptiveDialogTitle,
  Description: AdaptiveDialogDescription,
})
