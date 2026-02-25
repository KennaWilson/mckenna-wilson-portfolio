/**
 * Menu Main
 */

import { preloadImages } from './menu-utils.js';
import { Menu } from './menu-menu.js';

(function() {
	'use strict';

	function initMenu() {
		// Wait for GSAP
		if (typeof gsap === 'undefined') {
			console.warn('Menu: GSAP is required but not loaded');
			setTimeout(initMenu, 100);
			return;
		}

		const menuSection = document.querySelector('.menu-section');
		if (!menuSection) {
			console.warn('Menu: .menu-section not found');
			return;
		}

		// Preload images then remove loader (loading class)
		preloadImages('.menu-section .stack__img').then(() => {
			document.body.classList.remove('loading');
		});

		// Clean up any character splitting on content titles
		const contentTitles = menuSection.querySelectorAll('.content__title');
		contentTitles.forEach(title => {
			// Remove any .char elements and restore original text
			const chars = title.querySelectorAll('.char');
			if (chars.length > 0) {
				const text = Array.from(chars).map(char => char.textContent).join('');
				title.textContent = text;
			}
			// Remove splitting attributes
			delete title.dataset.splitting;
		});

		// Initialize Menu
		const menuEl = menuSection.querySelector('.menu');
		if (menuEl) {
			new Menu(menuEl);
			console.log('Menu: Initialized');
		} else {
			console.warn('Menu: .menu element not found');
		}
	}

	// Initialize when DOM and GSAP are ready
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', () => {
			setTimeout(initMenu, 100);
		});
	} else {
		setTimeout(initMenu, 100);
	}

	// Also try on window load
	window.addEventListener('load', () => {
		if (typeof gsap !== 'undefined') {
			setTimeout(initMenu, 100);
		}
	});
})();
