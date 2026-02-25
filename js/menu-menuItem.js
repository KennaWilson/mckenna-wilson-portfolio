/**
 * Menu Item Class
 */

import { MouseMoveController } from './menu-mouseMoveController.js';

export class MenuItem {
	constructor(DOM_el) {
		this.DOM = {
			el: DOM_el
		};
		if (!this.DOM.el) {
			console.warn('MenuItem: Element not found');
			return;
		}
		
		this.DOM.el.dataset.splitting = '';
		
		// image stack
		this.DOM.imgStack = document.getElementById(this.DOM.el.dataset.stack);
		if (!this.DOM.imgStack) {
			console.warn('MenuItem: Stack not found', this.DOM.el.dataset.stack);
			return;
		}
		// stack images
		this.DOM.stackImages = this.DOM.imgStack.querySelectorAll('img');

		// content elements
		this.DOM.content = document.getElementById(this.DOM.el.dataset.content);
		if (!this.DOM.content) {
			console.warn('MenuItem: Content not found', this.DOM.el.dataset.content);
			return;
		}
		this.DOM.contentTitle = this.DOM.content.querySelector('.content__title');
		// Disable character splitting for content titles to prevent overlapping
		if (this.DOM.contentTitle) {
			// Remove any existing splitting attributes and characters
			delete this.DOM.contentTitle.dataset.splitting;
			// Remove any .char elements that might have been created
			const chars = this.DOM.contentTitle.querySelectorAll('.char');
			chars.forEach(char => {
				const parent = char.parentNode;
				if (parent) {
					parent.replaceChild(document.createTextNode(char.textContent), char);
				}
			});
			// Normalize text nodes
			this.DOM.contentTitle.normalize();
		}
		this.DOM.contentText = this.DOM.content.querySelector('.content__text');
		
		// the item moves as we move the mouse
		// start and end movement boundaries
		if (typeof gsap !== 'undefined') {
			const boundariesItem = {x: gsap.utils.random(-10,10), y: gsap.utils.random(-15,15), r: gsap.utils.random(-2,2)};
			this.mouseMoveItemController = new MouseMoveController(this.DOM.el, boundariesItem);
			
			const boundariesStack = {x: 50, y: 100};
			this.mouseMoveStackController = new MouseMoveController(this.DOM.imgStack, boundariesStack);
		}

		// Use Splitting if available
		if (typeof Splitting !== 'undefined') {
			Splitting();
			// (Splitting) chars for the menu item text
			this.DOM.chars = this.DOM.el.querySelectorAll('.char');
			// (Splitting) chars for the content title - disabled to prevent overlapping
			// if (this.DOM.contentTitle) {
			// 	this.DOM.contentTitleChars = this.DOM.contentTitle.querySelectorAll('.char');
			// }
			this.DOM.contentTitleChars = [];
		} else {
			this.DOM.chars = [];
			this.DOM.contentTitleChars = [];
		}
	}
	// show the vertical images stack behind the menu
	showImageStack() {
		if (typeof gsap === 'undefined' || !this.DOM.imgStack) return;
		gsap.killTweensOf(this.DOM.imgStack);
		
		// "glitch" effect on the images
		gsap.timeline()
		.set(this.DOM.imgStack, {
			opacity: 0.5,
		}, 0.04)
		.set(this.DOM.stackImages, {
			x: () => `${gsap.utils.random(-8,8)}%`
		}, 0.04)
		.set(this.DOM.imgStack, {
			opacity: 0.2
		}, '+=0.04')
		.set(this.DOM.stackImages, {
			x: () => `${gsap.utils.random(-8,8)}%`,
			rotation: () => gsap.utils.random(-2,2)
		}, '+=0.04')
		.set(this.DOM.imgStack, {
			opacity: 0.5
		}, '+=0.04')
		.set(this.DOM.stackImages, {
			x: '0%',
			y: '0%',
			rotation: 0
		}, '+=0.04');
	}
	hideImageStack() {
		if (typeof gsap === 'undefined' || !this.DOM.imgStack) return;
		gsap.killTweensOf(this.DOM.imgStack);
		gsap.set(this.DOM.imgStack, {opacity: 0});
	}
	startItemMouseMoveMotion() {
		if (this.mouseMoveItemController) {
			this.mouseMoveItemController.start();
		}
	}
	stopItemMouseMoveMotion() {
		if (this.mouseMoveItemController) {
			this.mouseMoveItemController.stop();
		}
	}
	startStackMouseMoveMotion() {
		if (this.mouseMoveStackController) {
			this.mouseMoveStackController.start();
		}
	}
	stopStackMouseMoveMotion() {
		if (this.mouseMoveStackController) {
			this.mouseMoveStackController.stop();
		}
	}
	// glitch image stack when hovering on the close button
	glitch() {
		if (typeof gsap === 'undefined' || !this.DOM.imgStack) return;
		gsap.killTweensOf(this.DOM.imgStack);

		gsap.timeline()
		.set(this.DOM.imgStack, {
			opacity: 0.2
		}, 0.04)
		.set(this.DOM.stackImages, {
			x: () => `+=${gsap.utils.random(-15,15)}%`,
			y: () => `+=${gsap.utils.random(-15,15)}%`,
			opacity: () => gsap.utils.random(1,10)/10
		}, 0.08)
		.set(this.DOM.imgStack, {
			opacity: 0.4
		}, '+=0.04')
		.set(this.DOM.stackImages, {
			y: () => `+=${gsap.utils.random(-8,8)}%`,
			rotation: () => gsap.utils.random(-2,2),
			opacity: () => gsap.utils.random(1,10)/10,
			scale: () => gsap.utils.random(75,95)/100
		}, '+=0.06')
		.set(this.DOM.imgStack, {
			opacity: 1
		}, '+=0.06')
		.set(this.DOM.stackImages, {
			x: (_, t) => t.dataset.tx,
			y: (_, t) => t.dataset.ty,
			rotation: (_, t) => t.dataset.r,
			opacity: 1,
			scale: 1
		}, '+=0.06');
	}
}
