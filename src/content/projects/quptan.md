---
title: Quptan
tagline: An animated AI companion who floats on the Windows desktop, talks with you, and does real things on your PC.
brief: An LLM agent with a body. Tool calling runs real PC actions in sequence and feeds results back to the model; risky tools wait for the user's Allow, and turned-off permissions are hidden from the model entirely. Voice comes in through Whisper (cloud or local) and a wake word.
ai: ["LLM agent", "Tool calling", "Permission-gated tools", "Whisper speech-to-text", "Multi-provider LLMs"]
year: 2026
order: 3
stamp: running on my PC
status: Tested on my own PC. Works with free and paid AI providers you choose in Settings.
breakdown:
  - group: AI agent
    items: ["Tool calling with tools run in sequence and results returned to the model", "Risky tools wait for Allow (declining means they never run)", "Turned-off permissions hidden from the model", "Tasks reminders and memory"]
  - group: LLM providers
    items: ["Google Gemini", "Groq", "OpenRouter", "Ollama (fully local)", "Anthropic Claude", "OpenAI", "Any OpenAI-compatible server"]
  - group: Voice
    items: ["Whisper speech recognition via OpenAI or locally with faster-whisper", "Built-in Windows recognizer fallback", "Wake word (Hey Quptan)", "Push-to-talk hotkey", "Windows text-to-speech that can be interrupted"]
  - group: Character & animation
    items: ["GPU-drawn bone rig with 15 jointed parts", "Inverse kinematics for hands and feet", "Action library with eased transitions", "Mood scenes with intro / loop / outro", "Screen-wide GPU effects", "Song mood and beat drive the scene"]
  - group: App
    items: ["Python", "PySide6 (Qt)", "NumPy", "Pillow", "SoundCard", "Windows Runtime (WinRT)", "API keys in Windows Credential Manager"]
repo: https://github.com/radwahamada1/quptan
source: Quptan README
---

## The idea

Quptan (قبطان) is a personal AI companion with a body. She lives on top of your windows. You can talk to her by voice or text, and she can act on your PC.

## How it works

- **A bone rig cut from her artwork**, drawn by the GPU: 15 jointed parts with inverse kinematics for hands and feet, plus face patches for expressions.
- **An action library**: walk, run, sit on the taskbar or a window edge, wave, point, clap, yawn, stretch and many more. Every change eases from the previous pose.
- **Mood scenes** (happy, calm, sleepy, surprised, motivational and more), each with an intro, a loop with variations and an outro.
- **Voice and hotkeys.** Press a hotkey or say "Hey Quptan". Phrases like "hide", "come back" and "move here" work even without an AI key.
- **Bring your own brain.** Pick any supported provider in Settings. Keys are stored in Windows Credential Manager, never in a file.
