# Security Policy

## Supported Versions

Only the current `main` branch and the most recent deployed release receive security fixes. Older deployments and branches are not maintained unless explicitly stated in the repository.

| Release | Status |
| --- | --- |
| Latest `main` | Supported |
| Previous deployed release | Best-effort only |
| Older releases | Unsupported |

## Reporting a Vulnerability

Please report suspected security vulnerabilities privately through GitHub Security Advisories:

https://github.com/Dipraj-Bhadange/Sahyadri_Tourism/security/advisories/new

Please include:

- A clear description of the issue and affected area
- Steps to reproduce or a minimal proof of concept
- The potential impact
- Any relevant screenshots, logs, or environment details
- A suggested mitigation, when available

Do not disclose an unresolved vulnerability publicly or open a public issue containing exploit details.

## Response Expectations

The maintainer will acknowledge valid reports where possible and will:

1. Assess the affected component and severity.
2. Develop and test a fix.
3. Coordinate disclosure and release timing when appropriate.
4. Credit the reporter with their consent.

Response and resolution times may vary because this is an academic and independently maintained project.

## Security Guidelines

### API Credentials

- Google Maps credentials must be restricted by HTTP referrer and enabled API.
- Store production credentials in GitHub Actions secrets.
- Never commit `.env` files, API keys, tokens, or credentials to the repository.
- Rotate an exposed credential immediately.

### Client-Side Data

- Favourites, trip plans, and visitor checklists are stored only in the browser.
- The application does not collect account credentials or transmit private trip notes to a project backend.
- Third-party APIs receive only the destination or location data required to answer a request.

### Dependency and Build Security

- Dependencies should be reviewed and updated regularly.
- Production builds must be created through the GitHub Actions workflow.
- Contributors should not disable dependency checks or introduce secrets to configuration or source files.
