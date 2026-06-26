import React, { useState, useEffect, useRef } from 'react';
import { SpeedTestState, BOAT_TIERS, BottleMessage } from '../types';
import { COLORS, FONTS } from '../style/DesignTokens';
import { getBottles, addBottle, clearBottles, PIRATE_PHRASES, randomPhrase } from '../utils/bottleStorage';

interface UIOverlayProps {
  speedTestState: SpeedTestState;
  onStartTest: () => void;
  onResetTest: () => void;
  soundEngine?: { toggleMute: () => boolean; isAudioMuted: () => boolean } | null;
}

const UIOverlay: React.FC<UIOverlayProps> = ({ speedTestState, onStartTest, onResetTest, soundEngine }) => {
  const { phase, downloadSpeed, uploadSpeed, latency, jitter, packetLoss, progress, currentBoatTier } = speedTestState;
  const isTesting = phase === 'latency' || phase === 'download' || phase === 'upload';
  const isComplete = phase === 'complete';
  const [isMuted, setIsMuted] = useState(soundEngine?.isAudioMuted() ?? false);

  // Debounced display text — only changes when phase or tier stabilizes
  const [displayText, setDisplayText] = useState('');
  const [textStable, setTextStable] = useState(true);

  // Message in a bottle
  const [bottleText, setBottleText] = useState('');
  const [showTavern, setShowTavern] = useState(false);
  const [castMessage, setCastMessage] = useState('');
  const [bottles, setBottles] = useState<BottleMessage[]>([]);
  const bottleSubmitted = useRef(false);

  useEffect(() => {
    // When phase changes, text is unstable briefly
    setTextStable(false);
    const timer = setTimeout(() => {
      setTextStable(true);
      setDisplayText(getStatusText(phase, currentBoatTier));
    }, 300);
    return () => clearTimeout(timer);
  }, [phase]);

  // Update text when tier changes during download (with debounce)
  useEffect(() => {
    if (phase === 'download') {
      const timer = setTimeout(() => {
        setDisplayText(getStatusText(phase, currentBoatTier));
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [currentBoatTier, phase]);

  // Auto-save bottle when upload completes
  useEffect(() => {
    if (phase === 'complete' && !bottleSubmitted.current) {
      bottleSubmitted.current = true;
      const msg = bottleText || randomPhrase();
      addBottle({ message: msg, downloadSpeed, uploadSpeed, latency, jitter });
      setCastMessage(msg);
    }
    if (phase === 'idle') {
      bottleSubmitted.current = false;
      setBottleText('');
      setCastMessage('');
    }
  }, [phase]);

  const handleOpenTavern = () => {
    setBottles(getBottles());
    setShowTavern(true);
  };

  const handleClearBottles = () => {
    clearBottles();
    setBottles([]);
  };

  const handleSelectPhrase = (phrase: string) => {
    setBottleText(phrase);
  };

  const tierInfo = BOAT_TIERS[currentBoatTier] || BOAT_TIERS[0];

  const handleToggleMute = () => {
    if (soundEngine) {
      const muted = soundEngine.toggleMute();
      setIsMuted(muted);
    }
  };

  const handleStart = () => {
    setBottleText('');
    setCastMessage('');
    bottleSubmitted.current = false;
    soundEngine?.toggleMute();
    onStartTest();
  };

  return (
    <div className="ui-overlay" style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      zIndex: 10,
      pointerEvents: 'none',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '24px',
    }}>
      {/* Top Bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        pointerEvents: 'auto',
      }}>
        {/* Title */}
        <div style={{
          background: COLORS.paper,
          border: `2.5px solid ${COLORS.ink}`,
          borderRadius: '12px',
          padding: '12px 20px',
          boxShadow: '4px 5px 0px rgba(30,30,30,0.15)',
          transform: 'rotate(-1deg)',
        }}>
          <h1 style={{
            fontFamily: FONTS.headline,
            fontSize: '28px',
            fontWeight: 700,
            color: COLORS.ink,
            margin: 0,
            lineHeight: 1,
          }}>
            Packet Schooner
          </h1>
          <p style={{
            fontFamily: FONTS.body,
            fontSize: '14px',
            color: COLORS.inkLight,
            margin: '4px 0 0 0',
          }}>
            Internet Speed Voyage
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
          {/* Mute Button */}
          <button
            onClick={handleToggleMute}
            className="sketch-button"
            style={{
              background: COLORS.paper,
              border: `2.5px solid ${COLORS.ink}`,
              borderRadius: '50%',
              width: '44px',
              height: '44px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '3px 4px 0px rgba(30,30,30,0.15)',
              fontSize: '20px',
            }}
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? '🔇' : '🔊'}
          </button>

          {/* Compass / Speed Display */}
          <div style={{
            background: COLORS.paper,
            border: `2.5px solid ${COLORS.ink}`,
            borderRadius: '50%',
            width: '80px',
            height: '80px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '3px 4px 0px rgba(30,30,30,0.15)',
            position: 'relative',
          }}>
            <div style={{
              position: 'absolute',
              top: '4px',
              fontFamily: FONTS.body,
              fontSize: '10px',
              color: COLORS.inkLight,
            }}>N</div>
            <div style={{
              fontFamily: FONTS.headline,
              fontSize: '18px',
              fontWeight: 700,
              color: COLORS.ink,
            }}>
              {downloadSpeed > 0 ? `${downloadSpeed}` : '—'}
            </div>
            <div style={{
              position: 'absolute',
              bottom: '4px',
              fontFamily: FONTS.body,
              fontSize: '10px',
              color: COLORS.inkLight,
            }}>Mbps</div>
          </div>
        </div>
      </div>

      {/* Center - Start Button or Progress */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        pointerEvents: 'auto',
      }}>
        {!isTesting && !isComplete && (
          <button
            onClick={handleStart}
            className="sketch-button"
            style={{
              background: COLORS.coral,
              border: `2.5px solid ${COLORS.ink}`,
              borderRadius: '16px',
              padding: '16px 40px',
              fontFamily: FONTS.headline,
              fontSize: '24px',
              fontWeight: 700,
              color: COLORS.paper,
              cursor: 'pointer',
              boxShadow: '4px 6px 0px rgba(30,30,30,0.2)',
              transform: 'rotate(-0.5deg)',
              transition: 'transform 0.1s, box-shadow 0.1s',
            }}
            onMouseDown={(e) => {
              e.currentTarget.style.transform = 'rotate(-0.5deg) translate(2px, 3px)';
              e.currentTarget.style.boxShadow = '2px 3px 0px rgba(30,30,30,0.2)';
            }}
            onMouseUp={(e) => {
              e.currentTarget.style.transform = 'rotate(-0.5deg)';
              e.currentTarget.style.boxShadow = '4px 6px 0px rgba(30,30,30,0.2)';
            }}
          >
            ⚓ Set Sail!
          </button>
        )}

        {isTesting && (
          <div style={{
            background: COLORS.paper,
            border: `2.5px solid ${COLORS.ink}`,
            borderRadius: '16px',
            padding: '16px 32px',
            boxShadow: '4px 5px 0px rgba(30,30,30,0.15)',
            textAlign: 'center',
            minWidth: '260px',
          }}>
            <div style={{
              fontFamily: FONTS.headline,
              fontSize: '20px',
              color: COLORS.ink,
              opacity: textStable ? 1 : 0.5,
              transition: 'opacity 0.2s ease',
            }}>
              {displayText || 'Sailing...'}
            </div>

            {phase === 'upload' && (
              <>
                <div style={{ marginTop: '8px' }}>
                  <input
                    value={bottleText}
                    onChange={e => setBottleText(e.target.value)}
                    placeholder="Write a message for the bottle..."
                    maxLength={80}
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: '8px 12px',
                      fontFamily: FONTS.body,
                      fontSize: '14px',
                      color: COLORS.ink,
                      background: COLORS.paperDark,
                      border: `1.5px solid ${COLORS.inkLight}`,
                      borderRadius: '8px',
                      outline: 'none',
                    }}
                  />
                </div>
                <div style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '6px',
                  marginTop: '8px',
                  justifyContent: 'center',
                }}>
                  {PIRATE_PHRASES.slice(0, 6).map(phrase => (
                    <button
                      key={phrase}
                      onClick={() => handleSelectPhrase(phrase)}
                      style={{
                        fontFamily: FONTS.body,
                        fontSize: '12px',
                        color: bottleText === phrase ? COLORS.paper : COLORS.ink,
                        background: bottleText === phrase ? COLORS.coral : COLORS.paperDark,
                        border: `1.5px solid ${COLORS.ink}`,
                        borderRadius: '8px',
                        padding: '4px 10px',
                        cursor: 'pointer',
                      }}
                    >
                      {phrase.length > 20 ? phrase.slice(0, 20) + '...' : phrase}
                    </button>
                  ))}
                </div>
              </>
            )}

            <div style={{
              width: '200px',
              height: '8px',
              background: COLORS.paperDark,
              borderRadius: '4px',
              marginTop: phase === 'upload' ? '8px' : '16px',
              overflow: 'hidden',
              border: `1.5px solid ${COLORS.ink}`,
            }}>
              <div style={{
                width: `${progress * 100}%`,
                height: '100%',
                background: COLORS.coral,
                borderRadius: '4px',
                transition: 'width 0.2s ease-out',
              }} />
            </div>

            {phase === 'upload' && (
              <div style={{
                fontFamily: FONTS.body,
                fontSize: '12px',
                color: COLORS.inkLight,
                marginTop: '6px',
              }}>
                🌊 Your message will be cast when complete!
              </div>
            )}
          </div>
        )}

        {isComplete && (
          <div style={{
            background: COLORS.paper,
            border: `2.5px solid ${COLORS.ink}`,
            borderRadius: '20px',
            padding: '24px 32px',
            boxShadow: '4px 6px 0px rgba(30,30,30,0.15)',
            textAlign: 'center',
            maxWidth: '320px',
            transform: 'rotate(0.5deg)',
          }}>
            <div style={{
              fontFamily: FONTS.headline,
              fontSize: '28px',
              fontWeight: 700,
              color: COLORS.ink,
              marginBottom: '12px',
            }}>
              🏆 Voyage Complete!
            </div>

            <div style={{ display: 'grid', gap: '8px', textAlign: 'left' }}>
              <StatRow label="Download" value={`${downloadSpeed} Mbps`} icon="⬇️" />
              <StatRow label="Upload" value={`${uploadSpeed} Mbps`} icon="⬆️" />
              <StatRow label="Latency" value={`${latency} ms`} icon="⏱️" />
              <StatRow label="Jitter" value={`${jitter} ms`} icon="〰️" />
              {packetLoss > 0 && (
                <StatRow label="Packet Loss" value={`${packetLoss}%`} icon="📦" />
              )}
            </div>

            {castMessage && (
              <div style={{
                marginTop: '12px',
                padding: '8px 12px',
                background: COLORS.paperDark,
                borderRadius: '8px',
                border: `1.5px dashed ${COLORS.inkLight}`,
                fontFamily: FONTS.body,
                fontSize: '14px',
                color: COLORS.ink,
                fontStyle: 'italic',
              }}>
                🧊 "{castMessage}"
              </div>
            )}

            <button
              onClick={onResetTest}
              className="sketch-button"
              style={{
                marginTop: '12px',
                background: COLORS.mustard,
                border: `2.5px solid ${COLORS.ink}`,
                borderRadius: '12px',
                padding: '10px 28px',
                fontFamily: FONTS.headline,
                fontSize: '18px',
                fontWeight: 700,
                color: COLORS.ink,
                cursor: 'pointer',
                boxShadow: '3px 4px 0px rgba(30,30,30,0.2)',
              }}
            >
              🔄 Sail Again
            </button>
          </div>
        )}
      </div>

      {/* Bottom Bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'auto',
      }}>
        <div style={{
          background: COLORS.paper,
          border: `2px solid ${COLORS.ink}`,
          borderRadius: '12px',
          padding: '8px 16px',
          boxShadow: '3px 4px 0px rgba(30,30,30,0.1)',
          display: 'flex',
          gap: '16px',
          alignItems: 'center',
        }}>
          <div style={{
            fontFamily: FONTS.body,
            fontSize: '13px',
            color: COLORS.inkLight,
          }}>
            {tierInfo.name}
          </div>
          <div style={{
            width: '1px',
            height: '16px',
            background: COLORS.inkLight,
          }} />
          <div style={{
            fontFamily: FONTS.body,
            fontSize: '13px',
            color: COLORS.inkLight,
          }}>
            {latency < 10 ? 'Glass Sea' : latency < 30 ? 'Gentle Breeze' : latency < 60 ? 'Rolling Swells' : latency < 100 ? 'Choppy Waters' : 'Storm'}
          </div>
          <div style={{
            width: '1px',
            height: '16px',
            background: COLORS.inkLight,
          }} />
          <button
            onClick={handleOpenTavern}
            style={{
              fontFamily: FONTS.body,
              fontSize: '13px',
              color: COLORS.ink,
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: 0,
            }}
          >
            🧭 Tavern
          </button>
        </div>
      </div>

      {/* Tavern Modal */}
      {showTavern && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'auto',
        }}>
          <div
            onClick={() => setShowTavern(false)}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              background: 'rgba(30,30,30,0.5)',
            }}
          />
          <div style={{
            position: 'relative',
            background: COLORS.paper,
            border: `2.5px solid ${COLORS.ink}`,
            borderRadius: '20px',
            padding: '24px',
            boxShadow: '6px 8px 0px rgba(30,30,30,0.2)',
            maxWidth: '420px',
            width: '90%',
            maxHeight: '70vh',
            display: 'flex',
            flexDirection: 'column',
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '12px',
            }}>
              <div style={{
                fontFamily: FONTS.headline,
                fontSize: '22px',
                fontWeight: 700,
                color: COLORS.ink,
              }}>
                🧭 The Drunken Tavern
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={handleClearBottles}
                  style={{
                    fontFamily: FONTS.body,
                    fontSize: '12px',
                    color: COLORS.inkLight,
                    background: COLORS.paperDark,
                    border: `1px solid ${COLORS.inkLight}`,
                    borderRadius: '6px',
                    padding: '4px 8px',
                    cursor: 'pointer',
                  }}
                >
                  🗑️
                </button>
                <button
                  onClick={() => setShowTavern(false)}
                  style={{
                    fontFamily: FONTS.body,
                    fontSize: '16px',
                    color: COLORS.ink,
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '4px 8px',
                  }}
                >
                  ✕
                </button>
              </div>
            </div>

            <div style={{
              overflowY: 'auto',
              flex: 1,
            }}>
              {bottles.length === 0 ? (
                <div style={{
                  fontFamily: FONTS.body,
                  fontSize: '14px',
                  color: COLORS.inkLight,
                  textAlign: 'center',
                  padding: '24px',
                }}>
                  No bottles have washed ashore yet...
                  <br />
                  Run a speed test to cast one! 🌊
                </div>
              ) : (
                bottles.map(b => (
                  <div key={b.id} style={{
                    padding: '10px 12px',
                    borderBottom: `1px dashed ${COLORS.paperDark}`,
                  }}>
                    <div style={{
                      fontFamily: FONTS.body,
                      fontSize: '14px',
                      color: COLORS.ink,
                      fontStyle: 'italic',
                      marginBottom: '4px',
                    }}>
                      🧊 "{b.message}"
                    </div>
                    <div style={{
                      fontFamily: FONTS.body,
                      fontSize: '11px',
                      color: COLORS.inkLight,
                      display: 'flex',
                      gap: '8px',
                      flexWrap: 'wrap',
                    }}>
                      <span>⬇️ {b.downloadSpeed} Mbps</span>
                      <span>⬆️ {b.uploadSpeed} Mbps</span>
                      <span>⏱️ {b.latency}ms</span>
                      <span>〰️ {b.jitter}ms</span>
                      <span>{timeAgo(b.timestamp)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function timeAgo(timestamp: number): string {
  const sec = Math.floor((Date.now() - timestamp) / 1000);
  if (sec < 60) return 'just now';
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const days = Math.floor(hr / 24);
  return `${days}d ago`;
}

// Stable text mapping — no rapid flipping
function getStatusText(phase: string, tier: number): string {
  if (phase === 'latency') return 'Checking the waters...';
  if (phase === 'upload') return 'Sending message in bottle...';
  if (phase === 'complete') return 'Voyage complete!';
  if (phase === 'idle') return 'Waiting for the wind...';

  if (tier === 0) return 'Rowing along...';
  if (tier === 1) return 'Catching wind!';
  if (tier === 2) return 'Smooth sailing!';
  if (tier === 3) return 'Flying!';
  if (tier === 4) return 'Warp speed!';
  return 'Sailing...';
}

const StatRow: React.FC<{ label: string; value: string; icon: string }> = ({ label, value, icon }) => (
  <div style={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '4px 0',
    borderBottom: `1px dashed ${COLORS.paperDark}`,
  }}>
    <span style={{
      fontFamily: FONTS.body,
      fontSize: '15px',
      color: COLORS.inkLight,
    }}>
      {icon} {label}
    </span>
    <span style={{
      fontFamily: FONTS.headline,
      fontSize: '18px',
      fontWeight: 700,
      color: COLORS.ink,
    }}>
      {value}
    </span>
  </div>
);

export default UIOverlay;
