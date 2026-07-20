import streamlit as st
from council.orchestrator import Orchestrator
import asyncio
from models.ollama_client import OllamaClient
from models.huggingface_client import HuggingFaceClient
from prompts import PromptManager


@st.cache_resource
def get_orchestrator():
    ollama = OllamaClient()
    hf = HuggingFaceClient()
    prompts = PromptManager()
    return Orchestrator(ollama, hf, prompts)


def show_council_chat():
    st.title("🏛️ AI Council Chat")
    st.markdown("Interact with the full council of AI agents.")

    if "messages" not in st.session_state:
        st.session_state.messages = []
        st.session_state.orchestrator = get_orchestrator()

    for msg in st.session_state.messages:
        with st.chat_message(msg["role"]):
            st.markdown(msg["content"])

    with st.sidebar:
        st.subheader("Agent Selection")
        agent_options = {
            "All Agents": "all",
            "Master Planner": "master_planner",
            "Coding": "coding",
            "UI/UX Design": "uiux",
            "Cybersecurity": "cybersecurity",
            "Testing": "testing",
            "RAG": "rag",
            "Voice": "voice",
            "Images": "images",
        }
        selected_agent = st.selectbox(
            "Talk to:",
            list(agent_options.keys()),
            index=0,
        )
        strategy = st.selectbox(
            "Merge Strategy",
            ["consensus", "weighted", "best_of", "synthesize"],
            index=0,
        )

    prompt = st.chat_input("Describe your project or ask a question...")

    if prompt:
        st.session_state.messages.append({"role": "user", "content": prompt})
        with st.chat_message("user"):
            st.markdown(prompt)

        with st.chat_message("assistant"):
            with st.spinner("Council is deliberating..."):
                try:
                    agent_key = agent_options[selected_agent]
                    orch = st.session_state.orchestrator

                    if agent_key == "all":
                        # orchestrator.multi_agent_chat is async — run it synchronously here
                        result = asyncio.run(orch.multi_agent_chat(prompt, strategy=strategy))
                        response = result.get("_merged", str(result)) if isinstance(result, dict) else str(result)
                    else:
                        # orchestrator.chat is async — run synchronously for Streamlit
                        response = asyncio.run(orch.chat(prompt, agent_key))

                    st.markdown(response)
                    st.session_state.messages.append(
                        {"role": "assistant", "content": response}
                    )
                except Exception as e:
                    st.error(f"Councile error: {e}")

    if st.button("Clear Chat"):
        st.session_state.messages = []
        st.rerun()
