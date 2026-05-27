"""
AgentRunner: Core AI agent execution engine using the Anthropic Claude API.
Implements the think → act → observe loop with tool support.
"""
import json
import httpx
from typing import List, Dict, Any, Optional

from app.config import settings


# ── Built-in Tool Definitions ─────────────────────────────────
AVAILABLE_TOOLS = {
    "web_search": {
        "name": "web_search",
        "description": "Search the web for current information",
        "input_schema": {
            "type": "object",
            "properties": {
                "query": {"type": "string", "description": "Search query"}
            },
            "required": ["query"],
        },
    },
    "calculator": {
        "name": "calculator",
        "description": "Perform mathematical calculations",
        "input_schema": {
            "type": "object",
            "properties": {
                "expression": {"type": "string", "description": "Math expression to evaluate"}
            },
            "required": ["expression"],
        },
    },
    "text_analyzer": {
        "name": "text_analyzer",
        "description": "Analyze text for sentiment, language, word count, etc.",
        "input_schema": {
            "type": "object",
            "properties": {
                "text": {"type": "string", "description": "Text to analyze"},
                "analysis_type": {
                    "type": "string",
                    "enum": ["sentiment", "word_count", "language", "summary"],
                }
            },
            "required": ["text", "analysis_type"],
        },
    },
    "json_formatter": {
        "name": "json_formatter",
        "description": "Format, validate, and transform JSON data",
        "input_schema": {
            "type": "object",
            "properties": {
                "data": {"type": "string", "description": "JSON string to format"},
                "action": {"type": "string", "enum": ["format", "validate", "minify"]},
            },
            "required": ["data", "action"],
        },
    },
}


# ── Tool Executors ────────────────────────────────────────────
def execute_calculator(expression: str) -> str:
    try:
        # Safe eval for math only
        allowed = set("0123456789+-*/().% ")
        if not all(c in allowed for c in expression):
            return "Error: Only basic math operators allowed"
        result = eval(expression)
        return f"Result: {result}"
    except Exception as e:
        return f"Error: {e}"


def execute_text_analyzer(text: str, analysis_type: str) -> str:
    if analysis_type == "word_count":
        words = len(text.split())
        chars = len(text)
        return json.dumps({"words": words, "characters": chars, "sentences": text.count('.') + text.count('!') + text.count('?')})
    elif analysis_type == "sentiment":
        positive_words = ["good", "great", "excellent", "amazing", "happy", "love", "wonderful", "fantastic"]
        negative_words = ["bad", "terrible", "awful", "hate", "horrible", "worst", "poor", "disappointing"]
        text_lower = text.lower()
        pos = sum(1 for w in positive_words if w in text_lower)
        neg = sum(1 for w in negative_words if w in text_lower)
        sentiment = "positive" if pos > neg else "negative" if neg > pos else "neutral"
        return json.dumps({"sentiment": sentiment, "positive_signals": pos, "negative_signals": neg})
    elif analysis_type == "word_count":
        return str(len(text.split()))
    else:
        return json.dumps({"analysis": analysis_type, "text_length": len(text), "note": "Analysis complete"})


def execute_json_formatter(data: str, action: str) -> str:
    try:
        parsed = json.loads(data)
        if action == "format":
            return json.dumps(parsed, indent=2)
        elif action == "validate":
            return "Valid JSON"
        elif action == "minify":
            return json.dumps(parsed, separators=(',', ':'))
    except json.JSONDecodeError as e:
        return f"Invalid JSON: {e}"


def execute_web_search(query: str) -> str:
    # Placeholder — integrate with a real search API (Brave, Serper, etc.)
    return f"[Web Search] Query: '{query}' — Integrate with a real search API (Brave Search, SerpAPI, etc.) for live results."


def run_tool(tool_name: str, tool_input: dict) -> str:
    """Execute a tool and return the result as a string."""
    if tool_name == "calculator":
        return execute_calculator(tool_input.get("expression", ""))
    elif tool_name == "text_analyzer":
        return execute_text_analyzer(tool_input.get("text", ""), tool_input.get("analysis_type", "word_count"))
    elif tool_name == "json_formatter":
        return execute_json_formatter(tool_input.get("data", ""), tool_input.get("action", "format"))
    elif tool_name == "web_search":
        return execute_web_search(tool_input.get("query", ""))
    else:
        return f"Unknown tool: {tool_name}"


# ── Agent Runner ──────────────────────────────────────────────
class AgentRunner:
    """
    Runs an AI agent using the Anthropic Claude API.
    Implements the agent loop: LLM → tool call → observe → repeat.
    """

    def __init__(self, api_key: str = None):
        self.api_key = api_key or settings.ANTHROPIC_API_KEY
        self.base_url = "https://api.anthropic.com/v1/messages"

    def _build_headers(self) -> dict:
        return {
            "Content-Type": "application/json",
            "x-api-key": self.api_key,
            "anthropic-version": "2023-06-01",
        }

    def _call_claude(
        self,
        messages: List[Dict],
        system_prompt: str,
        model: str,
        max_tokens: int,
        tools: List[Dict],
    ) -> Dict:
        payload = {
            "model": model,
            "max_tokens": max_tokens,
            "system": system_prompt,
            "messages": messages,
        }
        if tools:
            payload["tools"] = tools

        with httpx.Client(timeout=60.0) as client:
            response = client.post(
                self.base_url,
                headers=self._build_headers(),
                json=payload,
            )
            response.raise_for_status()
            return response.json()

    def run(
        self,
        user_message: str,
        system_prompt: str,
        history: List[Dict],
        enabled_tools: List[str],
        model: str = "claude-sonnet-4-20250514",
        max_tokens: int = 1024,
    ) -> Dict[str, Any]:
        """
        Run the agent loop until a final answer is produced.
        Returns: {"response": str, "tool_calls": list, "usage": dict}
        """
        # Build tool list
        tools = [AVAILABLE_TOOLS[t] for t in enabled_tools if t in AVAILABLE_TOOLS]

        # Build messages
        messages = list(history)
        messages.append({"role": "user", "content": user_message})

        tool_calls_log = []
        max_iterations = 5  # Safety limit

        for iteration in range(max_iterations):
            response = self._call_claude(messages, system_prompt, model, max_tokens, tools)
            stop_reason = response.get("stop_reason")

            if stop_reason == "end_turn":
                # Final text response
                text = ""
                for block in response.get("content", []):
                    if block.get("type") == "text":
                        text = block.get("text", "")
                        break
                return {
                    "response": text,
                    "tool_calls": tool_calls_log,
                    "usage": response.get("usage", {}),
                }

            elif stop_reason == "tool_use":
                # Execute all tool calls
                tool_results = []
                for block in response.get("content", []):
                    if block.get("type") == "tool_use":
                        tool_name = block["name"]
                        tool_input = block["input"]
                        tool_id = block["id"]

                        result = run_tool(tool_name, tool_input)
                        tool_calls_log.append({
                            "tool": tool_name,
                            "input": tool_input,
                            "result": result,
                        })
                        tool_results.append({
                            "type": "tool_result",
                            "tool_use_id": tool_id,
                            "content": result,
                        })

                # Add assistant message and tool results to history
                messages.append({"role": "assistant", "content": response["content"]})
                messages.append({"role": "user", "content": tool_results})

            else:
                # Unexpected stop reason
                break

        return {
            "response": "Agent reached maximum iterations without a final answer.",
            "tool_calls": tool_calls_log,
            "usage": {},
        }
