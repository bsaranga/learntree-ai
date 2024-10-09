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

const useAuthStore = create(devtools<AuthStoreState & AuthStoreAction>((set) => ({
    userIdentity: null,
    setUserIdentity: (userIdentity: IUserIdentity) => set({ userIdentity: userIdentity }),
    clearUserIdentity: () => set({ userIdentity: null })
}), {
    name: "authStore"
}))
  
export default useAuthStore;