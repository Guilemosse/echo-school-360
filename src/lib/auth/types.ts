export type LoginCredentials = {
  identifier: string;
  password: string;
  rememberMe: boolean;
};

export type AuthUser = {
  id: string;
  name: string;
  email?: string;
  profile?: string;
};

export type LoginResult = {
  user: AuthUser;
};

export class AuthIntegrationPendingError extends Error {
  readonly code = "AUTH_INTEGRATION_PENDING";

  constructor() {
    super(
      "A interface de login está pronta, mas o contrato do endpoint de autenticação ainda não foi configurado."
    );

    this.name = "AuthIntegrationPendingError";
  }
}
