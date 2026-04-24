import { useState } from "react";

const platforms = {
  windows: {
    id: "windows",
    label: "Windows",
    icon: "⊞",
    color: "#00b4d8",
    steps: [
      {
        title: "Install Node.js",
        description: "Download and install Node.js (LTS version) from the official site.",
        commands: [],
        links: [{ label: "nodejs.org/en/download", url: "https://nodejs.org/en/download" }],
        notes: "During install, check 'Add to PATH'. Restart your terminal after."
      },
      {
        title: "Install Git",
        description: "Git is needed to clone the Mycelios module repository.",
        commands: [],
        links: [{ label: "git-scm.com/download/win", url: "https://git-scm.com/download/win" }],
        notes: "Use default install options. Git Bash will also be installed — you can use it instead of PowerShell."
      },
      {
        title: "Clone the Chore Module",
        description: "Open PowerShell or Git Bash and run:",
        commands: [
          "git clone https://github.com/your-org/mycelios-chores.git",
          "cd mycelios-chores"
        ],
        notes: "Replace the URL with your actual Mycelios repo path once established."
      },
      {
        title: "Install Dependencies",
        description: "Install all required Node packages:",
        commands: ["npm install"],
        notes: "This reads package.json and installs everything automatically."
      },
      {
        title: "Configure Environment",
        description: "Create your local config file:",
        commands: [
          "copy .env.example .env",
          "notepad .env"
        ],
        notes: "Set PORT (default 3000), NODE_ENV=development, and any module-specific settings."
      },
      {
        title: "Start the Server",
        description: "Run the development server:",
        commands: ["npm run dev"],
        notes: "The app will be available at http://localhost:3000. Roommates on your WiFi can use http://YOUR_LOCAL_IP:3000"
      },
      {
        title: "Find Your Local IP",
        description: "To share with roommates on the same WiFi:",
        commands: ["ipconfig"],
        notes: "Look for 'IPv4 Address' under your active network adapter. Share that address with roommates."
      },
      {
        title: "(Optional) Run on Startup",
        description: "To keep the server running automatically using PM2:",
        commands: [
          "npm install -g pm2",
          "pm2 start npm --name mycelios-chores -- run dev",
          "pm2 startup",
          "pm2 save"
        ],
        notes: "PM2 will restart the server if it crashes and can start it automatically on login."
      }
    ]
  },
  mac: {
    id: "mac",
    label: "macOS",
    icon: "",
    color: "#a8dadc",
    steps: [
      {
        title: "Install Homebrew",
        description: "Homebrew is the standard package manager for macOS. Open Terminal and run:",
        commands: ['/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"'],
        notes: "You may be prompted to install Xcode Command Line Tools — accept it."
      },
      {
        title: "Install Node.js & Git",
        description: "Install both with Homebrew:",
        commands: [
          "brew install node",
          "brew install git"
        ],
        notes: "Git may already be installed on newer Macs. Running the command won't cause issues either way."
      },
      {
        title: "Clone the Chore Module",
        description: "In Terminal, navigate to where you want the project and clone it:",
        commands: [
          "cd ~/Projects  # or wherever you keep code",
          "git clone https://github.com/your-org/mycelios-chores.git",
          "cd mycelios-chores"
        ],
        notes: "Create the Projects folder first if it doesn't exist: mkdir ~/Projects"
      },
      {
        title: "Install Dependencies",
        description: "Install all required Node packages:",
        commands: ["npm install"],
        notes: ""
      },
      {
        title: "Configure Environment",
        description: "Create your local config file:",
        commands: [
          "cp .env.example .env",
          "nano .env"
        ],
        notes: "Set PORT=3000, NODE_ENV=development. Save with Ctrl+O, exit with Ctrl+X."
      },
      {
        title: "Start the Server",
        description: "Run the development server:",
        commands: ["npm run dev"],
        notes: "Access at http://localhost:3000. Roommates on WiFi use http://YOUR_LOCAL_IP:3000"
      },
      {
        title: "Find Your Local IP",
        description: "To find your IP for sharing with roommates:",
        commands: ["ipconfig getifaddr en0"],
        notes: "en0 is usually WiFi. If that returns nothing, try en1. Share that IP with roommates."
      },
      {
        title: "(Optional) Run on Startup with PM2",
        description: "Keep the server alive and auto-starting:",
        commands: [
          "npm install -g pm2",
          "pm2 start npm --name mycelios-chores -- run dev",
          "pm2 startup",
          "pm2 save"
        ],
        notes: "Follow the command PM2 prints after 'pm2 startup' — it needs to be run with sudo."
      }
    ]
  },
  linux: {
    id: "linux",
    label: "Linux",
    icon: "🐧",
    color: "#52b788",
    steps: [
      {
        title: "Update Package Manager",
        description: "Always update before installing new packages:",
        commands: ["sudo apt update && sudo apt upgrade -y"],
        notes: "This assumes Ubuntu/Debian. For Fedora/RHEL use: sudo dnf update -y"
      },
      {
        title: "Install Node.js",
        description: "Install via NodeSource for the latest LTS version:",
        commands: [
          "curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -",
          "sudo apt install -y nodejs"
        ],
        notes: "For Fedora: sudo dnf install nodejs. Verify with: node --version"
      },
      {
        title: "Install Git",
        description: "Git is likely already installed, but to be sure:",
        commands: ["sudo apt install -y git"],
        notes: ""
      },
      {
        title: "Clone the Chore Module",
        description: "Clone the repository:",
        commands: [
          "mkdir -p ~/projects && cd ~/projects",
          "git clone https://github.com/your-org/mycelios-chores.git",
          "cd mycelios-chores"
        ],
        notes: ""
      },
      {
        title: "Install Dependencies",
        commands: ["npm install"],
        description: "",
        notes: ""
      },
      {
        title: "Configure Environment",
        description: "Create and edit your local config:",
        commands: [
          "cp .env.example .env",
          "nano .env"
        ],
        notes: "Set PORT=3000, NODE_ENV=development. Save with Ctrl+O, exit with Ctrl+X."
      },
      {
        title: "Start the Server",
        commands: ["npm run dev"],
        description: "Run the development server:",
        notes: "Access at http://localhost:3000. Roommates on WiFi use http://YOUR_LOCAL_IP:3000"
      },
      {
        title: "Find Your Local IP",
        description: "To find your IP for sharing:",
        commands: ["hostname -I | awk '{print $1}'"],
        notes: "This prints your primary local IP. Share it with roommates."
      },
      {
        title: "(Optional) Run as a systemd Service",
        description: "For a production-grade always-on setup, register as a system service:",
        commands: [
          "npm install -g pm2",
          "pm2 start npm --name mycelios-chores -- run dev",
          "pm2 startup systemd",
          "pm2 save"
        ],
        notes: "Run the sudo command that pm2 startup prints. The server will now survive reboots."
      }
    ]
  },
  pi: {
    id: "pi",
    label: "Raspberry Pi",
    icon: "🫐",
    color: "#c77dff",
    steps: [
      {
        title: "Flash the OS",
        description: "Use Raspberry Pi Imager to write Raspberry Pi OS Lite (64-bit) to your SD card.",
        commands: [],
        links: [{ label: "raspberrypi.com/software", url: "https://www.raspberrypi.com/software/" }],
        notes: "In the Imager settings (gear icon), pre-configure WiFi credentials, enable SSH, and set a username/password. This avoids needing a monitor."
      },
      {
        title: "Connect via SSH",
        description: "Once booted, SSH in from your laptop:",
        commands: ["ssh pi@raspberrypi.local"],
        notes: "If .local doesn't resolve, find the Pi's IP from your router's device list. Default username is 'pi' unless you changed it in Imager."
      },
      {
        title: "Update the System",
        commands: ["sudo apt update && sudo apt upgrade -y"],
        description: "Always update first on a fresh Pi:",
        notes: "This may take a few minutes on first run."
      },
      {
        title: "Install Node.js",
        description: "Install the LTS version via NodeSource:",
        commands: [
          "curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -",
          "sudo apt install -y nodejs"
        ],
        notes: "Verify with: node --version && npm --version"
      },
      {
        title: "Install Git",
        commands: ["sudo apt install -y git"],
        description: "",
        notes: ""
      },
      {
        title: "Clone the Chore Module",
        commands: [
          "mkdir -p ~/projects && cd ~/projects",
          "git clone https://github.com/your-org/mycelios-chores.git",
          "cd mycelios-chores"
        ],
        description: "Clone and enter the project:",
        notes: ""
      },
      {
        title: "Install Dependencies",
        commands: ["npm install"],
        description: "",
        notes: "May be slower than on a laptop — the Pi has limited CPU. Give it a minute."
      },
      {
        title: "Configure Environment",
        commands: [
          "cp .env.example .env",
          "nano .env"
        ],
        description: "Set up local config:",
        notes: "Set PORT=3000, NODE_ENV=production for the Pi."
      },
      {
        title: "Run as a Persistent Service",
        description: "The Pi should run the server 24/7 and survive reboots:",
        commands: [
          "npm install -g pm2",
          "pm2 start npm --name mycelios-chores -- run start",
          "pm2 startup systemd",
          "pm2 save"
        ],
        notes: "Copy and run the sudo command that pm2 startup outputs. Your server now starts automatically on boot."
      },
      {
        title: "Find the Pi's IP",
        description: "Get the IP address roommates will use:",
        commands: ["hostname -I | awk '{print $1}'"],
        notes: "Consider assigning a static IP to the Pi in your router settings so the address never changes."
      }
    ]
  }
};

const MYCELIOS_COLORS = {
  bg: "#0a0e14",
  surface: "#111820",
  surfaceAlt: "#161e28",
  border: "#1e2d3d",
  text: "#c9d6e3",
  muted: "#4a6278",
  accent: "#39d353",
  accentDim: "#1a3d20",
};

export default function ServerSetupGuide() {
  const [selected, setSelected] = useState(null);
  const [completedSteps, setCompletedSteps] = useState({});
  const [copiedCmd, setCopiedCmd] = useState(null);

  const toggleStep = (stepIdx) => {
    const key = `${selected}-${stepIdx}`;
    setCompletedSteps(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const isStepDone = (stepIdx) => !!completedSteps[`${selected}-${stepIdx}`];

  const copyCommand = (cmd) => {
    navigator.clipboard.writeText(cmd);
    setCopiedCmd(cmd);
    setTimeout(() => setCopiedCmd(null), 1500);
  };

  const platform = selected ? platforms[selected] : null;
  const completedCount = platform
    ? platform.steps.filter((_, i) => isStepDone(i)).length
    : 0;

  return (
    <div style={{
      minHeight: "100vh",
      background: MYCELIOS_COLORS.bg,
      color: MYCELIOS_COLORS.text,
      fontFamily: "'Courier New', 'Lucida Console', monospace",
      padding: "0",
    }}>
      {/* Header */}
      <div style={{
        borderBottom: `1px solid ${MYCELIOS_COLORS.border}`,
        padding: "24px 32px 20px",
        background: MYCELIOS_COLORS.surface,
      }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
          <span style={{ color: MYCELIOS_COLORS.accent, fontSize: 13, letterSpacing: 3, textTransform: "uppercase" }}>
            MeaDAO / Mycelios
          </span>
          <span style={{ color: MYCELIOS_COLORS.muted, fontSize: 13 }}>›</span>
          <span style={{ color: MYCELIOS_COLORS.muted, fontSize: 13 }}>modules</span>
          <span style={{ color: MYCELIOS_COLORS.muted, fontSize: 13 }}>›</span>
          <span style={{ color: MYCELIOS_COLORS.text, fontSize: 13 }}>chore-manager</span>
          <span style={{ color: MYCELIOS_COLORS.muted, fontSize: 13 }}>›</span>
          <span style={{ color: MYCELIOS_COLORS.text, fontSize: 13 }}>server-setup</span>
        </div>
        <h1 style={{
          margin: "12px 0 4px",
          fontSize: 26,
          fontWeight: 700,
          color: "#e8f4fd",
          letterSpacing: -0.5,
        }}>
          Local Server Setup
        </h1>
        <p style={{ margin: 0, color: MYCELIOS_COLORS.muted, fontSize: 13, lineHeight: 1.6 }}>
          Self-hosted · No cloud dependency · LAN access for all spore members
        </p>
      </div>

      <div style={{ padding: "28px 32px", maxWidth: 820 }}>

        {/* Platform Selector */}
        <div style={{ marginBottom: 32 }}>
          <p style={{ color: MYCELIOS_COLORS.muted, fontSize: 12, letterSpacing: 2, textTransform: "uppercase", marginBottom: 14 }}>
            Select your server platform
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {Object.values(platforms).map(p => (
              <button
                key={p.id}
                onClick={() => setSelected(p.id)}
                style={{
                  background: selected === p.id ? MYCELIOS_COLORS.accentDim : MYCELIOS_COLORS.surface,
                  border: `1px solid ${selected === p.id ? MYCELIOS_COLORS.accent : MYCELIOS_COLORS.border}`,
                  color: selected === p.id ? MYCELIOS_COLORS.accent : MYCELIOS_COLORS.text,
                  borderRadius: 4,
                  padding: "10px 20px",
                  cursor: "pointer",
                  fontSize: 14,
                  fontFamily: "inherit",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  transition: "all 0.15s",
                  fontWeight: selected === p.id ? 700 : 400,
                }}
              >
                <span style={{ fontSize: 16 }}>{p.icon}</span>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Instructions */}
        {!platform && (
          <div style={{
            border: `1px dashed ${MYCELIOS_COLORS.border}`,
            borderRadius: 6,
            padding: "40px 32px",
            textAlign: "center",
            color: MYCELIOS_COLORS.muted,
          }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>⬡</div>
            <p style={{ margin: 0, fontSize: 14 }}>Choose a platform above to see setup instructions.</p>
          </div>
        )}

        {platform && (
          <div>
            {/* Progress bar */}
            <div style={{ marginBottom: 28 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: MYCELIOS_COLORS.muted, letterSpacing: 1, textTransform: "uppercase" }}>
                  Progress
                </span>
                <span style={{ fontSize: 12, color: MYCELIOS_COLORS.accent }}>
                  {completedCount} / {platform.steps.length} steps
                </span>
              </div>
              <div style={{
                height: 3,
                background: MYCELIOS_COLORS.border,
                borderRadius: 2,
                overflow: "hidden",
              }}>
                <div style={{
                  height: "100%",
                  width: `${(completedCount / platform.steps.length) * 100}%`,
                  background: MYCELIOS_COLORS.accent,
                  transition: "width 0.3s ease",
                  borderRadius: 2,
                }} />
              </div>
            </div>

            {/* Steps */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {platform.steps.map((step, idx) => {
                const done = isStepDone(idx);
                return (
                  <div
                    key={idx}
                    style={{
                      border: `1px solid ${done ? MYCELIOS_COLORS.accentDim : MYCELIOS_COLORS.border}`,
                      borderRadius: 6,
                      background: done ? "#0d1a10" : MYCELIOS_COLORS.surface,
                      overflow: "hidden",
                      transition: "all 0.2s",
                    }}
                  >
                    {/* Step header */}
                    <div
                      onClick={() => toggleStep(idx)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 14,
                        padding: "14px 18px",
                        cursor: "pointer",
                        userSelect: "none",
                      }}
                    >
                      {/* Checkbox */}
                      <div style={{
                        width: 20,
                        height: 20,
                        borderRadius: 3,
                        border: `1px solid ${done ? MYCELIOS_COLORS.accent : MYCELIOS_COLORS.border}`,
                        background: done ? MYCELIOS_COLORS.accent : "transparent",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        fontSize: 12,
                        color: MYCELIOS_COLORS.bg,
                        fontWeight: 700,
                        transition: "all 0.15s",
                      }}>
                        {done ? "✓" : ""}
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1 }}>
                        <span style={{
                          fontSize: 11,
                          color: MYCELIOS_COLORS.muted,
                          minWidth: 24,
                          fontWeight: 700,
                        }}>
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span style={{
                          fontSize: 14,
                          fontWeight: 600,
                          color: done ? MYCELIOS_COLORS.muted : "#e8f4fd",
                          textDecoration: done ? "line-through" : "none",
                        }}>
                          {step.title}
                        </span>
                      </div>
                    </div>

                    {/* Step body */}
                    {!done && (step.description || step.commands?.length > 0 || step.notes || step.links) && (
                      <div style={{
                        padding: "0 18px 16px 52px",
                        borderTop: `1px solid ${MYCELIOS_COLORS.border}`,
                        paddingTop: 14,
                      }}>
                        {step.description && (
                          <p style={{ margin: "0 0 12px", fontSize: 13, color: MYCELIOS_COLORS.muted, lineHeight: 1.6 }}>
                            {step.description}
                          </p>
                        )}

                        {step.links?.map((link, li) => (
                          <a
                            key={li}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              display: "inline-block",
                              marginBottom: 12,
                              color: platform.color,
                              fontSize: 13,
                              textDecoration: "none",
                              borderBottom: `1px solid ${platform.color}40`,
                            }}
                          >
                            ↗ {link.label}
                          </a>
                        ))}

                        {step.commands?.length > 0 && (
                          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 12 }}>
                            {step.commands.map((cmd, ci) => (
                              <div
                                key={ci}
                                style={{
                                  background: MYCELIOS_COLORS.bg,
                                  border: `1px solid ${MYCELIOS_COLORS.border}`,
                                  borderRadius: 4,
                                  padding: "8px 12px",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  gap: 12,
                                }}
                              >
                                <code style={{
                                  fontSize: 12,
                                  color: platform.color,
                                  flex: 1,
                                  wordBreak: "break-all",
                                }}>
                                  {cmd}
                                </code>
                                <button
                                  onClick={() => copyCommand(cmd)}
                                  style={{
                                    background: "transparent",
                                    border: "none",
                                    cursor: "pointer",
                                    color: copiedCmd === cmd ? MYCELIOS_COLORS.accent : MYCELIOS_COLORS.muted,
                                    fontSize: 12,
                                    padding: "2px 6px",
                                    fontFamily: "inherit",
                                    flexShrink: 0,
                                    transition: "color 0.2s",
                                  }}
                                >
                                  {copiedCmd === cmd ? "copied!" : "copy"}
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                        {step.notes && (
                          <div style={{
                            borderLeft: `2px solid ${MYCELIOS_COLORS.accentDim}`,
                            paddingLeft: 12,
                            fontSize: 12,
                            color: MYCELIOS_COLORS.muted,
                            lineHeight: 1.6,
                          }}>
                            {step.notes}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Completion message */}
            {completedCount === platform.steps.length && (
              <div style={{
                marginTop: 24,
                padding: "20px 24px",
                background: MYCELIOS_COLORS.accentDim,
                border: `1px solid ${MYCELIOS_COLORS.accent}`,
                borderRadius: 6,
                textAlign: "center",
              }}>
                <div style={{ fontSize: 20, marginBottom: 8 }}>⬡</div>
                <p style={{ margin: 0, color: MYCELIOS_COLORS.accent, fontSize: 14, fontWeight: 600 }}>
                  Server node initialized. Spore ready.
                </p>
                <p style={{ margin: "6px 0 0", color: MYCELIOS_COLORS.muted, fontSize: 12 }}>
                  Next: deploy the Chore Manager module and share your local IP with housemates.
                </p>
              </div>
            )}

            {/* Module note */}
            <div style={{
              marginTop: 24,
              padding: "14px 18px",
              background: MYCELIOS_COLORS.surfaceAlt,
              border: `1px solid ${MYCELIOS_COLORS.border}`,
              borderRadius: 6,
              fontSize: 12,
              color: MYCELIOS_COLORS.muted,
              lineHeight: 1.7,
            }}>
              <strong style={{ color: MYCELIOS_COLORS.text }}>Module architecture note:</strong>{" "}
              This chore module is designed as an independent spore — it exposes a standard MeaDAO module API
              and can run standalone or as part of a larger Mycelios node. Each spore maintains its own SQLite
              database and can federate with other nodes by consent only.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
