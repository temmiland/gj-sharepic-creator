/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { Link } from 'react-router';
import { Icon } from '@/components/atoms/Icon';
import { Smiley } from '@/components/atoms/Smiley';
import { TemplatePreview } from '@/components/organisms/TemplatePreview';
import { SHARED_DAYS } from '@/constants/retention';
import { sharepicTemplates } from '@/constants/templates';
import './Guide.scss';

const steps = [
	{ title: 'Vorlage wählen', text: 'Such dir unter „Vorlagen“ einen Startpunkt aus. Alles darauf kannst du danach ändern. Gefällt dir der Wechsel nicht, machst du ihn rückgängig.' },
	{ title: 'Inhalt anpassen', text: 'Tippe ein Element an und zieh es an die richtige Stelle. Mit einem Doppelklick springst du direkt in den Text. Unter „Inhalt“ fügst du Überschriften, Texte, Logos, Pfeile, Piktogramme, Sticker und Bilder hinzu oder blendest sie aus.' },
	{ title: 'Farben und Foto einstellen', text: 'Unter „Stil“ wählst du Farbschema und Highlightfarbe. Dort lädst du auch ein eigenes Hintergrundbild hoch und regelst Ausschnitt, Unschärfe und Helligkeit.' },
	{ title: 'Herunterladen', text: 'Mit „Herunterladen“ speicherst du dein Bild als PNG: Sharepics in 1080 × 1350 px, Story-Overlays mit transparentem Hintergrund in 1080 × 1920 px.' },
];

export function Guide() {
	return (
		<div className="guide-page">
			<h1>So <span className="marker">funktioniert’s</span></h1>
			<div className="guide-page__start">
				<ol>
					{steps.map(step => <li key={step.title}><h2>{step.title}</h2><p>{step.text}</p></li>)}
				</ol>
				<div className="guide-page__poster" aria-hidden="true">
					<img className="deco" src="/stickers/zacken-lavendel.svg" alt="" />
					<TemplatePreview template={sharepicTemplates.find(template => template.id === 'climate')!} />
					<Smiley className="deco" />
					<img className="deco" src="/stickers/kringel-schwarz.svg" alt="" />
				</div>
			</div>
			<div className="guide-page__actions">
				<Link to="/sharepics" className="pill pill--dark"><Icon name="image" />Sharepic erstellen</Link>
				<Link to="/story-overlays" className="pill"><Icon name="story" />Story-Overlay erstellen</Link>
			</div>

			<h2>Speichern und teilen</h2>
			<p>Der Editor merkt sich in diesem Browser den letzten Entwurf je Format, auch nach dem Schließen des Tabs. An einem gemeinsam genutzten Gerät löschst du ihn danach unter „Speichern“. Öffne „Sharepic erstellen“ oder „Story-Overlay erstellen“, um weiterzumachen. Ein Vorlagenlink öffnet stattdessen die verlinkte Vorlage.</p>
			<p>Unter „Speichern“ legst du weitere Versionen als eigene Vorlagen ab oder exportierst eine Datei inklusive eigener Bilder. Beim Teilen per Link werden eigene Bilder erst nach deiner Bestätigung hochgeladen. Der Link und die Bilder darin funktionieren {SHARED_DAYS} Tage lang. Willst du etwas länger aufheben, exportiere es als Datei. Ohne Server kannst du sie per Datei weitergeben.</p>
			<h2>Ebenen und Ausrichtung</h2>
			<p>Unter „Inhalt“ liegt die oberste Ebene vorne. Ziehe am Griff oder nutze die Pfeile im geöffneten Element. Dort kannst du es auch duplizieren. Das Schloss schützt vor versehentlichen Änderungen. Beim Verschieben rastet das Element an den Rändern und in der Mitte ein. Halte Alt gedrückt, um es frei zu bewegen. Tippe auf die Prozentzahl, um das Bild wieder einzupassen.</p>

			<h2 className="guide-page__keys">Tastenkürzel<img src="/stickers/funkeln-schwarz.svg" alt="" /></h2>
			<dl>
				<div><dt><kbd>←</kbd> <kbd>→</kbd> <kbd>↑</kbd> <kbd>↓</kbd></dt><dd>Element um 1 px verschieben</dd></div>
				<div><dt><kbd>Umschalt</kbd> + Pfeiltaste</dt><dd>Element um 10 px verschieben</dd></div>
				<div><dt><kbd>Entf</kbd></dt><dd>Element löschen</dd></div>
				<div><dt><kbd>Esc</kbd></dt><dd>Auswahl aufheben</dd></div>
				<div><dt><kbd>Strg/⌘</kbd> + <kbd>Z</kbd></dt><dd>Rückgängig</dd></div>
				<div><dt><kbd>Strg/⌘</kbd> + <kbd>Umschalt</kbd> + <kbd>Z</kbd></dt><dd>Wiederholen</dd></div>
			</dl>
		</div>
	);
}
