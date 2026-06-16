---
name: extract-workflow-from-conversation
description: |
  Use when you want to convert a chat or transcript into a repeatable, documented workflow.
  "Extract workflow", "create SKILL.md", and "document process" are discovery trigger phrases.
applyTo:
  - "**/*.md"
  - "**/README*"
  - "**/.github/**"
---

# Extract Workflow Skill

## Purpose

Turn a conversation or transcript into a reusable SKILL.md that documents:
- linear steps to perform
- decision points and branching logic
- pass/fail and quality criteria
- example prompts and validator checks

## When to Use

- Converting ad-hoc chat instructions to a documented workflow
- Creating a team-playbook from a debugging or implementation chat

## Inputs

- Conversation transcript or link (paste into prompt)
- Target scope: `workspace` (default) or `user`
- Optional: preferred save path and `applyTo` globs

## Output

- `SKILL.md` saved to `.github/skills/<name>/SKILL.md` (workspace) unless user requests otherwise.

## Workflow Steps

1. Read the conversation and repo context.
2. Identify the core goal and final deliverable.
3. Extract the canonical linear steps (must-do sequence).
4. Identify decision points and alternate paths; document branching.
5. For each step, add completion criteria and verification checks.
6. Draft frontmatter with `name`, `description`, and recommended `applyTo` globs.
7. Add 2–4 example prompts that run the skill with typical inputs.
8. Validate YAML frontmatter and save to the requested location.

## Decision Points

- Save location: workspace vs user profile
- Include assets/templates? (only if needed)
- Tool restrictions: allow web fetches or restrict to local files

## Quality Checklist

- Frontmatter present and valid YAML
- `description` includes trigger phrases for discovery
- Explicit `applyTo` globs recommended (avoid `"**"` unless intentional)
- Example prompts included and clearly show inputs/outputs
- Any ambiguities are captured as follow-up questions

## Example Prompts

- "Extract workflow from this conversation and save SKILL.md to the workspace"
- "Create a SKILL.md from transcript: <paste transcript here>"
- "Document the decision points and verification checks for this process"

## Clarifying Questions (ask if ambiguous)

- Where should I save the SKILL.md? (workspace default: `.github/skills/extract-workflow/`)
- Include bundled assets (templates/scripts)? Yes/No
- Any specific trigger phrases to include in `description`?
- Any tool/security restrictions (no web access, read-only)?

## Notes for Authors

- Keep `description` discoverable: include short "Use when" lines and keywords.
- Quote YAML values that contain colons or special characters.
- Prefer narrow `applyTo` globs (e.g., `tests/**`, `docs/**`) to avoid always-on loading.

---

If you want, I can now: (A) extract a SKILL.md from the current conversation and save it here, or (B) ask the clarifying questions listed above before saving. Reply with A or B.
