Pebble.addEventListener("ready", function(_e) {
	console.log("relay: pkjs ready");
});

Pebble.addEventListener("appmessage", function(e) {
	if (!e || !e.payload)
		return;

	const payload = e.payload;
	const relay = {};

	if (payload.HEALTH_STEPS !== undefined)
		relay.HEALTH_STEPS = payload.HEALTH_STEPS;
	if (payload.HEART_RATE_BPM !== undefined)
		relay.HEART_RATE_BPM = payload.HEART_RATE_BPM;

	if (Object.keys(relay).length === 0)
		return;

	Pebble.sendAppMessage(
		relay,
		function() { console.log("relay: forwarded appmessage"); },
		function(err) { console.log("relay: forward failed " + JSON.stringify(err)); }
	);
});
