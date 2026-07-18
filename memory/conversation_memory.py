from collections import deque


class ConversationMemory:
    def __init__(self, max_turns: int = 50):
        self.max_turns = max_turns
        self._history: deque[dict] = deque(maxlen=max_turns)

    def add(self, turn: dict) -> None:
        self._history.append(turn)

    def get_history(self) -> list[dict]:
        return list(self._history)

    def clear(self) -> None:
        self._history.clear()

    def get_context(self, num_last: int = 10) -> list[dict]:
        if num_last <= 0:
            return []
        return list(self._history)[-num_last:]
