let loadingContainer;
let canvas;
let ctx;
let bgColor;

// --- Configuration for the animation ---
let config = {
	numDots: 25,
	minDotRadius: 1.0, // Minimum possible radius for a dot
	maxDotRadius: 5.0, // Maximum possible radius for a dot
	dotColor: "",
	lineColor: "",
	maxDistance: 120,
	velocityFactor: 0.5,
	popDuration: 50,
	lifespan: 10,
	dyingDuration: 50,
	// Properties for circular pattern, will be set in initAnimation
	centerX: 0,
	centerY: 0,
	patternRadius: 0, // This initial value is overridden in initAnimation
	patternInnerRatio: 0.01,
};

let dots = [];
let animationFrameId;

// --- Utility Functions ---
function random(min, max) {
	return Math.random() * (max - min) + min;
}

function distance(p1, p2) {
	const dx = p1.x - p2.x;
	const dy = p1.y - p2.y;
	return Math.sqrt(dx * dx + dy * dy);
}

function hexToRgb(hex) {
	let r = 0,
		g = 0,
		b = 0;
	// 3 digits
	if (hex.length === 4) {
		r = parseInt(hex[1] + hex[1], 16);
		g = parseInt(hex[2] + hex[2], 16);
		b = parseInt(hex[3] + hex[3], 16);
	}
	// 6 digits
	else if (hex.length === 7) {
		r = parseInt(hex[1] + hex[2], 16);
		g = parseInt(hex[3] + hex[4], 16);
		b = parseInt(hex[5] + hex[6], 16);
	}
	return { r, g, b };
}

// --- Dot Class ---
class Dot {
	constructor() {
		// Initial position and radius will be set by reset
		this.reset();
	}

	reset() {
		// Calculate position within the circular pattern
		const angle = random(0, Math.PI * 2);
		// Allow dots to spawn from a small inner radius up to the main pattern radius
		// config.patternRadius is calculated in initAnimation
		const r = random(
			config.patternRadius * config.patternInnerRatio,
			config.patternRadius
		);

		this.x = config.centerX + Math.cos(angle) * r;
		this.y = config.centerY + Math.sin(angle) * r;

		this.vx = random(-config.velocityFactor, config.velocityFactor);
		this.vy = random(-config.velocityFactor, config.velocityFactor);

		// Set a random maxRadius for each dot
		this.maxRadius = random(config.minDotRadius, config.maxDotRadius);
		this.radius = 0; // Start with radius 0 for pop-in effect
		this.alpha = 0; // Start fully transparent for pop-in

		this.state = "popping"; // 'popping', 'alive', 'dying'
		this.animationProgress = 0; // Used for pop, alive, and dying phases
		this.currentLifespan = 0;
	}

	draw() {
		if (this.radius <= 0) return; // Don't draw if invisible

		ctx.beginPath();
		ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
		const colorRgb = hexToRgb(config.dotColor);
		ctx.fillStyle = `rgba(${colorRgb.r}, ${colorRgb.g}, ${colorRgb.b}, ${this.alpha})`;
		ctx.fill();
	}

	update() {
		this.animationProgress++;

		if (this.state === "popping") {
			if (this.animationProgress < config.popDuration) {
				const t = this.animationProgress / config.popDuration;
				// Ease-out cubic for smooth pop
				this.radius = this.maxRadius * (1 - Math.pow(1 - t, 3));
				this.alpha = t; // Fade in
			} else {
				this.radius = this.maxRadius;
				this.alpha = 1;
				this.state = "alive";
				this.animationProgress = 0; // Reset for next phase (lifespan)
			}
		} else if (this.state === "alive") {
			this.currentLifespan++;
			if (this.currentLifespan >= config.lifespan) {
				this.state = "dying";
				this.animationProgress = 0; // Reset for dying animation
			}
		} else if (this.state === "dying") {
			if (this.animationProgress < config.dyingDuration) {
				const t = this.animationProgress / config.dyingDuration;
				this.radius = this.maxRadius * (1 - t); // Shrink
				this.alpha = 1 - t; // Fade out
			} else {
				// Dot has died, reset it to a new position and state
				this.reset();
				return; // Skip movement for this frame as it just respawned
			}
		}

		// Movement
		this.x += this.vx;
		this.y += this.vy;

		// Boundary checks (wrap around canvas edges)
		const buffer = this.maxRadius + 5;
		if (this.x < -buffer) this.x = canvas.width + buffer;
		if (this.x > canvas.width + buffer) this.x = -buffer;
		if (this.y < -buffer) this.y = canvas.height + buffer;
		if (this.y > canvas.height + buffer) this.y = -buffer;
	}
}

// --- Animation Setup ---
function initAnimation() {
	const loadingRect = loadingContainer.getBoundingClientRect();
	// Canvas takes most of the screen, but pattern is centered
	canvas.width = loadingRect.width;
	canvas.height = loadingRect.height; // Keep some space for "Loading..." text

	// Update config for circular pattern
	config.centerX = canvas.width / 2;
	config.centerY = canvas.height / 2;
	// Radius is a portion of the smaller canvas dimension, ensuring circle fits
	// This overrides the config.patternRadius initial value.
	config.patternRadius = Math.min(config.centerX, config.centerY) * 0.75;

	// Re-create dots if they already exist, or create them initially
	// This ensures they adopt the new circular pattern and random radii on resize.
	dots = [];
	for (let i = 0; i < config.numDots; i++) {
		dots.push(new Dot());
	}
}

// --- Animation Loop ---
function animate() {
	// Clear canvas with a semi-transparent background for a trail effect
	ctx.fillStyle = bgColor;
	ctx.fillRect(0, 0, canvas.width, canvas.height);

	dots.forEach((dot) => {
		dot.update();
		dot.draw();
	});

	const baseLineColorRgb = hexToRgb(config.lineColor);
	for (let i = 0; i < dots.length; i++) {
		for (let j = i + 1; j < dots.length; j++) {
			// Only draw lines if both dots are mostly visible
			if (
				dots[i].alpha > 0.1 &&
				dots[j].alpha > 0.1 &&
				dots[i].radius > 0.5 &&
				dots[j].radius > 0.5
			) {
				const d = distance(dots[i], dots[j]);
				if (d < config.maxDistance) {
					// Calculate line opacity based on distance AND average alpha of the two dots
					const distanceOpacity = 1 - d / config.maxDistance;
					const averageDotAlpha = (dots[i].alpha + dots[j].alpha) / 2;
					const finalLineOpacity =
						distanceOpacity * averageDotAlpha * 0.65;

					if (finalLineOpacity > 0.01) {
						// Only draw if reasonably visible
						ctx.beginPath();
						ctx.moveTo(dots[i].x, dots[i].y);
						ctx.lineTo(dots[j].x, dots[j].y);
						ctx.lineWidth = 0.35 + finalLineOpacity * 1.1;
						ctx.strokeStyle = `rgba(${baseLineColorRgb.r}, ${baseLineColorRgb.g}, ${baseLineColorRgb.b}, ${finalLineOpacity})`;
						ctx.stroke();
					}
				}
			}
		}
	}
	animationFrameId = requestAnimationFrame(animate);
}

function setProps(_loadingContainer, _canvas, _ctx, _bgColor, _dotColor, _lineColor) {
	loadingContainer = _loadingContainer;
	canvas = _canvas;
	ctx = _ctx;
    bgColor = _bgColor;
	config.dotColor = _dotColor;
	config.lineColor = _lineColor;
}

export { initAnimation, animate, setProps };
