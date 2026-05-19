import { useProfilePageModel } from './page-model'
import { ProfilePageView } from './page-view'

export const ProfilePage = () => {
  const props = useProfilePageModel()

  return <ProfilePageView {...props} />
}
