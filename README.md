# Lovetypes_Admin

## Installation

1. Run `npm install` to install dependencies.
2. Set `VITE_API_URL` in the project root's local `.env` file to the backend origin, including the protocol and port if needed. The frontend adds `/api/admin` once. An empty setting uses the admin site's origin. Keep credentials out of Vite variables.
3. Run `npm start` to start the frontend development server. Restart it after changing the API origin. Run `npm run build` again for a production deployment.

## Admin sessions

Sign in with an existing admin account. To provision the first account from source, run `npm run build` in the backend checkout before using its `admin:create` command.

The token stays in memory. A full page reload, session expiry, or a rejected token requires signing in again. Logout remains available when the API rate limit pauses other requests.

Use **Add admin** to create another account. Use **Users** to inspect profiles and send push notifications. A broadcast includes all eligible users regardless of the current search. Use **Reported users** to review reports and confirm suspensions.

## Verification

Run `npm test` for the frontend API, validation, session and profile tests. The suite uses simulated responses and does not load local environment files.

Import `LoveType.postman_collection.json` for the admin requests. **Run the collection only against isolated fixtures with simulated Firebase.** It creates an admin, sends a broadcast and suspends a user. The collection expects a fresh test database and a provider that simulates a failure for the title `Simulate outage`.

Set these Postman variables locally before running the Admin folder.

- `baseUrl` is the test API origin without a trailing slash.
- `adminEmail` and `adminPassword` belong to an existing test admin.
- `newAdminEmail` and `newAdminPassword` are for a new test account.
- `userId` and `reportedUserId` identify the only two eligible test accounts. Give them the same simulated device token to verify that a broadcast counts it once. Include an active report for `reportedUserId`.
- `loggedOutId` identifies a signed-out user.

The login request sets `adminToken`. The last test clears it.
