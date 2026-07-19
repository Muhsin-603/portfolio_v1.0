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
});
