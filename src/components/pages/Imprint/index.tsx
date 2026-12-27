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
import './Imprint.scss';

export function Imprint() {
	return (
		<div className="hdg-imprint">
				<img className="deco" src="/stickers/zacken-lavendel.svg" alt="" />
			<img className="deco" src="/stickers/funkeln-schwarz.svg" alt="" />
			<h1><span className="marker">Impressum</span></h1>
				<h2>Anbieterin</h2>
				<p>Temmi Pietsch<br/>c/o Autorenglück #23155<br/>Albert-Einstein-Straße 47<br/>D-02977 Hoyerswerda<br/>Keine Pakete oder Päckchen - Annahme wird verweigert!</p>
				<h2>Kontakt</h2>
				<p>E-Mail: welcome@temmi.land</p>
				<p>Wir sind weder verpflichtet noch bereit, an einem Streitbeilegungsverfahren teilzunehmen.</p>
				<h2>Datenschutz</h2>
				<p>Wir wissen, dass Dir Datenschutz wichtig ist. Daher legen wir großen Wert auf den Schutz Deiner persönlichen Daten. Weitere Informationen findest Du in unserer <Link to="/datenschutz">Datenschutzerklärung</Link>.</p>
				<h2>Haftung für Links</h2>
				<p>Unser Angebot enthält Links zu externen Webseiten Dritter, deren Inhalte wir nicht beeinflussen können. Aus diesem Grund übernehmen wir keine Haftung für diese fremden Inhalte. Verantwortlich für die Inhalte der verlinkten Seiten sind ausschließlich deren jeweilige Anbieter oder Betreiber. Zum Zeitpunkt der Verlinkung haben wir die verlinkten Seiten auf mögliche Rechtsverstöße überprüft und konnten keine rechtswidrigen Inhalte feststellen. Eine ständige inhaltliche Kontrolle der verlinkten Seiten ist jedoch ohne konkrete Hinweise auf Rechtsverletzungen nicht zumutbar. Sollten uns Rechtsverletzungen bekannt werden, werden wir derartige Links umgehend entfernen.</p>
		</div>
	);
}
