import { uploadService } from '@/services/uploads'
import { updateUserProfileService } from '@/services/users'
import { useProfileEditPageModel } from './page-model'
import { ProfileEditPageView } from './page-view'

export const ProfileEditPage = () => {
  const props = useProfileEditPageModel({
    uploadService,
    updateUserProfileService,
  })

  return <ProfileEditPageView {...props} />
}
