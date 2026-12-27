/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import type { TemplateType } from '@/types/template';
import { sharepicTemplates } from './sharepics';
import { storyTemplates } from './stories';

export { sharepicTemplates, storyTemplates };

export const getGallery = (type: TemplateType) => type === 'overlay' ? storyTemplates : sharepicTemplates;

/** Shown in the collage on the home page */
export const heroTemplates = ['demo', 'number', 'quote-photo'].map(id => sharepicTemplates.find(template => template.id === id)!);

/** Former defaults the server still delivers. The gallery replaces them. */
export const retiredTemplateIds = ['titleOnly', 'titleAndText', 'pictogramOnly', 'story-top', 'story-bottom'];
