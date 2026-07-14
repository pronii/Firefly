import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
	buildGdStudioApiUrl,
	DEFAULT_GDSTUDIO_API,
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
		assert.deepEqual(resolveGdStudioConfig({ query: "知更鸟" }), {
			api: DEFAULT_GDSTUDIO_API,
			source: "netease",
			query: "知更鸟",
			count: 10,
			pages: 1,
			br: 999,
			picSize: 500,
		});
	});
});
