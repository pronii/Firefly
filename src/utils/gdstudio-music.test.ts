import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { musicPlayerConfig } from "../config/musicConfig";
import {
	buildGdStudioApiUrl,
	buildGdStudioTrackUrl,
	DEFAULT_GDSTUDIO_API,
	getGdStudioCacheKey,
	normalizeGdStudioSearchItem,
	resolveGdStudioConfig,
} from "./gdstudio-music";

describe("gdstudio music helpers", () => {
	it("builds encoded GD Studio API URLs without dropping existing base params", () => {
		const url = buildGdStudioApiUrl(
			"https://music-api.gdstudio.xyz/api.php?foo=bar",
			{
				types: "search",
				source: "netease",
				name: "知更鸟",
				count: 5,
				pages: 1,
			},
		);

		assert.equal(
			url,
			"https://music-api.gdstudio.xyz/api.php?foo=bar&types=search&source=netease&name=%E7%9F%A5%E6%9B%B4%E9%B8%9F&count=5&pages=1",
		);
	});

	it("normalizes GD Studio search items into playlist metadata", () => {
		const track = normalizeGdStudioSearchItem({
			id: "2155422573",
			name: "使一颗心免于哀伤",
			artist: ["知更鸟", "HOYO-MiX", "Chevy"],
			pic_id: "109951169585655912",
			lyric_id: "2155422573",
			source: "netease",
		});

		assert.deepEqual(track, {
			id: "2155422573",
			name: "使一颗心免于哀伤",
			artist: "知更鸟 / HOYO-MiX / Chevy",
			picId: "109951169585655912",
			lyricId: "2155422573",
			source: "netease",
		});
	});

	it("fills GD Studio config defaults", () => {
		assert.deepEqual(resolveGdStudioConfig({}), {
			api: DEFAULT_GDSTUDIO_API,
			source: "netease",
			query: undefined,
			count: 10,
			pages: 1,
			br: 999,
			picSize: 500,
			resolveOnPlay: true,
			skipOnFail: true,
			cacheTtlSeconds: 3600,
		});
	});

	it("builds a GD Studio track url from a meting track id", () => {
		const config = resolveGdStudioConfig({ br: 320 });
		const url = buildGdStudioTrackUrl(config, {
			id: "2155422573",
			source: "netease",
		});

		assert.equal(
			url,
			"https://music-api.gdstudio.xyz/api.php?types=url&source=netease&id=2155422573&br=320",
		);
	});

	it("uses source and id as the resolver cache key", () => {
		assert.equal(
			getGdStudioCacheKey({ id: "2155422573", source: "netease" }),
			"netease:2155422573",
		);
	});

	it("keeps the default playlist on meting and uses GD Studio only as a play resolver", () => {
		assert.equal(musicPlayerConfig.mode, "meting");
		assert.equal(musicPlayerConfig.meting?.id, "8971726012");
		assert.equal(musicPlayerConfig.gdstudio?.resolveOnPlay, true);
		assert.equal(musicPlayerConfig.gdstudio?.skipOnFail, true);
	});
});
