// Re-export the new API client and hooks
export { apiClient, ApiError } from './api/client'
export type { paths, components } from './api/types.gen'

// Re-export auth hooks
export {
  useRegister,
  useLogin,
  useLogout,
  useForgotPassword,
  useResetPassword,
  useConfirmEmail,
  useResendConfirmationEmail,
  useRefreshToken,
  refreshAuthToken,
} from './api/auth'

// Re-export user management hooks
export {
  useUserInfo,
  type UserInfoResponse,
} from './api/user'
