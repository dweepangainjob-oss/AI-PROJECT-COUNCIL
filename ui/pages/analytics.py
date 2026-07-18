import streamlit as st
from datetime import datetime


def show_analytics():
    st.title("📈 Analytics")
    st.markdown("Monitor council performance and usage.")

    tab1, tab2, tab3 = st.tabs(["Usage Stats", "Model Performance", "Task History"])

    with tab1:
        st.subheader("Usage Overview")
        col1, col2, col3, col4 = st.columns(4)
        with col1:
            st.metric("Total Sessions", "0", delta="0")
        with col2:
            st.metric("Tasks Completed", "0", delta="0")
        with col3:
            st.metric("Tasks Failed", "0", delta="0")
        with col4:
            st.metric("Avg Response Time", "0s", delta="0")

        st.info("Analytics will populate as you use the council.")

    with tab2:
        st.subheader("Per-Model Performance")

        perf_data = {
            "Model": ["DeepSeek-R1", "Qwen3-Coder", "Gemma 3", "Qwen3"],
            "Calls": [0, 0, 0, 0],
            "Avg Tokens": [0, 0, 0, 0],
            "Errors": [0, 0, 0, 0],
        }

        st.table(perf_data)

    with tab3:
        st.subheader("Recent Tasks")
        st.info("No tasks recorded yet. Start using the council to see task history.")
