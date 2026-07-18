import streamlit as st
from pathlib import Path


MEMORY_DIR = Path("memory")


def show_project_memory():
    st.title("💾 Project Memory")
    st.markdown("Browse stored project data and long-term memory.")

    tab1, tab2, tab3 = st.tabs(["Stored Projects", "Conversations", "Embeddings"])

    with tab1:
        st.subheader("Saved Projects")
        projects_dir = MEMORY_DIR / "projects"
        if projects_dir.exists():
            projects = list(projects_dir.glob("*.json"))
            if projects:
                for proj in projects:
                    with st.expander(proj.stem):
                        st.code(proj.read_text(), language="json")
            else:
                st.info("No saved projects yet.")
        else:
            st.info("No saved projects yet.")

    with tab2:
        st.subheader("Conversation Logs")
        conv_dir = MEMORY_DIR / "conversations"
        if conv_dir.exists():
            convs = list(conv_dir.glob("*.json"))
            if convs:
                selected = st.selectbox("Select conversation", [c.stem for c in convs])
                path = conv_dir / f"{selected}.json"
                if path.exists():
                    st.json(path.read_text())
            else:
                st.info("No conversation logs yet.")
        else:
            st.info("No conversation logs yet.")

    with tab3:
        st.subheader("Vector Store")
        st.info("Embeddings and vector search data will appear here once the RAG system is used.")

        col1, col2 = st.columns(2)
        with col1:
            st.metric("Collections", "0")
        with col2:
            st.metric("Documents Indexed", "0")
