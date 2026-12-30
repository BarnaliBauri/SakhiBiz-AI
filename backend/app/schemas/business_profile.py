
from datetime import date
from pydantic import BaseModel, ConfigDict, Field


class BusinessProfileCreate(BaseModel):
    owner_name: str = Field(min_length=1, max_length=100)
    business_name: str = Field(min_length=1, max_length=150)
    business_category: str = Field(min_length=1, max_length=100)
    business_location: str | None = Field(default=None, max_length=200)
    business_description: str | None = Field(default=None, max_length=1000)
    business_start_date: date | None = None


class BusinessProfileResponse(BusinessProfileCreate):
    id: int

    model_config = ConfigDict(from_attributes=True)