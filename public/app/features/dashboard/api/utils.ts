import { locationUtil } from '@grafana/data';
import { config, locationService } from '@grafana/runtime';
import { type Dashboard } from '@grafana/schema';
import { type Status, type Spec as DashboardV2Spec } from '@grafana/schema/apis/dashboard.grafana.app/v2';
import { isRecord } from 'app/core/utils/isRecord';
import {
  AnnoKeyGrantPermissions,
  type Resource,
  type ResourceForCreate,
} from 'app/features/apiserver/types';
import { getDashboardUrl } from 'app/features/dashboard-scene/utils/getDashboardUrl';
import { type DashboardDataDTO, type SaveDashboardResponseDTO } from 'app/types/dashboard';

import { type SaveDashboardCommand } from '../components/SaveDashboard/types';

import { type DashboardWithAccessInfo } from './types';

const slugTextEncoder = new TextEncoder();
const slugOmitCharacters = new Set([
  ' ',
  ',',
  '"',
  "'",
  '\n',
  '\r',
  '\x00',
  '?',
  '.',
  '(',
  ')',
  '-',
  '_',
  '[',
  ']',
  '/',
  '\\',
  '!',
  '{',
  '}',
  '%',
]);
const slugReplacementMap: Record<string, string> = {
  '&': 'and',
  '@': 'at',
  '©': 'c',
  '®': 'r',
  æ: 'ae',
  ß: 'ss',
  à: 'a',
  á: 'a',
  â: 'a',
  ä: 'a',
  å: 'a',
  ç: 'c',
  è: 'e',
  é: 'e',
  ê: 'e',
  ë: 'e',
  ì: 'i',
  í: 'i',
  î: 'i',
  ï: 'i',
  ò: 'o',
  ó: 'o',
  ô: 'o',
  õ: 'o',
  ö: 'o',
  ø: 'o',
  ù: 'u',
  ú: 'u',
  û: 'u',
  ü: 'ue',
  ý: 'y',
  þ: 'p',
  ÿ: 'y',
  ā: 'a',
  ă: 'a',
  ą: 'a',
  ć: 'c',
  ĉ: 'c',
  ċ: 'c',
  č: 'c',
  ď: 'd',
  đ: 'd',
  ē: 'e',
  ĕ: 'e',
  ė: 'e',
  ę: 'e',
  ě: 'e',
  ĝ: 'g',
  ğ: 'g',
  ġ: 'g',
  ģ: 'g',
  ĥ: 'h',
  ħ: 'h',
  ĩ: 'i',
  ī: 'i',
  ĭ: 'i',
  į: 'i',
  ı: 'i',
  ĳ: 'ij',
  ĵ: 'j',
  ķ: 'k',
  ĸ: 'k',
  ĺ: 'l',
  ļ: 'l',
  ľ: 'l',
  ŀ: 'l',
  ł: 'l',
  ń: 'n',
  ņ: 'n',
  ň: 'n',
  ŉ: 'n',
  ŋ: 'n',
  ō: 'o',
  ŏ: 'o',
  ő: 'o',
  œ: 'oe',
  ŕ: 'r',
  ŗ: 'r',
  ř: 'r',
  ś: 's',
  ŝ: 's',
  ş: 's',
  š: 's',
  ţ: 't',
  ť: 't',
  ŧ: 't',
  ũ: 'u',
  ū: 'u',
  ŭ: 'u',
  ů: 'u',
  ű: 'u',
  ų: 'u',
  ŵ: 'w',
  ŷ: 'y',
  ź: 'z',
  ż: 'z',
  ž: 'z',
  ſ: 'z',
  ə: 'e',
  ƒ: 'f',
  ơ: 'o',
  ư: 'u',
  ǎ: 'a',
  ǐ: 'i',
  ǒ: 'o',
  ǔ: 'u',
  ǖ: 'u',
  ǘ: 'u',
  ǚ: 'u',
  ǜ: 'u',
  ǻ: 'a',
  ǽ: 'ae',
  ǿ: 'o',
  є: 'e',
  б: 'b',
  г: 'g',
  д: 'd',
  ж: 'zh',
  з: 'z',
  у: 'u',
  ф: 'f',
  х: 'h',
  ц: 'c',
  ч: 'ch',
  ш: 'sh',
  щ: 'sch',
  ъ: '-',
  ы: 'y',
  ь: '-',
  э: 'je',
  ю: 'ju',
  я: 'ja',
  а: 'a',
  в: 'v',
  е: 'e',
  и: 'i',
  й: 'j',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  ё: 'jo',
  і: 'i',
  ї: 'i',
  ґ: 'g',
  א: 'a',
  ב: 'b',
  ג: 'g',
  ד: 'd',
  ה: 'h',
  ו: 'v',
  ז: 'z',
  ח: 'h',
  ט: 't',
  י: 'i',
  ך: 'k',
  כ: 'k',
  ל: 'l',
  ם: 'm',
  מ: 'm',
  ן: 'n',
  נ: 'n',
  ס: 's',
  ע: 'e',
  ף: 'p',
  פ: 'p',
  ץ: 'C',
  צ: 'c',
  ק: 'q',
  ר: 'r',
  ש: 'w',
  ת: 't',
  '™': 'tm',
  ả: 'a',
  ã: 'a',
  ạ: 'a',
  ắ: 'a',
  ằ: 'a',
  ẳ: 'a',
  ẵ: 'a',
  ặ: 'a',
  ấ: 'a',
  ầ: 'a',
  ẩ: 'a',
  ẫ: 'a',
  ậ: 'a',
  ẻ: 'e',
  ẽ: 'e',
  ẹ: 'e',
  ế: 'e',
  ề: 'e',
  ể: 'e',
  ễ: 'e',
  ệ: 'e',
  ỉ: 'i',
  ị: 'i',
  ỏ: 'o',
  ọ: 'o',
  ố: 'o',
  ồ: 'o',
  ổ: 'o',
  ỗ: 'o',
  ộ: 'o',
  ớ: 'o',
  ờ: 'o',
  ở: 'o',
  ỡ: 'o',
  ợ: 'o',
  ủ: 'u',
  ụ: 'u',
  ứ: 'u',
  ừ: 'u',
  ử: 'u',
  ữ: 'u',
  ự: 'u',
  ỳ: 'y',
  ỷ: 'y',
  ỹ: 'y',
  ỵ: 'y',
};

export function isV2StoredVersion(version: string | undefined): boolean {
  return version === 'v2alpha1' || version === 'v2beta1' || version === 'v2';
}

export function isV0V1StoredVersion(version: string | undefined): boolean {
  return version === 'v0alpha1' || version === 'v1alpha1' || version === 'v1beta1' || version === 'v1';
}

export function getDashboardsApiVersion(responseFormat?: 'v1' | 'v2') {
  const isKubernetesDashboardsEnabled = config.featureToggles.kubernetesDashboards;
  const isDashboardNewLayoutsEnabled = config.featureToggles.dashboardNewLayouts;

  const forcingOldDashboardArch = locationService.getSearch().get('scenes') === 'false';

  // console.log(forcingOldDashboardArch);
  // Force legacy API when dashboard scene is force disabled
  if (forcingOldDashboardArch) {
    if (responseFormat === 'v2') {
      throw new Error('v2 is not supported for legacy architecture');
    }

    return isKubernetesDashboardsEnabled ? 'v1' : 'legacy';
  }

  // Unified manages redirection between v1 and v2, but when responseFormat is undefined we get the unified API
  if (isKubernetesDashboardsEnabled) {
    if (responseFormat === 'v1') {
      return 'v1';
    }
    if (responseFormat === 'v2' || isDashboardNewLayoutsEnabled) {
      return 'v2';
    }
    return 'unified';
  }

  // Handle non-kubernetes case
  if (responseFormat === 'v2') {
    throw new Error('v2 is not supported if kubernetes dashboards are disabled');
  }

  return 'legacy';
}

// This function is used to determine if the dashboard is a k8s resource (v1 or v2 format)
export function isDashboardResource(
  value: unknown
): value is DashboardWithAccessInfo<DashboardV2Spec> | DashboardWithAccessInfo<DashboardDataDTO> {
  return (
    isRecord(value) && (value.kind === 'DashboardWithAccessInfo' || value.kind === 'Dashboard') && isRecord(value.spec)
  );
}

export function isDashboardV2Spec(obj: unknown): obj is DashboardV2Spec {
  return isRecord(obj) && 'elements' in obj;
}

export function isDashboardV1Spec(obj: unknown): obj is Dashboard {
  return isRecord(obj) && 'title' in obj && !isDashboardV2Spec(obj);
}

export function isDashboardV0Spec(obj: DashboardDataDTO | DashboardV2Spec): obj is DashboardDataDTO {
  return !isDashboardV2Spec(obj);
}

export function isDashboardV2Resource(value: unknown): value is DashboardWithAccessInfo<DashboardV2Spec> {
  return isDashboardResource(value) && isDashboardV2Spec(value.spec);
}

export function isV1DashboardCommand(
  cmd: SaveDashboardCommand<Dashboard | DashboardV2Spec>
): cmd is SaveDashboardCommand<Dashboard> {
  return !isDashboardV2Spec(cmd.dashboard);
}

export function isV1ClassicDashboard(obj: Dashboard | DashboardV2Spec): obj is Dashboard {
  return !isDashboardV2Spec(obj);
}

export function isDashboardV1Resource(value: unknown): value is DashboardWithAccessInfo<DashboardDataDTO> {
  return isDashboardResource(value) && !isDashboardV2Spec(value.spec);
}

export function isV2DashboardCommand(
  cmd: SaveDashboardCommand<Dashboard | DashboardV2Spec>
): cmd is SaveDashboardCommand<DashboardV2Spec> {
  return isDashboardV2Spec(cmd.dashboard);
}

export function buildRestorePayload<T>(dashboard: Resource<T>): ResourceForCreate<T> {
  return {
    metadata: {
      ...dashboard.metadata,
      resourceVersion: '',
      annotations: {
        ...dashboard.metadata.annotations,
        [AnnoKeyGrantPermissions]: 'default',
      },
    },
    spec: dashboard.spec,
  };
}

export function buildSaveDashboardResponseDTO<T extends { title?: string }>(
  dashboard: Resource<T>
): SaveDashboardResponseDTO {
  const slug = slugifyDashboardTitle(dashboard.spec.title ?? '');
  const url = locationUtil.assureBaseUrl(
    getDashboardUrl({
      uid: dashboard.metadata.name,
      currentQueryParams: '',
      slug,
    })
  );

  return {
    uid: dashboard.metadata.name,
    version: dashboard.metadata.generation ?? 0,
    status: 'success',
    url,
    slug,
  };
}

function slugifyDashboardTitle(title: string): string {
  let slug = '';
  let lastCharacterWasInvalid = false;

  for (const originalCharacter of title.trim()) {
    const character = toGoLower(originalCharacter);
    const replacement = slugReplacementMap[character];
    if (replacement !== undefined) {
      if (lastCharacterWasInvalid) {
        slug += '-';
      }
      slug += replacement;
      lastCharacterWasInvalid = false;
      continue;
    }

    if (isValidSlugCharacter(character)) {
      if (lastCharacterWasInvalid) {
        slug += '-';
      }
      slug += character;
      lastCharacterWasInvalid = false;
      continue;
    }

    if (slugOmitCharacters.has(character)) {
      lastCharacterWasInvalid = true;
      continue;
    }

    if (lastCharacterWasInvalid) {
      slug += '-';
    }
    slug += bytesToHex(slugTextEncoder.encode(character));
    lastCharacterWasInvalid = true;
  }

  slug = slug.replace(/^-+|-+$/g, '');

  if (slug === '' || slugTextEncoder.encode(slug).length > 50) {
    return sha1Hex(slug).slice(0, 7);
  }

  return slug;
}

function toGoLower(character: string): string {
  return Array.from(character.toLowerCase())[0] ?? '';
}

function isValidSlugCharacter(character: string): boolean {
  return /^[a-z0-9]$/.test(character);
}

function bytesToHex(bytes: Uint8Array): string {
  let result = '';
  for (const byte of bytes) {
    result += byte.toString(16);
  }
  return result;
}

function sha1Hex(input: string): string {
  const bytes = slugTextEncoder.encode(input);
  const paddedLength = (((bytes.length + 8) >> 6) + 1) << 6;
  const padded = new Uint8Array(paddedLength);
  padded.set(bytes);
  padded[bytes.length] = 0x80;

  const view = new DataView(padded.buffer);
  const bitLength = bytes.length * 8;
  view.setUint32(paddedLength - 8, Math.floor(bitLength / 0x100000000));
  view.setUint32(paddedLength - 4, bitLength >>> 0);

  let h0 = 0x67452301;
  let h1 = 0xefcdab89;
  let h2 = 0x98badcfe;
  let h3 = 0x10325476;
  let h4 = 0xc3d2e1f0;
  const words = new Uint32Array(80);

  for (let chunk = 0; chunk < paddedLength; chunk += 64) {
    for (let i = 0; i < 16; i++) {
      words[i] = view.getUint32(chunk + i * 4);
    }
    for (let i = 16; i < 80; i++) {
      words[i] = rotateLeft(words[i - 3] ^ words[i - 8] ^ words[i - 14] ^ words[i - 16], 1);
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;

    for (let i = 0; i < 80; i++) {
      let f: number;
      let k: number;
      if (i < 20) {
        f = (b & c) | (~b & d);
        k = 0x5a827999;
      } else if (i < 40) {
        f = b ^ c ^ d;
        k = 0x6ed9eba1;
      } else if (i < 60) {
        f = (b & c) | (b & d) | (c & d);
        k = 0x8f1bbcdc;
      } else {
        f = b ^ c ^ d;
        k = 0xca62c1d6;
      }

      const temp = (rotateLeft(a, 5) + f + e + k + words[i]) >>> 0;
      e = d;
      d = c;
      c = rotateLeft(b, 30);
      b = a;
      a = temp;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
  }

  return [h0, h1, h2, h3, h4].map((part) => part.toString(16).padStart(8, '0')).join('');
}

function rotateLeft(value: number, bits: number): number {
  return ((value << bits) | (value >>> (32 - bits))) >>> 0;
}

/**
 * Helper function to extract the stored version from a dashboard resource if conversion failed
 * @param item - Dashboard resource item
 * @returns The stored version string if conversion failed, undefined otherwise
 */
export function getFailedVersion(
  item: Resource<Dashboard | DashboardV2Spec | DashboardDataDTO, Status>
): string | undefined {
  return item.status?.conversion?.failed ? item.status.conversion.storedVersion : undefined;
}

/**
 * Helper function to check if a dashboard resource has a failed conversion from specific versions
 * @param item - Dashboard resource item
 * @param versionPrefixes - Array of version prefixes to check (e.g., ['v1', 'v2'])
 * @returns True if conversion failed and stored version starts with any of the specified prefixes
 */
export function failedFromVersion(
  item: Resource<Dashboard | DashboardV2Spec | DashboardDataDTO, Status>,
  versionPrefixes: string[]
): boolean {
  const storedVersion = getFailedVersion(item);
  return !!storedVersion && versionPrefixes.some((prefix) => storedVersion.startsWith(prefix));
}
