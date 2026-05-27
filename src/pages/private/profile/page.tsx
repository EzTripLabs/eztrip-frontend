import { deleteAccountService } from '@/services/users'
import { useProfilePageModel } from './page-model'
import { ProfilePageView } from './page-view'

export const ProfilePage = () => {
  const props = useProfilePageModel({ deleteAccountService })

  return <ProfilePageView {...props} />
}
