import { test, describe } from "node:test";
import assert from "node:assert";
import { gameReducer, isValidGameState, type GameState } from "./game-context";

const createTestState = (): GameState => ({
  playerName: "Adventurer",
  level: 1,
  experience: 0,
  totalPoints: 0,
  achievements: [
    {
      id: "first_spawn",
      title: "First Spawn",
      description: "Enter the world for the first time",
      points: 10,
      unlocked: false,
      icon: "⚔",
    },
    {
      id: "explorer",
      title: "Explorer",
      description: "Visit all areas on the map",
      points: 50,
      unlocked: false,
      icon: "🗺",
    },
    {
      id: "curious_one",
      title: "Curious One",
      description: "Click on 50 interactive elements",
      points: 25,
      unlocked: false,
      icon: "🔍",
    },
  ],
  loreFragments: [
    {
      id: "lore_1",
      title: "The Beginning",
      content: "Every great developer starts with a simple 'Hello World'...",
      discovered: false,
      location: "map",
    },
  ],
  visitedAreas: [],
  puzzlesSolved: [],
  gameStarted: false,
  clickCount: 0,
  timeSpent: 0,
  secretsFound: [],
  projectsInteracted: [],
});

describe("Game Reducer & State Persistence Validation", () => {
  test("START_GAME action initializes player and unlocks first achievement", () => {
    const initialState = createTestState();
    const action = { type: "START_GAME" as const, playerName: "Tester", timestamp: 1000 };
    const nextState = gameReducer(initialState, action);

    assert.strictEqual(nextState.playerName, "Tester");
    assert.strictEqual(nextState.gameStarted, true);
    assert.strictEqual(nextState.timeSpent, 1000);
    assert.strictEqual(nextState.achievements[0].unlocked, true);
    assert.strictEqual(nextState.experience, 10);
    assert.strictEqual(nextState.level, 1);
  });

  test("VISIT_AREA action updates visited areas and points", () => {
    const initialState = createTestState();
    const action = { type: "VISIT_AREA" as const, area: "spawn", timestamp: 1000 };
    const nextState = gameReducer(initialState, action);

    assert.deepStrictEqual(nextState.visitedAreas, ["spawn"]);
    assert.strictEqual(nextState.experience, 5);
  });

  test("INCREMENT_CLICK action updates click count", () => {
    const initialState = createTestState();
    const action = { type: "INCREMENT_CLICK" as const };
    const nextState = gameReducer(initialState, action);

    assert.strictEqual(nextState.clickCount, 1);
  });

  test("isValidGameState validator checks type structures correctly", () => {
    const validState = createTestState();
    assert.strictEqual(isValidGameState(validState), true);

    const invalidState1 = { ...validState, playerName: 123 };
    assert.strictEqual(isValidGameState(invalidState1), false);

    const invalidState2 = { ...validState, achievements: "not-an-array" };
    assert.strictEqual(isValidGameState(invalidState2), false);
  });

  test("INTERACT_WITH_PROJECT action awards XP once per project", () => {
    const initialState = createTestState();
    const action1 = { type: "INTERACT_WITH_PROJECT" as const, projectId: "project-a", xpReward: 15 };
    const state1 = gameReducer(initialState, action1);

    assert.deepStrictEqual(state1.projectsInteracted, ["project-a"]);
    assert.strictEqual(state1.experience, 15);

    const action2 = { type: "INTERACT_WITH_PROJECT" as const, projectId: "project-a", xpReward: 15 };
    const state2 = gameReducer(state1, action2);

    assert.deepStrictEqual(state2.projectsInteracted, ["project-a"]);
    assert.strictEqual(state2.experience, 15);
  });

  test("VISIT_AREA requires all 6 areas for explorer", () => {
    let state = createTestState();
    for (const area of ["spawn", "stats", "inventory", "journey", "factions"]) {
      state = gameReducer(state, { type: "VISIT_AREA", area, timestamp: 1000 });
    }
    assert.strictEqual(state.achievements.find((a) => a.id === "explorer")?.unlocked, false);

    state = gameReducer(state, { type: "VISIT_AREA", area: "puzzle", timestamp: 1000 });
    assert.strictEqual(state.achievements.find((a) => a.id === "explorer")?.unlocked, true);
  });

  test("SOLVE_PUZZLE does not double-award puzzle_master and unlocks completionist", () => {
    const state = {
      ...createTestState(),
      achievements: [
        ...createTestState().achievements.map((a) => ({ ...a, unlocked: true })),
        {
          id: "puzzle_master",
          title: "Puzzle Master",
          description: "Solve your first puzzle",
          points: 25,
          unlocked: true,
          icon: "🧩",
        },
        {
          id: "puzzle_solver",
          title: "All Puzzles Complete",
          description: "Solve all available puzzles",
          points: 60,
          unlocked: false,
          icon: "🏆",
        },
        {
          id: "completionist",
          title: "Completionist",
          description: "Unlock all other achievements",
          points: 100,
          unlocked: false,
          icon: "👑",
        },
      ],
    };

    const afterFirst = gameReducer(state, { type: "SOLVE_PUZZLE", id: "word_puzzle" });
    assert.strictEqual(afterFirst.experience, 15);

    const afterSecond = gameReducer(afterFirst, { type: "SOLVE_PUZZLE", id: "sequence_puzzle" });
    const afterThird = gameReducer(afterSecond, { type: "SOLVE_PUZZLE", id: "memory_puzzle" });
    assert.strictEqual(afterThird.achievements.find((a) => a.id === "puzzle_solver")?.unlocked, true);
    assert.strictEqual(afterThird.achievements.find((a) => a.id === "completionist")?.unlocked, true);
    assert.strictEqual(afterThird.experience, 15 + 15 + 15 + 60 + 100);
  });

  test("DISCOVER_LORE, FIND_SECRET, RESET_GAME, and NaN validation", () => {
    let state = createTestState();
    state = gameReducer(state, { type: "DISCOVER_LORE", id: "lore_1" });
    assert.strictEqual(state.loreFragments[0].discovered, true);
    assert.strictEqual(state.experience, 10);

    state = gameReducer(state, { type: "FIND_SECRET", secretId: "puzzle_lore_1" });
    assert.deepStrictEqual(state.secretsFound, ["puzzle_lore_1"]);
    assert.strictEqual(state.experience, 25);

    const reset = gameReducer(state, { type: "RESET_GAME" });
    assert.strictEqual(reset.gameStarted, false);
    assert.strictEqual(reset.experience, 0);

    assert.strictEqual(isValidGameState({ ...createTestState(), experience: Number.NaN }), false);
  });
});
