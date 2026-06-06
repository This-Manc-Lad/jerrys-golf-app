import {
  CalendarDays,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Download,
  Edit3,
  Flag,
  History,
  MapPin,
  Medal,
  Plus,
  RotateCcw,
  Save,
  Settings,
  Sparkles,
  Smartphone,
  Trash2,
  TrendingUp,
  Trophy,
  Users,
  type LucideIcon,
} from 'lucide-react'
import {
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react'
import {
  allPrizes,
  golfBoobyPrizes,
  golfPrizes,
  initialPlayers,
  logoPath,
  mascots,
  playerColours,
  type Player,
  type Prize,
} from './data'

type Tab = 'scorecard' | 'players' | 'prizes' | 'history' | 'settings'
type Scores = Record<string, number[]>
type PrizeSelections = Record<string, string>

type PlayerSnapshot = Player & {
  mascotName: string
  mascotImage: string
}

type Round = {
  id: string
  courseName: string
  date: string
  scores: Scores
  players: PlayerSnapshot[]
  prizeAssignments: PrizeSelections
  createdAt: string
  updatedAt: string
}

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

const holes = Array.from({ length: 18 }, (_, index) => index + 1)
const autoOption = '__auto__'
const storagePrefix = 'jerrys-golf-app'

const makeId = (prefix: string) => {
  const random =
    typeof globalThis.crypto?.randomUUID === 'function'
      ? globalThis.crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`

  return `${prefix}-${random}`
}

const todayInput = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const mascotById = Object.fromEntries(mascots.map((mascot) => [mascot.id, mascot]))

const useStoredState = <T,>(key: string, initialValue: T) => {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key)
      return stored ? (JSON.parse(stored) as T) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue] as const
}

const blankScores = (players: Player[]) =>
  Object.fromEntries(players.map((player) => [player.id, Array(18).fill(0)])) as Scores

const normaliseScores = (players: Player[], scores: Scores) =>
  Object.fromEntries(
    players.map((player) => {
      const playerScores = scores[player.id] ?? []
      return [
        player.id,
        holes.map((_, index) => {
          const value = Number(playerScores[index] ?? 0)
          return Number.isFinite(value) && value > 0 ? value : 0
        }),
      ]
    }),
  ) as Scores

const totalFor = (scores: number[] = []) =>
  scores.reduce((total, score) => total + (score > 0 ? score : 0), 0)

const holesPlayedFor = (scores: number[] = []) =>
  scores.filter((score) => Number(score) > 0).length

const playerStyle = (colour: string) =>
  ({ '--player-colour': colour } as CSSProperties)

const formatDate = (date: string) =>
  new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${date}T12:00:00`))

const mondayFor = (date: string) => {
  const weekStart = new Date(`${date}T12:00:00`)
  const day = weekStart.getDay()
  const diff = day === 0 ? -6 : 1 - day
  weekStart.setDate(weekStart.getDate() + diff)
  return weekStart.toISOString().slice(0, 10)
}

const formatWeek = (date: string) => `Week of ${formatDate(mondayFor(date))}`

const getRoundWinner = (round: Round) => {
  const ranked = round.players
    .map((player) => ({
      player,
      total: totalFor(round.scores[player.id]),
      played: holesPlayedFor(round.scores[player.id]),
    }))
    .filter((entry) => entry.played > 0)
    .sort((a, b) => a.total - b.total)

  return ranked[0]
}

const App = () => {
  const [activeTab, setActiveTab] = useState<Tab>('scorecard')
  const [showSplash, setShowSplash] = useState(true)
  const [players, setPlayers] = useStoredState<Player[]>(
    `${storagePrefix}.players`,
    initialPlayers,
  )
  const [rounds, setRounds] = useStoredState<Round[]>(`${storagePrefix}.rounds`, [])
  const [courseName, setCourseName] = useStoredState(
    `${storagePrefix}.courseName`,
    '',
  )
  const [roundDate, setRoundDate] = useStoredState(
    `${storagePrefix}.roundDate`,
    todayInput(),
  )
  const [scores, setScores] = useStoredState<Scores>(
    `${storagePrefix}.scores`,
    blankScores(players),
  )
  const [prizeSelections, setPrizeSelections] = useStoredState<PrizeSelections>(
    `${storagePrefix}.prizeSelections`,
    {},
  )
  const [editingRoundId, setEditingRoundId] = useStoredState<string | null>(
    `${storagePrefix}.editingRoundId`,
    null,
  )
  const [newPlayer, setNewPlayer] = useState({
    name: '',
    colour: playerColours[players.length % playerColours.length],
    mascotId: mascots[players.length % mascots.length].id,
  })
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null)
  const [installMessage, setInstallMessage] = useState('')
  const [saveMessage, setSaveMessage] = useState('')

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 1450)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    setScores((current) => normaliseScores(players, current))
  }, [players, setScores])

  useEffect(() => {
    const handlePrompt = (event: Event) => {
      event.preventDefault()
      setInstallPrompt(event as InstallPromptEvent)
      setInstallMessage('')
    }

    window.addEventListener('beforeinstallprompt', handlePrompt)
    return () => window.removeEventListener('beforeinstallprompt', handlePrompt)
  }, [])

  const rankedPlayers = useMemo(
    () =>
      players
        .map((player) => ({
          player,
          total: totalFor(scores[player.id]),
          played: holesPlayedFor(scores[player.id]),
          finalHole: scores[player.id]?.[17] ?? 0,
        }))
        .sort((a, b) => {
          if (a.played === 0 && b.played > 0) return 1
          if (b.played === 0 && a.played > 0) return -1
          return a.total - b.total
        }),
    [players, scores],
  )

  const courseReady = courseName.trim().length > 0
  const anyScores = rankedPlayers.some((entry) => entry.played > 0)
  const leader = rankedPlayers.find((entry) => entry.played > 0)
  const totalHolesPlayed = rankedPlayers.reduce((total, entry) => total + entry.played, 0)

  const updateScore = (playerId: string, holeIndex: number, value: string) => {
    const nextScore = value === '' ? 0 : Math.min(20, Math.max(0, Number(value)))
    setScores((current) => ({
      ...current,
      [playerId]: (current[playerId] ?? Array(18).fill(0)).map((score, index) =>
        index === holeIndex ? nextScore : score,
      ),
    }))
  }

  const buildSnapshots = (roundPlayers: Player[]): PlayerSnapshot[] =>
    roundPlayers.map((player) => {
      const mascot = mascotById[player.mascotId] ?? mascots[0]
      return {
        ...player,
        mascotName: mascot.name,
        mascotImage: mascot.image,
      }
    })

  const previousTotalForPlayer = (playerId: string) => {
    const previousRounds = rounds
      .filter((round) => round.id !== editingRoundId)
      .filter((round) => round.players.some((player) => player.id === playerId))
      .filter((round) => round.date <= roundDate)
      .sort((a, b) => {
        const dateOrder = b.date.localeCompare(a.date)
        return dateOrder || b.updatedAt.localeCompare(a.updatedAt)
      })

    const previous = previousRounds[0]
    return previous ? totalFor(previous.scores[playerId]) : null
  }

  const autoWinnerForPrize = (prizeId: string) => {
    const entries = rankedPlayers.filter((entry) => entry.played > 0)
    if (entries.length === 0) return ''

    if (prizeId === 'golden-tee' || prizeId === 'jerry-jacket') {
      return entries[0].player.id
    }

    if (prizeId === 'clutch-player') {
      const finalHoleEntries = entries
        .filter((entry) => entry.finalHole > 0)
        .sort((a, b) => a.finalHole - b.finalHole)
      return finalHoleEntries[0]?.player.id ?? ''
    }

    if (prizeId === 'wooden-spoon' || prizeId === 'taxi-home') {
      return [...entries].sort((a, b) => b.total - a.total)[0].player.id
    }

    if (prizeId === 'most-improved') {
      const improved = entries
        .map((entry) => {
          const previousTotal = previousTotalForPlayer(entry.player.id)
          return {
            playerId: entry.player.id,
            improvement:
              previousTotal && previousTotal > 0 ? previousTotal - entry.total : 0,
          }
        })
        .filter((entry) => entry.improvement > 0)
        .sort((a, b) => b.improvement - a.improvement)

      return improved[0]?.playerId ?? ''
    }

    return ''
  }

  const selectedWinnerForPrize = (prize: Prize) => {
    const selection = prizeSelections[prize.id]
    if (selection === undefined) return autoWinnerForPrize(prize.id)
    return selection
  }

  const resolvedPrizeAssignments = () =>
    Object.fromEntries(
      allPrizes.map((prize) => [prize.id, selectedWinnerForPrize(prize)]),
    ) as PrizeSelections

  const saveRound = () => {
    if (!courseReady || !anyScores) {
      setSaveMessage('Add a course name and at least one score.')
      return
    }

    const now = new Date().toISOString()
    const savedRound: Round = {
      id: editingRoundId ?? makeId('round'),
      courseName: courseName.trim(),
      date: roundDate,
      scores: normaliseScores(players, scores),
      players: buildSnapshots(players),
      prizeAssignments: resolvedPrizeAssignments(),
      createdAt: rounds.find((round) => round.id === editingRoundId)?.createdAt ?? now,
      updatedAt: now,
    }

    setRounds((current) => {
      const withoutCurrent = current.filter((round) => round.id !== savedRound.id)
      return [savedRound, ...withoutCurrent].sort((a, b) => {
        const dateOrder = b.date.localeCompare(a.date)
        return dateOrder || b.updatedAt.localeCompare(a.updatedAt)
      })
    })
    setEditingRoundId(savedRound.id)
    setSaveMessage('Round saved.')
  }

  const startFreshRound = () => {
    setEditingRoundId(null)
    setCourseName('')
    setRoundDate(todayInput())
    setScores(blankScores(players))
    setPrizeSelections({})
    setSaveMessage('')
    setActiveTab('scorecard')
  }

  const editRound = (round: Round) => {
    setPlayers((current) => {
      const currentIds = new Set(current.map((player) => player.id))
      const missing = round.players
        .filter((player) => !currentIds.has(player.id))
        .map(({ id, name, colour, mascotId }) => ({ id, name, colour, mascotId }))
      return [...current, ...missing]
    })
    setEditingRoundId(round.id)
    setCourseName(round.courseName)
    setRoundDate(round.date)
    setScores(round.scores)
    setPrizeSelections(round.prizeAssignments)
    setSaveMessage('Round loaded.')
    setActiveTab('scorecard')
  }

  const deleteRound = (roundId: string) => {
    if (!confirm('Delete this round?')) return
    setRounds((current) => current.filter((round) => round.id !== roundId))
    if (editingRoundId === roundId) startFreshRound()
  }

  const addPlayer = () => {
    if (players.length >= mascots.length) return

    const fallbackNumber = players.length + 1
    const player: Player = {
      id: makeId('player'),
      name: newPlayer.name.trim() || `Player ${fallbackNumber}`,
      colour: newPlayer.colour,
      mascotId: newPlayer.mascotId,
    }

    setPlayers((current) => [...current, player])
    setScores((current) => ({ ...current, [player.id]: Array(18).fill(0) }))
    setNewPlayer({
      name: '',
      colour: playerColours[(players.length + 1) % playerColours.length],
      mascotId: mascots[(players.length + 1) % mascots.length].id,
    })
  }

  const updatePlayer = (playerId: string, patch: Partial<Player>) => {
    setPlayers((current) =>
      current.map((player) =>
        player.id === playerId ? { ...player, ...patch } : player,
      ),
    )
  }

  const removePlayer = (playerId: string) => {
    if (players.length <= 1) return
    if (!confirm('Remove this player?')) return
    setPlayers((current) => current.filter((player) => player.id !== playerId))
  }

  const movePlayer = (playerId: string, direction: -1 | 1) => {
    setPlayers((current) => {
      const index = current.findIndex((player) => player.id === playerId)
      const nextIndex = index + direction
      if (index < 0 || nextIndex < 0 || nextIndex >= current.length) return current
      const next = [...current]
      ;[next[index], next[nextIndex]] = [next[nextIndex], next[index]]
      return next
    })
  }

  const setPrizeSelection = (prizeId: string, value: string) => {
    setPrizeSelections((current) => {
      const next = { ...current }
      if (value === autoOption) {
        delete next[prizeId]
      } else {
        next[prizeId] = value
      }
      return next
    })
  }

  const saveToPhoneDesktop = async () => {
    if (!installPrompt) {
      setInstallMessage('Use Add to Home Screen from the browser menu.')
      return
    }

    await installPrompt.prompt()
    const choice = await installPrompt.userChoice
    setInstallMessage(
      choice.outcome === 'accepted' ? 'Saved to phone desktop.' : 'Not saved yet.',
    )
    setInstallPrompt(null)
  }

  const exportData = () => {
    const blob = new Blob([JSON.stringify({ players, rounds }, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `jerrys-golf-app-${todayInput()}.json`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const resetSavedScores = () => {
    if (!confirm('Clear saved rounds and current scores?')) return
    setRounds([])
    startFreshRound()
  }

  const historyGroups = useMemo(() => {
    const groups = new Map<string, Round[]>()
    rounds.forEach((round) => {
      const key = mondayFor(round.date)
      groups.set(key, [...(groups.get(key) ?? []), round])
    })

    return [...groups.entries()]
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([week, weekRounds]) => ({
        week,
        label: formatWeek(week),
        rounds: weekRounds.sort((a, b) => b.date.localeCompare(a.date)),
      }))
  }, [rounds])

  const tabItems: Array<{ id: Tab; label: string; icon: LucideIcon }> = [
    { id: 'scorecard', label: 'Scorecard', icon: ClipboardList },
    { id: 'players', label: 'Players', icon: Users },
    { id: 'prizes', label: 'Prizes', icon: Trophy },
    { id: 'history', label: 'History', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings },
  ]

  return (
    <div className="app-shell">
      <div className={`splash-screen ${showSplash ? '' : 'splash-screen--hidden'}`}>
        <div className="splash-badge">
          <img src={logoPath} alt="" />
          <span>Loading the first tee</span>
        </div>
      </div>

      <header className="app-header">
        <div className="brand-lockup">
          <img src={logoPath} alt="Jerry's Golf App" />
        </div>
        <div className="round-strip">
          <label className="field field-course">
            <span>
              <MapPin size={17} aria-hidden="true" />
              Course
            </span>
            <input
              value={courseName}
              onChange={(event) => setCourseName(event.target.value)}
              placeholder="Course name"
            />
          </label>
          <label className="field">
            <span>
              <CalendarDays size={17} aria-hidden="true" />
              Date
            </span>
            <input
              type="date"
              value={roundDate}
              onChange={(event) => setRoundDate(event.target.value)}
            />
          </label>
        </div>
      </header>

      <main className="tab-panel">
        {activeTab === 'scorecard' && (
          <ScorecardTab
            anyScores={anyScores}
            courseReady={courseReady}
            editingRoundId={editingRoundId}
            leaderName={leader?.player.name}
            roundDate={roundDate}
            roundsCount={rounds.length}
            courseName={courseName}
            totalHolesPlayed={totalHolesPlayed}
            players={players}
            rankedPlayers={rankedPlayers}
            saveMessage={saveMessage}
            saveRound={saveRound}
            scores={scores}
            startFreshRound={startFreshRound}
            updateScore={updateScore}
          />
        )}

        {activeTab === 'players' && (
          <PlayersTab
            addPlayer={addPlayer}
            movePlayer={movePlayer}
            newPlayer={newPlayer}
            players={players}
            removePlayer={removePlayer}
            setNewPlayer={setNewPlayer}
            updatePlayer={updatePlayer}
          />
        )}

        {activeTab === 'prizes' && (
          <PrizesTab
            players={players}
            prizeSelections={prizeSelections}
            selectedWinnerForPrize={selectedWinnerForPrize}
            setPrizeSelection={setPrizeSelection}
          />
        )}

        {activeTab === 'history' && (
          <HistoryTab
            deleteRound={deleteRound}
            editRound={editRound}
            historyGroups={historyGroups}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsTab
            exportData={exportData}
            installMessage={installMessage}
            roundsCount={rounds.length}
            resetSavedScores={resetSavedScores}
            saveToPhoneDesktop={saveToPhoneDesktop}
          />
        )}
      </main>

      <nav className="tab-bar" aria-label="Jerry's Golf App tabs">
        {tabItems.map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.id}
              type="button"
              className={activeTab === item.id ? 'active' : ''}
              onClick={() => setActiveTab(item.id)}
            >
              <Icon size={21} aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>
    </div>
  )
}

type ScorecardTabProps = {
  anyScores: boolean
  courseName: string
  courseReady: boolean
  editingRoundId: string | null
  leaderName?: string
  players: Player[]
  rankedPlayers: Array<{
    player: Player
    total: number
    played: number
    finalHole: number
  }>
  roundDate: string
  roundsCount: number
  saveMessage: string
  saveRound: () => void
  scores: Scores
  startFreshRound: () => void
  totalHolesPlayed: number
  updateScore: (playerId: string, holeIndex: number, value: string) => void
}

const ScorecardTab = ({
  anyScores,
  courseName,
  courseReady,
  editingRoundId,
  leaderName,
  players,
  rankedPlayers,
  roundDate,
  roundsCount,
  saveMessage,
  saveRound,
  scores,
  startFreshRound,
  totalHolesPlayed,
  updateScore,
}: ScorecardTabProps) => (
  <section className="screen scorecard-screen">
    <div className="dashboard-hero">
      <div className="dashboard-copy">
        <span className="eyebrow">
          <Flag size={17} aria-hidden="true" />
          Main dashboard
        </span>
        <h1>{courseName.trim() || "Today's round"}</h1>
        <p>
          {leaderName
            ? `${leaderName} is out in front. Keep the card moving.`
            : 'Set the course, enter scores, and let the prizes sort themselves out.'}
        </p>
      </div>
      <div className="dashboard-feature">
        <Sparkles size={18} aria-hidden="true" />
        <span>{formatDate(roundDate)}</span>
      </div>
      <div className="dashboard-metrics" aria-label="Round summary">
        <div className="metric-tile">
          <Users size={20} aria-hidden="true" />
          <strong>{players.length}</strong>
          <span>Players</span>
        </div>
        <div className="metric-tile">
          <ClipboardList size={20} aria-hidden="true" />
          <strong>{totalHolesPlayed}</strong>
          <span>Scores in</span>
        </div>
        <div className="metric-tile">
          <History size={20} aria-hidden="true" />
          <strong>{roundsCount}</strong>
          <span>Saved rounds</span>
        </div>
        <div className="metric-tile">
          <TrendingUp size={20} aria-hidden="true" />
          <strong>{leaderName ? rankedPlayers[0].total : '-'}</strong>
          <span>Leader total</span>
        </div>
      </div>
    </div>

    <div className="score-actions">
      <div className="leader-pill">
        <Trophy size={20} aria-hidden="true" />
        <span>{leaderName ? `${leaderName} leads` : 'Ready for scores'}</span>
      </div>
      <div className="action-row">
        <button
          className="icon-button primary"
          type="button"
          onClick={saveRound}
          disabled={!courseReady || !anyScores}
          title="Save round"
        >
          <Save size={19} aria-hidden="true" />
          <span>{editingRoundId ? 'Update' : 'Save'}</span>
        </button>
        <button
          className="icon-button"
          type="button"
          onClick={startFreshRound}
          title="New round"
        >
          <RotateCcw size={18} aria-hidden="true" />
          <span>New</span>
        </button>
      </div>
    </div>

    {saveMessage && <div className="status-line">{saveMessage}</div>}

    <div className="leaderboard">
      {rankedPlayers.map((entry, index) => {
        const mascot = mascotById[entry.player.mascotId] ?? mascots[0]
        return (
          <article
            key={entry.player.id}
            className="leader-card"
            style={playerStyle(entry.player.colour)}
          >
            <span className="rank">{entry.played > 0 ? index + 1 : '-'}</span>
            <img src={mascot.image} alt="" />
            <div>
              <strong>{entry.player.name}</strong>
              <small>{entry.played}/18 holes</small>
            </div>
            <b>{entry.played > 0 ? entry.total : '-'}</b>
          </article>
        )
      })}
    </div>

    <div className="score-table-wrap" aria-label="Hole-by-hole scorecard">
      <table className="score-table">
        <thead>
          <tr>
            <th>Hole</th>
            {players.map((player) => (
              <th key={player.id} style={playerStyle(player.colour)}>
                <span>{player.name}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {holes.map((hole, holeIndex) => (
            <tr key={hole}>
              <th>{hole}</th>
              {players.map((player) => (
                <td key={player.id}>
                  <input
                    aria-label={`${player.name} hole ${hole}`}
                    inputMode="numeric"
                    min="1"
                    max="20"
                    pattern="[0-9]*"
                    type="number"
                    value={scores[player.id]?.[holeIndex] || ''}
                    onChange={(event) =>
                      updateScore(player.id, holeIndex, event.target.value)
                    }
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th>Total</th>
            {players.map((player) => (
              <td key={player.id}>{totalFor(scores[player.id]) || '-'}</td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  </section>
)

type PlayersTabProps = {
  addPlayer: () => void
  movePlayer: (playerId: string, direction: -1 | 1) => void
  newPlayer: Pick<Player, 'name' | 'colour' | 'mascotId'>
  players: Player[]
  removePlayer: (playerId: string) => void
  setNewPlayer: Dispatch<SetStateAction<Pick<Player, 'name' | 'colour' | 'mascotId'>>>
  updatePlayer: (playerId: string, patch: Partial<Player>) => void
}

const PlayersTab = ({
  addPlayer,
  movePlayer,
  newPlayer,
  players,
  removePlayer,
  setNewPlayer,
  updatePlayer,
}: PlayersTabProps) => (
  <section className="screen">
    <div className="section-heading">
      <h1>Players</h1>
      <span>{players.length}/10</span>
    </div>

    <div className="add-player-band">
      <input
        value={newPlayer.name}
        onChange={(event) =>
          setNewPlayer((current) => ({ ...current, name: event.target.value }))
        }
        placeholder={`Player ${players.length + 1}`}
      />
      <select
        value={newPlayer.mascotId}
        onChange={(event) =>
          setNewPlayer((current) => ({ ...current, mascotId: event.target.value }))
        }
      >
        {mascots.map((mascot) => (
          <option key={mascot.id} value={mascot.id}>
            {mascot.name}
          </option>
        ))}
      </select>
      <div className="colour-swatches" aria-label="New player colour">
        {playerColours.map((colour) => (
          <button
            key={colour}
            type="button"
            className={newPlayer.colour === colour ? 'selected' : ''}
            style={{ background: colour }}
            onClick={() => setNewPlayer((current) => ({ ...current, colour }))}
            title={colour}
          />
        ))}
      </div>
      <button
        className="icon-button primary"
        type="button"
        onClick={addPlayer}
        disabled={players.length >= mascots.length}
      >
        <Plus size={18} aria-hidden="true" />
        <span>Add</span>
      </button>
    </div>

    <div className="player-grid">
      {players.map((player, index) => {
        const mascot = mascotById[player.mascotId] ?? mascots[0]
        return (
          <article
            key={player.id}
            className="player-card"
            style={playerStyle(player.colour)}
          >
            <div className="player-card-art">
              <img src={mascot.image} alt={mascot.name} />
            </div>
            <div className="player-card-body">
              <input
                value={player.name}
                onChange={(event) =>
                  updatePlayer(player.id, { name: event.target.value })
                }
                aria-label="Player name"
              />
              <select
                value={player.mascotId}
                onChange={(event) =>
                  updatePlayer(player.id, { mascotId: event.target.value })
                }
                aria-label="Mascot"
              >
                {mascots.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
              <div className="colour-swatches" aria-label={`${player.name} colour`}>
                {playerColours.map((colour) => (
                  <button
                    key={colour}
                    type="button"
                    className={player.colour === colour ? 'selected' : ''}
                    style={{ background: colour }}
                    onClick={() => updatePlayer(player.id, { colour })}
                    title={colour}
                  />
                ))}
              </div>
              <div className="mini-actions">
                <button
                  type="button"
                  onClick={() => movePlayer(player.id, -1)}
                  disabled={index === 0}
                  title="Move up"
                >
                  <ChevronUp size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => movePlayer(player.id, 1)}
                  disabled={index === players.length - 1}
                  title="Move down"
                >
                  <ChevronDown size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => removePlayer(player.id)}
                  disabled={players.length <= 1}
                  title="Remove player"
                >
                  <Trash2 size={18} aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>
        )
      })}
    </div>
  </section>
)

type PrizesTabProps = {
  players: Player[]
  prizeSelections: PrizeSelections
  selectedWinnerForPrize: (prize: Prize) => string
  setPrizeSelection: (prizeId: string, value: string) => void
}

const PrizesTab = ({
  players,
  prizeSelections,
  selectedWinnerForPrize,
  setPrizeSelection,
}: PrizesTabProps) => (
  <section className="screen prizes-screen">
    <PrizeSection
      className="prize-grid"
      players={players}
      prizeSelections={prizeSelections}
      prizes={golfPrizes}
      selectedWinnerForPrize={selectedWinnerForPrize}
      setPrizeSelection={setPrizeSelection}
      title="Prizes"
      titleIcon={<Trophy size={25} aria-hidden="true" />}
    />
    <PrizeSection
      className="booby-grid"
      players={players}
      prizeSelections={prizeSelections}
      prizes={golfBoobyPrizes}
      selectedWinnerForPrize={selectedWinnerForPrize}
      setPrizeSelection={setPrizeSelection}
      title="Booby Prizes"
      titleIcon={<Medal size={25} aria-hidden="true" />}
    />
  </section>
)

type PrizeSectionProps = PrizesTabProps & {
  className: string
  prizes: Prize[]
  title: string
  titleIcon: ReactNode
}

const PrizeSection = ({
  className,
  players,
  prizeSelections,
  prizes,
  selectedWinnerForPrize,
  setPrizeSelection,
  title,
  titleIcon,
}: PrizeSectionProps) => (
  <div className="prize-section">
    <div className="section-heading prize-heading">
      <h1>
        {titleIcon}
        {title}
      </h1>
    </div>
    <div className={`prize-board ${className}`}>
      {prizes.map((prize) => {
        const selected = prizeSelections[prize.id] ?? autoOption
        const winnerId = selectedWinnerForPrize(prize)
        const winner = players.find((player) => player.id === winnerId)
        return (
          <article key={prize.id} className="prize-card">
            <div className="prize-emoji">{prize.emoji}</div>
            <h2>{prize.title}</h2>
            <p>{prize.awardedFor}</p>
            <small>{prize.description}</small>
            <select
              value={selected}
              onChange={(event) => setPrizeSelection(prize.id, event.target.value)}
              aria-label={`${prize.title} winner`}
            >
              <option value={autoOption}>Auto</option>
              <option value="">Not awarded</option>
              {players.map((player) => (
                <option key={player.id} value={player.id}>
                  {player.name}
                </option>
              ))}
            </select>
            <strong>{winner ? winner.name : 'Open'}</strong>
          </article>
        )
      })}
    </div>
  </div>
)

type HistoryTabProps = {
  deleteRound: (roundId: string) => void
  editRound: (round: Round) => void
  historyGroups: Array<{ week: string; label: string; rounds: Round[] }>
}

const HistoryTab = ({ deleteRound, editRound, historyGroups }: HistoryTabProps) => (
  <section className="screen history-screen">
    <div className="section-heading">
      <h1>Weekly Scores</h1>
      <span>{historyGroups.reduce((total, group) => total + group.rounds.length, 0)}</span>
    </div>

    {historyGroups.length === 0 ? (
      <div className="empty-state">
        <History size={34} aria-hidden="true" />
        <p>No saved rounds yet.</p>
      </div>
    ) : (
      historyGroups.map((group) => (
        <div key={group.week} className="week-group">
          <h2>{group.label}</h2>
          <div className="round-list">
            {group.rounds.map((round) => {
              const winner = getRoundWinner(round)
              const assignedPrizes = allPrizes
                .map((prize) => ({
                  prize,
                  player: round.players.find(
                    (player) => player.id === round.prizeAssignments[prize.id],
                  ),
                }))
                .filter((entry) => entry.player)

              return (
                <article key={round.id} className="round-card">
                  <div className="round-card-top">
                    <div>
                      <h3>{round.courseName}</h3>
                      <p>{formatDate(round.date)}</p>
                    </div>
                    <div className="round-actions">
                      <button
                        type="button"
                        onClick={() => editRound(round)}
                        title="Edit round"
                      >
                        <Edit3 size={18} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteRound(round.id)}
                        title="Delete round"
                      >
                        <Trash2 size={18} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="history-players">
                    {round.players.map((player) => (
                      <div
                        key={player.id}
                        className="history-player"
                        style={playerStyle(player.colour)}
                      >
                        <img src={player.mascotImage} alt="" />
                        <span>{player.name}</span>
                        <b>{totalFor(round.scores[player.id]) || '-'}</b>
                      </div>
                    ))}
                  </div>

                  <div className="history-footer">
                    <span>
                      Winner: <b>{winner?.player.name ?? 'Open'}</b>
                    </span>
                    <span>
                      Prizes: <b>{assignedPrizes.length}</b>
                    </span>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      ))
    )}
  </section>
)

type SettingsTabProps = {
  exportData: () => void
  installMessage: string
  resetSavedScores: () => void
  roundsCount: number
  saveToPhoneDesktop: () => void
}

const SettingsTab = ({
  exportData,
  installMessage,
  resetSavedScores,
  roundsCount,
  saveToPhoneDesktop,
}: SettingsTabProps) => (
  <section className="screen settings-screen">
    <div className="section-heading">
      <h1>Settings</h1>
      <span>{roundsCount} rounds</span>
    </div>

    <div className="settings-list">
      <button className="settings-row primary" type="button" onClick={saveToPhoneDesktop}>
        <Smartphone size={22} aria-hidden="true" />
        <span>Save to phone desktop</span>
      </button>
      {installMessage && <div className="status-line">{installMessage}</div>}
      <button className="settings-row" type="button" onClick={exportData}>
        <Download size={22} aria-hidden="true" />
        <span>Download backup</span>
      </button>
      <button className="settings-row danger" type="button" onClick={resetSavedScores}>
        <Trash2 size={22} aria-hidden="true" />
        <span>Clear saved scores</span>
      </button>
    </div>
  </section>
)

export default App
