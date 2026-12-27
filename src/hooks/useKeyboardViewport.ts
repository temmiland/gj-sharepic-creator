import { useEffect, type RefObject } from 'react';

export function useKeyboardViewport(workspace: RefObject<HTMLDivElement | null>) {
	useEffect(() => {
		const viewport = window.visualViewport;
		const root = workspace.current;
		if (!root || !viewport) return;
		let frame = 0;
		let baseline = viewport.height;
		const update = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => {
				const field = document.activeElement;
				const typing = field instanceof HTMLElement && root.contains(field) && field.matches('textarea, input[type="text"], input[type="number"]');
				if (!typing) baseline = Math.max(viewport.height, window.innerHeight);
				const open = typing && viewport.scale === 1 && Math.max(baseline, window.innerHeight) - viewport.height > 100;
				root.classList.toggle('editor--typing', open);
				if (!open) return;
				root.style.setProperty('--keyboard-height', `${viewport.height}px`);
				root.style.setProperty('--keyboard-top', `${viewport.offsetTop}px`);
				const panel = field.closest('.panel__content');
				if (!panel) return;
				const bounds = panel.getBoundingClientRect();
				const group = field.closest('.wysiwyg-editor, .field')?.getBoundingClientRect();
				const input = group && group.height <= bounds.height - 16 ? group : field.getBoundingClientRect();
				if (input.top < bounds.top + 8 || input.bottom > bounds.bottom - 8) panel.scrollTop += input.top - bounds.top - 8;
			});
		};
		viewport.addEventListener('resize', update);
		viewport.addEventListener('scroll', update);
		root.addEventListener('focusin', update);
		root.addEventListener('focusout', update);
		return () => {
			cancelAnimationFrame(frame);
			viewport.removeEventListener('resize', update);
			viewport.removeEventListener('scroll', update);
			root.removeEventListener('focusin', update);
			root.removeEventListener('focusout', update);
		};
	}, [workspace]);
}
