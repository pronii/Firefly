export const DEFAULT_GDSTUDIO_API = "https://music-api.gdstudio.xyz/api.php";

export type GdStudioMusicConfig = {
	api?: string;
	source?: string;
	query?: string;
	count?: number;
	pages?: number;
	br?: 128 | 192 | 320 | 740 | 999;
	picSize?: 300 | 500;
	resolveOnPlay?: boolean;
	skipOnFail?: boolean;
	cacheTtlSeconds?: number;
};

export type ResolvedGdStudioMusicConfig = Required<
	Omit<GdStudioMusicConfig, "query">
> & {
	query?: string;
};

export type GdStudioSearchItem = {
	id?: string | number;
	name?: string;
	artist?: string | string[];
	pic_id?: string | number;
	lyric_id?: string | number;
	source?: string;
};

export type GdStudioPlaylistMeta = {
	id: string;
	name: string;
	artist: string;
	picId: string;
	lyricId: string;
	source: string;
};

type ApiParams = Record<string, string | number | undefined>;

export type GdStudioResolvableTrack = {
	id?: string | number;
	source?: string;
};

export function buildGdStudioApiUrl(api: string, params: ApiParams): string {
	const url = new URL(api);

	for (const [key, value] of Object.entries(params)) {
		if (value === undefined) continue;
		url.searchParams.set(key, String(value));
	}

	return url.toString();
}

export function normalizeGdStudioSearchItem(
	item: GdStudioSearchItem,
): GdStudioPlaylistMeta {
	const id = item.id === undefined ? "" : String(item.id);
	const artist = Array.isArray(item.artist)
		? item.artist.join(" / ")
		: item.artist || "Unknown";

	return {
		id,
		name: item.name || "Unknown",
		artist,
		picId: item.pic_id === undefined ? id : String(item.pic_id),
		lyricId: item.lyric_id === undefined ? id : String(item.lyric_id),
		source: item.source || "netease",
	};
}

export function resolveGdStudioConfig(
	config: GdStudioMusicConfig,
): ResolvedGdStudioMusicConfig {
	return {
		api: config.api || DEFAULT_GDSTUDIO_API,
		source: config.source || "netease",
		query: config.query,
		count: config.count ?? 10,
		pages: config.pages ?? 1,
		br: config.br ?? 999,
		picSize: config.picSize ?? 500,
		resolveOnPlay: config.resolveOnPlay ?? true,
		skipOnFail: config.skipOnFail ?? true,
		cacheTtlSeconds: config.cacheTtlSeconds ?? 3600,
	};
}

export function buildGdStudioTrackUrl(
	config: ResolvedGdStudioMusicConfig,
	track: GdStudioResolvableTrack,
): string {
	return buildGdStudioApiUrl(config.api, {
		types: "url",
		source: track.source || config.source,
		id: track.id,
		br: config.br,
	});
}

export function getGdStudioCacheKey(track: GdStudioResolvableTrack): string {
	return `${track.source || "netease"}:${track.id || ""}`;
}
