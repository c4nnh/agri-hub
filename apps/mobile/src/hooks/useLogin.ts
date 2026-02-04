import { useMutation } from "@tanstack/react-query";
import { router } from "expo-router";
import * as Localization from "expo-localization";
import { loginApi } from "../api/auth.api";
import { useAuthStore } from "../stores/auth.store";

type LoginDto = {
  username: string;
  password: string;
};

export function useLogin() {
  const login = useAuthStore((state) => state.login);

  return useMutation({
    mutationFn: async (dto: LoginDto) => {
      const timezone = Localization.timezone || "Asia/Ho_Chi_Minh";
      return loginApi({
        ...dto,
        timezone,
      });
    },
    onSuccess: (data) => {
      login(data.user, data.tokens.accessToken, data.tokens.refreshToken);
      router.replace("/");
    },
  });
}
