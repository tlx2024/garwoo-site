// 五支产品视频。中文旁白和字幕已在片子里，文字稿也写进页面。
import { ENDPOINTS } from '../lib/target';

/** 视频传到下载域以后改成 true。没传之前，页面上不出现播放按钮和视频的结构化数据。 */
const PUBLISHED = false;
/** 上传日期 YYYY-MM-DD，和 PUBLISHED 一起改。 */
const UPLOADED = '';
/** 本地预览可以用 FILMS_ORIGIN 指到站内一个放视频的路径，例如 /films。 */
const origin = process.env.FILMS_ORIGIN || (PUBLISHED && ENDPOINTS.download ? `${ENDPOINTS.download}/films` : '');

export type FilmId = 'overview' | 'apps' | 'team' | 'your-data' | 'creators';
type Film = { title: string; seconds: number; script: string };

export const FILMS: Record<FilmId, Film> = {
  overview: { title: '从目标开始，做到有结果', seconds: 57, script: '' },
  apps: { title: '说一句，做一个自己的应用', seconds: 52, script: '打卡软件装了好几个，总是差那么一点。在格物里，把想法说出来就行：帮我做个应用，每天背 20 个单词。它先起草。每天几题、练什么，都列清楚。你先试几题，满意了再装。打开，就是今天的 20 题。20 个太多？再说一句，改成 15 个。会改什么，先列给你看。以前的记录，一条不少。背腻了，就换个玩法，题目和进度都不变。健身、量血压、孩子的口算，一件事，一个应用。手机上打开就能用，用完自动记。说一句，做一个只属于你的应用。格物 Garwoo。' },
  team: { title: '一个人，一支 AI 团队', seconds: 54, script: '再好的模型，也很难样样都擅长。在格物里，你可以按各家的特长分工。比如，写一篇手冲咖啡指南。Codex 搜集线索，Claude 写初稿，Gemini 逐句核对。哪一步用哪个模型，由你来选。中途出了问题，就停在那一步等你，不会悄悄换人。它们用的是同一套资料，权限却要分开给。改记录、改定义，两个开关，默认都关。简单的事用省的模型，要多想的用好的，花费按应用记账。稿子交回来，改了哪里、为什么改，都写着。你看过，才算完成。集各家模型所长，组一支自己的 AI 团队。格物 Garwoo。' },
  'your-data': { title: '你的资料，越记越有用', seconds: 53, script: '体重在备忘录里，运动在手表上，经验全在脑子里。想用的时候，得翻半天。在格物里，记一句就行。体重 72.4 公斤，快走 30 分钟。日期和数字，由本机算好，画成曲线。忘记的那两天，就空着，它不替你编。记得多了，就连成一张图。动作、器械、练到哪里，彼此的关系都在。这张图，就是你自己的本体。资料留在你的电脑里。哪个应用想看，先要你授权，看哪一项、看到哪天，都写明白。不想给了，点一下就收回。越记越清楚，越用越顺手。格物 Garwoo。' },
  creators: { title: '把你的经验，做成领域包', seconds: 48, script: '你花了几年摸索出来的方法，也许正是别人想找的。比如在家健身：练哪里、怎么做、没有器械换成什么。在格物里，它们已经是一套理好的结构。类型、资料、智能体和应用，装进同一个领域包。别人装上，打开就能照着练。你出了新版，改动逐条列给他看。他自己调过的目标，照样留着。工坊市场和订阅分成即将开放。以后有人订阅你的包，你就能按订阅分成。现在，我们在找第一批种子创作者。把你的经验，做成别人也能用的应用。格物 Garwoo。' },
};

/** 视频地址；还不能放时返回 null。换片时升版本号。 */
export const filmUrl = (id: FilmId): string | null => (origin ? `${origin}/${id}-v1.mp4` : null);

export function filmData(id: FilmId, description: string, thumbnailUrl: string) {
  if (!PUBLISHED || !filmUrl(id)) return undefined;
  return { '@context': 'https://schema.org', '@type': 'VideoObject', name: FILMS[id].title, description, thumbnailUrl, contentUrl: filmUrl(id), duration: `PT${FILMS[id].seconds}S`, uploadDate: UPLOADED };
}
