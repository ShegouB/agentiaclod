# 🤖 AgentAI Platform

> **Build, deploy and share AI agents for any business use case.**

AgentAI is an open-source platform that lets you create powerful AI agents powered by Claude (Anthropic), manage them from a beautiful dashboard, chat with them in real time, and share them on a public marketplace.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🛠️ **Agent Builder** | Create custom AI agents with system prompts, tools, and model settings |
| 💬 **Real-time Chat** | Conversational interface with full message history |
| 🧰 **Built-in Tools** | Web search, calculator, text analyzer, JSON formatter |
| 🏪 **Marketplace** | Browse, clone and reuse public agents |
| 🔐 **Auth System** | JWT-based authentication with role support |
| 🐳 **Docker Ready** | One-command deployment with Docker Compose |
| ⚡ **Agent Loop** | Automatic think → tool call → observe → respond cycle |

---

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 20+
- An [Anthropic API key](https://console.anthropic.com)

### 1. Clone the repo
```bash
git clone https://github.com/your-org/agentai-platform.git
cd agentai-platform
```

### 2. Configure environment variables

**Backend:**
```bash
cd backend
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY and SECRET_KEY
```

**Frontend:**
```bash
cd frontend
cp .env.example .env
# NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 3. Run with Docker Compose (recommended)
```bash
# From project root
ANTHROPIC_API_KEY=sk-ant-... docker-compose up --build
```

Frontend: http://localhost:3000  
Backend API: http://localhost:8000/api/docs

### 4. Run manually (development)

**Backend:**
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

---

## 🏗️ Architecture

```
agentai-platform/
├── backend/                  # FastAPI Python backend
│   └── app/
│       ├── api/              # Route handlers (auth, agents, chat, marketplace)
│       ├── models/           # SQLAlchemy ORM models
│       ├── schemas/          # Pydantic request/response schemas
│       ├── services/         # Agent runner engine
│       └── utils/            # Security (JWT, bcrypt)
│
├── frontend/                 # Next.js 14 TypeScript frontend
│   └── src/
│       ├── app/              # App Router pages
│       ├── components/       # Reusable UI components
│       └── lib/              # API client, Zustand store
│
├── .github/workflows/        # GitHub Actions CI/CD
└── docker-compose.yml        # Full stack orchestration
```

---

## 🔌 API Reference

Full interactive docs at: `http://localhost:8000/api/docs`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Get JWT token |
| GET | `/api/auth/me` | Current user info |
| GET | `/api/agents/` | List my agents |
| POST | `/api/agents/` | Create agent |
| PUT | `/api/agents/{id}` | Update agent |
| DELETE | `/api/agents/{id}` | Delete agent |
| POST | `/api/chat/` | Send message to agent |
| GET | `/api/chat/conversations` | List conversations |
| GET | `/api/marketplace/` | Browse public agents |
| POST | `/api/marketplace/{id}/clone` | Clone an agent |

---

## 🧰 Available Agent Tools

| Tool | Description |
|---|---|
| `web_search` | Search the web (plug in Brave/SerpAPI) |
| `calculator` | Evaluate math expressions safely |
| `text_analyzer` | Sentiment, word count, language analysis |
| `json_formatter` | Format, validate, minify JSON |

To add a custom tool: add its definition to `AVAILABLE_TOOLS` and its executor to `run_tool()` in `backend/app/services/agent_runner.py`.

---

## 🌍 Roadmap

- [ ] Voice input/output support
- [ ] WhatsApp Business integration
- [ ] Multi-agent workflows (CrewAI-style)
- [ ] Agent analytics dashboard
- [ ] White-label / embedding support
- [ ] Local language support (French, Fon, Yoruba)
- [ ] Mobile app (React Native)
- [ ] Webhook integrations

---

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/my-feature`)
3. Commit your changes (`git commit -m 'Add my feature'`)
4. Push and open a Pull Request

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

## 📬 Contact

Built with ❤️ by the AgentAI team.  
Questions? Open an issue or email `hello@agentai.io`
