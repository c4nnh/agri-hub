export type EnvironmentVariables = {
  PORT: number;
  NODE_ENV: "production" | "local" | "test";
  DATABASE_URL: string;
  JWT_SECRET: string;
  BETTER_STACK_SOURCE_TOKEN?: string;
  BETTER_STACK_INGESTING_HOST?: string;
  SENTRY_DSN?: string;
};
