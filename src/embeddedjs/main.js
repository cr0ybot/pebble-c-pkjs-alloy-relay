import Poco from "commodetto/Poco";
import Message from "pebble/message";

//
// Watch-side Alloy UI
//
// This file is the final consumer of relayed health data and the watchface
// UI renderer.
// It receives AppMessage payloads (relayed by PKJS) and renders steps + BPM.
//
// Data flow into this file:
// C health sample -> phone PKJS forward -> watch Message.onReadable -> draw()

const render = new Poco(screen);
const font = new render.Font("Bitham-Black", 30);
const black = render.makeColor(0, 0, 0);
const white = render.makeColor(255, 255, 255);

// Initialize with placeholder values until the first PKJS relay arrives.
let stepsToday = -1;
let heartRateBpm = -1;

// AppMessage interface to receive relayed health data from PKJS.
const message = new Message({
	keys: ["HEALTH_STEPS", "HEART_RATE_BPM"],
	// Small buffers keep memory pressure low.
	input: 128,
	output: 128,
	// Listener for incoming messages from PKJS.
	onReadable() {
		const data = message.read();
		if (data.has("HEALTH_STEPS"))
			stepsToday = data.get("HEALTH_STEPS");
		if (data.has("HEART_RATE_BPM"))
			heartRateBpm = data.get("HEART_RATE_BPM");
		console.log(`relay: watch js received steps=${stepsToday} bpm=${heartRateBpm}`);
		// Trigger a redraw with the new data.
		draw();
	},
});

/**
 * Helper for drawing centered text on the screen.
 *
 * @param {string} text Text to draw
 * @param {integer} y   Y coordinate to draw the text at
 */
function centerText(text, y) {
	const width = render.getTextWidth(text, font);
	render.drawText(text, font, black, (render.width - width) >> 1, y);
}

/**
 * Helper to format the current time as HH:MM for display.
 *
 * @returns {string}
 */
function formatNow() {
	const now = new Date();
	const h = now.getHours();
	const m = now.getMinutes();
	const hh = String(h).padStart(2, "0");
	const mm = String(m).padStart(2, "0");
	return `${hh}:${mm}`;
}

/**
 * Helper to format the steps count for display.
 *
 * @returns {string}
 */
function formatSteps() {
	// Negative means "not received yet".
	if (stepsToday < 0)
		return "steps: --";
	return `steps: ${stepsToday}`;
}

/**
 * Helper to format the heart rate for display.
 *
 * @returns {string}
 */
function formatHeartRate() {
	// Negative means "not received yet".
	if (heartRateBpm < 0)
		return "bpm: --";
	return `bpm: ${heartRateBpm}`;
}

/**
 * Draw the watchface UI with the current time, steps, and heart rate.
 */
function draw() {
	render.begin();
	render.fillRectangle(white, 0, 0, render.width, render.height);
	centerText(formatNow(), 24);
	centerText(formatSteps(), 92);
	centerText(formatHeartRate(), 150);
	render.end();
}

/**
 * Redraw the watchface every minute to keep the time display updated.
 */
watch.addEventListener("minutechange", function() {
	draw();
});

draw();
