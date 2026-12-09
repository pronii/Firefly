import type { MusicPlayerConfig } from "../types/musicConfig";
import { DEFAULT_GDSTUDIO_API } from "../utils/gdstudio-music";

// 音乐播放器配置
export const musicPlayerConfig: MusicPlayerConfig = {
	// 禁用音乐播放器方法：
	// 模板默认侧边栏和导航栏两个都显示
	// 1. 侧边栏：在sidebarConfig.ts侧边栏配置把音乐组件enable设为false禁用即可
	// 2. 导航栏：在本配置文件把showInNavbar设为false禁用即可

	// 是否在导航栏显示音乐播放器入口
	showInNavbar: false,

	// 使用方式："meting" 使用 Meting API，"gdstudio" 使用 GD Studio API 搜索，"local" 使用本地音乐列表
	mode: "meting",

	// 默认音量 (0-1)
	volume: 0.7,

	// 播放模式：'list'=列表循环, 'one'=单曲循环, 'random'=随机播放
	playMode: "list",

	// 是否显启用歌词
	showLyrics: true,

	// Meting API 配置
	meting: {
		// Meting API 地址
		// 默认使用官方 API，也可以使用自定义 API
		api: "https://api.i-meto.com/meting/api?server=:server&type=:type&id=:id&r=:r",
		// 音乐平台：netease=网易云音乐, tencent=QQ音乐, kugou=酷狗音乐, xiami=虾米音乐, baidu=百度音乐
		server: "netease",
		// 类型：song=单曲, playlist=歌单, album=专辑, search=搜索, artist=艺术家
		type: "playlist",
		// 歌单/专辑/单曲 ID 或搜索关键词
		id: "8971726012",
		// 认证 token（可选）
		auth: "",
		// 备用 API 配置（当主 API 失败时使用）
		fallbackApis: [
			"https://api.injahow.cn/meting/?server=:server&type=:type&id=:id",
			"https://api.moeyao.cn/meting/?server=:server&type=:type&id=:id",
		],
	},

	// GD Studio API 配置
	gdstudio: {
		api: DEFAULT_GDSTUDIO_API,
		// 音乐源：netease（默认）、tencent、kuwo、tidal、qobuz、joox、bilibili、apple、ytmusic、spotify
		source: "netease",
		// 播放时用 GD Studio 根据歌曲 ID 解析完整播放链接，避免 Meting/网易云返回试听片段。
		resolveOnPlay: true,
		// GD Studio 无法解析时跳过当前歌曲；设为 false 时会回退到 Meting 原始播放地址。
		skipOnFail: true,
		// GD Studio 播放链接缓存时间（秒）。链接通常有时效，不宜缓存过久。
		cacheTtlSeconds: 3600,
		// 搜索模式保留配置，只有 mode 为 "gdstudio" 时使用。
		count: 10,
		pages: 1,
		// 音质：128、192、320、740、999
		br: 999,
		picSize: 500,
	},

	// 本地音乐配置（当 mode 为 'local' 时使用）
	// 1. 支持传入歌词文件的路径
	// lrc: "/assets/music/lrc/使一颗心免于哀伤-哼唱.lrc",
	// 2. 或者直接填入歌词字符串内容
	// lrc: "[00:00.00]歌词内容...",
	local: {
		playlist: [
			{
				name: "使一颗心免于哀伤",
				artist: "知更鸟 / HOYO-MiX / Chevy",
				url: "/assets/music/使一颗心免于哀伤-哼唱.mp3",
				cover: "/assets/music/cover/109951169585655912.webp",
				lrc: "",
			},
		],
	},
};
