const { CODESPACE_NAME, GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN } = process.env;
const forwardingDomain = GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN || 'app.github.dev';
const codespaceOrigins = CODESPACE_NAME
  ? [`${CODESPACE_NAME}-3000.${forwardingDomain}`]
  : [];

const config = {
  serverExternalPackages: ['@prisma/client'],
  allowedDevOrigins: codespaceOrigins,
  experimental: {
    serverActions: {
      bodySizeLimit: '18mb',
      allowedOrigins: codespaceOrigins,
    },
  },
  devIndicators: false,
};

export default config;
