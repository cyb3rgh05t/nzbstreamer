const test = require("node:test");
const assert = require("node:assert/strict");

const dailyShows = require("./dailyShows");
const { parseReleaseMetadata } = require("./metadata/releaseParser");
const { parseRequestedEpisode, fileMatchesEpisode } = require("../utils/parsers");

test("formatAirDate builds every date variant", () => {
  const parsed = dailyShows.formatAirDate("2026-08-03");
  assert.equal(parsed.airDateDotted, "2026.08.03");
  assert.equal(parsed.airDateSpaced, "2026 08 03");
  assert.equal(parsed.airDateCompact, "20260803");
  assert.deepEqual(parsed.alternateAirDates, []);
  assert.equal(dailyShows.formatAirDate("not a date"), null);
});

test("early-UTC timestamps also offer the previous day", () => {
  const parsed = dailyShows.formatAirDate("2026-08-04T01:00:00.000Z");
  assert.equal(parsed.airDate, "2026-08-04");
  assert.equal(parsed.alternateAirDates[0].airDate, "2026-08-03");
});

test("matchesDailyAirDate accepts dotted, spaced and parsed dates", () => {
  const info = dailyShows.formatAirDate("2026-08-03");
  assert.equal(dailyShows.matchesDailyAirDate("WWE Monday Night Raw 2026 08 03 1080p WEB h264-KYR", info), true);
  assert.equal(dailyShows.matchesDailyAirDate("The.Daily.Show.2026.08.03.720p", info), true);
  assert.equal(dailyShows.matchesDailyAirDate(parseReleaseMetadata("Show.2026-08-03.1080p.WEB"), info), true);
  assert.equal(dailyShows.matchesDailyAirDate("The.Daily.Show.2026.08.04.720p", info), false);
});

test("detects daily shows by title, genre and cadence but not weekly long-runners", () => {
  assert.equal(dailyShows.isDailyShow({ title: "The Tonight Show Starring Jimmy Fallon" }), true);
  assert.equal(dailyShows.isDailyShow({ title: "Some Show", cinemetaMeta: { genres: ["Talk-Show"] } }), true);

  const episodes = (gapDays) =>
    Array.from({ length: 40 }, (_, i) => ({
      season: 1,
      episode: i + 1,
      released: new Date(Date.UTC(2025, 0, 1) + i * gapDays * 86400000).toISOString(),
    }));
  assert.equal(dailyShows.isDailyShow({ title: "Soap", cinemetaMeta: { videos: episodes(1) } }), true);
  assert.equal(dailyShows.isDailyShow({ title: "Long Anime", cinemetaMeta: { videos: episodes(7) } }), false);
});

test("resolveAirDate prefers Cinemeta and falls back to TMDb", async () => {
  const cinemetaMeta = { videos: [{ season: 34, episode: 31, released: "2026-08-03" }] };
  const fromCinemeta = await dailyShows.resolveAirDate({ seasonNum: 34, episodeNum: 31, cinemetaMeta });
  assert.equal(fromCinemeta.airDateDotted, "2026.08.03");

  const tmdbService = { getEpisodeAirDate: async () => "2026-08-10" };
  const fromTmdb = await dailyShows.resolveAirDate({ seasonNum: 34, episodeNum: 32, cinemetaMeta, tmdbId: "4656", tmdbService });
  assert.equal(fromTmdb.airDate, "2026-08-10");
});

test("air date survives the stream URL and drives file selection", () => {
  const requested = parseRequestedEpisode("series", "tt0185103:34:31", { airDate: "2026-08-03" });
  assert.equal(requested.airDate, "2026-08-03");
  assert.equal(fileMatchesEpisode("WWE Monday Night Raw 2026 08 03 1080p.mkv", requested), true);
  assert.equal(fileMatchesEpisode("WWE Monday Night Raw 2026 08 10 1080p.mkv", requested), false);
  assert.equal(parseRequestedEpisode("series", "tt0185103:34:31", { airDate: "bogus" }).airDate, undefined);
});
