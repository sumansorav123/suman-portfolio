> **Start with [START-HERE.md](START-HERE.md)** for setup, provider selection and database checks. Google and GitHub are alternatives.

# Administrator authentication

The private CMS uses Auth.js with GitHub or Google OAuth. There is no public registration.
Admin routes, server actions, and protected API routes check the allowlist on
the server. The configured administrator is `souravsuman566@gmail.com`; the
optional `ADMIN_GITHUB_ID` also allows the immutable numeric GitHub account ID.

## Create GitHub OAuth credentials

1. Create a GitHub OAuth App in **Settings → Developer settings → OAuth Apps**.
2. Set the development callback URL to
   `http://localhost:3000/api/auth/callback/github`. Create a separate OAuth App
   for production and set its callback to
   `https://your-domain.example/api/auth/callback/github`.
3. Copy each app's client ID and client secret to `AUTH_GITHUB_ID` and
   `AUTH_GITHUB_SECRET` in the relevant environment. Keep the secret private.
4. Generate `AUTH_SECRET` in PowerShell:

   ```powershell
   $bytes = New-Object byte[] 32
   [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
   [Convert]::ToBase64String($bytes)
   ```

5. Set `ADMIN_EMAIL=souravsuman566@gmail.com`. For stronger account binding,
   retrieve the numeric ID from `https://api.github.com/users/sumansorav123`
   and set it as `ADMIN_GITHUB_ID`. Do not guess or use the mutable username as
   the ID.
6. Set `NEXT_PUBLIC_SITE_URL` to the exact public origin, without a trailing
   slash. Restart the dev server after changing environment variables.

Open `/admin/login` or `/admin`; only the allowlisted account can proceed.
Logout is available in the private dashboard. Auth.js database sessions expire
after 12 hours. The login limiter uses the CMS database and requires
`AUTH_SECRET`.

Never put OAuth credentials in `NEXT_PUBLIC_*` variables, source files, or
client-side code. Rotate any credentials that were accidentally exposed.
