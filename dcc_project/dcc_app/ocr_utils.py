import pytesseract
from pdf2image import convert_from_path
from PIL import Image

def extract_text_from_image(file_path):
    try:
        return pytesseract.image_to_string(Image.open(file_path), lang='fas')
    except Exception as e:
        print(f"Error processing image {file_path}: {e}")
        return ""

def extract_text_from_pdf(file_path):
    try:
        pages = convert_from_path(file_path)
        text = ""
        for page in pages:
            text += pytesseract.image_to_string(page, lang='fas')
        return text
    except Exception as e:
        print(f"Error processing PDF {file_path}: {e}")
        return ""

def extract_text(file_path):
    if file_path.lower().endswith('.pdf'):
        return extract_text_from_pdf(file_path)
    elif file_path.lower().endswith(('.png', '.jpg', '.jpeg', '.tiff', '.bmp')):
        return extract_text_from_image(file_path)
    return ""
