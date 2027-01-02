import io
import re
import pytesseract
from PIL import Image

Image.MAX_IMAGE_PIXELS = 25_000_000
DATE_PATTERN = re.compile(r"\b(\d{2}[/-]\d{2}[/-]\d{4})\b")


class OCRService:
    def extract_details(self, file_bytes: bytes):
        try:
            image = Image.open(io.BytesIO(file_bytes))
            text = pytesseract.image_to_string(image)

            dates = DATE_PATTERN.findall(text)
            doc_type = "Other"
            text_lower = text.lower()
            if "registration" in text_lower or "rc" in text_lower:
                doc_type = "RC"
            elif "insurance" in text_lower:
                doc_type = "Insurance"
            elif "pollution" in text_lower or "puc" in text_lower:
                doc_type = "PUC"
            elif "license" in text_lower or "driving" in text_lower:
                doc_type = "License"
            elif "tax" in text_lower:
                doc_type = "RoadTax"

            issue_date = dates[0].replace("-", "/") if dates else None
            expiry_date = dates[1].replace("-", "/") if len(dates) > 1 else issue_date

            return {
                "docType": doc_type,
                "issueDate": issue_date,
                "expiryDate": expiry_date,
                "rawText": text[:500] + ("..." if len(text) > 500 else ""),
            }
        except Exception:
            return {"error": "Unable to read text from this file."}


ocr_service = OCRService()
