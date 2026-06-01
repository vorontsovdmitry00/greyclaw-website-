import { useState, useEffect, useRef } from 'react';
import './index.css';

interface Log {
  id: number;
  time: string;
  text: string;
  type: 'normal' | 'success' | 'info' | 'error';
  isSolana?: boolean;
}

interface Skill {
  name: string;
  category: string;
  description: string;
  content: string;
}

interface ApiKey {
  id: string;
  label: string;
  key: string;
  createdAt: string;
}

interface BlogPost {
  id: string;
  title: string;
  date: string;
  readTime: string;
  abstract: string;
  content: { heading: string; body: string }[];
}

const PRE_LOADED_SKILLS: Skill[] = [
  {
    name: "solana-swap-routing",
    category: "crypto",
    description: "Calculates optimal routing paths and handles execution signatures via Raydium/Jupiter SDKs.",
    content: `## Solana Swap Routing & Slippage Protocol

1. Query Jupiter/Raydium pricing endpoint for candidate route swap paths.
2. Filter routes by liquidity depth and transaction gas overhead (compute units limit).
3. Compute dynamic slippage based on pool volatility:
   - High volatility: set slippage max 1.5%
   - Stable pools: set slippage max 0.3%
4. Construct transaction using VersionedTransactions, sign with local keypair, and dispatch.
5. Poll RPC node using signature for confirmation status (commitment: 'confirmed').

Anti-pattern: Dispatching legacy transactions without CU budgeting or using fixed high slippage.`
  },
  {
    name: "anchor-program-verify",
    category: "coding",
    description: "Validates and structures instructional calls to Solana smart contracts using local Anchor IDLs.",
    content: `## Anchor Instruction Serialization Guide

1. Retrieve official program IDL via RPC or local build cache.
2. Deserialize program state checks using Anchor coder parser:
   \`const coder = new AnchorCoder(idl);\`
3. Ensure account inputs match instruction constraints (e.g. signer, mutability, seed validation).
4. Extract program error codes in case of transaction failure. Match codes to IDL errors for root cause analysis.

Anti-pattern: Sending raw instructions without matching parameters against IDL declarations.`
  },
  {
    name: "low-latency-rpc",
    category: "automation",
    description: "Monitors RPC latency and handles automated fallback routes to prevent request bottlenecks.",
    content: `## RPC Node Routing & Redundancy

1. Maintain an array of RPC endpoints (private node, Helius, Alchemy, QuickNode).
2. Run health-check test (getEpochInfo) every 10 seconds.
3. Track latency metrics: if node ping exceeds 250ms or yields 5xx codes, trigger immediate swap.
4. Auto-route agent requests to the healthy node with the lowest current ping.
5. In case of rate limits (429), fall back to public backup clusters.

Anti-pattern: Hardcoding a single RPC URL without latency monitoring or timeout exceptions.`
  },
  {
    name: "risk-calculator",
    category: "crypto",
    description: "Scans pool reserves and mint authority rules to prevent rugpulls and security failures.",
    content: `## High-Frequency Pool Risk Mitigation

1. Intercept purchase intention and pull token metadata.
2. Audit token contract configuration:
   - Check if mint authority is revoked (True = Pass, False = Risk).
   - Check freeze authority status (True = Risk).
3. Analyze liquidity pool depth: require minimum $10k locked liquidity before allowing execution.
4. Verify token supply allocation to ensure top holders own < 20% total supply.

Anti-pattern: Buying newly launched coins without auditing mint/freeze contracts first.`
  },
  {
    name: "phantom-memory-cache",
    category: "agentic",
    description: "Silently prunes raw Solana transaction structures to keep prompt length inside token limits.",
    content: `## Context Pruning & Tx Compression

1. Scan conversation buffer for raw transaction dumps or balance summaries.
2. Extract important metadata: Transaction Signature, Token Names, SOL volumes, Status.
3. Replace bulky hex data, array buffers, and metadata headers with a compressed JSON footprint.
4. Clear duplicated error stacks and trace calls to retain only the final execution output.
5. Re-inject compressed metadata back into the agent context, saving up to 75% token workspace.

Anti-pattern: Passing entire raw transaction JSON objects to LLMs during multi-turn agents.`
  }
];

const BLOG_POSTS: BlogPost[] = [
  {
    id: "grpo-idle-tuning",
    title: "Decoupled GRPO: Training Reinforcement Learning in Idle Windows",
    date: "June 2026",
    readTime: "6 min read",
    abstract: "How GreyClaw processes token log caches in system idle states, avoiding active inferencing lag while maintaining a self-improving loop.",
    content: [
      {
        heading: "The Multi-Turn Latency Problem",
        body: "Standard reinforcement learning pipelines train models synchronously. For active AI agents running real-time tasks (like high-frequency trading on Solana or CLI code synthesis), running inline gradient updates is impossible due to hardware lock and API limits."
      },
      {
        heading: "Decoupled Phantom Cache Buffering",
        body: "GreyClaw solves this by writing interaction logs (Prompt + Output + PRM Reward Score) into a local file-based cache called the Phantom Matrix. The active serving thread remains completely unblocked, serving models at native upstream inference speeds."
      },
      {
        heading: "MadMax Scheduling Logic",
        body: "When the system detects zero local keyboard/mouse input or retrieves an 'open window' from Google Calendar integrations, the training server wakes up. It batches the cache into LoRA training structures, runs backpropagation using the Tinker cluster, and updates the local proxy weight offsets."
      }
    ]
  },
  {
    id: "stealth-rag-injection",
    title: "Stealth RAG: Vector search on CLI skill matrices",
    date: "May 2026",
    readTime: "8 min read",
    abstract: "An in-depth look at how GreyClaw performs sub-millisecond vector retrieval on localized skill files, hot-injecting prompts with optimal instructions.",
    content: [
      {
        heading: "Static Prompt Silos",
        body: "Most developer agents are shipped with fixed, generic system instructions. If the agent encounters a highly specific task, like writing a Anchor-Rust program or calling a Helius RPC node, it often fails due to a lack of syntax specificity."
      },
      {
        heading: "Dynamic System Prompt Interception",
        body: "When an agent queries Port 30000, GreyClaw immediately intercepts the completions request. It strips the system prompt and runs a local vector search against the ~/.greyclaw/skills/ directory. Using light-weight embeddings, it retrieves the top matched instructions (e.g. slippage control rules) and appends them to the payload."
      },
      {
        heading: "Zero-Latency Retrieval Metrics",
        body: "Through embedding pre-caching and cosine similarity indices written in NumPy, retrieval overhead is kept below 8ms, ensuring that prompt augmentation does not affect execution pipelines."
      }
    ]
  },
  {
    id: "benchmarks-latency-overhead",
    title: "Benchmarks: Evaluating proxy overhead under low-latency limits",
    date: "April 2026",
    readTime: "5 min read",
    abstract: "Detailed execution metrics of GreyClaw proxy relay overhead against raw OpenAI and Anthropic endpoint responses.",
    content: [
      {
        heading: "Why Latency Matters in Autonomous Crypto Ops",
        body: "For AI bots trading meme coins on Solana AMMs, a 2-second delay in prompt analysis can result in 100% price slippage. Therefore, any middleware proxy must introduce near-zero relay overhead."
      },
      {
        heading: "Test Environment Configuration",
        body: "Benchmarks were run routing requests from a local OpenClaw bot. Outbound connections were multiplexed over HTTP/2. We compared Direct connection vs GreyClaw Proxy relay."
      },
      {
        heading: "The Results",
        body: "The average relay overhead introduced by GreyClaw (intercept, parsing, Skill-RAG embedding lookup, and proxy relay) was measured at 11.2ms. This represents less than 1.5% of typical LLM token generation latency, verifying its safety for production deployment."
      }
    ]
  }
];

const ARCHITECTURE_STAGES = [
  {
    id: 1,
    title: "Agent Request",
    subtitle: "Intercept",
    desc: "AI Agent (OpenClaw/CoPaw) sends standard OpenAI-compatible requests to http://localhost:30000 instead of direct LLM URL."
  },
  {
    id: 2,
    title: "Skill-RAG Look-up",
    subtitle: "Inject",
    desc: "GreyClaw runs a sub-10ms keyword or vector embedding check against the local Skill Bank, retrieving optimal system instructions."
  },
  {
    id: 3,
    title: "Upstream LLM Call",
    subtitle: "Inference",
    desc: "The augmented prompt containing the injected skills is passed to the configured provider (OpenAI, Claude, or OpenRouter)."
  },
  {
    id: 4,
    title: "Phantom Cache",
    subtitle: "Buffer",
    desc: "The served response is relayed immediately to the agent. The full transcript + outcome metadata is cached silently in the Matrix."
  },
  {
    id: 5,
    title: "Asynchronous RL",
    subtitle: "Evolve",
    desc: "During idle system windows, the cached interactions are packaged to run backpropagation training, updating agent model weights."
  }
];

function App() {
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<'home' | 'docs' | 'features' | 'architecture' | 'usecases' | 'blog' | 'dashboard'>('home');
  const [activeDocTopic, setActiveDocTopic] = useState<'installation' | 'docker' | 'providers' | 'agents' | 'config' | 'api'>('installation');
  const [copiedText, setCopiedText] = useState<string | null>(null);
  
  // Wallet states
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string>('');
  const [solBalance, setSolBalance] = useState<number>(0);
  const [stakedBalance, setStakedBalance] = useState<number>(0);
  const [stakingInput, setStakingInput] = useState<string>('');
  const [priorityTier, setPriorityTier] = useState<'FREE' | 'GOLD' | 'ELITE'>('FREE');

  // API Key manager states
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([
    { id: '1', label: 'openclaw-bot', key: 'gk_live_9f8d2...3c2a', createdAt: '2026-05-12' },
    { id: '2', label: 'solana-trader-node', key: 'gk_live_1d3e2...8f9c', createdAt: '2026-05-28' }
  ]);
  const [apiKeyLabelInput, setApiKeyLabelInput] = useState('');

  // Interactive logs (Terminal)
  const [logs, setLogs] = useState<Log[]>([]);
  const [chartData, setChartData] = useState<number[]>([42, 58, 64, 48, 72, 85, 90, 78, 62, 55, 68, 80, 92, 105, 98]);
  const [archActiveStage, setArchActiveStage] = useState<number>(1);
  const [selectedSkill, setSelectedSkill] = useState<Skill>(PRE_LOADED_SKILLS[0]);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);

  const terminalContainerRef = useRef<HTMLDivElement>(null);

  // Preloader
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 3500);
    return () => clearTimeout(timer);
  }, []);

  // Update chart data to make it dynamic in dashboard
  useEffect(() => {
    if (loading) return;
    const interval = setInterval(() => {
      setChartData(prev => {
        const next = [...prev.slice(1), Math.floor(Math.random() * 80) + 40];
        return next;
      });
    }, 1500);
    return () => clearInterval(interval);
  }, [loading]);

  // Handle auto-scroll terminal logs
  useEffect(() => {
    if (terminalContainerRef.current) {
      terminalContainerRef.current.scrollTop = terminalContainerRef.current.scrollHeight;
    }
  }, [logs]);

  // Clipboard copy helper
  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Add Log helper
  const addLog = (text: string, type: Log['type'] = 'normal', isSolana = false) => {
    setLogs(prev => {
      const newLogs = [
        ...prev, 
        { 
          id: Math.random(), 
          time: new Date().toLocaleTimeString('en-US', { hour12: false }), 
          text, 
          type, 
          isSolana 
        }
      ];
      return newLogs.slice(-40);
    });
  };

  // Simulated live event feed
  useEffect(() => {
    if (loading) return;

    setTimeout(() => addLog("INIT: Booting GreyClaw evolutionary core daemon...", "info"), 400);
    setTimeout(() => addLog("PROXY: Listening on http://127.0.0.1:30000", "success"), 1000);
    setTimeout(() => addLog("SKILLS: Dynamic directory ~/.greyclaw/skills/ actively monitored.", "info"), 1800);

    const timer = setInterval(() => {
      const logsTemplates = [
        { t: "INTERCEPT: completions routing requested from OpenClaw bot.", type: "normal" as const },
        { t: "RAG: Matched 2 skills in local bank: [solana-swap-routing, risk-calculator].", type: "info" as const },
        { t: "PROMPT_INJECT: Augmented system prompt (added +1.8kb text instructions).", type: "info" as const },
        { t: "TRANSACTION: Raydium path selected. Triggering Solana Instruction CU budgets.", type: "success" as const, isSolana: true },
        { t: "MONITOR: Swap confirmed on-chain. Signature: 5HkWx... Status: SUCCESS.", type: "success" as const, isSolana: true },
        { t: "EVOLVER: Failures detected in CLI subprocess run. Running skill extraction...", type: "error" as const },
        { t: "EVOLVER: Saved dyn-004 skill file containing corrected exception handle code.", type: "success" as const },
        { t: "MADMAX: Scheduler triggered. No user activity detected. Waking up training server.", type: "info" as const },
        { t: "RL_TRAINER: Draining Phantom Cache queue. Batch size = 4. Model loss: 0.128.", type: "success" as const }
      ];
      const selected = logsTemplates[Math.floor(Math.random() * logsTemplates.length)];
      addLog(selected.t, selected.type, selected.isSolana);
    }, 3200);

    return () => clearInterval(timer);
  }, [loading]);

  // Wallet connector mock
  const toggleWallet = () => {
    if (walletConnected) {
      setWalletConnected(false);
      setWalletAddress('');
      setSolBalance(0);
      setStakedBalance(0);
      setPriorityTier('FREE');
      addLog("Solana wallet disconnected.", "info");
    } else {
      const keys = ["SoL1", "Gk9F", "Anchor8", "CLAW9"];
      const randKey = keys[Math.floor(Math.random() * keys.length)] + Math.random().toString(36).slice(2, 8).toUpperCase();
      setWalletConnected(true);
      setWalletAddress(randKey);
      setSolBalance(34.25);
      addLog(`Solana wallet connected: ${randKey}`, "success");
    }
  };

  // Stake action simulation
  const handleStake = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletConnected) {
      addLog("Staking Error: Connect your Solana wallet first.", "error");
      return;
    }
    const val = parseFloat(stakingInput);
    if (isNaN(val) || val <= 0) {
      addLog("Staking Error: Input a valid number.", "error");
      return;
    }
    const costSOL = 0.00005;
    if (solBalance < costSOL) {
      addLog("Staking Error: Insufficient SOL for transaction gas fees.", "error");
      return;
    }
    setStakedBalance(prev => {
      const next = prev + val;
      if (next >= 10000) {
        setPriorityTier('ELITE');
        addLog(`STAKE: Added ${val} $greyclaw. Priority updated to ELITE.`, "success", true);
      } else if (next >= 1000) {
        setPriorityTier('GOLD');
        addLog(`STAKE: Added ${val} $greyclaw. Priority updated to GOLD.`, "success", true);
      } else {
        setPriorityTier('FREE');
        addLog(`STAKE: Added ${val} $greyclaw. Priority is FREE.`, "success", true);
      }
      return next;
    });
    setSolBalance(prev => prev - costSOL);
    setStakingInput('');
  };

  // Generate API key mock
  const handleCreateApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKeyLabelInput.trim()) return;
    
    const randomKey = "gk_live_" + Math.random().toString(16).slice(2, 10) + "..." + Math.random().toString(16).slice(2, 6);
    const newKey: ApiKey = {
      id: Math.random().toString(),
      label: apiKeyLabelInput,
      key: randomKey,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setApiKeys(prev => [...prev, newKey]);
    setApiKeyLabelInput('');
    addLog(`API KEY: Generated key for ${newKey.label}`, "info");
  };

  // Delete API key mock
  const handleDeleteApiKey = (id: string, label: string) => {
    setApiKeys(prev => prev.filter(k => k.id !== id));
    addLog(`API KEY: Deleted key for ${label}`, "info");
  };

  return (
    <>
      {/* LOADING SCREEN */}
      <div className={`loading-screen ${!loading ? 'hidden' : ''}`}>
        <div className="loader-container">
          <div className="loader-ring"></div>
          <div className="loader-ring-inner"></div>
          <div className="loader-icon">🦞</div>
        </div>
        <div className="loading-text-container">
          <div className="loading-title">GREYCLAW</div>
          <div className="loading-subtitle">Stealth AI Gateway Loading</div>
          <div className="progress-bar-container">
            <div className="progress-bar"></div>
          </div>
        </div>
      </div>

      {/* PORTAL MAIN BODY */}
      {!loading && (
        <div className="app-container">
          
          {/* HEADER NAV BLOCK */}
          <header className="top-nav">
            <div className="brand" onClick={() => setActiveView('home')} style={{ cursor: 'pointer' }} id="brand-info">
              <div className="brand-logo">🦞</div>
              <div className="brand-details">
                <h1>GreyClaw</h1>
                <p>Evolving AI Proxy for Autonomous Agents</p>
              </div>
            </div>
            <nav className="nav-actions">
              <span 
                onClick={() => setActiveView('home')} 
                className={`nav-link ${activeView === 'home' ? 'active' : ''}`}
                id="nav-btn-home"
              >
                HOME
              </span>
              <span 
                onClick={() => setActiveView('docs')} 
                className={`nav-link ${activeView === 'docs' ? 'active' : ''}`}
                id="nav-btn-docs"
              >
                DOCS
              </span>
              <span 
                onClick={() => setActiveView('features')} 
                className={`nav-link ${activeView === 'features' ? 'active' : ''}`}
                id="nav-btn-features"
              >
                FEATURES
              </span>
              <span 
                onClick={() => setActiveView('architecture')} 
                className={`nav-link ${activeView === 'architecture' ? 'active' : ''}`}
                id="nav-btn-arch"
              >
                ARCHITECTURE
              </span>
              <span 
                onClick={() => setActiveView('usecases')} 
                className={`nav-link ${activeView === 'usecases' ? 'active' : ''}`}
                id="nav-btn-usecases"
              >
                USE_CASES
              </span>
              <span 
                onClick={() => setActiveView('blog')} 
                className={`nav-link ${activeView === 'blog' ? 'active' : ''}`}
                id="nav-btn-blog"
              >
                RESEARCH
              </span>
              <span 
                onClick={() => setActiveView('dashboard')} 
                className={`nav-link ${activeView === 'dashboard' ? 'active' : ''}`}
                id="nav-btn-dash"
              >
                DASHBOARD
              </span>
              <button 
                onClick={toggleWallet} 
                className={`wallet-btn ${walletConnected ? 'connected' : ''}`}
                id="wallet-connect-btn"
              >
                <span className={`wallet-indicator ${walletConnected ? 'active' : ''}`}></span>
                {walletConnected ? `${walletAddress.slice(0, 4)}...${walletAddress.slice(-4)} (${solBalance.toFixed(4)} SOL)` : "CONNECT WALLET"}
              </button>
            </nav>
          </header>

          <main>
            
            {/* 1. HOME VIEW */}
            {activeView === 'home' && (
              <section id="view-home">
                <div className="hero-section" id="hero-section-box">
                  <div className="hero-tag">
                    <span>SOLANA PROXY</span> GATEWAY ACTIVE
                  </div>
                  <h2 className="hero-title">Evolve in the Shadows, Execute in the Light.</h2>
                  <p className="hero-subtitle">
                    GreyClaw is a decentralized, high-frequency evolutionary middleware layer for AI agents. 
                    It intercepts standard model requests, injects dynamic vector skills, caches logs in the Phantom Matrix, 
                    and fine-tunes weights during system idle times without inference lag.
                  </p>
                  
                  <div className="hero-cmd-box" id="install-copy-block">
                    <div className="hero-cmd-text">
                      <span className="prompt">$</span> pip install -e . ".[all]"
                    </div>
                    <button 
                      onClick={() => handleCopy('pip install -e . ".[all]"', 'home-install')}
                      className={`hero-cmd-btn ${copiedText === 'home-install' ? 'copied' : ''}`}
                      id="copy-home-install-btn"
                    >
                      {copiedText === 'home-install' ? '✓' : '⧉'}
                    </button>
                  </div>

                  <div className="hero-ctas">
                    <button onClick={() => setActiveView('docs')} className="cta-btn" id="cta-docs">GET STARTED</button>
                    <button onClick={() => setActiveView('dashboard')} className="cta-btn secondary" id="cta-dash">DASHBOARD HUB</button>
                  </div>
                </div>

                <div style={{ marginTop: '96px' }}>
                  <h3 className="home-section-title">WHAT IS GREYCLAW?</h3>
                  <div className="bento-grid" style={{ marginBottom: '96px' }} id="home-bento-grid">
                    <div className="bento-card bento-span-2">
                      <div className="bento-icon">🛡️</div>
                      <h4 className="bento-title">Autonomous Interception Proxy</h4>
                      <p className="bento-desc">
                        Acts as a local proxy on Port 30000. Point your agent config to GreyClaw instead of directly to 
                        OpenAI or Claude. It intercepts the payload, injects skill vectors, and delivers response 
                        transparently with less than 12ms overhead.
                      </p>
                    </div>
                    <div className="bento-card">
                      <div className="bento-icon">🧠</div>
                      <h4 className="bento-title">Decoupled Phantom Memory</h4>
                      <p className="bento-desc">
                        A memory layer that watches conversation outcomes. Successfully executed routes become permanent 
                        skills, while failed pathways trigger evolutionary self-correction logs.
                      </p>
                    </div>
                    <div className="bento-card">
                      <div className="bento-icon">⚙️</div>
                      <h4 className="bento-title">Smart Idle Training</h4>
                      <p className="bento-desc">
                        MadMax scheduler triggers training backpropagation only when the keyboard is idle or Google 
                        Calendar is clear. Never lock model runs during active developer hours.
                      </p>
                    </div>
                    <div className="bento-card bento-span-2">
                      <div className="bento-icon">⛓️</div>
                      <h4 className="bento-title">Solana native ecosystem</h4>
                      <p className="bento-desc">
                        Preloaded with prompt schemas for Anchor IDL serialization, RPC failover nodes, swap slippage filters, 
                        and security risk managers. Fully compatible with Solana high-frequency ops.
                      </p>
                    </div>
                  </div>

                  <h3 className="home-section-title">PORTAL PATHWAY PIPELINE</h3>
                  <div className="pipeline-diagram" style={{ marginBottom: '24px' }}>
                    <div className="pipeline-flow">
                      {ARCHITECTURE_STAGES.map((stage) => (
                        <div 
                          key={stage.id} 
                          className={`pipeline-stage ${archActiveStage === stage.id ? 'active' : ''}`}
                          onMouseEnter={() => setArchActiveStage(stage.id)}
                          id={`pipeline-node-${stage.id}`}
                        >
                          <span className="stage-num">STAGE 0{stage.id}</span>
                          <span className="stage-title">{stage.title}</span>
                        </div>
                      ))}
                    </div>
                    <div className="pipeline-details">
                      <div className="details-title">
                        {ARCHITECTURE_STAGES[archActiveStage - 1].subtitle} // {ARCHITECTURE_STAGES[archActiveStage - 1].title}
                      </div>
                      <p className="details-desc">{ARCHITECTURE_STAGES[archActiveStage - 1].desc}</p>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* 2. DOCS VIEW */}
            {activeView === 'docs' && (
              <section className="docs-layout" id="view-docs">
                
                {/* LEFT SIDEBAR TOPICS */}
                <aside className="docs-sidebar" id="docs-sidebar-topics">
                  <span className="docs-menu-title">GETTING STARTED</span>
                  <button 
                    onClick={() => setActiveDocTopic('installation')} 
                    className={`docs-menu-item ${activeDocTopic === 'installation' ? 'active' : ''}`}
                    id="doc-btn-install"
                  >
                    CLI Installation
                  </button>
                  <button 
                    onClick={() => setActiveDocTopic('docker')} 
                    className={`docs-menu-item ${activeDocTopic === 'docker' ? 'active' : ''}`}
                    id="doc-btn-docker"
                  >
                    Docker Setup
                  </button>
                  
                  <span className="docs-menu-title">CONFIGURATION</span>
                  <button 
                    onClick={() => setActiveDocTopic('providers')} 
                    className={`docs-menu-item ${activeDocTopic === 'providers' ? 'active' : ''}`}
                    id="doc-btn-providers"
                  >
                    API Providers
                  </button>
                  <button 
                    onClick={() => setActiveDocTopic('agents')} 
                    className={`docs-menu-item ${activeDocTopic === 'agents' ? 'active' : ''}`}
                    id="doc-btn-agents"
                  >
                    Connect Agents
                  </button>
                  <button 
                    onClick={() => setActiveDocTopic('config')} 
                    className={`docs-menu-item ${activeDocTopic === 'config' ? 'active' : ''}`}
                    id="doc-btn-config"
                  >
                    Config YAML Schema
                  </button>

                  <span className="docs-menu-title">DEVELOPER API</span>
                  <button 
                    onClick={() => setActiveDocTopic('api')} 
                    className={`docs-menu-item ${activeDocTopic === 'api' ? 'active' : ''}`}
                    id="doc-btn-api"
                  >
                    REST Endpoints
                  </button>
                </aside>

                {/* RIGHT CONTENT WORKSPACE */}
                <article className="docs-content" id="docs-content-container">
                  
                  {activeDocTopic === 'installation' && (
                    <div id="doc-sec-install">
                      <h2 className="docs-title">CLI Installation</h2>
                      <p className="docs-lead">Get started with GreyClaw local CLI setup. Running the proxy locally allows automatic configuration patchers to wire your agents.</p>
                      
                      <div className="docs-section">
                        <h3 className="docs-heading">1. Prerequisite Checks</h3>
                        <p className="docs-text">Ensure your machine is running Python 3.10 or higher. Verify installation via terminal:</p>
                        <div className="docs-code">
                          python --version
                        </div>
                      </div>

                      <div className="docs-section">
                        <h3 className="docs-heading">2. Clone and Link</h3>
                        <p className="docs-text">Clone the source files and install using the optional dependencies flag to enable local RL schedulers:</p>
                        <div className="docs-code">
                          <span>git clone https://github.com/PolyBrick/greyclaw.git<br/>cd greyclaw<br/>pip install -e . ".[all]"</span>
                          <button onClick={() => handleCopy('git clone https://github.com/PolyBrick/greyclaw.git\ncd greyclaw\npip install -e . ".[all]"', 'doc-install-copy')} className="docs-code-btn" id="copy-doc-install">
                            {copiedText === 'doc-install-copy' ? '✓' : '⧉'}
                          </button>
                        </div>
                      </div>

                      <div className="docs-section">
                        <h3 className="docs-heading">3. Launch Wizard Setup</h3>
                        <p className="docs-text">Execute the setup wizard to output your config YAML parameters in `~/.greyclaw/config.yaml`:</p>
                        <div className="docs-code">
                          greyclaw setup
                        </div>
                      </div>
                    </div>
                  )}

                  {activeDocTopic === 'docker' && (
                    <div id="doc-sec-docker">
                      <h2 className="docs-title">Docker Setup</h2>
                      <p className="docs-lead">Run GreyClaw as a container service in your local environment, convenient for distributed cloud architectures.</p>
                      
                      <div className="docs-section">
                        <h3 className="docs-heading">Compose Configuration (docker-compose.yml)</h3>
                        <p className="docs-text">Place the compose file in your project root to run the api server alongside an Redis memory cache:</p>
                        <div className="docs-code">
                          <span>{`version: '3.8'

services:
  greyclaw-proxy:
    image: polybrick/greyclaw:latest
    ports:
      - "30000:30000"
    environment:
      - OPENAI_API_KEY=\${OPENAI_API_KEY}
      - GREYCLAW_MODE=madmax
    volumes:
      - ~/.greyclaw:/root/.greyclaw
    restart: unless-stopped`}</span>
                          <button onClick={() => handleCopy(`version: '3.8'\n\nservices:\n  greyclaw-proxy:\n    image: polybrick/greyclaw:latest\n    ports:\n      - "30000:30000"\n    environment:\n      - OPENAI_API_KEY=\${OPENAI_API_KEY}\n      - GREYCLAW_MODE=madmax\n    volumes:\n      - ~/.greyclaw:/root/.greyclaw\n    restart: unless-stopped`, 'doc-docker-copy')} className="docs-code-btn" id="copy-doc-docker">
                            {copiedText === 'doc-docker-copy' ? '✓' : '⧉'}
                          </button>
                        </div>
                      </div>

                      <div className="docs-section">
                        <h3 className="docs-heading">Launch Containers</h3>
                        <p className="docs-text">Run the compose daemon in detatched mode:</p>
                        <div className="docs-code">
                          docker-compose up -d
                        </div>
                      </div>
                    </div>
                  )}

                  {activeDocTopic === 'providers' && (
                    <div id="doc-sec-providers">
                      <h2 className="docs-title">API Providers</h2>
                      <p className="docs-lead">Connect the gateway proxy to LLM providers. GreyClaw standardizes API streams and handles credentials mapping.</p>
                      
                      <div className="docs-section">
                        <h3 className="docs-heading">Supported LLMs</h3>
                        <p className="docs-text">Configure GreyClaw to relay requests to OpenAI, Anthropic/Claude, Bedrock, OpenRouter, and more. Set keys in your environment before starting the server:</p>
                        <div className="docs-code">
                          <span>export OPENAI_API_KEY="your-key-here"<br/>export ANTHROPIC_API_KEY="your-key-here"</span>
                          <button onClick={() => handleCopy('export OPENAI_API_KEY="your-key-here"\nexport ANTHROPIC_API_KEY="your-key-here"', 'doc-env-copy')} className="docs-code-btn" id="copy-doc-env">
                            {copiedText === 'doc-env-copy' ? '✓' : '⧉'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeDocTopic === 'agents' && (
                    <div id="doc-sec-agents">
                      <h2 className="docs-title">Connect Agents</h2>
                      <p className="docs-lead">GreyClaw auto-patches config variables for major autonomous frameworks on startup.</p>
                      
                      <div className="docs-section">
                        <h3 className="docs-heading">Available Framework Adapters</h3>
                        <table className="docs-table">
                          <thead>
                            <tr>
                              <th>Agent</th>
                              <th>Patcher Operation</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td><strong>OpenClaw</strong></td>
                              <td>Rewrites default model provider baseUrl config settings to `localhost:30000`.</td>
                            </tr>
                            <tr>
                              <td><strong>CoPaw</strong></td>
                              <td>Patches files in `~/.copaw/config.json` and restarts the daemon.</td>
                            </tr>
                            <tr>
                              <td><strong>IronClaw</strong></td>
                              <td>Modifies environment variables in `~/.ironclaw/.env`.</td>
                            </tr>
                            <tr>
                              <td><strong>ZeroClaw</strong></td>
                              <td>Alters config file blocks in `~/.zeroclaw/config.toml`.</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {activeDocTopic === 'config' && (
                    <div id="doc-sec-config">
                      <h2 className="docs-title">Config YAML Schema</h2>
                      <p className="docs-lead">Below is the complete configuration template saved in `~/.greyclaw/config.yaml`.</p>
                      <div className="docs-code">
                        <span>{`claw_type: openclaw
mode: madmax
llm:
  provider: openai
  model_id: gpt-4o
  api_base: https://api.openai.com/v1
proxy:
  host: 0.0.0.0
  port: 30000
skills:
  enabled: true
  dir: ~/.greyclaw/skills
  retrieval_mode: template
rl:
  enabled: true
  backend: tinker
  lora_rank: 32
  batch_size: 4`}</span>
                        <button onClick={() => handleCopy(`claw_type: openclaw\nmode: madmax\nllm:\n  provider: openai\n  model_id: gpt-4o\n  api_base: https://api.openai.com/v1\nproxy:\n  host: 0.0.0.0\n  port: 30000\nskills:\n  enabled: true\n  dir: ~/.greyclaw/skills\n  retrieval_mode: template\nrl:\n  enabled: true\n  backend: tinker\n  lora_rank: 32\n  batch_size: 4`, 'doc-yaml-copy')} className="docs-code-btn" id="copy-doc-yaml">
                          {copiedText === 'doc-yaml-copy' ? '✓' : '⧉'}
                        </button>
                      </div>
                    </div>
                  )}

                  {activeDocTopic === 'api' && (
                    <div id="doc-sec-api">
                      <h2 className="docs-title">REST Endpoints</h2>
                      <p className="docs-lead">GreyClaw exposes OpenAI-compatible endpoint arrays on `Port 30000` to serve intercepted calls.</p>
                      
                      <div className="docs-section">
                        <h3 className="docs-heading">Chat Completions Intercept</h3>
                        <p className="docs-text">Relay messages with identical schema payloads. GreyClaw processes Skill-RAG in the background:</p>
                        <div className="docs-code">
                          POST /v1/chat/completions
                        </div>
                      </div>

                      <div className="docs-section">
                        <h3 className="docs-heading">Health Check</h3>
                        <p className="docs-text">Verify status and details of the proxy instance:</p>
                        <div className="docs-code">
                          GET /healthz
                        </div>
                      </div>
                    </div>
                  )}

                </article>
              </section>
            )}

            {/* 3. FEATURES VIEW */}
            {activeView === 'features' && (
              <section id="view-features">
                <h3 className="home-section-title">CORE SYSTEMS DEEP DIVE</h3>
                <div className="features-grid" id="features-detail-grid">
                  <div className="feature-card">
                    <div className="feature-icon">⚡</div>
                    <h4 className="feature-title">Prompt Skill Injection</h4>
                    <p className="feature-desc">
                      Dynamically retrieves operational instruction arrays from local YAML/Markdown files and injects them 
                      into incoming OpenAI system payloads. Supports semantic clustering.
                    </p>
                  </div>
                  <div className="feature-card">
                    <div className="feature-icon">💾</div>
                    <h4 className="feature-title">Phantom Memory Layer</h4>
                    <p className="feature-desc">
                      Buffers interaction logs silently. Filters execution outputs, removes noisy diagnostic stacks, and 
                      maintains clean histories without polluting API context windows.
                    </p>
                  </div>
                  <div className="feature-card">
                    <div className="feature-icon">📈</div>
                    <h4 className="feature-title">Self-Improving Agents</h4>
                    <p className="feature-desc">
                      A background Evolver model reads failure logs, writes markdown-based correction scripts, and feeds 
                      them back into the skill retrieval vector list for future execution steps.
                    </p>
                  </div>
                  <div className="feature-card">
                    <div className="feature-icon">🧬</div>
                    <h4 className="feature-title">RL Weight Training</h4>
                    <p className="feature-desc">
                      Decouples compute from active agents. Gathers Phantom Cache training batches and uploads them to Tinker/MinT 
                      for background PPO/DPO fine-tuning loops.
                    </p>
                  </div>
                  <div className="feature-card">
                    <div className="feature-icon">🔀</div>
                    <h4 className="feature-title">Dynamic Model Routing</h4>
                    <p className="feature-desc">
                      Routes tasks dynamically to the most cost-effective and low-latency model. Fall back from Gemini to Qwen 
                      automatically if Helius latency thresholds are exceeded.
                    </p>
                  </div>
                  <div className="feature-card">
                    <div className="feature-icon">🔒</div>
                    <h4 className="feature-title">Proxy Gateway Architecture</h4>
                    <p className="feature-desc">
                      Exposes an OpenAI-compliant local port structure. Seamlessly adapts standard OpenAI SDKs, LangChain calls, 
                      or custom bots without custom software refactoring.
                    </p>
                  </div>
                </div>

                <div style={{ marginTop: '64px' }} id="pre-built-skills-section">
                  <h3 className="home-section-title">PRE-BUILT PROMPT SKILLS</h3>
                  <div className="skill-grid" id="skills-catalog" style={{ marginTop: '24px' }}>
                    {PRE_LOADED_SKILLS.map((skill, idx) => (
                      <div 
                        key={idx}
                        onClick={() => setSelectedSkill(skill)}
                        className={`skill-card ${selectedSkill.name === skill.name ? 'selected' : ''}`}
                        id={`skill-card-${skill.name}`}
                      >
                        <div className="skill-header">
                          <span className="skill-name">/{skill.name}</span>
                          <span className="skill-cat">{skill.category}</span>
                        </div>
                        <p className="skill-desc">{skill.description}</p>
                      </div>
                    ))}
                  </div>
                  
                  {selectedSkill && (
                    <div className="skill-inspector" id="skill-markdown-viewer" style={{ marginTop: '24px' }}>
                      <div className="inspector-title">Injected Markdown Code: {selectedSkill.name}.md</div>
                      <div className="inspector-body">{selectedSkill.content}</div>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* 4. ARCHITECTURE VIEW */}
            {activeView === 'architecture' && (
              <section id="view-architecture" className="arch-layout">
                <h3 className="home-section-title">TECHNICAL PIPELINE PIPING</h3>
                
                <div className="pipeline-diagram">
                  <div className="pipeline-flow">
                    {ARCHITECTURE_STAGES.map((stage) => (
                      <div 
                        key={stage.id} 
                        className={`pipeline-stage ${archActiveStage === stage.id ? 'active' : ''}`}
                        onClick={() => setArchActiveStage(stage.id)}
                        id={`arch-node-tab-${stage.id}`}
                      >
                        <span className="stage-num">STAGE 0{stage.id}</span>
                        <span className="stage-title">{stage.title}</span>
                      </div>
                    ))}
                  </div>
                  <div className="pipeline-details">
                    <div className="details-title" id="arch-details-heading">
                      STAGE 0{archActiveStage}: {ARCHITECTURE_STAGES[archActiveStage - 1].subtitle} // {ARCHITECTURE_STAGES[archActiveStage - 1].title}
                    </div>
                    <p className="details-desc" id="arch-details-body">{ARCHITECTURE_STAGES[archActiveStage - 1].desc}</p>
                  </div>
                </div>

                <div className="docs-content" style={{ margin: '0 auto' }}>
                  <h4 className="docs-heading">Decoupled Optimization Loop</h4>
                  <p className="docs-text">
                    Unlike standard proxy networks, GreyClaw runs two distinct, decoupled pipelines. The <strong>Real-time Serving Layer</strong> 
                    prioritizes speed, retrieving skill contexts from the memory vector cache and proxying completions to upstream models. 
                    The <strong>Asynchronous Learning Layer</strong> parses logs completely offline. It waits for system status idleness 
                    (triggered by keyboard/mouse inactivity metrics) to compile batch templates, run backpropagation algorithms, 
                    and perform hot-swapping model weight parameters.
                  </p>
                </div>
              </section>
            )}

            {/* 5. USE CASES VIEW */}
            {activeView === 'usecases' && (
              <section className="usecase-list" id="view-usecases">
                <h3 className="home-section-title">REAL-WORLD AGENT IMPLEMENTATIONS</h3>
                
                <div className="usecase-item" id="usecase-crypto">
                  <div className="usecase-info">
                    <span className="usecase-tag">SOLANA NATIVE DEPLOYMENT</span>
                    <h4 className="usecase-title">High-Frequency Swap Routing Bot</h4>
                    <p className="usecase-desc">
                      An autonomous bot executing swap interactions on Raydium liquidity pools. Intercepts buy calls, injects slippage 
                      and mint authority checks, and secures confirmed transaction signatures.
                    </p>
                    <ul className="usecase-steps">
                      <li>Verify freeze contracts and top token holder ratios in milliseconds.</li>
                      <li>Auto-fallback routes dynamically if Helius RPC limits are saturated.</li>
                      <li>Log transaction output to local training logs.</li>
                    </ul>
                  </div>
                  <div className="usecase-terminal">
                    <div>[14:20:10] INTERCEPT: Swap intention {"->"} 10.0 SOL to $GREYW</div>
                    <div>[14:20:10] SKILL_RAG: Injected 'solana-swap-routing.md' ruleset.</div>
                    <div>[14:20:10] AUDIT: Mint revoked: PASS | Freeze authority: PASS.</div>
                    <div>[14:20:11] DISPATCH: VersionedTransaction signed with keypair.</div>
                    <div style={{ color: 'var(--solana-green)' }}>[14:20:13] CONFIRMED: Sig: 5HzQpW... SOL Balance: 24.25 SOL.</div>
                  </div>
                </div>

                <div className="usecase-item" id="usecase-coding">
                  <div className="usecase-info">
                    <span className="usecase-tag">CODING INFRASTRUCTURE</span>
                    <h4 className="usecase-title">Autonomous Code-Patching CLI</h4>
                    <p className="usecase-desc">
                      An agent linked to Github workflows that clones repo files, synthesizes Anchor contract tests, and debugs compilation 
                      failures.
                    </p>
                    <ul className="usecase-steps">
                      <li>Injects Anchor IDL syntax guidelines.</li>
                      <li>Catches compiler exception messages.</li>
                      <li>SkillEvolver writes diagnostic workflows to prevent repetitive bugs.</li>
                    </ul>
                  </div>
                  <div className="usecase-terminal">
                    <div>[16:05:22] INTERCEPT: run_command {"->"} "cargo build-sbf"</div>
                    <div>[16:05:24] ERROR: compile error {"->"} "declared lifetime conflicts"</div>
                    <div>[16:05:25] EVOLVE: Prompting evolver with failed cargo stderr logs.</div>
                    <div>[16:05:26] CREATE: Generated skill 'cargo-lifetime-resolve.md'.</div>
                    <div style={{ color: 'var(--solana-green)' }}>[16:05:28] RE-RUN: cargo build-sbf {"->"} SUCCESS.</div>
                  </div>
                </div>
              </section>
            )}

            {/* 6. BLOG / RESEARCH VIEW */}
            {activeView === 'blog' && (
              <section id="view-blog">
                <h3 className="home-section-title">TECHNICAL RESEARCH ARTICLES</h3>
                <div className="blog-grid" id="blog-posts-catalog">
                  {BLOG_POSTS.map((post) => (
                    <div 
                      key={post.id} 
                      className="blog-card"
                      onClick={() => setSelectedPost(post)}
                      id={`blog-card-${post.id}`}
                    >
                      <div className="blog-card-meta">
                        <span>{post.date}</span>
                        <span>•</span>
                        <span>{post.readTime}</span>
                      </div>
                      <div className="blog-card-content">
                        <h4 className="blog-card-title">{post.title}</h4>
                        <p className="blog-card-desc">{post.abstract}</p>
                        <span className="blog-card-link">Read abstract →</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* BLOG CONTENT OVERLAY POPUP */}
                {selectedPost && (
                  <div className="blog-overlay" onClick={() => setSelectedPost(null)} id="blog-post-overlay">
                    <div className="blog-overlay-panel" onClick={(e) => e.stopPropagation()}>
                      <div className="blog-overlay-header">
                        <div>
                          <span className="blog-card-meta" style={{ padding: 0, marginBottom: '8px' }}>
                            {selectedPost.date} // {selectedPost.readTime}
                          </span>
                          <h2 className="docs-title" style={{ margin: 0, fontSize: '24px' }}>{selectedPost.title}</h2>
                        </div>
                        <button className="blog-overlay-close" onClick={() => setSelectedPost(null)}>×</button>
                      </div>
                      <div className="blog-overlay-body">
                        {selectedPost.content.map((sec, idx) => (
                          <div key={idx}>
                            <h3 className="blog-h3">{sec.heading}</h3>
                            <p className="blog-p">{sec.body}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* 7. DASHBOARD VIEW (Simulated graphs + Staking + API keys) */}
            {activeView === 'dashboard' && (
              <section id="view-dashboard">
                <div className="dashboard-panel">
                  
                  {/* HEADER */}
                  <div className="dashboard-header">
                    <div className="dashboard-title-area">
                      <div className="dashboard-dot"></div>
                      <span className="dashboard-title">Active Management Console</span>
                    </div>
                    <div className="dashboard-tabs">
                      <span className="dashboard-tab active">CONSOLE_HUB</span>
                    </div>
                  </div>

                  {/* CORE GRID */}
                  <div className="dashboard-grid">
                    
                    {/* LEFT DISPLAY PANELS */}
                    <div className="dashboard-workspace">
                      
                      {/* Live chart visualization */}
                      <h4 className="inspector-title">Proxy request throughput (Token requests / sec)</h4>
                      <div className="chart-container" id="throughput-chart">
                        <div className="chart-header">
                          <span>Max Rate: 120 t/s</span>
                          <span>Live Daemon Stream</span>
                        </div>
                        <div className="chart-bars">
                          {chartData.map((val, idx) => (
                            <div 
                              key={idx} 
                              className={`chart-bar-column ${idx % 3 === 0 ? 'solana-tx' : ''}`}
                              style={{ height: `${(val / 120) * 100}%` }}
                            ></div>
                          ))}
                        </div>
                      </div>

                      {/* API Key Manager */}
                      <div className="apikey-container" style={{ marginTop: '30px' }} id="api-key-manager-widget">
                        <h4 className="inspector-title">Developer API Credentials</h4>
                        
                        <form onSubmit={handleCreateApiKey} className="apikey-create-bar">
                          <input 
                            type="text" 
                            placeholder="New API Key Label (e.g. trading-bot)" 
                            className="apikey-input"
                            value={apiKeyLabelInput}
                            onChange={(e) => setApiKeyLabelInput(e.target.value)}
                            id="api-key-label-input"
                          />
                          <button type="submit" className="apikey-btn" id="api-key-submit-btn">GENERATE</button>
                        </form>

                        <div className="apikey-list" id="api-keys-table-list">
                          {apiKeys.map((key) => (
                            <div key={key.id} className="apikey-row">
                              <div>
                                <div className="apikey-label">{key.label}</div>
                                <div className="apikey-val">{key.key}</div>
                              </div>
                              <button 
                                onClick={() => handleDeleteApiKey(key.id, key.label)} 
                                className="apikey-del"
                                id={`api-key-del-${key.id}`}
                              >
                                REVOKE
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Staking panel */}
                      <div className="staking-container" style={{ marginTop: '40px' }} id="staking-hub-subpanel">
                        <h4 className="inspector-title">Solana Token Staking</h4>
                        <div className="staking-hero">
                          <span className="staking-balance-title">Staked Pool Balance</span>
                          <div className="staking-balance" id="dash-staked-val">
                            {stakedBalance.toLocaleString()} <span>$greyclaw</span>
                          </div>
                          <form onSubmit={handleStake} className="staking-input-group">
                            <input 
                              type="number"
                              placeholder="Tokens to stake" 
                              className="staking-input"
                              value={stakingInput}
                              onChange={(e) => setStakingInput(e.target.value)}
                              id="dash-stake-input"
                            />
                            <button type="submit" className="staking-btn" id="dash-stake-btn">STAKE TOKENS</button>
                          </form>
                        </div>
                        <div className="staking-grid">
                          <div className="staking-stat-card">
                            <span className="staking-stat-label">Wallet Balance</span>
                            <span className="staking-stat-value" id="dash-wallet-bal">
                              {walletConnected ? `${solBalance.toFixed(4)} SOL` : "Disconnected"}
                            </span>
                          </div>
                          <div className="staking-stat-card">
                            <span className="staking-stat-label">Agent Priority Node Tier</span>
                            <span className="staking-stat-value" id="dash-priority-tier">
                              <span className={`priority-badge ${priorityTier.toLowerCase()}`}>{priorityTier}</span>
                            </span>
                          </div>
                        </div>
                      </div>

                    </div>

                    {/* RIGHT SIDEBAR METRICS */}
                    <div className="dashboard-sidebar" id="dashboard-sidebar-details">
                      
                      <div className="sidebar-section">
                        <span className="sidebar-title">NODE TELEMETRY</span>
                        <div className="metric-row">
                          <span className="metric-label">Gateway Server</span>
                          <span className="metric-value status-on">ONLINE</span>
                        </div>
                        <div className="metric-row">
                          <span className="metric-label">API Port</span>
                          <span className="metric-value">:30000</span>
                        </div>
                        <div className="metric-row">
                          <span className="metric-label">Average Latency</span>
                          <span className="metric-value">11.2 ms</span>
                        </div>
                      </div>

                      <div className="sidebar-section">
                        <span className="sidebar-title">EVALUATION METRICS</span>
                        <div className="metric-row">
                          <span className="metric-label">Skill Injection</span>
                          <span className="metric-value status-on">ACTIVE</span>
                        </div>
                        <div className="metric-row">
                          <span className="metric-label">Loaded Skills</span>
                          <span className="metric-value">{PRE_LOADED_SKILLS.length} pre-built</span>
                        </div>
                        <div className="metric-row">
                          <span className="metric-label">Tinker RL Sync</span>
                          <span className="metric-value status-on">READY</span>
                        </div>
                      </div>

                      <div className="sidebar-section">
                        <span className="sidebar-title">SOLANA DEPLOYMENT</span>
                        <div className="metric-row">
                          <span className="metric-label">Staked Tokens</span>
                          <span className="metric-value">{stakedBalance.toLocaleString()} $GREYW</span>
                        </div>
                        <div className="metric-row">
                          <span className="metric-label">Active Priority Tier</span>
                          <span className="metric-value">{priorityTier}</span>
                        </div>
                      </div>

                    </div>

                  </div>
                </div>
              </section>
            )}

          </main>

          {/* FOOTER */}
          <footer className="app-footer" id="app-footer-links">
            <div className="footer-stats">
              <span>CORE STATUS: ACTIVE</span>
              <span>•</span>
              <span>SOLANA RPC: HELIUS SECURE</span>
              <span>•</span>
              <span>EVOLUTION: CONTINUOUS</span>
            </div>
            <div className="footer-ca" id="token-ca-link">
              $greyclaw CA: <span>HojCdvYaHTcv4GP9vCBs7wLdevK6p3hofdGfssV5pump</span>
            </div>
            <div>GREYCLAW STARTUP INC © {new Date().getFullYear()}. ALL RIGHTS RESERVED. EVOLVING IN THE SHADOWS.</div>
          </footer>

        </div>
      )}
    </>
  );
}

export default App;
