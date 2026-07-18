import os
from typing import List


class DocumentLoader:
    def load_text(self, text: str) -> List[str]:
        return [text]

    def load_file(self, path: str) -> List[str]:
        ext = os.path.splitext(path)[1].lower()
        if ext == ".txt":
            with open(path, "r", encoding="utf-8") as f:
                return [f.read()]
        elif ext == ".md":
            with open(path, "r", encoding="utf-8") as f:
                return [f.read()]
        elif ext == ".pdf":
            try:
                import PyPDF2
            except ImportError:
                raise ImportError("PyPDF2 is required to load PDF files. Install it with 'pip install PyPDF2'.")
            texts = []
            with open(path, "rb") as f:
                reader = PyPDF2.PdfReader(f)
                for page in reader.pages:
                    texts.append(page.extract_text())
            return texts
        else:
            raise ValueError(f"Unsupported file extension: {ext}")

    def load_directory(self, path: str) -> List[str]:
        if not os.path.isdir(path):
            raise NotADirectoryError(f"Path is not a directory: {path}")
        texts = []
        for filename in sorted(os.listdir(path)):
            filepath = os.path.join(path, filename)
            if os.path.isfile(filepath):
                try:
                    texts.extend(self.load_file(filepath))
                except (ValueError, ImportError):
                    continue
        return texts
