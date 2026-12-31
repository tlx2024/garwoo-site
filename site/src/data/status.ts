// 各平台的发布状态只有这一个来源：有 public:true 的清单就是“已发布/公测”，否则不展示安装包。
// 页面、公告条和获取入口共用平台发布状态。
import { loadManifest, type Manifest, type Platform } from '../lib/releases';

export type PlatformState = 'released' | 'planned';

export type PlatformStatus = {
  state: PlatformState;
  /** 页面上的状态词：公测 / 已发布 / 规划中 */
  label: string;
  manifest: Manifest | null;
};

export async function platformStatus(platform: Platform): Promise<PlatformStatus> {
  const found = await loadManifest(platform);
  const manifest = found?.public ? found : null;
  if (manifest) return { state: 'released', label: manifest.channel === 'stable' ? '已发布' : '公测', manifest };
  return { state: 'planned', label: '规划中', manifest: null };
}

/** 桌面端下载入口：始终指向下载页面。 */
export async function desktopCta(): Promise<{ label: string; released: boolean; windows: PlatformStatus; macos: PlatformStatus }> {
  const [windows, macos] = await Promise.all([platformStatus('windows'), platformStatus('macos')]);
  const released = windows.state === 'released' || macos.state === 'released';
  return { label: '下载页面', released, windows, macos };
}
