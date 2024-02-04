import { create } from "zustand";
import IUserIdentity from "../types/UserIdentity";
import { devtools } from "zustand/middleware";

interface AuthStoreState {
    userIdentity: IUserIdentity | null,
}

interface AuthStoreAction {
    setUserIdentity: (userIdentity: IUserIdentity) => void;
    clearUserIdentity: () => void;
}

function userIdentityInitializer() {
    console.log('getting user identity...')
    return null;
}

const useAuthStore = create(devtools<AuthStoreState & AuthStoreAction>((set) => ({
    userIdentity: userIdentityInitializer(),
    setUserIdentity: (userIdentity: IUserIdentity) => set({ userIdentity: userIdentity }),
    clearUserIdentity: () => set({ userIdentity: null })
}), {
    name: "authStore"
}))
  
export default useAuthStore;