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
import { TemplatePreview } from '@/components/organisms/TemplatePreview';
import type { SharePicTemplate } from '@/types/template';
import './TemplateLink.scss';

/** Preview that opens the template in the matching editor. */
export function TemplateLink({ template }: { template: SharePicTemplate }) {
	const editor = template.templateType === 'overlay' ? '/story-overlays' : '/sharepics';
	return (
		<Link className="template-link" to={`${editor}?vorlage=${encodeURIComponent(template.id)}`}>
			<TemplatePreview template={template} />
			<span>{template.name} <Icon name="external" size={17} /></span>
		</Link>
	);
}
