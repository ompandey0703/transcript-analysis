import io
import hashlib
import pandas as pd
from pathlib import Path

class FileProcessor:
    """
    Handles file validation and parsing for CSV and XLSX files.
    """

    def __init__(self, content: bytes, filename: str):
        self.content = content
        self.filename = filename
        self.df = None

    def validate(self):
        """
        Validates the file content.
        Raises ValueError if invalid.
        """
        if not self.content or len(self.content) == 0:
            raise ValueError("Uploaded file is empty.")

    def parse(self):
        """
        Parses the file content into a DataFrame.
        Raises ValueError for unsupported file types.
        """
        if self.filename.endswith('.csv'):
            self.df = pd.read_csv(io.BytesIO(self.content))
        elif self.filename.endswith('.xlsx'):
            self.df = pd.read_excel(io.BytesIO(self.content))
        else:
            raise ValueError("Unsupported file type.")

    def get_file_id(self):
        """
        Returns a unique identifier for the file based on its content.
        """
        return hashlib.sha256(self.content).hexdigest()

    def get_file_name(self):
        """
        Returns the original file name.
        """
        return self.filename

    def get_columns_and_shape(self):
        """
        Returns columns and shape of the parsed DataFrame.
        """
        if self.df is None:
            raise ValueError("File not parsed yet.")
        columns = list(self.df.columns)
        shape = {"rows": self.df.shape[0], "columns": self.df.shape[1]}
        return columns, shape

    def save_to_static_uploads(self):
        """
        Saves the file in static/uploads with a unique name (file_id + extension).
        Returns the saved file path.
        """
        file_id = self.get_file_id()
        ext = Path(self.filename).suffix
        uploads_dir = Path(__file__).resolve().parent.parent.parent / "static" / "uploads"
        uploads_dir.mkdir(parents=True, exist_ok=True)
        new_filename = f"{file_id}{ext}"
        file_path = uploads_dir / new_filename
        with open(file_path, "wb") as f:
            f.write(self.content)
        return str(file_path)

    