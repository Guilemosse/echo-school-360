import { authenticateDemoUser } from "./demo-users";
import { roleHome } from "./roles";
import type {
  LoginCredentials,
  LoginResult,
} from "./types";

export type DemoLoginResult = LoginResult & {
  redirectTo: string;
};

export async function authenticate(
  credentials: LoginCredentials
): Promise<DemoLoginResult> {
  await new Promise((resolve) =>
    setTimeout(resolve, 350)
  );

  const user = authenticateDemoUser(
    credentials.identifier,
    credentials.password
  );

  if (!user) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const cookieAge = credentials.rememberMe
    ? "; Max-Age=604800"
    : "";

  document.cookie =
    `echo_role=${encodeURIComponent(user.role)}` +
    `; Path=/; SameSite=Lax${cookieAge}`;

  document.cookie =
    `echo_name=${encodeURIComponent(user.name)}` +
    `; Path=/; SameSite=Lax${cookieAge}`;

  if (credentials.rememberMe) {
    localStorage.setItem(
      "echo_identifier",
      user.identifier
    );
  } else {
    localStorage.removeItem("echo_identifier");
  }

  return {
    user: {
      id: user.identifier,
      name: user.name,
      profile: user.role,
    },
    redirectTo: roleHome[user.role],
  };
}
