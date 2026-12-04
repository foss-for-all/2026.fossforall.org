import { pretalx } from '../config';
import type { Locale } from '../i18n/config';
import {
	getSessionTranslation,
	getSpeakerTranslation,
	type SessionTranslation,
	type SpeakerTranslation,
} from './translations';

type LocalizedName = string | Record<string, string>;
interface Slot { start?: string | null; end?: string | null; room?: { name: LocalizedName } | null }
interface Submission {
	code: string;
	title: string;
	abstract?: string | null;
	description?: string | null;
	speakers: string[];
	submission_type: number;
	track?: number | null;
	content_locale?: string | null;
	resources?: { resource: string; description?: string | null; is_public?: boolean }[];
	slots?: Slot[];
	created?: string | null;
}
interface Speaker { code: string; name: string; biography?: string | null; avatar_url?: string | null }
interface NamedItem { id: number; name: LocalizedName }
interface Program { submissions: Submission[]; speakers: Speaker[]; tracks: NamedItem[]; types: NamedItem[]; started: boolean; visible: Set<string> }
export interface SessionSpeaker { code: string; slug: string; name: string; biography: string; avatar?: string; translation?: SpeakerTranslation }
export interface SessionResource { url: string; label: string }
export interface Session {
	code: string;
	slug: string;
	title: string;
	type: string;
	keynote: boolean;
	abstract: string;
	description: string;
	speakers: SessionSpeaker[];
	track: string;
	language: string;
	start?: string;
	end?: string;
	room?: string;
	url?: string;
	feedback?: string;
	video?: string;
	resources: SessionResource[];
	translation?: SessionTranslation;
}
export interface SessionGroup { id: number; name: string; keynote: boolean; sessions: Session[] }
export interface SpeakerProfile extends SessionSpeaker { sessions: Session[] }

export const sessionLabels = {
	ko: {
		title: '세션 목록', description: '컨퍼런스 세션과 발표자를 만나 보세요.',
		feedback: '피드백 보내기', video: '영상 보기', pretalx: 'Pretalx에서 보기',
		resources: '발표 자료', resourceBadge: '발표 자료', videoBadge: '영상',
		empty: '아직 공개된 세션이 없습니다. 곧 다시 확인해 주세요.',
		unavailable: '세션 목록을 불러올 수 없습니다. Pretalx에서 프로그램을 확인해 주세요.',
		program: 'Pretalx에서 프로그램 보기', unknownType: '세션', unknownSpeaker: '발표자 추후 공개',
		type: '유형', track: '트랙', language: '언어', time: '시간', room: '장소',
		speakers: '발표자', speaker: '발표자', links: '링크', speakerSessions: '발표', keynotes: '기조연사', allSessions: '전체 세션 보기',
		translate: '기계 번역', bilingualButton: '기계 번역', showOriginal: '원문 보기',
		titleTranslatedFootnote: '* 제목은 기계 번역되었습니다',
		titlesTranslatedFootnote: '* 제목은 기계 번역되었습니다',
		translatedNotice: '기계 번역된 내용입니다. 정확하지 않을 수 있습니다.',
		translatedTitleNotice: '제목이 기계 번역되었습니다. 정확하지 않을 수 있습니다.',
		translatedListNotice: '영어 발표 제목이 기계 번역되었습니다. 정확하지 않을 수 있습니다.',
		translatedSessionTitlesNotice: '발표 제목이 기계 번역되었습니다. 정확하지 않을 수 있습니다.',
		bilingualNotice: '원문에 이미 한국어와 영어가 함께 있습니다.',
	},
	en: {
		title: 'Sessions', description: 'Explore the conference sessions and meet our speakers.',
		feedback: 'Give feedback', video: 'Watch video', pretalx: 'View on Pretalx',
		resources: 'Materials', resourceBadge: 'Materials', videoBadge: 'Video',
		empty: 'No sessions have been published yet. Check back soon.',
		unavailable: 'The session list is currently unavailable. Please check the program on Pretalx.',
		program: 'View program on Pretalx', unknownType: 'Session', unknownSpeaker: 'Speaker to be announced',
		type: 'Type', track: 'Track', language: 'Language', time: 'Time', room: 'Room',
		speakers: 'Speakers', speaker: 'Speaker', links: 'Links', speakerSessions: 'Sessions', keynotes: 'Keynote Speakers', allSessions: 'View all sessions',
		translate: 'Show AI translation', bilingualButton: 'AI translation', showOriginal: 'Show original',
		titleTranslatedFootnote: '* Title is AI-translated',
		titlesTranslatedFootnote: '* Titles are AI-translated',
		translatedNotice: 'AI-translated from Korean. May be inaccurate.',
		translatedTitleNotice: 'Title is AI-translated from Korean. May be inaccurate.',
		translatedListNotice: 'Korean session titles are AI-translated.',
		translatedSessionTitlesNotice: 'Korean session titles are AI-translated.',
		bilingualNotice: 'The original text already includes both Korean and English.',
	},
} as const;

export function localizedName(name: LocalizedName | undefined, locale: Locale): string {
	return typeof name === 'string' ? name : name?.[locale] || name?.en || Object.values(name ?? {})[0] || '';
}

function localizedTrack(name: LocalizedName | undefined, locale: Locale): string {
	const value = localizedName(name, locale);
	if (locale === 'en' && /[\uAC00-\uD7A3]/.test(value)) {
		const match = value.match(/\(([^()]*[A-Za-z][^()]*)\)\s*$/);
		if (match) return match[1].trim();
	}
	return value;
}

// Keep reference link definitions so Markdown reference links resolve when summarizing one language of a bilingual text.
export function extractLocaleSummary(text: string, locale: Locale): string {
	const refs: string[] = [];
	const blocks: string[] = [];
	for (const raw of text.replace(/\r\n?/g, '\n').split(/\n\s*\n/)) {
		const kept: string[] = [];
		for (const line of raw.split('\n')) {
			if (/^\s*\[[^\]]+\]:\s+\S+/.test(line)) refs.push(line);
			else kept.push(line);
		}
		const block = kept.join('\n').trim();
		if (block && !/^(?:#{1,6}\s|[-*_]{3,}$)/.test(block)) blocks.push(block);
	}
	const matches = blocks.filter((block) => {
		const plain = block.replace(/\]\([^)]*\)|https?:\/\/\S+/g, '');
		const hangul = plain.match(/[\uAC00-\uD7A3]/g)?.length ?? 0;
		const latin = plain.match(/[A-Za-z]/g)?.length ?? 0;
		return locale === 'en' ? latin > 0 && latin > hangul * 4 : hangul > 0 && hangul * 3 >= latin;
	});
	if (!matches.length) return text;
	return [...matches, ...refs].join('\n\n');
}

// Only an explicit "not there" hides content; any other failure throws, so CI keeps the deployed site.
async function exists(url: string): Promise<boolean> {
	const response = await fetch(url, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(15000) });
	if (response.ok) return true;
	if ([403, 404, 410].includes(response.status)) return false;
	throw new Error(`${url} returned ${response.status}`);
}

// Pretalx accepts feedback only after a talk has started.
async function hasStarted(): Promise<boolean> {
	try {
		const response = await fetch(`${pretalx.baseUrl}/api/events/${pretalx.eventSlug}/`, { signal: AbortSignal.timeout(15000) });
		if (!response.ok) throw new Error(`Pretalx event returned ${response.status}`);
		const { date_from }: { date_from: string } = await response.json();
		return new Date() >= new Date(`${date_from}T00:00:00+09:00`);
	} catch (error) {
		if (process.env.CI) throw error;
		return false;
	}
}

async function fetchPages<T>(endpoint: string): Promise<T[]> {
	const base = new URL(`${pretalx.baseUrl}/api/events/${pretalx.eventSlug}/`);
	let next: URL | null = new URL(endpoint, base);
	const results: T[] = [];
	const visited = new Set<string>();
	while (next) {
		// Reverse proxies may cause Pretalx to advertise HTTP pagination links.
		// Upgrade links on the configured host before sending authenticated requests.
		if (base.protocol === 'https:' && next.protocol === 'http:' && next.host === base.host) {
			next.protocol = 'https:';
		}
		// Only send the token to this event's API, including on paginated requests.
		if (next.origin !== base.origin || !next.pathname.startsWith(base.pathname)) {
			throw new Error(`Unexpected Pretalx pagination destination: ${next.origin}${next.pathname}`);
		}
		if (visited.has(next.href)) {
			throw new Error(`Repeated Pretalx pagination page for ${endpoint.split('?')[0]}`);
		}
		visited.add(next.href);
		const response = await fetch(next, {
			headers: {
				'Pretalx-Version': 'v2',
				...(import.meta.env.PRETALX_TOKEN ? { Authorization: `Token ${import.meta.env.PRETALX_TOKEN}` } : {}),
			},
			signal: AbortSignal.timeout(15000),
			redirect: 'error',
		});
		if (!response.ok) throw new Error(`Pretalx ${endpoint.split('?')[0]} returned ${response.status}`);
		const data: { results: T[]; next?: string | null } = await response.json();
		if (!Array.isArray(data.results)) throw new Error('Invalid Pretalx response');
		results.push(...data.results);
		next = data.next ? new URL(data.next, next) : null;
	}
	return results;
}

function parseResourceUrl(raw: string): URL | undefined {
	try {
		const url = new URL(raw, pretalx.baseUrl);
		return ['https:', 'http:'].includes(url.protocol) ? url : undefined;
	} catch { return undefined; }
}

function isVideoHost(hostname: string): boolean {
	return hostname === 'youtu.be' || hostname === 'youtube.com' || hostname.endsWith('.youtube.com');
}

function videoUrl(resources: Submission['resources']): string | undefined {
	for (const item of resources ?? []) {
		if (item.is_public === false) continue;
		const url = parseResourceUrl(item.resource);
		if (url && isVideoHost(url.hostname)) return url.href;
	}
	return undefined;
}

function sessionResources(resources: Submission['resources'], fallbackLabel: string): SessionResource[] {
	const items: SessionResource[] = [];
	for (const item of resources ?? []) {
		if (item.is_public === false) continue;
		const url = parseResourceUrl(item.resource);
		if (!url || isVideoHost(url.hostname)) continue;
		items.push({ url: url.href, label: item.description?.trim() || fallbackLabel });
	}
	return items;
}

let program: Promise<Program> | undefined;

// Every page shares one set of API requests per build.
function loadProgram(): Promise<Program> {
	if (program) return program;
	program = (async () => {
		// Without a token the API returns nothing, which would publish an empty programme.
		if (process.env.CI && !import.meta.env.PRETALX_TOKEN) throw new Error('PRETALX_TOKEN is not set');
		const [submissions, speakers, tracks, types, started] = await Promise.all([
			fetchPages<Submission>('submissions/?state=confirmed&expand=resources,slots,slots.room'),
			fetchPages<Speaker>('speakers/'),
			fetchPages<NamedItem>('tracks/'),
			fetchPages<NamedItem>('submission-types/'),
			hasStarted(),
		]);
		// Talk pages are public only once the talk is featured or in a released schedule.
		const visible = new Set<string>();
		await Promise.all(submissions.map(async ({ code }) => {
			if (await exists(talkUrl(code))) visible.add(code);
		}));
		// A broken avatar would fail the image build step.
		const presenting = new Set(submissions.flatMap((submission) => submission.speakers));
		await Promise.all(speakers.filter(({ code, avatar_url }) => presenting.has(code) && avatar_url).map(async (speaker) => {
			if (!await exists(speaker.avatar_url!).catch(() => false)) speaker.avatar_url = null;
		}));
		return { submissions, speakers, tracks, types, started, visible };
	})();
	// Do not keep a failed load for the life of the dev server.
	program.catch(() => { program = undefined; });
	return program;
}

// Keeps the title's own letters (Hangul, Hanja, kana, accents) like Namuwiki does; browsers percent-encode them.
// Long titles keep their main title (before ":" or " - ") and are cut at a word boundary.
// The code at the end keeps the URL unique.
export function slugify(code: string, text: string): string {
	const clean = (part: string) => part.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
	const words = clean(text.split(/:| - /)[0]) || clean(text);
	const chars = [...words];
	const short = chars.length <= 50 ? words : chars.slice(0, 51).join('').replace(/-[^-]*$/, '');
	return [short, code.toLowerCase()].filter(Boolean).join('-');
}

function talkUrl(code: string) {
	return `${pretalx.baseUrl}/${pretalx.eventSlug}/talk/${encodeURIComponent(code)}/`;
}

function typeRank(name: LocalizedName | undefined) {
	const names = typeof name === 'string' ? name : Object.values(name ?? {}).join(' ');
	if (/keynote|기조/i.test(names)) return 0;
	if (/lightning|라이트닝/i.test(names)) return 2;
	if (/session|talk|세션|발표/i.test(names)) return 1;
	return 3;
}

function toSession(submission: Submission, data: Program, locale: Locale): Session {
	const typeName = data.types.find((type) => type.id === submission.submission_type)?.name;
	const slot = submission.slots?.find((candidate) => candidate.start);
	const url = data.visible.has(submission.code) ? talkUrl(submission.code) : undefined;
	const abstract = submission.abstract ?? '';
	const description = submission.description ?? '';
	const body = [abstract, description].filter(Boolean).join('\n\n');
	return {
		code: submission.code,
		slug: slugify(submission.code, submission.title),
		title: submission.title,
		type: localizedName(typeName, locale) || sessionLabels[locale].unknownType,
		keynote: typeRank(typeName) === 0,
		abstract,
		description,
		speakers: submission.speakers.flatMap((code) => {
			const speaker = data.speakers.find((candidate) => candidate.code === code);
			if (!speaker) return [];
			const biography = speaker.biography ?? '';
			return [{
				code,
				slug: slugify(code, speaker.name),
				name: speaker.name,
				biography,
				avatar: speaker.avatar_url ?? undefined,
				translation: getSpeakerTranslation(code, biography, locale),
			}];
		}),
		track: localizedTrack(data.tracks.find((track) => track.id === submission.track)?.name, locale),
		language: submission.content_locale || '',
		start: slot?.start ?? undefined,
		end: slot?.end ?? undefined,
		room: localizedName(slot?.room?.name, locale) || undefined,
		url,
		feedback: url && data.started ? `${url}feedback/` : undefined,
		video: videoUrl(submission.resources),
		resources: sessionResources(submission.resources, sessionLabels[locale].resources),
		translation: getSessionTranslation(submission.code, submission.title, body, locale),
	};
}

export async function getSessions(locale: Locale): Promise<{ groups: SessionGroup[]; unavailable: boolean }> {
	try {
		const data = await loadProgram();
		const groups = new Map<number, SessionGroup>();
		const isLightning = (submission: Submission) =>
			typeRank(data.types.find((type) => type.id === submission.submission_type)?.name) === 2;
		// Published talks from Pretalx plus confirmed lightning talks (which have no individual schedule slots).
		for (const submission of data.submissions.filter((submission) => data.visible.has(submission.code) || isLightning(submission))) {
			const session = toSession(submission, data, locale);
			const id = submission.submission_type;
			if (!groups.has(id)) groups.set(id, { id, name: session.type, keynote: session.keynote, sessions: [] });
			groups.get(id)!.sessions.push(session);
		}
		// Pinned talks first, then schedule order, then registration order.
		const pinned = (code: string) => (pretalx.pinned as readonly string[]).indexOf(code) >>> 0;
		const created = new Map(data.submissions.map((submission) => [submission.code, submission.created ?? '']));
		for (const group of groups.values()) {
			group.sessions.sort((a, b) => pinned(a.code) - pinned(b.code)
				|| (a.start ?? '\uffff').localeCompare(b.start ?? '\uffff')
				|| created.get(a.code)!.localeCompare(created.get(b.code)!));
		}
		const rank = (group: SessionGroup) => typeRank(data.types.find((type) => type.id === group.id)?.name);
		return { groups: [...groups.values()].sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name, locale)), unavailable: false };
	} catch (error) {
		// Fail CI builds so a transient outage does not replace the deployed list.
		if (process.env.CI) throw error;
		console.warn('Unable to load sessions:', error instanceof Error ? error.message : 'Unknown error');
		return { groups: [], unavailable: true };
	}
}

export async function getSpeakers(locale: Locale): Promise<SpeakerProfile[]> {
	const { groups } = await getSessions(locale);
	const profiles = new Map<string, SpeakerProfile>();
	for (const session of groups.flatMap((group) => group.sessions)) {
		for (const speaker of session.speakers) {
			if (!profiles.has(speaker.code)) profiles.set(speaker.code, { ...speaker, sessions: [] });
			profiles.get(speaker.code)!.sessions.push(session);
		}
	}
	return [...profiles.values()];
}
