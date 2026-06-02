const rawAppEnv = import.meta.env.VITE_APP_ENV;

export const appEnv =
  rawAppEnv === 'staging' || rawAppEnv === 'production' || rawAppEnv === 'development'
    ? rawAppEnv
    : 'development';

export const isDevelopment = appEnv === 'development';

export const isStaging = appEnv === 'staging';

export const isProduction = appEnv === 'production';
