import { test } from "node:test";
import assert from "node:assert/strict";
import { buildStages, moveIndex, parseValueList, readableTextOn, statusOf, usableColor } from "../ChoicesStages/stages.ts";

const OPTIONS = [
    { Value: 1, Label: "New", Color: "#0f6cbd" },
    { Value: 2, Label: "Qualify", Color: "#ffffff" },
    { Value: 3, Label: "Propose", Color: null },
    { Value: 4, Label: "Cancelled", Color: "#d13438" },
];

test("parseValueList accepts commas, semicolons and spaces", () => {
    assert.deepEqual([...parseValueList("1, 2;3 4")], [1, 2, 3, 4]);
    assert.deepEqual([...parseValueList("")], []);
    assert.deepEqual([...parseValueList("x, 5")], [5]);
});

test("buildStages hides values but keeps the current one", () => {
    assert.deepEqual(buildStages(OPTIONS, new Set([4]), 1).map((s) => s.value), [1, 2, 3]);
    assert.deepEqual(buildStages(OPTIONS, new Set([4]), 4).map((s) => s.value), [1, 2, 3, 4]);
    assert.equal(buildStages(OPTIONS, new Set(), null)[1].color, undefined); // white = no colour
    assert.deepEqual(buildStages(undefined, new Set(), null), []);
});

test("statusOf marks earlier stages done only with progress on", () => {
    assert.deepEqual([0, 1, 2].map((i) => statusOf(i, 1, true)), ["done", "current", "upcoming"]);
    assert.deepEqual([0, 1, 2].map((i) => statusOf(i, 1, false)), ["upcoming", "current", "upcoming"]);
    assert.deepEqual([0, 1].map((i) => statusOf(i, -1, true)), ["upcoming", "upcoming"]);
});

test("moveIndex wraps and handles Home/End and RTL", () => {
    assert.equal(moveIndex("ArrowRight", 2, 3), 0);
    assert.equal(moveIndex("ArrowLeft", 0, 3), 2);
    assert.equal(moveIndex("ArrowDown", 0, 3), 1);
    assert.equal(moveIndex("Home", 2, 3), 0);
    assert.equal(moveIndex("End", 0, 3), 2);
    assert.equal(moveIndex("ArrowLeft", 0, 3, true), 1);
    assert.equal(moveIndex("a", 0, 3), undefined);
    assert.equal(moveIndex("ArrowRight", 0, 0), undefined);
});

test("colour helpers", () => {
    assert.equal(usableColor("#FFF"), undefined);
    assert.equal(usableColor("#107c10"), "#107c10");
    assert.equal(readableTextOn("#0f6cbd"), "#ffffff");
    assert.equal(readableTextOn("#fde300"), "#000000");
});
