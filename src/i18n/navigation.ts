import type { Locale } from './config';
import { getLocalizedPath } from './utils';

type NavigationSourceLink = {
	type: 'link';
	key: string;
	label: string;
	href?: string;
	path?: string;
	external?: boolean;
};

type NavigationSourceGroup = {
	type: 'group';
	key: string;
	label: string;
	items: NavigationSourceLink[];
};

type NavigationSourceItem = NavigationSourceLink | NavigationSourceGroup;

export type NavigationLink = {
	type: 'link';
	key: string;
	label: string;
	href: string;
	external?: boolean;
};

export type NavigationGroup = {
	type: 'group';
	key: string;
	label: string;
	items: NavigationLink[];
};

export type NavigationItem = NavigationLink | NavigationGroup;

const navigation = {
	ko: [
		{
			type: 'group',
			key: 'about',
			label: '소개',
			items: [
				{ type: 'link', key: 'about', label: '컨퍼런스 소개', path: 'about' },
				{ type: 'link', key: 'team', label: '준비한 사람들', path: 'team' },
			],
		},
		{
			type: 'group',
			key: 'attend',
			label: '참석하기',
			items: [
				{ type: 'link', key: 'venue', label: '행사장 안내', path: 'venue' },
				{ type: 'link', key: 'transportation', label: '교통', path: 'transportation' },
				{ type: 'link', key: 'coc', label: '행동강령', path: 'coc' },
				{ type: 'link', key: 'entry-to-korea', label: '한국 입국 요건', path: 'entry-to-korea' },
				{ type: 'link', key: 'oversea', label: '해외에서 오시는 분들께', path: 'oversea' },
				{ type: 'link', key: 'visa-letter-request', label: '사증 초청장 요청', path: 'visa-letter-request' },
			],
		},
		{
			type: 'group',
			key: 'program',
			label: '프로그램',
			items: [
				{ type: 'link', key: 'schedules', label: '일정표', path: 'schedules' },
				{ type: 'link', key: 'timetable', label: '한눈에 보기 (A4)', path: 'timetable' },
				{ type: 'link', key: 'sessions', label: '세션 목록', path: 'sessions' },
				{ type: 'link', key: 'live-translation', label: '동시통역', path: 'live-translation' },
				{ type: 'link', key: 'poster-session', label: '포스터 세션', path: 'poster-session' },
				{ type: 'link', key: 'photos', label: '사진', path: 'photos' },
			],
		},
		{
			type: 'group',
			key: 'sponsors',
			label: '후원사 & 개인후원',
			items: [
				{ type: 'link', key: 'sponsors', label: '후원사', path: 'sponsors' },
				{ type: 'link', key: 'patrons', label: '개인후원', path: 'patrons' },
				{ type: 'link', key: 'become-a-sponsor', label: '후원사로 참여하기', path: 'become-a-sponsor' },
			],
		},
		{
			type: 'link',
			key: 'fossforall',
			label: 'fossforall.org',
			href: 'https://fossforall.org',
			external: true,
		},
	],
	en: [
		{
			type: 'group',
			key: 'about',
			label: 'About',
			items: [
				{ type: 'link', key: 'about', label: 'About the Conference', path: 'about' },
				{ type: 'link', key: 'team', label: 'Team', path: 'team' },
			],
		},
		{
			type: 'group',
			key: 'attend',
			label: 'Attend',
			items: [
				{ type: 'link', key: 'venue', label: 'Venue Guide', path: 'venue' },
				{ type: 'link', key: 'transportation', label: 'Transportation', path: 'transportation' },
				{ type: 'link', key: 'coc', label: 'Code of Conduct', path: 'coc' },
				{ type: 'link', key: 'entry-to-korea', label: 'Entry to Korea', path: 'entry-to-korea' },
				{ type: 'link', key: 'oversea', label: 'For Visitors from Overseas', path: 'oversea' },
				{ type: 'link', key: 'visa-letter-request', label: 'Request Visa Invitation Letter', path: 'visa-letter-request' },
			],
		},
		{
			type: 'group',
			key: 'program',
			label: 'Programs',
			items: [
				{ type: 'link', key: 'schedules', label: 'Schedules', path: 'schedules' },
				{ type: 'link', key: 'timetable', label: 'Timetable (A4)', path: 'timetable' },
				{ type: 'link', key: 'sessions', label: 'Sessions', path: 'sessions' },
				{ type: 'link', key: 'live-translation', label: 'Live translation', path: 'live-translation' },
				{ type: 'link', key: 'poster-session', label: 'Poster session', path: 'poster-session' },
				{ type: 'link', key: 'photos', label: 'Photos', path: 'photos' },
			],
		},
		{
			type: 'group',
			key: 'sponsors',
			label: 'Sponsors & Patrons',
			items: [
				{ type: 'link', key: 'sponsors', label: 'Our sponsors', path: 'sponsors' },
				{ type: 'link', key: 'patrons', label: 'Patrons', path: 'patrons' },
				{ type: 'link', key: 'become-a-sponsor', label: 'Become a sponsor', path: 'become-a-sponsor' },
			],
		},
		{
			type: 'link',
			key: 'fossforall',
			label: 'fossforall.org',
			href: 'https://fossforall.org/en/',
			external: true,
		},
	],
} as const satisfies Record<Locale, NavigationSourceItem[]>;

function resolveHref(locale: Locale, item: NavigationSourceLink) {
	if (item.path) {
		return getLocalizedPath(locale, item.path);
	}

	if (item.href?.startsWith('/') && !item.external) {
		return getLocalizedPath(locale, item.href);
	}

	return item.href ?? '#';
}

function resolveLink(locale: Locale, item: NavigationSourceLink): NavigationLink {
	return {
		type: 'link',
		key: item.key,
		label: item.label,
		href: resolveHref(locale, item),
		external: item.external,
	};
}

export function getNavigation(locale: Locale): NavigationItem[] {
	return navigation[locale].map((item) => {
		if (item.type === 'group') {
			return {
				type: 'group',
				key: item.key,
				label: item.label,
				items: item.items.map((child) => resolveLink(locale, child)),
			};
		}

		return resolveLink(locale, item);
	});
}
