# Aurora CS Course Scheduler

**Milestone 3**

**Authors:** Katherine Maya and Karen Segura

**Branch:** milestone3


A React course scheduler with Express APIs, MySQL persistence, and JWT authentication. Students can register, log in, and save their own completed courses.

## Features

- Registration and login with bcrypt password hashing.
- JWT access tokens that expire after one hour.
- Separate saved progress for each student.
- Prerequisite validation and removal of dependent completions.
- All Courses, Completed, and Remaining filters.
- Progress summary showing completed, available, and locked ccd ..ourses.
- Protected completion endpoints and course mutations.

## Requirements

- Node.js and npm.
- Access to the team's MySQL database.
- MySQL Workbench or another SQL client.
- Three terminals for the frontend, authentication server, and API.

## 1. Configure environment files

Create these three files. Replace placeholder values with your database credentials and a generated JWT secret.

### Project root: `.env`

```env
VITE_API_BASE_URL=http://localhost:3002
VITE_AUTH_URL=http://localhost:3001
```

### API: `server/.env`

```env
PORT=3002
DB_HOST=YOUR_DATABASE_HOST
DB_USER=YOUR_DATABASE_USER
DB_PASSWORD=YOUR_DATABASE_PASSWORD
DB_NAME=YOUR_DATABASE_NAME
CLIENT_ORIGIN=http://localhost:5173
ACCESS_TOKEN_SECRET=YOUR_GENERATED_SECRET
```

### Authentication: `auth-server/.env`

```env
PORT=3001
DB_HOST=YOUR_DATABASE_HOST
DB_USER=YOUR_DATABASE_USER
DB_PASSWORD=YOUR_DATABASE_PASSWORD
DB_NAME=YOUR_DATABASE_NAME
CLIENT_ORIGIN=http://localhost:5173
ACCESS_TOKEN_SECRET=YOUR_GENERATED_SECRET
```

Both backend servers must use the same database and the exact same `ACCESS_TOKEN_SECRET`.

Generate a secret with:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the generated value into both backend environment files.

Do not commit real `.env` files, database credentials, or access tokens. Never put the JWT secret in a `VITE_` variable.

## 2. Install dependencies

From the project root:

```powershell
npm install
npm --prefix server install
npm --prefix auth-server install
```

## 3. Prepare the database

The database named in `DB_NAME` must already exist.

### Fresh installation in an empty database

Select the intended database in MySQL Workbench and run these scripts in order:

1. `server/sql/schema.sql`
2. `server/sql/seed.sql`
3. `server/sql/migration.sql`

`schema.sql` drops and recreates the project tables. Only use it for an intentional reset or a fresh installation.

The SQL seed loads 10 courses, their prerequisites, an initial student, and sample completions. The migration adds the `password_hash` column.

Next, initialize authentication users using the Node seed described below.

### Existing M2 database

Do not rerun `schema.sql` or `seed.sql`.

Run `server/sql/migration.sql` once if the `users` table does not already contain `password_hash`. Skip the migration if that column already exists.

### Initialize authentication users

From the project root:

```powershell
cd auth-server
node util/seed.js
cd ..
```

The seed creates missing student accounts and initializes empty password hashes using bcrypt with 10 salt rounds. Existing nonempty password hashes and saved completions are preserved.

| Username | Initial password |
| --- | --- |
| student1 | password123 |
| student2 | password123 |
| student3 | password123 |

### Database TLS configuration

Both database connection modules currently use:

```js
ssl: { rejectUnauthorized: false }
```

This follows the instructor's workaround for the course database certificate issue. TLS remains enabled, but server certificate verification is disabled. A production deployment should use a trusted certificate and enable verification.

## 4. Start all three servers

Start each terminal in the project root and keep it open.

### Terminal 1: Authentication server

```powershell
cd auth-server
node server.js
```

Runs at http://localhost:3001.

### Terminal 2: Course API

```powershell
cd server
node server.js
```

Runs at http://localhost:3002.

### Terminal 3: React frontend

```powershell
npm run dev
```

Open http://localhost:5173.

## 5. Verify the application

1. Log in as `student1` with `password123`.
2. Mark an available course as completed.
3. Click Save and wait for Progress Saved.
4. Refresh and confirm that the selection remains.
5. Log out and log in as `student2`.
6. Verify that student2 has independent progress.
7. Test the Completed and Remaining filters.
8. Uncheck a prerequisite and verify that dependent completions are removed.
9. Log out and visit the home route. The app should redirect to `/login`.

## HTTP API tests

Open `server/requests.http` in WebStorm.

1. Register the test user, or use the existing account if registration returns 409.
2. Run the matching login request.
3. Copy the returned `accessToken` into `@token`.
4. Run individual requests and compare their responses with the expected status codes.
5. Before updating or deleting a test course, create it and copy its returned ID into `@testCourseId`.
6. Restore `@token = PASTE_ACCESS_TOKEN_HERE` before committing.

Protected requests use:

```http
Authorization: Bearer {{token}}
```

| Endpoint | Authentication |
| --- | --- |
| POST `/register` on port 3001 | Public |
| POST `/login` on port 3001 | Public |
| GET `/api/courses` and `/api/courses/:id` | Public |
| GET and PUT `/api/completions` | Valid JWT required |
| POST, PUT, and DELETE course requests | Valid JWT required |

Missing tokens return 401. Invalid or expired tokens return 403.

The requests include tests for missing fields, incorrect passwords, duplicate usernames, invalid completion lists, missing prerequisites, and course creation, update, and deletion.

A valid completion PUT replaces the authenticated student's saved completion list. Use a test account when running these requests.

## Code checks

From the project root:

```powershell
npm run lint
npm run build
```

The production frontend build is generated in `dist`.
## Deployment

Live application: http://146.190.214.111:4109

The application runs as three PM2 processes:

- `team09-react`: serves the React production build on port 4109.
- `team09-api`: runs the Express API on port 4009.
- `team09-auth`: runs authentication through `/home/team09/course-scheduler-auth.sock`.

The API forwards POST requests from `/auth/login` and `/auth/register` to the authentication service.

The root `.env` uses:

```env
VITE_API_BASE_URL=http://146.190.214.111:4009
VITE_AUTH_URL=http://146.190.214.111:4009/auth
```

Both backend `.env` files use `CLIENT_ORIGIN=http://146.190.214.111:4109`
and the same database configuration and JWT secret.
The API uses `PORT=4009`; authentication uses
`PORT=/home/team09/course-scheduler-auth.sock`.

Environment files containing credentials are excluded from Git.

### Update the frontend

After updating the source code or frontend environment variables:

```bash
cd ~/course-schedulerM1
npm run build
pm2 restart team09-react
```

### Check running services

```bash
pm2 status
pm2 save
```

`pm2 save` saves the process list. Automatic recovery after a server
reboot also requires a configured PM2 startup service.
