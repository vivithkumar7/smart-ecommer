from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response

from app.api.routes import auth, cart, products, users
from app.db.database import Base, engine

# Import models so SQLAlchemy is aware of them for create_all / Alembic
from app.models import user, product, cart as cart_model, order  # noqa: F401

app = FastAPI(
    title="Smart E-Commerce Platform API",
    description="FastAPI backend: user auth, products, cart, orders, payments",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Auto-create tables on startup (use Alembic migrations in production instead)
Base.metadata.create_all(bind=engine)

app.include_router(auth.router)
app.include_router(products.router)
app.include_router(cart.router)
app.include_router(users.router)


@app.get("/")
def root():
    return {"message": "Smart E-Commerce Platform API is running", "docs": "/docs"}


@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.get("/favicon.ico", include_in_schema=False)
def favicon():
    return Response(status_code=204)
