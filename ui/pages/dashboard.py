import streamlit as st
import asyncio
from council.orchestrator import Orchestrator
from models.ollama_client import OllamaClient
from models.huggingface_client import HuggingFaceClient
from prompts import PromptManager


@st.cache_resource
def get_orchestrator():
    return Orchestrator(OllamaClient(), HuggingFaceClient(), PromptManager())


def show_dashboard():
    st.title("📊 Council Dashboard")
    orch = get_orchestrator()

    with st.spinner("Initializing council..."):
        status = asyncio.run(orch.initialize())

    st.subheader("Agent Roster")
    agents = [
        ("🧠 Master Planner", "Llama 3.1 · Qwen 2.5 14B · DeepSeek-R1", "planning"),
        ("💻 Coding", "DeepSeek Coder · Qwen2.5-Coder · StarCoder2 · CodeLlama", "coding"),
        ("🎨 UI/UX", "Florence-2 · CLIP · Pix2Struct · BLIP-2", "vision"),
        ("🛡 Cybersecurity", "Lily · Titus · Seneca · WhiteRabbit", "security"),
        ("🧪 Testing", "Qwen Coder · CodeLlama", "testing"),
        ("📚 RAG", "BGE-M3 · Nomic Embed · Jina Embeddings", "embedding"),
        ("🎤 Voice", "Whisper Large-v3 · Whisper Turbo · Kokoro", "voice"),
        ("🖼 Images", "FLUX.1-dev · Stable Diffusion XL", "image_gen"),
    ]

    cols = st.columns(4)
    for i, (name, models, role) in enumerate(agents):
        with cols[i % 4]:
            st.markdown(f"**{name}**")
            st.caption(models)
            st.success("Configured")

    st.markdown("---")
    col1, col2 = st.columns(2)
    with col1:
        st.subheader("✅ Ollama Available")
        for m in status.get("ollama_available", []):
            st.success(f"• {m}")
        for m in status.get("ollama_unavailable", []):
            st.warning(f"• {m} (offline)")
    with col2:
        st.subheader("🤗 HuggingFace Models")
        for m in status.get("hf_models", [])[:10]:
            st.info(f"• {m}")

    st.markdown("---")
    st.subheader("Quick Actions")
    col1, col2, col3, col4 = st.columns(4)
    with col1:
        if st.button("🏛️ Full Council"):
            st.switch_page("councile_chat")
    with col2:
        if st.button("🖼 Generate Image"):
            st.info("Go to Council Chat → select 'Images' agent")
    with col3:
        if st.button("🛡 Security Audit"):
            st.info("Go to Council Chat → select 'Cybersecurity' agent")
    with col4:
        if st.button("🔄 Refresh"):
            st.rerun()

    st.markdown("---")
    st.subheader("Session History")
    history = orch.get_history()
    if history:
        for session in history[-5:]:
            with st.expander(f"Session: {session.get('session', 'unknown')[:19]}"):
                st.write(f"**Request:** {session.get('request', 'N/A')[:200]}")
                st.write(f"**Status:** {session.get('status', 'N/A')}")
    else:
        st.info("No sessions yet.")
