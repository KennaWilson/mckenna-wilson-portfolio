/**
 * Navigation Menu Animation
 * GSAP-based dropdown menu with image reveals
 */

(function() {
	'use strict';

	// Wait for GSAP to be available
	function initNavMenu() {
		if (typeof gsap === 'undefined') {
			console.warn('Nav Menu: GSAP is required but not loaded');
			setTimeout(initNavMenu, 100);
			return;
		}

		const menuButton = document.querySelector('[data-nav="menu-button"]');
		const bottomWrapper = document.querySelector('[data-nav="bottom-wrapper"]');
		const bottomLines = document.querySelectorAll('[data-nav="bottom-line"]');
		const bottomLinks = document.querySelectorAll('[data-nav="bottom-link"]');
		const linkImgs = document.querySelectorAll('[data-nav="link-img"]');
		const menuLines = document.querySelectorAll('[data-nav="menu-line"]');

		if (!menuButton || !bottomWrapper) {
			console.warn('Nav Menu: Required elements not found');
			return;
		}

		let isOpen = false;

		// Create timeline for menu animation
		const menuTimeline = gsap.timeline({ paused: true });

		// Animation for opening menu
		function openMenu() {
			if (isOpen) return;
			isOpen = true;
			bottomWrapper.classList.remove('is-hidden');

			// Animate bottom wrapper
			gsap.set(bottomWrapper, { clipPath: 'inset(100% 0% 0% 0%)' });
			gsap.to(bottomWrapper, {
				clipPath: 'inset(0% 0% 0% 0%)',
				duration: 1,
				ease: 'power4.inOut'
			});

			// Animate lines
			bottomLines.forEach((line, index) => {
				gsap.set(line, { clipPath: 'inset(1px 100% 1.15px 0%)' });
				gsap.to(line, {
					clipPath: 'inset(1px 0% 1.15px 0%)',
					duration: 0.8,
					delay: 0.2 + index * 0.1,
					ease: 'power4.inOut'
				});
			});

			// Animate links
			bottomLinks.forEach((link, index) => {
				gsap.set(link, { y: '100%' });
				gsap.to(link, {
					y: '0%',
					duration: 0.8,
					delay: 0.3 + index * 0.1,
					ease: 'power4.out'
				});

				// Add fade-in class for number
				setTimeout(() => {
					link.classList.add('fade-in');
				}, 500 + index * 100);
			});

			// Animate images
			linkImgs.forEach((imgWrapper, index) => {
				gsap.set(imgWrapper, { scale: 0.8, opacity: 0 });
				gsap.to(imgWrapper, {
					scale: 1,
					opacity: 1,
					duration: 0.6,
					delay: 0.4 + index * 0.1,
					ease: 'power3.out'
				});
			});

			// Animate menu lines
			gsap.to(menuLines[0], {
				rotation: 45,
				y: 4,
				duration: 0.3,
				ease: 'power2.inOut'
			});
			gsap.to(menuLines[1], {
				rotation: -45,
				y: -4,
				duration: 0.3,
				ease: 'power2.inOut'
			});
		}

		// Animation for closing menu
		function closeMenu() {
			if (!isOpen) return;
			isOpen = false;

			// Reverse animations
			gsap.to(bottomWrapper, {
				clipPath: 'inset(100% 0% 0% 0%)',
				duration: 0.8,
				ease: 'power4.inOut',
				onComplete: () => {
					bottomWrapper.classList.add('is-hidden');
				}
			});

			bottomLines.forEach((line) => {
				gsap.to(line, {
					clipPath: 'inset(1px 100% 1.15px 0%)',
					duration: 0.6,
					ease: 'power4.inOut'
				});
			});

			bottomLinks.forEach((link) => {
				gsap.to(link, {
					y: '100%',
					duration: 0.6,
					ease: 'power4.in'
				});
				link.classList.remove('fade-in');
			});

			linkImgs.forEach((imgWrapper) => {
				gsap.to(imgWrapper, {
					scale: 0.8,
					opacity: 0,
					duration: 0.5,
					ease: 'power3.in'
				});
			});

			// Reset menu lines
			gsap.to(menuLines[0], {
				rotation: 0,
				y: 0,
				duration: 0.3,
				ease: 'power2.inOut'
			});
			gsap.to(menuLines[1], {
				rotation: 0,
				y: 0,
				duration: 0.3,
				ease: 'power2.inOut'
			});
		}

		// Toggle menu
		function toggleMenu() {
			if (isOpen) {
				closeMenu();
			} else {
				openMenu();
			}
		}

		// Event listeners
		menuButton.addEventListener('click', (e) => {
			e.preventDefault();
			toggleMenu();
		});

		// Close menu when clicking on a link
		bottomLinks.forEach(link => {
			link.addEventListener('click', () => {
				setTimeout(() => {
					closeMenu();
				}, 300);
			});
		});

		// Image hover effects
		bottomLinks.forEach((link, index) => {
			const imgWrappers = link.closest('.nav_bottom_link-wrapper').querySelectorAll('[data-nav="link-img"]');
			
			link.addEventListener('mouseenter', () => {
				imgWrappers.forEach(imgWrapper => {
					gsap.to(imgWrapper.querySelector('img'), {
						scale: 1.1,
						duration: 0.4,
						ease: 'power2.out'
					});
				});
			});

			link.addEventListener('mouseleave', () => {
				imgWrappers.forEach(imgWrapper => {
					gsap.to(imgWrapper.querySelector('img'), {
						scale: 1,
						duration: 0.4,
						ease: 'power2.out'
					});
				});
			});
		});
	}

	// Initialize when DOM is ready
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', initNavMenu);
	} else {
		initNavMenu();
	}
})();
