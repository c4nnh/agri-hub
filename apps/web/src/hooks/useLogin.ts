import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { loginApi } from "../api/auth.api";
import { useAuthStore } from "../stores/auth.store";

type LoginDto = {
  username: string;
  password: string;
};

export function useLogin() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  return useMutation({
    mutationFn: async (dto: LoginDto) => {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      return loginApi({
        ...dto,
        timezone,
      });
    },
    onSuccess: (data) => {
      login(data.user, data.tokens.accessToken, data.tokens.refreshToken);
      navigate("/");
    },
  });
}
