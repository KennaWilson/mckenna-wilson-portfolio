/**
 * Shader Gradient Background
 * Creates an animated gradient background using CSS animations
 * Mimics the shader gradient effect with water plane animation
 */

(function() {
	'use strict';

	function initShaderGradient() {
		const bgElement = document.getElementById('shader-gradient-bg');
		if (!bgElement) {
			console.warn('Shader Gradient: Element not found');
			return;
		}

		// The gradient is handled via CSS animations
		// This script just ensures the element is ready
		bgElement.style.display = 'block';
	}

	// Initialize when DOM is ready
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', initShaderGradient);
	} else {
		initShaderGradient();
	}
})();
