# Security & Token Management

This project has moved from **Classic NPM Tokens** to **Granular Access Tokens (GAT)** to comply with modern security standards.

## 🔐 NPM Token Strategy

### Granular Access Tokens
- **Required**: Granular tokens are now limited to **90 days** and require 2FA by default.
- **Automation Tokens**: For CI/CD (GitHub Actions), use **Automation** type tokens. These tokens:
  - Do NOT require 2FA for publishing.
  - Can be restricted to specific packages.
  - Are safer than classic "Always 2FA" tokens for automated workflows.

## 🔄 Token Rotation Guide

To ensure uninterrupted service:
1. Create a new token at [npmjs.com](https://www.npmjs.com/settings/tokens/new).
2. Select **Granular Access Token**.
3. Set the expiration to **90 days**.
4. Set permissions to **Read and Write** for your package.
5. Update your GitHub Secret `NPM_TOKEN` with the new value.

## 🛡️ Best Practices
- **2FA**: Always keep 2FA enabled on your npm account.
- **Principle of Least Privilege**: Only give tokens the exact permissions they need.
- **Local Login**: Use `npm login` locally; the CI/CD will use the `NPM_TOKEN` secret.
