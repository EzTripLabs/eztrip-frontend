import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { z } from 'zod'
import { useErrorHandler } from '@/hooks/helpers/use-error-handler'
import type { UploadService } from '@/services/uploads'
import type { UpdateUserProfileService } from '@/services/users'
import { useAuthStore } from '@/stores/auth-store'
import { resolveMediaUrl } from '@/utils/resolve-media-url'

const profileFormSchema = z.object({
  name: z
    .string()
    .min(2, { message: 'Name must be at least 2 characters' })
    .max(255, { message: 'Name cannot have more than 255 characters' })
    .trim(),
})

type ProfileFormValues = z.infer<typeof profileFormSchema>

type UseProfileEditPageModelProps = {
  uploadService: UploadService
  updateUserProfileService: UpdateUserProfileService
}

export const useProfileEditPageModel = ({ uploadService, updateUserProfileService }: UseProfileEditPageModelProps) => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { errorHandler } = useErrorHandler()
  const { userSummary, updateUserSummary } = useAuthStore()

  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [uploadKey, setUploadKey] = useState<string | null>(null)
  const [isPhotoDeleted, setIsPhotoDeleted] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [cropDialogOpen, setCropDialogOpen] = useState(false)
  const [cropFileUrl, setCropFileUrl] = useState<string | null>(null)

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: '',
    },
  })

  useEffect(() => {
    if (!userSummary) {
      return
    }

    form.reset({
      name: userSummary.name,
    })
  }, [form, userSummary])

  const handleFileSelect = async (file: File) => {
    const localPreview = URL.createObjectURL(file)
    setCropFileUrl(localPreview)
    setCropDialogOpen(true)
  }

  const handleCropComplete = async (blob: Blob) => {
    const file = new File([blob], 'avatar.jpg', { type: 'image/jpeg' })
    const localPreview = URL.createObjectURL(blob)

    setPreviewUrl(localPreview)
    setCropDialogOpen(false)
    setCropFileUrl(null)
    setIsUploading(true)

    try {
      const { key } = await uploadService(file)
      setUploadKey(key)
      setIsPhotoDeleted(false)
    } catch {
      setPreviewUrl(null)
    } finally {
      setIsUploading(false)
    }
  }

  const handleCropCancel = () => {
    setCropDialogOpen(false)
    setCropFileUrl(null)
  }

  const handleDeletePhoto = () => {
    setPreviewUrl(null)
    setUploadKey(null)
    setIsPhotoDeleted(true)
  }

  const avatarUrl = previewUrl ?? resolveMediaUrl(userSummary?.avatar.url, userSummary?.avatar.updatedAt)
  const hasUploadedPhoto = Boolean(previewUrl || userSummary?.avatar.url)
  const hasAvatarChanged = previewUrl !== null || isPhotoDeleted

  const { mutateAsync: saveProfile, isPending: isSaving } = useMutation({
    mutationFn: async (values: ProfileFormValues) => {
      return updateUserProfileService({
        name: values.name,
        avatar: {
          imageTempPath: uploadKey,
          deleteImage: isPhotoDeleted,
        },
      })
    },
    onSuccess: async data => {
      updateUserSummary(data)

      toast.success(t('Profile updated successfully'))

      navigate({ to: '/profile' })
    },
    onError: errorHandler,
  })

  const canSave = (form.formState.isDirty || hasAvatarChanged) && !isUploading && !isSaving

  const handleSubmit = form.handleSubmit(async values => {
    await saveProfile(values)
  })

  return {
    userSummary,
    form,
    handleSubmit,
    avatarUrl,
    previewUrl,
    isUploading,
    isSaving,
    canSave,
    cropDialogOpen,
    cropFileUrl,
    hasUploadedPhoto,
    handleFileSelect,
    handleCropComplete,
    handleCropCancel,
    handleDeletePhoto,
  }
}
