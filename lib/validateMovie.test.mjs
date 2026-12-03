
/**
 * Habin Park | December 3, 2026
 * This module tests the movie validation functionality.
 * It creates simulated movie form submissions.
 * It verifies valid inputs and rejects invalid movie data.
 * It checks text normalization and duplicate actor removal.
 * It reports test results using the built-in Node.js test runner.
 */

import test from "node:test";
import assert from "node:assert/strict";
import { validateMovie } from "./validateMovie.mjs";

// Create simulated movie form data.
function createFields(
    title = "Interstellar",
    actors = "Matthew McConaughey\nAnne Hathaway",
    year = "2014"
) {
    const fields = new FormData();

    fields.set("title", title);
    fields.set("actors", actors);
    fields.set("year", year);

    return fields;
}

// Test valid movie data.
test("Accepts valid movie data", () => {
    const result = validateMovie(createFields());

    assert.deepEqual(result, {
        title: "Interstellar",
        actors: ["Matthew McConaughey", "Anne Hathaway"],
        release_year: 2014,
    });
});

// Test required title.
test("Rejects an empty title", () => {
    assert.throws(
        () => validateMovie(createFields("")),
        /Enter a movie title/
    );
});

test("Rejects a whitespace-only title", () => {
    assert.throws(
        () => validateMovie(createFields("   ")),
        /Enter a movie title/
    );
});

// Test title length.
test("Rejects titles longer than 200 characters", () => {
    assert.throws(
        () => validateMovie(createFields("A".repeat(201))),
        /200 characters/
    );
});

// Test required actors.
test("Rejects empty actor names", () => {
    assert.throws(
        () => validateMovie(createFields("Interstellar", " \n ")),
        /Enter at least one actor/
    );
});

// Test actor name length.
test("Rejects actor names longer than 100 characters", () => {
    assert.throws(
        () => validateMovie(createFields("Interstellar", "A".repeat(101))),
        /100 characters/
    );
});

// Test duplicate actor removal.
test("Removes duplicate actor names", () => {
    const result = validateMovie(
        createFields("Interstellar", "Actor One\nactor one\nActor Two")
    );

    assert.deepEqual(result.actors, ["Actor One", "Actor Two"]);
});

// Test whitespace normalization.
test("Trims titles and actor names", () => {
    const result = validateMovie(
        createFields(" Interstellar ", " Actor One \n Actor Two ")
    );

    assert.equal(result.title, "Interstellar");
    assert.deepEqual(result.actors, ["Actor One", "Actor Two"]);
});

// Test invalid release year format.
test("Rejects non-numeric release years", () => {
    assert.throws(
        () => validateMovie(createFields("Movie", "Actor", "abcd")),
        /four-digit release year/
    );
});

test("Rejects incomplete release years", () => {
    assert.throws(
        () => validateMovie(createFields("Movie", "Actor", "20")),
        /four-digit release year/
    );
});

// Test release year boundaries.
test("Rejects release years before 1888", () => {
    assert.throws(
        () => validateMovie(createFields("Movie", "Actor", "1887")),
        /Release year must be between/
    );
});

test("Rejects release years too far in the future", () => {
    const futureYear = String(new Date().getFullYear() + 6);

    assert.throws(
        () => validateMovie(createFields("Movie", "Actor", futureYear)),
        /Release year must be between/
    );
});
