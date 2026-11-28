from fastapi import APIRouter
from .auth import router as auth_router
from .spaces import router as spaces_router
from .bookings import router as bookings_router
from .payments import router as payments_router
from .host import router as host_router
from .admin import router as admin_router
from .reviews import router as reviews_router
from .ai import router as ai_router

api_router = APIRouter()
api_router.include_router(auth_router)
api_router.include_router(spaces_router)
api_router.include_router(bookings_router)
api_router.include_router(payments_router)
api_router.include_router(host_router)
api_router.include_router(admin_router)
api_router.include_router(reviews_router)
api_router.include_router(ai_router)
