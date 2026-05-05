#include <pebble.h>
#include <message_keys.auto.h>

//
// C entrypoint
//
// Pebble Health APIs are available to C, not directly to Alloy JS.
// This file samples health data in C, then sends AppMessage payloads that PKJS
// relays back to watch JS.
//
// Data flow:
// 1) Read health metrics from HealthService.
// 2) Write HEALTH_STEPS + HEART_RATE_BPM into AppMessage dictionary.
// 3) Send payload to phone.
// 4) PKJS forwards payload back to watch JS.
//
// Stability notes:
// - Does not spam send attempts on startup, as the channel may not be ready.
// - Retry failures with a single timer to avoid outbox pressure loops.
// - Keep cadence low (minute tick) to keep memory and transport pressure low.

static AppTimer *s_retry_timer = NULL;

static void schedule_retry(uint32_t ms);

static void send_health_snapshot(void) {
	// On emulators these often return 0. Device testing is required for
	// meaningful values.
	int32_t steps = (int32_t)health_service_sum_today(HealthMetricStepCount);
	int32_t heart_rate = (int32_t)health_service_peek_current_value(HealthMetricHeartRateBPM);

	DictionaryIterator *iter = NULL;
	AppMessageResult result = app_message_outbox_begin(&iter);
	if (result != APP_MSG_OK) {
		// Typical at startup if the channel is not ready yet.
		APP_LOG(APP_LOG_LEVEL_WARNING, "RELAY: outbox_begin failed: %d (retry)", (int)result);
		schedule_retry(2000);
		return;
	}

	dict_write_int32(iter, MESSAGE_KEY_HEALTH_STEPS, steps);
	dict_write_int32(iter, MESSAGE_KEY_HEART_RATE_BPM, heart_rate);

	result = app_message_outbox_send();
	if (result != APP_MSG_OK) {
		// Keep retry serialized via one timer so we never create a retry storm.
		APP_LOG(APP_LOG_LEVEL_WARNING, "RELAY: outbox_send failed: %d (retry)", (int)result);
		schedule_retry(2000);
		return;
	}

	APP_LOG(APP_LOG_LEVEL_INFO, "RELAY: sent steps=%ld bpm=%ld", (long)steps, (long)heart_rate);
}

static void retry_timer_handler(void *context) {
	(void)context;
	s_retry_timer = NULL;
	send_health_snapshot();
}

static void schedule_retry(uint32_t ms) {
	// At most one pending retry at a time.
	if (s_retry_timer)
		return;
	s_retry_timer = app_timer_register(ms, retry_timer_handler, NULL);
}

static void minute_tick_handler(struct tm *tick_time, TimeUnits units_changed) {
	(void)tick_time;
	(void)units_changed;
	send_health_snapshot();
}

// Main entry point for the watch app.
int main(void) {
	Window *w = window_create();
	window_stack_push(w, true);

	// Subscribe to periodic health sample for the relay.
	tick_timer_service_subscribe(MINUTE_UNIT, minute_tick_handler);

	// Starts the Alloy runtime.
	moddable_createMachine(NULL);

	window_destroy(w);
}
