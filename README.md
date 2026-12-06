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
- Progress summary showing completed, available, and locked courses.
- Protected completion endpoints and course mutations.
- About page displaying version 3.0.0.

## Requirements

- Node.js and npm.
- Access to the team's MySQL database.
- MySQL Workbench or another SQL client.
- Three terminals for the frontend, authentication server, and course API.

## 1. Configure environment files

Create the following three files. The committed `.env.example` files provide templates. Replace placeholders with your database credentials and a generated JWT secret.

### Project root: `.env`

```env
VITE_API_BASE_URL=http://localhost:3002
VITE_AUTH_URL=http://localhost:3001
```

### Course API: `server/.env`

```env
PORT=3002
DB_HOST=YOUR_DATABASE_HOST
DB_USER=YOUR_DATABASE_USER
DB_PASSWORD=YOUR_DATABASE_PASSWORD
DB_NAME=YOUR_DATABASE_NAME
CLIENT_ORIGIN=http://localhost:5173
ACCESS_TOKEN_SECRET=YOUR_GENERATED_SECRET
```

### Authentication API: `auth-server/.env`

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

Generate a secret from a terminal:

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

Next, initialize authentication users using the Node seed below.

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

The initial password applies to accounts created or initialized by the seed. Existing accounts with nonempty hashes retain their current passwords.

### Database TLS configuration

Both database connection modules currently use:

```js
ssl: { rejectUnauthorized: false }
```

This follows the instructor's workaround for the course database certificate issue. TLS remains enabled, but server certificate verification is disabled. A production deployment should use a trusted certificate and enable verification.

## 4. Start all three servers locally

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

Use port 5173 so the frontend origin matches `CLIENT_ORIGIN`. If Vite selects another port because 5173 is occupied, stop the older frontend process and start again.

In the local setup, React sends login and registration requests directly to the authentication server on port 3001. Course and completion requests go to the course API on port 3002.

## 5. Verify the application

1. Log in as `student1` with its seeded password.
2. Mark an available course as completed.
3. Click Save and wait for the success confirmation.
4. Refresh and confirm that the selection remains.
5. Log out and log in as `student2`.
6. Verify that student2 has independent progress.
7. Test the Completed and Remaining filters.
8. Uncheck a prerequisite and verify that dependent completions are removed.
9. Log out and visit the home route. The app should redirect to `/login`.
10. Register a new account and log in. It should initially have no completed courses.
11. Save progress for the new account and refresh to confirm persistence.
12. Open About and confirm version 3.0.0.

## HTTP API tests

Start both local backend servers and open `server/requests.http` in WebStorm.

1. Register a test user. Choose an unused `@testUser` to receive 201; an existing username returns 409.
2. Run the student3 login request using `password123`, unless that account's password was previously changed.
3. Copy the returned `accessToken` into `@token`.
4. Run individual requests and compare responses with the expected status codes.
5. Before updating or deleting a test course, create it and copy its returned ID into `@testCourseId`.
6. Restore `@token = PASTE_ACCESS_TOKEN_HERE` before committing.
7. Restore `@testCourseId = PASTE_CREATED_COURSE_ID_HERE` after finishing the temporary course tests.

A valid completion PUT replaces the authenticated student's entire saved completion list. The supplied tests use student3; running the valid save request sets that student's completions to `[1]`.

Protected requests use:

```http
Authorization: Bearer {{token}}
```

### Required M3 test cases

| Test | Expected status |
| --- | --- |
| Register a new user | 201 |
| Log in and receive a JWT | 200 |
| GET completions without a token | 401 |
| GET completions with a valid token | 200 |
| PUT completions without a token | 401 |
| PUT completions with a valid token | 200 |
| POST a course without a token | 401 |
| POST a course with a valid token | 201 |
| DELETE a course without a token | 401 |
| DELETE the temporary course with a valid token | 200 |

Additional cases cover invalid tokens, missing fields, incorrect passwords, invalid completion lists, missing prerequisites, course updates, and nonexistent courses.

To test duplicate registration, run the same registration request twice. The second request should return 409.

### Endpoint protection

| Endpoint | Authentication |
| --- | --- |
| POST `/register` on port 3001 | Public |
| POST `/login` on port 3001 | Public |
| GET `/api/courses` and `/api/courses/:id` | Public |
| GET and PUT `/api/completions` | Valid JWT required |
| POST, PUT, and DELETE course requests | Valid JWT required |

Missing tokens return 401. Invalid or expired tokens return 403.

## Code checks

From the project root:

```powershell
npm run lint
npm run build
```

The production frontend build is generated in `dist`.

## Deployment

Live application: http://146.190.214.111:4109

The deployed application runs as three PM2 processes:

- `team09-react`: serves the React production build on port 4109.
- `team09-api`: runs the Express course API on port 4009.
- `team09-auth`: runs authentication through `/home/team09/course-scheduler-auth.sock`.

For deployment, the API forwards POST requests from `/auth/login` and `/auth/register` to the authentication service through the Unix socket. This allows the deployment to use the team's two assigned public ports.

### Deployment environment configuration

The root `.env` on the Linux server uses:

```env
VITE_API_BASE_URL=http://146.190.214.111:4009
VITE_AUTH_URL=http://146.190.214.111:4009/auth
```

Both backend `.env` files use:

```env
CLIENT_ORIGIN=http://146.190.214.111:4109
```

They also share the same database configuration and JWT secret.

The course API uses:

```env
PORT=4009
```

The authentication server uses:

```env
PORT=/home/team09/course-scheduler-auth.sock
```

Keep the local environment files configured with the localhost URLs described earlier.

Environment files containing credentials are excluded from Git.

### Start the deployment processes

After installing dependencies and configuring the deployment environment files, run these commands on the Linux server for the initial deployment:

```bash
cd ~/course-schedulerM1/auth-server
pm2 start server.js --name team09-auth

cd ~/course-schedulerM1/server
pm2 start server.js --name team09-api

cd ~/course-schedulerM1
npm run build
pm2 serve /home/team09/course-schedulerM1/dist 4109 --name team09-react --spa

pm2 save
```

These commands assume the repository is located at `/home/team09/course-schedulerM1`.

### Update an existing deployment

After incorporating updated source code, rebuild the frontend if its source or environment variables changed:

```bash
cd ~/course-schedulerM1
npm run build
pm2 restart team09-react
```

After backend source changes, restart the corresponding process:

```bash
pm2 restart team09-api
pm2 restart team09-auth
```

### Check running services

```bash
pm2 status
pm2 save
```

PM2 keeps the processes running after the SSH session closes.

`pm2 save` saves the process list. Automatic recovery after a server reboot also requires a configured PM2 startup service. The team09 account does not have sudo permissions, so an administrator must configure that service.

If the server restarts before automatic startup is configured, log in through SSH and restore the saved processes:

```bash
pm2 resurrect
pm2 status
```

## Submission

Both partners submit the same GitHub repository URL and branch name on Brightspace.

- Repository: https://github.com/KathMM777/course-schedulerM1
- Branch: `milestone3`
- Deployed application: http://146.190.214.111:4109