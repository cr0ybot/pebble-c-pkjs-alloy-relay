import Poco from "commodetto/Poco";
import Message from "pebble/message";

const render = new Poco(screen);
const font = new render.Font("Bitham-Black", 30);
const black = render.makeColor(0, 0, 0);
const white = render.makeColor(255, 255, 255);

let stepsToday = -1;
let heartRateBpm = -1;

const message = new Message({
	keys: ["HEALTH_STEPS", "HEART_RATE_BPM"],
	input: 128,
	output: 128,
	onReadable() {
		const data = message.read();
		if (data.has("HEALTH_STEPS"))
			stepsToday = data.get("HEALTH_STEPS");
		if (data.has("HEART_RATE_BPM"))
			heartRateBpm = data.get("HEART_RATE_BPM");
		console.log(`relay: watch js received steps=${stepsToday} bpm=${heartRateBpm}`);
		draw();
	},
});

function centerText(text, y) {
	const width = render.getTextWidth(text, font);
	render.drawText(text, font, black, (render.width - width) >> 1, y);
}

function formatNow() {
	const now = new Date();
	const h = now.getHours();
	const m = now.getMinutes();
	const hh = String(h).padStart(2, "0");
	const mm = String(m).padStart(2, "0");
	return `${hh}:${mm}`;
}

function formatSteps() {
	if (stepsToday < 0)
		return "steps: --";
	return `steps: ${stepsToday}`;
}

function formatHeartRate() {
	if (heartRateBpm < 0)
		return "bpm: --";
	return `bpm: ${heartRateBpm}`;
}

function draw() {
	render.begin();
	render.fillRectangle(white, 0, 0, render.width, render.height);
	centerText(formatNow(), 24);
	centerText(formatSteps(), 92);
	centerText(formatHeartRate(), 150);
	render.end();
}

watch.addEventListener("minutechange", function() {
	draw();
});

draw();
