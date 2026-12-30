
import logging

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.services.report_service import generate_business_report

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/reports",
    tags=["Business Reports"]
)


@router.get("/business-readiness")
def download_business_readiness_report(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        pdf_buffer = generate_business_report(
            db=db,
            user_id=current_user.id
        )

        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={
                "Content-Disposition":
                    'attachment; filename="SakhiBiz_Business_Readiness_Report.pdf"'
            }
        )

    except Exception:
        logger.exception(
            "Business readiness report generation failed for user %s",
            current_user.id
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to generate the business readiness report."
        )