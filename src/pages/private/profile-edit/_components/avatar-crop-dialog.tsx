import { useCallback, useState } from 'react'
import Cropper, { type Area } from 'react-easy-crop'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Slider } from '@/components/ui/slider'

const createImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image()

    image.addEventListener('load', () => {
      resolve(image)
    })

    image.addEventListener('error', error => {
      reject(error)
    })

    image.src = url
  })

const createCroppedBlob = async (imageSrc: string, pixelCrop: Area): Promise<Blob> => {
  const image = await createImage(imageSrc)
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')

  if (!ctx) {
    throw new Error('Could not get canvas context')
  }

  const outputSize = 256
  canvas.width = outputSize
  canvas.height = outputSize

  ctx.drawImage(image, pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height, 0, 0, outputSize, outputSize)

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      blob => {
        if (blob) {
          resolve(blob)
        } else {
          reject(new Error('Failed to create image blob'))
        }
      },
      'image/jpeg',
      0.9,
    )
  })
}

type AvatarCropDialogProps = {
  imageUrl: string
  onCropComplete: (blob: Blob) => void
  onClose: () => void
}

export const AvatarCropDialog = ({ imageUrl, onCropComplete, onClose }: AvatarCropDialogProps) => {
  const { t } = useTranslation()
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null)
  const [isApplying, setIsApplying] = useState(false)

  const onCropChange = useCallback((location: { x: number; y: number }) => {
    setCrop(location)
  }, [])

  const onZoomChange = useCallback((zoom: number) => {
    setZoom(zoom)
  }, [])

  const onCropAreaComplete = useCallback((_croppedArea: Area, croppedPixels: Area) => {
    setCroppedAreaPixels(croppedPixels)
  }, [])

  const handleApply = async () => {
    if (!croppedAreaPixels) {
      return
    }

    setIsApplying(true)
    try {
      const blob = await createCroppedBlob(imageUrl, croppedAreaPixels)
      onCropComplete(blob)
    } finally {
      setIsApplying(false)
    }
  }

  return (
    <Dialog
      open
      onOpenChange={openState => {
        if (!openState) {
          onClose()
        }
      }}
    >
      <DialogContent className="sm:max-w-md" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{t('Adjust photo')}</DialogTitle>
          <DialogDescription>{t('Crop and center your profile photo')}</DialogDescription>
        </DialogHeader>

        <div className="relative w-full h-80 bg-muted rounded-md overflow-hidden">
          <Cropper
            image={imageUrl}
            crop={crop}
            zoom={zoom}
            aspect={1}
            cropShape="round"
            showGrid={false}
            onCropChange={onCropChange}
            onZoomChange={onZoomChange}
            onCropComplete={onCropAreaComplete}
          />
        </div>

        <div className="flex items-center gap-3 px-1">
          <span className="text-xs text-muted-foreground">{t('Zoom')}</span>

          <Slider
            min={1}
            max={3}
            step={0.1}
            value={[zoom]}
            onValueChange={([value]) => onZoomChange(value)}
            className="flex-1 h-2 rounded-full appearance-none cursor-pointer bg-muted accent-foreground"
            data-testid="crop-zoom-slider"
          />
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} data-testid="crop-cancel-button">
            {t('Cancel')}
          </Button>

          <Button type="button" onClick={handleApply} disabled={isApplying} data-testid="crop-apply-button">
            {isApplying ? t('Applying...') : t('Apply')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
