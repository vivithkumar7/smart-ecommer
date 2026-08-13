# Smart E-Commerce Platform — Day 1 Milestone

Project architecture + user authentication & authorization (JWT + Auth0 social
login + Role-Based Access Control).

## 1. Project Structure

```
project-root/
├── fastapi_backend/          # User APIs, cart, orders, payments
│   ├── app/
│   │   ├── core/             # config, security (JWT/hashing), auth0 helper
│   │   ├── db/                # SQLAlchemy engine/session
│   │   ├── models/            # User, Product, Cart, Order (SQLAlchemy)
│   │   ├── schemas/           # Pydantic request/response schemas
│   │   ├── crud/              # DB access functions
│   │   ├── api/
│   │   │   ├── deps.py        # get_current_user + RoleChecker (RBAC)
│   │   │   └── routes/        # auth.py, products.py, cart.py, users.py
│   │   └── main.py            # FastAPI app entrypoint
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
├── django_admin/              # Admin panel + analytics (reads same DB)
│   ├── django_admin/          # settings, urls, wsgi, asgi
│   ├── store/                 # models.py (managed=False, shared tables), admin.py
│   ├── manage.py
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
├── frontend/                  # React + Vite
│   ├── src/
│   │   ├── api/client.js      # axios instance, auto JWT refresh
│   │   ├── context/AuthContext.jsx
│   │   └── pages/ (Login, Register, Home)
│   ├── package.json
│   ├── .env.example
│   └── Dockerfile
├── postman_collection.json    # Import into Postman to test all auth APIs
└── docker-compose.yml         # One-command local stack (all services)
```

**Why this split?** FastAPI owns the customer-facing, high-throughput APIs
(auth, cart, orders, payments). Django owns the admin panel and analytics,
using Django's excellent built-in admin UI. Both connect to the **same
SQLite database file** (`fastapi_backend/ecommerce.db`) — FastAPI/SQLAlchemy
owns the schema (via `Base.metadata.create_all`, or `schema.sql` if you
want to create it by hand), and Django's models use `managed=False` so it
only reads/writes the existing tables without trying to migrate them itself.

> **Database note:** This project uses **SQLite** — a single file, zero
> setup, nothing to install or run as a separate server. Great for local
> dev, demos, and this milestone. If you later need real concurrent
> read/write traffic in production, swap `DATABASE_URL` for a Postgres URL
> (the code already supports both — see `app/db/types.py`) and flip the
> commented-out Postgres block in `django_admin/settings.py` back on.

---

## 2. Prerequisites

- Python 3.11+
- Node.js 18+
- An [Auth0](https://auth0.com) account (free tier is fine)

That's it — **no database server to install.** SQLite ships built into
Python, and the `.db` file is created automatically the first time you run
the FastAPI backend.

---

## 3. Quick Start with Docker (recommended)

```bash
# 1. Unzip the project
unzip smart-ecommerce-platform.zip
cd project-root

# 2. Create env files from the examples
cp fastapi_backend/.env.example fastapi_backend/.env
cp django_admin/.env.example django_admin/.env
cp frontend/.env.example frontend/.env
# Edit each .env file: set SECRET_KEY, Auth0 credentials, etc.

# 3. Launch everything (FastAPI + Django + Frontend, sharing one SQLite file)
docker compose up --build
```

Services will be available at:
- FastAPI Swagger docs: **http://localhost:8000/docs**
- Django admin panel: **http://localhost:8001/admin**
- Frontend (React): **http://localhost:5173**

---

## 4. Manual Setup (without Docker)

### 4.1 Database

Nothing to create ahead of time — skip straight to step 4.2. The
`ecommerce.db` SQLite file is created automatically inside
`fastapi_backend/` the first time you run the server. If you want to
create it manually instead, or just inspect the schema:

```bash
cd fastapi_backend
sqlite3 ecommerce.db < schema.sql
```

### 4.2 FastAPI Backend

```bash
cd fastapi_backend
python -m venv venv
# macOS / Linux
source venv/bin/activate
# Windows PowerShell
.\venv\Scripts\Activate.ps1
# Windows CMD
venv\Scripts\activate.bat
pip install -r requirements.txt

cp .env.example .env
# edit .env: DATABASE_URL, SECRET_KEY, AUTH0_* values

# confirm which Python the venv is using
.\.venv\Scripts\python -c "import sys; print(sys.executable)"

# see if fastapi is installed in that interpreter
.\.venv\Scripts\python -m pip show fastapi

# install all requirements (preferred)
.\.venv\Scripts\python -m pip install -r .\requirements.txt

# OR install FastAPI only
.\.venv\Scripts\python -m pip install "fastapi==0.115.0"

# verify install
.\.venv\Scripts\python -c "import fastapi; print(fastapi.__version__)"

# run the server using the same interpreter
.\.venv\Scripts\python -m uvicorn app.main:app --reload --port 8000
```

Tables are auto-created on startup via `Base.metadata.create_all`. For
production, switch to Alembic migrations instead.

Visit **http://localhost:8000/docs** for interactive Swagger UI — you can
register, login, and call every endpoint directly from the browser.

### 4.3 Django Admin

```bash
cd django_admin
python -m venv venv
# macOS / Linux
source venv/bin/activate
# Windows PowerShell
.\venv\Scripts\Activate.ps1
# Windows CMD
venv\Scripts\activate.bat
pip install -r requirements.txt

cp .env.example .env
# no edits needed by default — it points at ../fastapi_backend/ecommerce.db
# automatically. Only set DB_PATH if you moved the .db file elsewhere.

python manage.py createsuperuser   # create your own Django admin login
python manage.py runserver 8001
```

Visit **http://localhost:8001/admin** and log in with the superuser you
created. You'll see Users, Products, Cart, and Orders — all pulled live
from the same tables FastAPI writes to.

> Note: `createsuperuser` creates a row in Django's own `auth_user` table
> (Django's built-in login system for *accessing the admin panel itself*).
> This is separate from your app's `users` table (customers/staff/admins of
> the e-commerce platform), which is what `store/models.py` displays inside
> that panel.

### 4.4 Frontend (React)

```bash
cd frontend
npm install

cp .env.example .env
# edit .env: VITE_API_BASE_URL, VITE_AUTH0_DOMAIN, VITE_AUTH0_CLIENT_ID

npm run dev
```

Visit **http://localhost:5173**.

---

## 5. Auth0 Setup (Google + Facebook Login)

1. Create a free account at https://auth0.com and create a new **Application**
   → type: **Single Page Application**.
2. Under **Settings**, set:
   - Allowed Callback URLs: `http://localhost:5173`
   - Allowed Logout URLs: `http://localhost:5173`
   - Allowed Web Origins: `http://localhost:5173`
3. Go to **Authentication → Social** and enable **Google** and **Facebook**
   connections (Auth0 provides dev keys instantly for testing; use your own
   OAuth app credentials for production).
4. Copy your **Domain** and **Client ID** into `frontend/.env`
   (`VITE_AUTH0_DOMAIN`, `VITE_AUTH0_CLIENT_ID`).
5. Copy your **Domain** into `fastapi_backend/.env` (`AUTH0_DOMAIN`) — the
   backend uses it to call Auth0's `/userinfo` endpoint to verify tokens.

**How the flow works end-to-end:**
1. User clicks "Continue with Google" on the frontend.
2. Auth0's Universal Login popup handles the Google OAuth dance entirely.
3. Frontend receives an Auth0 access token and sends it to
   `POST /auth/social/login`.
4. FastAPI calls Auth0's `/userinfo` to validate the token and fetch the
   profile (`sub`, `email`, `name`).
5. FastAPI creates the user if they don't exist yet (or links to an existing
   account with the same email), then issues **our own** JWT access +
   refresh token pair — the same tokens used by the email/password flow.

---

## 6. Authentication Endpoints (FastAPI)

| Method | Endpoint             | Auth required | Description                          |
|--------|-----------------------|---------------|---------------------------------------|
| POST   | `/auth/register`      | No            | Create account (email/password)       |
| POST   | `/auth/login`         | No            | Login → returns access + refresh JWT  |
| POST   | `/auth/refresh`       | No (needs refresh token) | Get a new access token    |
| GET    | `/auth/me`             | Yes (Bearer)  | Get current logged-in user profile    |
| POST   | `/auth/social/login`  | No (needs Auth0 token) | Google/Facebook login via Auth0 |

Passwords are hashed with **bcrypt** (via `passlib`). Access tokens expire
in 30 minutes by default; refresh tokens in 7 days — both configurable in
`.env`.

---

## 7. Role-Based Access Control (RBAC)

Roles: `admin`, `staff`, `customer` (stored on the `User.role` column).

Protecting a route is a one-line dependency:

```python
from app.api.deps import require_admin_or_staff

@router.post("/")
def create_product(..., _=Depends(require_admin_or_staff)):
    ...
```

Current rules implemented:
- **Products** — anyone can browse (`GET`), only `admin`/`staff` can
  create/update/delete.
- **Cart** — any authenticated user manages only *their own* cart.
- **Users list / role management** — `admin` only.

To promote a user, an admin calls `PATCH /users/{id}/role`.

---

## 8. Testing with Postman

1. Open Postman → **Import** → select `postman_collection.json`.
2. Run **Register**, then **Login** (this auto-saves the access/refresh
   token into collection variables via a test script).
3. Run **Get Current User (me)** — it automatically uses the saved token.
4. Try **Create Product** — it will `403 Forbidden` unless your logged-in
   user has `admin` or `staff` role (promote yourself via Django admin or
   the `/users/{id}/role` endpoint using another admin account).

---

## 9. What's Next (Day 2+ milestones)

This milestone covers project setup + auth + RBAC only. Orders, payments,
and deeper analytics dashboards are scaffolded (models exist) but their
business-logic endpoints will be built in the following daily milestones.
