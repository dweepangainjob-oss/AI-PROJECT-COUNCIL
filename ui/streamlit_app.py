import streamlit as st
from ui.pages.councile_chat import show_council_chat
from ui.pages.dashboard import show_dashboard
from ui.pages.analytics import show_analytics
from ui.pages.project_memory import show_project_memory

st.set_page_config(
    page_title="AI Council",
    page_icon="🏛️",
    layout="wide",
    initial_sidebar_state="expanded",
)


def main():
    st.sidebar.title("🏛️ AI Council")
    st.sidebar.markdown("---")

    page = st.sidebar.radio(
        "Navigate",
        ["Council Chat", "Dashboard", "Analytics", "Project Memory"],
    )

    st.sidebar.markdown("---")
    st.sidebar.info(
        "The AI Council uses multiple LLM agents to collaboratively "
        "design, code, review, and manage your software projects."
    )

    if page == "Council Chat":
        show_council_chat()
    elif page == "Dashboard":
        show_dashboard()
    elif page == "Analytics":
        show_analytics()
    elif page == "Project Memory":
        show_project_memory()


if __name__ == "__main__":
    main()
