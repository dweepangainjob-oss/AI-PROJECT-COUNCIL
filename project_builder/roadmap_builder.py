import re
from datetime import datetime
from typing import Dict, List


class RoadmapBuilder:
    def generate_roadmap(self, phases: List[dict]) -> str:
        lines: List[str] = []
        lines.append("# Project Roadmap")
        lines.append("")
        lines.append(
            f"_Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}_"
        )
        lines.append("")

        for i, phase in enumerate(phases, 1):
            name = phase.get("name", f"Phase {i}")
            date = phase.get("date", "")
            description = phase.get("description", "")
            milestones = phase.get("milestones", [])

            lines.append(f"## {name}")
            if date:
                lines.append(f"**Target:** {date}")
                lines.append("")
            if description:
                lines.append(description)
                lines.append("")
            if milestones:
                lines.append("### Milestones")
                for j, ms in enumerate(milestones, 1):
                    ms_name = ms.get("name", f"Milestone {j}")
                    ms_date = ms.get("date", "")
                    ms_desc = ms.get("description", "")
                    checked = ms.get("completed", False)
                    box = "[x]" if checked else "[ ]"
                    line = f"- {box} **{ms_name}**"
                    if ms_date:
                        line += f" _({ms_date})_"
                    if ms_desc:
                        line += f": {ms_desc}"
                    lines.append(line)
                lines.append("")

        return "\n".join(lines)

    def add_milestone(self, roadmap: str, name: str, date: str) -> str:
        lines = roadmap.split("\n")
        last_phase_index = -1
        for i, line in enumerate(lines):
            if line.startswith("## "):
                last_phase_index = i

        if last_phase_index == -1:
            lines.append("")
            lines.append("## Phase 1")
            lines.append("")
            lines.append("### Milestones")
            lines.append(f"- [ ] **{name}** _({date})_")
        else:
            insert_index = last_phase_index + 1
            while (
                insert_index < len(lines)
                and not lines[insert_index].startswith("## ")
            ):
                insert_index += 1

            has_milestones_header = False
            for j in range(last_phase_index, insert_index):
                if lines[j].startswith("### Milestones"):
                    has_milestones_header = True
                    insert_index = j + 1
                    break

            if not has_milestones_header:
                lines.insert(insert_index, "")
                lines.insert(insert_index, "### Milestones")
                insert_index += 2

            lines.insert(insert_index, f"- [ ] **{name}** _({date})_")

        return "\n".join(lines)
