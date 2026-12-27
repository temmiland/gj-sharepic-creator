/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import type { SharePicTemplate, TemplateElement } from '@/types/template';
import { stickers } from './stickers';
import { defaultTemplates } from './default-templates';

type Heading = { lines: string[]; x?: number; y: number; size: number };
type Note = { lines: string[]; x?: number; y: number; width?: number; size?: number; gap?: number };
type Placed = { name: string; x: number; y: number; width: number; rotation?: number };

type Layout = {
	color: string;
	highlight?: string;
	/** Headings without a box behind them */
	plain?: boolean;
	headings: Heading[];
	notes?: Note[];
	icons?: { name: string; x: number; y: number; size: number }[];
	/** Tilted or cropped photos on the canvas, as opposed to the background photo */
	pictures?: Placed[];
	stickers?: Placed[];
	background?: string;
	brightness?: number;
	arrow?: boolean;
	story?: boolean;
};

const PHOTO_RATIO = 1830 / 1560;

function poster(id: string, name: string, layout: Layout): SharePicTemplate {
	const height = layout.story ? 640 : 450;
	const image = (key: string, { x, y, width, rotation = 0 }: Placed, src: string, ratio: number): TemplateElement => (
		{ type: 'image', id: key, visible: true, x, y, src, width, height: Math.round(width * ratio), opacity: 1, rotation }
	);
	const elements: TemplateElement[] = [
		...layout.headings.map(({ lines, x = 26, y, size }, index): TemplateElement => (
			{ type: 'heading', id: `title-${index + 1}`, visible: true, x, y, width: 334 - x, fontSize: size, content: lines, plain: layout.plain }
		)),
		...(layout.notes ?? []).map(({ lines, x = 28, y, width = 332 - x, size = 1.6, gap }, index): TemplateElement => (
			{ type: 'text', id: `text-${index + 1}`, visible: true, x, y, width, content: lines, fontSize: size, paragraphGap: gap }
		)),
		...(layout.icons ?? []).map(({ name: pictogramName, ...rest }, index): TemplateElement => (
			{ type: 'pictogram', id: `icon-${index + 1}`, visible: true, pictogramName, ...rest }
		)),
		...(layout.pictures ?? []).map((picture, index) => image(`picture-${index + 1}`, picture, `/photos/${picture.name}.webp`, PHOTO_RATIO)),
		...(layout.stickers ?? []).map((placed, index) => {
			const { path, ratio } = stickers.find(sticker => sticker.name === placed.name)!;
			return image(`sticker-${index + 1}`, placed, path, ratio);
		}),
		{ type: 'logo', id: 'logo', visible: true, x: 15, y: height - 46, localGroup: 'Sachsen' },
	];
	if (layout.arrow) elements.push({ type: 'arrow', id: 'arrow', visible: true, x: 304, y: height - 54, size: 50 });
	return {
		id, name, version: 1, templateType: layout.story ? 'overlay' : 'sharepic',
		canvas: {
			width: 360, height, colorSetName: layout.color, highlightColorName: layout.highlight ?? 'Light Green',
			backgroundImage: layout.background ? `/photos/${layout.background}.webp` : null,
			backgroundPositionValue: 'center', backgroundBlur: 0, backgroundBrightness: layout.brightness ?? 100,
		},
		elements,
	};
}

/** Every template has its own layout. For another topic, change text, colour or photo instead of adding a copy. */
export const sharepicTemplates: SharePicTemplate[] = [
	poster('demo', 'Demoaufruf', {
		color: 'Light Green', highlight: 'Black', plain: true,
		headings: [{ lines: ['Laut sein'], y: 34, size: 5 }, { lines: ['gegen', 'rechts!'], y: 88, size: 6 }, { lines: ['*Sa, 14 Uhr'], y: 246, size: 4.2 }],
		notes: [{ lines: ['*Augustusplatz, Leipzig*', 'Bring Schilder und Freund*innen mit!'], y: 298, size: 1.5, gap: .3 }],
		stickers: [{ name: 'Zacken Pink', x: 206, y: 40, width: 172, rotation: 8 }, { name: 'Megafon Pink', x: 232, y: 80, width: 116, rotation: -8 }],
	}),
	poster('energy', 'Foto mit Titel', {
		color: 'Black', background: 'windkraft',
		headings: [{ lines: ['Energiewende', '*jetzt!'], y: 40, size: 4.2 }],
	}),
	poster('quote', 'Zitat', {
		color: 'Pink', highlight: 'White', plain: true,
		headings: [{ lines: ['Hier steht', 'dein Zitat,', 'das #hängen#', 'bleibt.'], y: 114, size: 4.7 }],
		notes: [{ lines: ['*Vorname Nachname*, Sprecher*in'], y: 342, size: 1.4 }],
		stickers: [{ name: 'Anführungszeichen Schwarz', x: 28, y: 34, width: 80 }, { name: 'Kringel Hellgrün', x: 176, y: 48, width: 210, rotation: -6 }],
	}),
	poster('housing', 'Foto und Text', {
		color: 'Light Green', highlight: 'Apricot',
		pictures: [{ name: 'wohnen', x: 0, y: -190, width: 360 }],
		headings: [{ lines: ['Wohnen ist', '*Menschenrecht!'], y: 184, size: 3.6 }],
		notes: [{ lines: ['Oben ein starkes Foto, unten Platz für *deine Position.*'], y: 290, size: 1.7 }],
	}),
	poster('active', 'Treppe', {
		color: 'Green',
		headings: [{ lines: ['Werde'], y: 62, size: 7 }, { lines: ['*jetzt'], x: 72, y: 146, size: 7 }, { lines: ['aktiv!'], x: 118, y: 230, size: 7 }],
		stickers: [{ name: 'Zacken Lavendel', x: 226, y: -36, width: 176 }, { name: 'Kringel Schwarz', x: 150, y: 352, width: 190, rotation: -5 }],
	}),
	poster('number', 'Große Zahl', {
		color: 'Black', plain: true,
		headings: [{ lines: ['42 %'], y: 48, size: 13 }],
		notes: [
			{ lines: ['*So stark wirkt eine einzelne Zahl.* Hier erklärst du, was sie bedeutet.'], y: 244, size: 2.1 },
			{ lines: ['Quelle: Studie, Jahr'], x: 206, y: 398, size: 1.2 },
		],
		stickers: [{ name: 'Pinselstrich Pink', x: 26, y: 198, width: 290, rotation: -2 }],
	}),
	poster('review', 'Rückblick', {
		color: 'Lavendel', plain: true,
		headings: [{ lines: ['So war’s!'], y: 20, size: 5.6 }, { lines: ['*CSD Leipzig'], x: 138, y: 366, size: 3.2 }],
		pictures: [{ name: 'regenbogen', x: -24, y: 104, width: 214, rotation: -7 }, { name: 'konzert', x: 172, y: 118, width: 200, rotation: 6 }],
		stickers: [{ name: 'Funkeln Weiß', x: 292, y: 22, width: 52 }],
	}),
	poster('schedule', 'Programm', {
		color: 'Light Green', highlight: 'Lavendel', plain: true,
		headings: [{ lines: ['Was heute in'], y: 34, size: 3.4 }, { lines: ['*Leipzig'], y: 78, size: 7 }, { lines: ['passiert'], y: 164, size: 3.4 }],
		notes: [{ lines: ['*14 Uhr:* Demo ab Hauptbahnhof', '*16 Uhr:* Kundgebung am Markt', '*18 Uhr:* Küfa und Ausklang'], y: 226, size: 1.8 }],
		stickers: [{ name: 'Zacken Lavendel', x: 238, y: -34, width: 158, rotation: 10 }],
	}),
	poster('climate', 'Piktogramm und Titel', {
		color: 'Apricot',
		headings: [{ lines: ['Klima', '*schützen!'], y: 240, size: 5.2 }],
		icons: [{ name: 'Erde', x: 64, y: 12, size: 23 }],
	}),
	poster('demands', 'Drei Forderungen', {
		color: 'Green',
		headings: [
			{ lines: ['Das fordern wir'], y: 32, size: 3.7 },
			{ lines: ['*1'], y: 112, size: 5 }, { lines: ['*2'], y: 206, size: 5 }, { lines: ['*3'], y: 300, size: 5 },
		],
		notes: [
			{ lines: ['*Erste Forderung.* Ein kurzer Satz, der sie erklärt.'], x: 92, y: 100 },
			{ lines: ['*Zweite Forderung.* Ein kurzer Satz, der sie erklärt.'], x: 92, y: 194 },
			{ lines: ['*Dritte Forderung.* Ein kurzer Satz, der sie erklärt.'], x: 92, y: 288 },
		],
	}),
	poster('quote-photo', 'Zitat mit Foto', {
		color: 'Black', highlight: 'Pink', plain: true, background: 'meer', brightness: 85,
		headings: [{ lines: ['Ein Zitat', 'mit #Weitblick.#'], y: 232, size: 4.4 }],
		notes: [{ lines: ['*Vorname Nachname*, Sprecher*in'], y: 340, size: 1.4 }],
		stickers: [{ name: 'Anführungszeichen Weiß', x: 32, y: 156, width: 82 }],
	}),
	poster('myth', 'Mythos und Fakt', {
		color: 'Gradient 4',
		headings: [{ lines: ['Mythos'], y: 36, size: 4.6 }, { lines: ['*Fakt'], x: 208, y: 214, size: 5.4 }],
		notes: [
			{ lines: ['„Hier steht eine Behauptung, die du oft hörst.“'], y: 92, width: 260, size: 1.8 },
			{ lines: ['Und hier steht, *was wirklich stimmt.* Nenn am besten eine Quelle.'], x: 72, y: 278, width: 262, size: 1.8 },
		],
		arrow: true,
	}),
	poster('position', 'Stellungnahme', {
		color: 'Lavendel', arrow: true,
		headings: [{ lines: ['Statement'], y: 54, size: 5.8 }, { lines: ['zur Abstimmung'], y: 125, size: 2.6 }, { lines: ['*im Landtag'], y: 161, size: 4.6 }],
		notes: [{ lines: ['*Kurz und klar:* Hier steht in zwei bis drei Sätzen, was ihr fordert und warum.'], y: 232, size: 1.9 }],
	}),
	poster('checklist', 'Checkliste', {
		color: 'White', highlight: 'Pink',
		headings: [{ lines: ['*Demo-Packliste'], y: 34, size: 3.8 }],
		icons: [{ name: 'Flasche', x: 22, y: 102, size: 8.4 }, { name: 'Banner', x: 22, y: 200, size: 8.4 }, { name: 'Trillerpfeife', x: 22, y: 298, size: 8.4 }],
		notes: [
			{ lines: ['*Wasser und Snacks* für mindestens drei Stunden'], x: 126, y: 102, size: 1.7 },
			{ lines: ['*Schild oder Banner* mit deiner Botschaft'], x: 126, y: 200, size: 1.7 },
			{ lines: ['*Pfeife oder Trommel,* damit ihr gehört werdet'], x: 126, y: 298, size: 1.7 },
		],
	}),
	poster('news', 'Nachricht', {
		color: 'Gradient 3', highlight: 'White', plain: true, arrow: true,
		headings: [{ lines: ['Das ist #heute#', '#im Landtag#', 'passiert.'], y: 38, size: 4.3 }],
		notes: [{ lines: ['Fass die Nachricht hier in *zwei bis drei Sätzen* zusammen. Schreib so, wie du es Freund*innen erzählen würdest.', '*Und wir? Bleiben dran.*'], y: 196, size: 1.8 }],
	}),
	poster('join', 'Riesenschrift', {
		color: 'Apricot', plain: true,
		headings: [{ lines: ['Mach', 'mit!'], y: 26, size: 11 }],
		notes: [{ lines: ['*Du willst was verändern? Wir auch.*', 'Komm vorbei und lern uns kennen.'], y: 292, gap: .3 }],
		stickers: [{ name: 'Zacken Hellgrün', x: 242, y: 144, width: 150, rotation: 12 }],
	}),
	...defaultTemplates.filter(template => ['event', 'textOnly'].includes(template.id)),
];

export const heroTemplates = ['demo', 'number', 'quote-photo'].map(id => sharepicTemplates.find(template => template.id === id)!);

export const storyTemplates: SharePicTemplate[] = [
	poster('story-meeting', 'Titel unten', {
		color: 'Black', story: true,
		headings: [{ lines: ['Komm', '*vorbei!'], y: 418, size: 4.5 }],
	}),
	poster('story-today', 'Titel oben', {
		color: 'White', highlight: 'Pink', story: true,
		headings: [{ lines: ['*Heute', 'geht’s los!'], y: 62, size: 4.6 }],
		stickers: [{ name: 'Zacken Lavendel', x: 262, y: 26, width: 120 }],
	}),
	poster('story-question', 'Fragerunde', {
		color: 'White', highlight: 'Pink', story: true,
		headings: [{ lines: ['Frag'], y: 96, size: 8 }, { lines: ['*uns!'], x: 126, y: 191, size: 8 }],
		notes: [{ lines: ['%Hier drunter passt dein Fragen-Sticker%'], x: 60, y: 304, size: 1.5 }],
		stickers: [{ name: 'Zacken Hellgrün', x: 188, y: 26, width: 190, rotation: 8 }],
	}),
	poster('story-event', 'Termin', {
		color: 'Black', highlight: 'Pink', story: true,
		headings: [{ lines: ['Offenes Treffen'], y: 372, size: 3.6 }, { lines: ['*Di, 18:30'], y: 418, size: 6 }],
		notes: [{ lines: ['%Grünen Quartier, Leipzig%'], y: 492, size: 1.7 }],
	}),
	poster('story-demo', 'Piktogramm und Titel', {
		color: 'Lavendel', story: true,
		headings: [{ lines: ['Gemeinsam', '*auf die Straße!'], y: 417, size: 3.75 }],
		icons: [{ name: 'Streikfaust', x: 64, y: 1, size: 23 }],
	}),
];
