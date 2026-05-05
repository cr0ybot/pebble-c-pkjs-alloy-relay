//
// Phone-side PKJS relay
//
// Until Alloy JS can directly access Pebble Health APIs, PKJS can serve as a
// relay between watch C and watch JS layers.
// - Watch C can access health APIs.
// - Watch Alloy JS consumes AppMessage data.
// - PKJS bridges those two watch-side layers by forwarding selected keys.

Pebble.addEventListener("ready", function(_e) {
	console.log("relay: pkjs ready");
});

// AppMessage listener that forwards selected keys back to watch.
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

	// Forward same payload back to watch so alloy Message.onReadable can consume it.
	Pebble.sendAppMessage(
		relay,
		function() { console.log("relay: forwarded appmessage"); },
		function(err) { console.log("relay: forward failed " + JSON.stringify(err)); }
	);
});
