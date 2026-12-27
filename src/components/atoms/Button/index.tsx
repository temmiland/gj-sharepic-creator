/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

type ButtonProps = {
	onClick: () => void;
	children?: React.ReactNode;
	disabled?: boolean;
	variant?: 'dark' | 'lime' | 'outline';
};

export function Button({ onClick, children = "Buttontext", disabled, variant = 'dark' }: ButtonProps) {
	return (
		<button type="button" className={`pill pill--${variant}`} onClick={onClick} disabled={disabled}>
			{children}
		</button>
	);
}
