// Pure cricket scoring engine. Everything on screen is derived by
// replaying the list of events, so undo and History come almost free.
//
// Events:
//   { t: "start",  inn, strikerId, nonStrikerId, bowlerId }
//   { t: "ball",   runs, extra: null|"wd"|"nb"|"b"|"lb", wicket: null|{ type, outId, fielderId } }
//   { t: "batter", playerId }   new batter after a wicket
//   { t: "bowler", playerId }   new bowler after an over
//   { t: "swap" }               manual Swap Strike
//
// "runs" on a ball = runs scored off the bat or run by the batters. The
// 1-run penalty on a wide or no-ball is added automatically.

export const BALLS_PER_OVER = 6;

const BOWLER_WICKETS = ["bowled", "caught", "lbw", "stumped", "hitwicket"];

const otherSlot = (slot) => (slot === "A" ? "B" : "A");

export const formatLabel = (overs) => {
  if (overs === 20) return "T20";
  if (overs === 50) return "ODI";
  return `${overs} overs`;
};

export const formatOvers = (balls) =>
  `${Math.floor(balls / BALLS_PER_OVER)}.${balls % BALLS_PER_OVER}`;

// Text for one dot in the "This over" strip
export const ballLabel = ({ runs, extra, wicket }) => {
  if (wicket) return runs > 0 ? `${runs}W` : "W";
  if (extra === "wd") return runs > 0 ? `Wd+${runs}` : "Wd";
  if (extra === "nb") return runs > 0 ? `Nb+${runs}` : "Nb";
  if (extra === "b") return `${runs}b`;
  if (extra === "lb") return `${runs}lb`;
  return String(runs);
};

const newInnings = (number, battingSlot) => ({
  number,
  battingSlot,
  bowlingSlot: otherSlot(battingSlot),
  runs: 0,
  wickets: 0,
  balls: 0, // legal balls only
  extras: { wd: 0, nb: 0, b: 0, lb: 0 },
  batters: {}, // id -> { runs, balls, fours, sixes, out }
  battingOrder: [],
  bowlers: {}, // id -> { balls, runs, wickets, maidens }
  bowlingOrder: [],
  striker: null,
  nonStriker: null,
  bowler: null,
  lastOverBowler: null,
  thisOver: [], // [{ runs, extra, wicket }]
  overRuns: 0, // runs charged to the bowler this over (for maidens)
  done: false,
});

const addBatter = (inn, id) => {
  if (!inn.batters[id]) {
    inn.batters[id] = { runs: 0, balls: 0, fours: 0, sixes: 0, out: null };
    inn.battingOrder.push(id);
  }
};

const addBowler = (inn, id) => {
  if (!inn.bowlers[id]) {
    inn.bowlers[id] = { balls: 0, runs: 0, wickets: 0, maidens: 0 };
    inn.bowlingOrder.push(id);
  }
};

const swapStrike = (inn) => {
  [inn.striker, inn.nonStriker] = [inn.nonStriker, inn.striker];
};

const applyBall = (inn, ev, { maxWickets, maxBalls, target }) => {
  const runs = ev.runs ?? 0;
  const extra = ev.extra ?? null;
  const legal = extra !== "wd" && extra !== "nb";
  const striker = inn.batters[inn.striker];
  const bowler = inn.bowlers[inn.bowler];

  let total = runs; // added to the team score
  let against = 0; // charged to the bowler

  if (extra === "wd") {
    total = runs + 1;
    inn.extras.wd += total;
    against = total;
  } else if (extra === "nb") {
    total = runs + 1;
    inn.extras.nb += 1;
    striker.runs += runs; // runs off a no-ball go to the batter
    against = total;
  } else if (extra === "b" || extra === "lb") {
    inn.extras[extra] += runs; // not charged to the bowler
  } else {
    striker.runs += runs;
    against = runs;
  }

  if (extra === null || extra === "nb") {
    if (runs === 4) striker.fours += 1;
    if (runs === 6) striker.sixes += 1;
  }
  if (extra !== "wd") striker.balls += 1;

  inn.runs += total;
  bowler.runs += against;
  inn.overRuns += against;
  if (legal) {
    inn.balls += 1;
    bowler.balls += 1;
  }
  inn.thisOver.push({ runs, extra, wicket: !!ev.wicket });

  // Odd runs run = batters crossed
  if (runs % 2 === 1) swapStrike(inn);

  if (ev.wicket) {
    const { type, outId, fielderId = null } = ev.wicket;
    const credited = BOWLER_WICKETS.includes(type);
    inn.wickets += 1;
    inn.batters[outId].out = {
      type,
      bowlerId: credited ? inn.bowler : null,
      fielderId,
    };
    if (credited) bowler.wickets += 1;
    if (inn.striker === outId) inn.striker = null;
    else if (inn.nonStriker === outId) inn.nonStriker = null;
  }

  // End of over: maiden check, batters cross, a new bowler is needed
  if (legal && inn.balls % BALLS_PER_OVER === 0) {
    if (inn.overRuns === 0) bowler.maidens += 1;
    swapStrike(inn);
    inn.lastOverBowler = inn.bowler;
    inn.bowler = null;
  }

  // End of innings: all out, overs used up, or target reached
  const allOut = inn.wickets >= maxWickets;
  const oversUp = inn.balls >= maxBalls;
  const chased = target !== null && inn.runs >= target;
  if (allOut || oversUp || chased) inn.done = true;
};

const buildResult = (match, first, second, maxWickets) => {
  const nameOf = (slot) => (slot === "A" ? match.teamA.name : match.teamB.name);

  if (second.runs > first.runs) {
    const left = maxWickets - second.wickets;
    return {
      winner: second.battingSlot,
      text: `${nameOf(second.battingSlot)} won by ${left} wicket${left === 1 ? "" : "s"}`,
    };
  }
  if (second.runs < first.runs) {
    const margin = first.runs - second.runs;
    return {
      winner: first.battingSlot,
      text: `${nameOf(first.battingSlot)} won by ${margin} run${margin === 1 ? "" : "s"}`,
    };
  }
  return { winner: "tie", text: "Match tied" };
};

// match needs: teamA, teamB (with players), overs, battingFirst ("A" | "B")
export function replay(match, events) {
  const squad = Math.min(
    match.teamA.players.length,
    match.teamB.players.length,
  );
  const maxWickets = squad - 1;
  const maxBalls = match.overs * BALLS_PER_OVER;

  const innings = [];
  let cur = null;

  for (const ev of events) {
    switch (ev.t) {
      case "start": {
        const slot =
          ev.inn === 1 ? match.battingFirst : otherSlot(match.battingFirst);
        cur = newInnings(ev.inn, slot);
        cur.striker = ev.strikerId;
        cur.nonStriker = ev.nonStrikerId;
        cur.bowler = ev.bowlerId;
        addBatter(cur, ev.strikerId);
        addBatter(cur, ev.nonStrikerId);
        addBowler(cur, ev.bowlerId);
        innings.push(cur);
        break;
      }
      case "ball": {
        if (!cur || cur.done || !cur.striker || !cur.bowler) break;
        const target = cur.number === 2 ? innings[0].runs + 1 : null;
        applyBall(cur, ev, { maxWickets, maxBalls, target });
        break;
      }
      case "batter": {
        if (!cur || cur.done) break;
        addBatter(cur, ev.playerId);
        if (!cur.striker) cur.striker = ev.playerId;
        else if (!cur.nonStriker) cur.nonStriker = ev.playerId;
        break;
      }
      case "bowler": {
        if (!cur || cur.done) break;
        addBowler(cur, ev.playerId);
        cur.bowler = ev.playerId;
        cur.thisOver = [];
        cur.overRuns = 0;
        break;
      }
      case "swap": {
        if (cur && !cur.done) swapStrike(cur);
        break;
      }
    }
  }

  // What the UI should ask for next
  let phase;
  let result = null;
  if (!cur) {
    phase = "openers";
  } else if (cur.done) {
    if (cur.number === 1) {
      phase = "inningsBreak";
    } else {
      phase = "completed";
      result = buildResult(match, innings[0], cur, maxWickets);
    }
  } else if (!cur.striker || !cur.nonStriker) {
    phase = "needBatter";
  } else if (!cur.bowler) {
    phase = "needBowler";
  } else {
    phase = "playing";
  }

  return {
    phase, // "openers" | "playing" | "needBatter" | "needBowler" | "inningsBreak" | "completed"
    current: cur,
    innings,
    target: innings[0]?.done ? innings[0].runs + 1 : null,
    result,
    maxWickets,
    maxBalls,
  };
}

// Undo: removes the last ball plus any batter/bowler picks made after it.
// A lone swap undoes by itself. The "start" event is never removed.
export function undoLast(events) {
  const next = [...events];
  while (next.length) {
    const last = next[next.length - 1];
    if (last.t === "start") break;
    next.pop();
    if (last.t === "ball" || last.t === "swap") break;
  }
  return next;
}

// Top scorer and best bowler across all innings
export function matchHighlights(innings) {
  let topScorer = null;
  let bestBowler = null;

  for (const inn of innings) {
    for (const [id, b] of Object.entries(inn.batters)) {
      if (
        !topScorer ||
        b.runs > topScorer.runs ||
        (b.runs === topScorer.runs && b.balls < topScorer.balls)
      ) {
        topScorer = { id, runs: b.runs, balls: b.balls };
      }
    }
    for (const [id, b] of Object.entries(inn.bowlers)) {
      if (b.balls === 0) continue;
      if (
        !bestBowler ||
        b.wickets > bestBowler.wickets ||
        (b.wickets === bestBowler.wickets && b.runs < bestBowler.runs)
      ) {
        bestBowler = { id, wickets: b.wickets, runs: b.runs, balls: b.balls };
      }
    }
  }

  return { topScorer, bestBowler };
}

// Dismissal text for the scorecard. out = { type, bowlerId, fielderId } or null.
export function dismissalText(out, nameOf) {
  if (!out) return "not out";
  const bowler = out.bowlerId ? nameOf(out.bowlerId) : "";
  const fielder = out.fielderId ? nameOf(out.fielderId) : "";

  switch (out.type) {
    case "bowled":
      return `b ${bowler}`;
    case "lbw":
      return `lbw b ${bowler}`;
    case "caught":
      if (out.fielderId && out.fielderId === out.bowlerId) {
        return `c & b ${bowler}`;
      }
      return fielder ? `c ${fielder} b ${bowler}` : `c b ${bowler}`;
    case "stumped":
      return fielder ? `st ${fielder} b ${bowler}` : `st b ${bowler}`;
    case "hitwicket":
      return `hit wicket b ${bowler}`;
    case "runout":
      return fielder ? `run out (${fielder})` : "run out";
    default:
      return "out";
  }
}
