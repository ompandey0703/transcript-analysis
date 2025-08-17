import pandas as pd

class Preprocessor:
    def clean_transcript_column(self, column_name: str = "transcript"):
        """
        Cleans transcript text for ML tasks: removes placeholders, lowercases, removes punctuation/extra whitespace.
        """
        import re
        def preprocess_transcript(text: str) -> str:
            # Remove placeholders
            text = re.sub(r"\[(ORGANIZATION|PHONE_NUMBER|URL|OCCUPATION)\]", "", str(text))
            # Lowercase
            text = text.lower()
            # Remove punctuation
            text = re.sub(r"[^\w\s]", " ", text)
            # Remove extra whitespace
            text = re.sub(r"\s+", " ", text).strip()
            return text

        if self.df is None:
            raise ValueError("File not parsed yet.")
        if column_name not in self.df.columns:
            raise ValueError(f"Column '{column_name}' not found in DataFrame.")
        self.df[column_name] = self.df[column_name].apply(preprocess_transcript)

    def __init__(self, df: pd.DataFrame):
        self.df = df

    def convert_date_columns(self):
        """
        Converts columns containing 'date' in their name to datetime dtype.
        """
        if self.df is None:
            raise ValueError("File not parsed yet.")
        for col in self.df.columns:
            if "date" in col.lower():
                self.df[col] = pd.to_datetime(self.df[col], errors='coerce')