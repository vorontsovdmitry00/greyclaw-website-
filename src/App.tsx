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

function App() {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'terminal' | 'skills' | 'staking' | 'cli'>('terminal');
  const [logs, setLogs] = useState<Log[]>([]);
  const [copiedText, setCopiedText] = useState<string | null>(null);
  
  // Solana Wallet Mock States
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string>('');
  const [solBalance, setSolBalance] = useState<number>(0);
  const [stakedBalance, setStakedBalance] = useState<number>(0);
  const [stakingInput, setStakingInput] = useState<string>('');
  const [priorityTier, setPriorityTier] = useState<'FREE' | 'GOLD' | 'ELITE'>('FREE');
  
  // Selected Skill State
  const [selectedSkill, setSelectedSkill] = useState<Skill>(PRE_LOADED_SKILLS[0]);

  const terminalContainerRef = useRef<HTMLDivElement>(null);

  const stats = {
    session: "0x" + "a78d2b",
    learning_rate: "0.00035",
    mode: "MADMAX_STEALTH",
    pruning: "ACTIVE",
    proxy_port: "30000",
    total_skills: PRE_LOADED_SKILLS.length
  };

  // Preloader Timeout
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 3800);
    return () => clearTimeout(timer);
  }, []);

  // Auto-scroll Terminal
  useEffect(() => {
    if (terminalContainerRef.current) {
      terminalContainerRef.current.scrollTop = terminalContainerRef.current.scrollHeight;
    }
  }, [logs, activeTab]);

  // Handle Copy Actions
  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Connect Wallet Simulation
  const toggleWallet = () => {
    if (walletConnected) {
      setWalletConnected(false);
      setWalletAddress('');
      setSolBalance(0);
      setStakedBalance(0);
      setPriorityTier('FREE');
      addLog("Solana wallet disconnected.", "info");
    } else {
      const keys = ["DEx1", "Gg2Y", "HojC", "CLaw", "SoL8"];
      const randKey = keys[Math.floor(Math.random() * keys.length)] + Math.random().toString(36).slice(2, 8).toUpperCase();
      setWalletConnected(true);
      setWalletAddress(randKey);
      setSolBalance(18.72);
      addLog(`Solana wallet connected: ${randKey}`, "success");
    }
  };

  // Stake action simulation
  const handleStake = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletConnected) {
      addLog("Error: Connect your Solana wallet first.", "error");
      return;
    }
    const val = parseFloat(stakingInput);
    if (isNaN(val) || val <= 0) {
      addLog("Error: Enter a valid positive amount of $greyclaw.", "error");
      return;
    }
    
    // Simulate transaction check
    const costSOL = 0.00005;
    if (solBalance < costSOL) {
      addLog("Error: Insufficient SOL for transaction gas fees.", "error");
      return;
    }

    setStakedBalance(prev => {
      const nextVal = prev + val;
      // Recalculate priority tier
      if (nextVal >= 10000) {
        setPriorityTier('ELITE');
        addLog(`STAKED: Added ${val} $greyclaw. Priority tier upgraded to ELITE.`, "success", true);
      } else if (nextVal >= 1000) {
        setPriorityTier('GOLD');
        addLog(`STAKED: Added ${val} $greyclaw. Priority tier upgraded to GOLD.`, "success", true);
      } else {
        setPriorityTier('FREE');
        addLog(`STAKED: Added ${val} $greyclaw. Current priority tier: FREE.`, "success", true);
      }
      return nextVal;
    });

    setSolBalance(prev => prev - costSOL);
    setStakingInput('');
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
      return newLogs.slice(-60); // Limit logs
    });
  };

  // Initial Daemon Logs & Simulation Feed
  useEffect(() => {
    if (loading) return;

    // Booting sequences
    setTimeout(() => addLog("DAEMON INIT: Booting GreyClaw evolutionary core v0.3.0...", "info"), 400);
    setTimeout(() => addLog("STEALTH GATEWAY: Intercept pipeline active on http://127.0.0.1:30000", "success"), 1000);
    setTimeout(() => addLog("PHANTOM MATRIX: Checking local cache for historical runs...", "info"), 1800);
    setTimeout(() => addLog("SYSTEM: Auto-configured OpenClaw instance to intercept via local adapter config.", "success"), 2500);
    setTimeout(() => addLog("METRICS: 5 pre-built Solana/Rust skills loaded into dynamic lookup bank.", "info"), 3200);

    // Event loops
    const timer = setInterval(() => {
      const events = [
        { t: "INTERCEPT: Captured completion request from OpenClaw (model: Qwen3-4B).", type: "normal" as const },
        { t: "SKILL_RAG: Found matches for user intent -> [solana-swap-routing]. Re-ranking...", type: "info" as const },
        { t: "INJECT: Appended technical Anchor-Rust rules into system prompt context (+2.1kb).", type: "info" as const },
        { t: "TX_ROUTER: Intercepted Raydium route swap request. Budgeting CU limit to 200,000.", type: "success" as const, isSolana: true },
        { t: "SOL_MONITOR: Dispatching swap tx. Signature: 4kZgXb1p9V8cTYuR... Status: confirmed.", type: "success" as const, isSolana: true },
        { t: "EVOLVE: Agent failed program parsing. Triggering SkillEvolver for code-correction analysis.", type: "error" as const },
        { t: "SKILL_EVOLVER: Extracted new skill: 'rust-error-handling' -> saved in ~/.greyclaw/skills/", type: "success" as const },
        { t: "MADMAX: Scheduler status [IDLE]. Decoupled Tinker RL model update queued.", type: "info" as const },
        { t: "TINKER_RL: Local weight delta calculated: LR=0.00035, model loss=0.142.", type: "success" as const }
      ];

      const randEvent = events[Math.floor(Math.random() * events.length)];
      addLog(randEvent.t, randEvent.type, randEvent.isSolana);
    }, 2800);

    return () => clearInterval(timer);
  }, [loading]);

  return (
    <>
      {/* FULLSCREEN PRELOADER */}
      <div className={`loading-screen ${!loading ? 'hidden' : ''}`}>
        <div className="loader-container">
          <div className="loader-ring"></div>
          <div className="loader-ring-inner"></div>
          <div className="loader-icon">🦞</div>
        </div>
        <div className="loading-text-container">
          <div className="loading-title">GREYCLAW</div>
          <div className="loading-subtitle">Initializing Phantom Matrix Gateway</div>
          <div className="progress-bar-container">
            <div className="progress-bar"></div>
          </div>
        </div>
      </div>

      {/* DASHBOARD SITE CONTAINER */}
      {!loading && (
        <div className="app-container">
          {/* NAVIGATION BAR */}
          <header className="top-nav">
            <div className="brand" id="brand-info">
              <div className="brand-logo">🦞</div>
              <div className="brand-details">
                <h1>GreyClaw</h1>
                <p>Stealth AI Evolution Gateway</p>
              </div>
            </div>
            <div className="nav-actions">
              <a href="https://github.com/PolyBrick/greyclaw" target="_blank" rel="noreferrer" className="nav-link" id="nav-github">GITHUB</a>
              <a href="https://x.com/grey_clawai" target="_blank" rel="noreferrer" className="nav-link" id="nav-x">X_PORTAL</a>
              <button 
                onClick={toggleWallet} 
                className={`wallet-btn ${walletConnected ? 'connected' : ''}`}
                id="sol-wallet-btn"
              >
                <span className={`wallet-indicator ${walletConnected ? 'active' : ''}`}></span>
                {walletConnected ? `${walletAddress.slice(0, 4)}...${walletAddress.slice(-4)} (${solBalance.toFixed(4)} SOL)` : "CONNECT WALLET"}
              </button>
            </div>
          </header>

          <main>
            {/* HERO SECTION (xpkt.dev-inspired) */}
            <section className="hero-section" id="hero-block">
              <div className="hero-tag">
                <span>SOLANA NATIVE</span> AI EVOLUTION PROXY
              </div>
              <h2 className="hero-title">Evolve in the Shadows, Execute in the Light.</h2>
              <p className="hero-subtitle">
                GreyClaw is a modular, high-performance learning gateway. Sits between your autonomous 
                AI agents and LLM providers to silently intercept API traffic, retrieve skill contexts, 
                and optimize agent performance with asynchronous RL training.
              </p>
              <div className="hero-cmd-box" id="cli-cmd-box">
                <div className="hero-cmd-text">
                  <span className="prompt">$</span> pip install -e . ".[all]"
                </div>
                <button 
                  onClick={() => handleCopy('pip install -e . ".[all]"', 'hero')}
                  className={`hero-cmd-btn ${copiedText === 'hero' ? 'copied' : ''}`}
                  id="copy-install-btn"
                  title="Copy command"
                >
                  {copiedText === 'hero' ? '✓' : '⧉'}
                </button>
              </div>
            </section>

            {/* BENTO BOX FEATURES GRID */}
            <section className="bento-grid" id="features-grid">
              <div className="bento-card bento-span-2">
                <div className="bento-icon">🧠</div>
                <h3 className="bento-title">Phantom Matrix Learning</h3>
                <p className="bento-desc">
                  Decouples execution from optimization. It logs agent interactions in a background cache, 
                  automatically drafts corrected code rules via a secondary LLM, and triggers RL fine-tuning 
                  sessions (PPO/DPO/GRPO) to evolve behaviors over time.
                </p>
              </div>
              <div className="bento-card">
                <div className="bento-icon">⚡</div>
                <h3 className="bento-title">Zero Added Latency</h3>
                <p className="bento-desc">
                  Retrieves RAG skills instantly and augments prompts in milliseconds. Serve active 
                  agents immediately while storing raw logs in cache for post-run processing.
                </p>
              </div>
              <div className="bento-card">
                <div className="bento-icon">🦞</div>
                <h3 className="bento-title">Multi-Claw Adapters</h3>
                <p className="bento-desc">
                  Built-in CLI hooks to configure OpenClaw, CoPaw, IronClaw, PicoClaw, ZeroClaw, NanoClaw, 
                  and NemoClaw. Point your agent to GreyClaw's port and it auto-updates.
                </p>
              </div>
              <div className="bento-card bento-span-2">
                <div className="bento-icon">⛓️</div>
                <h3 className="bento-title">Solana-Native Crypto-Ops</h3>
                <p className="bento-desc">
                  Shipped with out-of-the-box system prompt skills for Anchor smart contracts, Versioned 
                  Transactions, compute budgeting, slippage monitoring, Helius RPC fault tolerance, and 
                  Raydium swap routers designed for high-frequency operations.
                </p>
              </div>
            </section>

            {/* INTERACTIVE WORKSPACE/DASHBOARD PANEL */}
            <section className="dashboard-panel" id="dashboard-hub">
              {/* HEADER */}
              <div className="dashboard-header">
                <div className="dashboard-title-area">
                  <div className="dashboard-dot"></div>
                  <span className="dashboard-title">Live Node Dashboard</span>
                </div>
                <div className="dashboard-tabs">
                  <button 
                    onClick={() => setActiveTab('terminal')}
                    className={`dashboard-tab ${activeTab === 'terminal' ? 'active' : ''}`}
                    id="tab-btn-terminal"
                  >
                    DAEMON_LOGS
                  </button>
                  <button 
                    onClick={() => setActiveTab('skills')}
                    className={`dashboard-tab ${activeTab === 'skills' ? 'active' : ''}`}
                    id="tab-btn-skills"
                  >
                    SKILL_BANK
                  </button>
                  <button 
                    onClick={() => setActiveTab('staking')}
                    className={`dashboard-tab ${activeTab === 'staking' ? 'active' : ''}`}
                    id="tab-btn-staking"
                  >
                    $GREYW_STAKE
                  </button>
                  <button 
                    onClick={() => setActiveTab('cli')}
                    className={`dashboard-tab ${activeTab === 'cli' ? 'active' : ''}`}
                    id="tab-btn-cli"
                  >
                    CLI_GUIDE
                  </button>
                </div>
              </div>

              {/* CORE DASHBOARD BODY GRID */}
              <div className="dashboard-grid">
                {/* LEFT WORKSPACE DISPLAY */}
                <div className="dashboard-workspace" ref={terminalContainerRef}>
                  
                  {/* TAB 1: TERMINAL LOG STREAM */}
                  {activeTab === 'terminal' && (
                    <div className="terminal-list" id="logs-stream-list">
                      {logs.length === 0 && (
                        <div className="terminal-line">
                          <span className="terminal-ts">[--:--:--]</span> System status idle. Awaiting daemon events...
                        </div>
                      )}
                      {logs.map((log, idx) => (
                        <div key={idx} className={`terminal-line ${log.isSolana ? 'solana-tx' : ''}`}>
                          <span className="terminal-ts">[{log.time}]</span>
                          <span className={
                            log.type === 'success' ? 'terminal-indicator-success' :
                            log.type === 'info' ? 'terminal-indicator-info' :
                            log.type === 'error' ? 'terminal-indicator-error' : 'terminal-indicator-normal'
                          }>
                            {log.type === 'success' ? '✓ ' : log.type === 'error' ? '⚠ ' : '» '}
                          </span>
                          {log.text}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* TAB 2: SKILL BANK EXPLORER */}
                  {activeTab === 'skills' && (
                    <div className="cli-container">
                      <div className="skill-grid" id="skills-catalog">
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
                        <div className="skill-inspector" id="skill-markdown-viewer">
                          <div className="inspector-title">Active Injected Markdown: {selectedSkill.name}.md</div>
                          <div className="inspector-body">{selectedSkill.content}</div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 3: STAKING HUB */}
                  {activeTab === 'staking' && (
                    <div className="staking-container" id="staking-hub-widget">
                      <div className="staking-hero">
                        <span className="staking-balance-title">Mock Staked Balance</span>
                        <div className="staking-balance" id="mock-staked-val">
                          {stakedBalance.toLocaleString()} <span>$greyclaw</span>
                        </div>
                        <p className="bento-desc" style={{ maxWidth: '400px' }}>
                          Stake $greyclaw utility tokens to increase your on-chain agent API query tier. 
                          1,000 token minimum for GOLD priority. 10,000 for ELITE.
                        </p>
                        
                        <form onSubmit={handleStake} className="staking-input-group">
                          <input 
                            type="number"
                            placeholder="Staking amount" 
                            className="staking-input"
                            value={stakingInput}
                            onChange={(e) => setStakingInput(e.target.value)}
                            id="stake-token-input"
                          />
                          <button type="submit" className="staking-btn" id="stake-submit-btn">STAKE</button>
                        </form>
                      </div>

                      <div className="staking-grid">
                        <div className="staking-stat-card">
                          <span className="staking-stat-label">Active Node Priority</span>
                          <span className="staking-stat-value" id="node-priority-val">{priorityTier}</span>
                        </div>
                        <div className="staking-stat-card">
                          <span className="staking-stat-label">Staking Multiplier</span>
                          <span className="staking-stat-value" id="stake-mult-val">
                            {priorityTier === 'ELITE' ? '3.5x priority' : priorityTier === 'GOLD' ? '1.8x priority' : '1.0x (Standard)'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 4: CLI ONBOARDING GUIDE */}
                  {activeTab === 'cli' && (
                    <div className="cli-container" id="cli-onboarding-widget">
                      <div className="cli-step">
                        <div className="cli-step-num">01</div>
                        <div className="cli-step-content">
                          <div className="cli-step-title">Run CLI Installation</div>
                          <p className="cli-step-desc">Download and install the GreyClaw framework. Ensure you include the all flag for RL scheduler support.</p>
                          <div className="cli-code-block">
                            <span>pip install -e . ".[all]"</span>
                            <button 
                              onClick={() => handleCopy('pip install -e . ".[all]"', 'cli1')}
                              className="hero-cmd-btn"
                              id="copy-cli1-btn"
                            >
                              {copiedText === 'cli1' ? '✓' : '⧉'}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="cli-step">
                        <div className="cli-step-num">02</div>
                        <div className="cli-step-content">
                          <div className="cli-step-title">Interactive Configuration</div>
                          <p className="cli-step-desc">Configure proxy ports, LLM providers (OpenAI, Bedrock, Helius), and set up the RL server credentials.</p>
                          <div className="cli-code-block">
                            <span>greyclaw setup</span>
                            <button 
                              onClick={() => handleCopy('greyclaw setup', 'cli2')}
                              className="hero-cmd-btn"
                              id="copy-cli2-btn"
                            >
                              {copiedText === 'cli2' ? '✓' : '⧉'}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="cli-step">
                        <div className="cli-step-num">03</div>
                        <div className="cli-step-content">
                          <div className="cli-step-title">Start the Intercept Proxy</div>
                          <p className="cli-step-desc">Launch the daemon and start routing calls. This auto-hooks into configurations of installed AI agents.</p>
                          <div className="cli-code-block">
                            <span>greyclaw start -d</span>
                            <button 
                              onClick={() => handleCopy('greyclaw start -d', 'cli3')}
                              className="hero-cmd-btn"
                              id="copy-cli3-btn"
                            >
                              {copiedText === 'cli3' ? '✓' : '⧉'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                </div>

                {/* RIGHT SIDEBAR DETAILS */}
                <div className="dashboard-sidebar" id="dashboard-sidebar-details">
                  
                  <div className="sidebar-section">
                    <span className="sidebar-title">NODE METRICS</span>
                    
                    <div className="metric-row">
                      <span className="metric-label">Gateway Status</span>
                      <span className="metric-value status-on">ONLINE</span>
                    </div>
                    <div className="metric-row">
                      <span className="metric-label">Active Port</span>
                      <span className="metric-value">:{stats.proxy_port}</span>
                    </div>
                    <div className="metric-row">
                      <span className="metric-label">Agent Session</span>
                      <span className="metric-value">{stats.session}</span>
                    </div>
                    <div className="metric-row">
                      <span className="metric-label">Training LR</span>
                      <span className="metric-value">{stats.learning_rate}</span>
                    </div>
                  </div>

                  <div className="sidebar-section">
                    <span className="sidebar-title">AGENT STACK</span>
                    
                    <div className="metric-row">
                      <span className="metric-label">Proxy Mode</span>
                      <span className="metric-value">{stats.mode}</span>
                    </div>
                    <div className="metric-row">
                      <span className="metric-label">Skill injection</span>
                      <span className="metric-value status-on">ENABLED</span>
                    </div>
                    <div className="metric-row">
                      <span className="metric-label">Context Pruning</span>
                      <span className="metric-value status-on">{stats.pruning}</span>
                    </div>
                    <div className="metric-row">
                      <span className="metric-label">Dynamic Bank</span>
                      <span className="metric-value">{stats.total_skills} skills</span>
                    </div>
                  </div>

                  <div className="sidebar-section">
                    <span className="sidebar-title">ON-CHAIN STATE</span>
                    
                    <div className="metric-row">
                      <span className="metric-label">Wallet Status</span>
                      <span className="metric-value">
                        {walletConnected ? "CONNECTED" : "NOT CONNECTED"}
                      </span>
                    </div>
                    <div className="metric-row">
                      <span className="metric-label">Priority Tier</span>
                      <span className="metric-value">
                        <span className={`priority-badge ${priorityTier.toLowerCase()}`}>
                          {priorityTier}
                        </span>
                      </span>
                    </div>
                    <div className="metric-row">
                      <span className="metric-label">Staked Tokens</span>
                      <span className="metric-value">{stakedBalance.toLocaleString()} $GREYW</span>
                    </div>
                  </div>

                </div>
              </div>
            </section>
          </main>

          {/* FOOTER */}
          <footer className="app-footer">
            <div className="footer-stats">
              <span>SYSTEM: ONLINE</span>
              <span>•</span>
              <span>RPCS: HELIUS PRIVATE</span>
              <span>•</span>
              <span>MATRIX: DECOUPLED</span>
            </div>
            <div className="footer-ca" id="token-ca-link">
              $greyclaw CA: <span>HojCdvYaHTcv4GP9vCBs7wLdevK6p3hofdGfssV5pump</span>
            </div>
            <div>GREYCLAW DISTRIBUTED CORE INTERFACE © {new Date().getFullYear()}. EVOLVING IN THE SHADOWS.</div>
          </footer>
        </div>
      )}
    </>
  );
}

export default App;
