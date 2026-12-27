/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { Icon, type IconName } from '@/components/atoms/Icon';
import './ToolButton.scss';

type ToolButtonProps = Omit<React.ComponentProps<'button'>, 'children'> & {
	icon: IconName;
	/** Read out by screen readers, also shown as tooltip unless there is a title */
	label: string;
	iconSize?: number;
	danger?: boolean;
};

export function ToolButton({ icon, label, title = label, iconSize = 18, danger, ...props }: ToolButtonProps) {
	return (
		<button type="button" className={`tool-button${danger ? ' tool-button--danger' : ''}`} aria-label={label} title={title} {...props}>
			<Icon name={icon} size={iconSize} />
		</button>
	);
}
