def main():
    try:
        from .streamlit_app import main as _main
        _main()
    except ImportError as e:
        print(f"UI Error: {e}")
        print("Install dependencies: pip install -r requirements.txt")
