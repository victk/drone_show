export function renderApp(root) {
  root.innerHTML = `
    <main class="min-h-screen bg-slate-50 text-slate-900">
      <div class="mx-auto max-w-6xl px-6 py-10">
        <header class="mb-6">
          <h1 class="text-3xl font-semibold text-slate-900">Stand Registration</h1>
          <p class="mt-1 text-slate-600">
            Enter details, pick a stand, and choose a visit slot.
          </p>
        </header>

        <div class="grid gap-6 lg:grid-cols-3">
          <section class="rounded-xl bg-white p-5 shadow-lg shadow-slate-900/10">
            <h2 class="text-xl font-semibold text-slate-900">Visitor</h2>
            <div class="mt-4 space-y-4">
              <div>
                <label class="text-sm font-medium text-slate-700" for="visitor-select">
                  Existing
                </label>
                <select
                  id="visitor-select"
                  size="6"
                  class="mt-1 w-full rounded-lg border-slate-200"
                ></select>
              </div>
              <div class="flex flex-wrap gap-3">
                <button
                  id="load-visitors"
                  type="button"
                  class="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <span class="inline-flex items-center gap-2">
                    <svg
                      class="h-4 w-4 text-slate-500"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        d="M4.5 12a7.5 7.5 0 0 1 13.5-4.36V5.25a.75.75 0 0 1 1.5 0v4.5a.75.75 0 0 1-.75.75h-4.5a.75.75 0 0 1 0-1.5h2.8A6 6 0 1 0 18 12a.75.75 0 0 1 1.5 0A7.5 7.5 0 0 1 4.5 12z"
                      />
                    </svg>
                    Reload visitors
                  </span>
                </button>
              </div>
              <div>
                <label class="text-sm font-medium text-slate-700" for="visitor-name">
                  New name
                </label>
                <input
                  id="visitor-name"
                  type="text"
                  placeholder="For example, Anna"
                  class="mt-1 w-full rounded-lg border-slate-200"
                />
              </div>
              <div class="flex flex-wrap gap-3">
                <button
                  id="create-visitor"
                  type="button"
                  class="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  Create visitor
                </button>
              </div>
              <small id="visitor-result" class="text-sm font-semibold text-slate-700"></small>
            </div>
          </section>

          <section class="rounded-xl bg-white p-5 shadow-lg shadow-slate-900/10">
            <h2 class="text-xl font-semibold text-slate-900">Visitor bookings</h2>
            <ul id="visitor-bookings" class="mt-4 space-y-2 text-sm text-slate-700"></ul>
            <small id="booking-list-empty" class="mt-3 block text-sm text-slate-500">
              No bookings yet
            </small>
          </section>

          <section class="rounded-xl bg-white p-5 shadow-lg shadow-slate-900/10">
            <h2 class="text-xl font-semibold text-slate-900">Booking</h2>
            <div class="mt-4 space-y-4">
              <div>
                <label class="text-sm font-medium text-slate-700" for="stand-select">Stand</label>
                <select
                  id="stand-select"
                  class="mt-1 w-full rounded-lg border-slate-200"
                ></select>
              </div>
              <div class="flex flex-wrap gap-3">
                <button
                  id="load-stands"
                  type="button"
                  class="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <span class="inline-flex items-center gap-2">
                    <svg
                      class="h-4 w-4 text-slate-500"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        d="M4.5 12a7.5 7.5 0 0 1 13.5-4.36V5.25a.75.75 0 0 1 1.5 0v4.5a.75.75 0 0 1-.75.75h-4.5a.75.75 0 0 1 0-1.5h2.8A6 6 0 1 0 18 12a.75.75 0 0 1 1.5 0A7.5 7.5 0 0 1 4.5 12z"
                      />
                    </svg>
                    Reload stands
                  </span>
                </button>
              </div>
              <div>
                <label class="text-sm font-medium text-slate-700" for="slot-select">Slot</label>
                <select
                  id="slot-select"
                  class="mt-1 w-full rounded-lg border-slate-200"
                ></select>
              </div>
              <div class="flex flex-wrap gap-3">
                <button
                  id="load-slots"
                  type="button"
                  class="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <span class="inline-flex items-center gap-2">
                    <svg
                      class="h-4 w-4 text-slate-500"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        d="M4.5 12a7.5 7.5 0 0 1 13.5-4.36V5.25a.75.75 0 0 1 1.5 0v4.5a.75.75 0 0 1-.75.75h-4.5a.75.75 0 0 1 0-1.5h2.8A6 6 0 1 0 18 12a.75.75 0 0 1 1.5 0A7.5 7.5 0 0 1 4.5 12z"
                      />
                    </svg>
                    Reload slots
                  </span>
                </button>
              </div>
              <div class="flex flex-wrap gap-3">
                <button
                  id="create-booking"
                  type="button"
                  class="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  Create booking
                </button>
              </div>
              <small id="booking-result" class="text-sm font-semibold text-slate-700"></small>
            </div>
          </section>
        </div>

        <section class="mt-6 rounded-xl bg-white p-5 shadow-lg shadow-slate-900/10">
          <h2 class="text-xl font-semibold text-slate-900">Status</h2>
          <p id="error-message" class="mt-2 text-sm font-semibold text-red-600" role="alert"></p>
          <p class="mt-2 text-xs text-slate-500">
            Backend API: <span id="api-url" class="text-slate-700"></span>
          </p>
        </section>
      </div>
    </main>
  `;
}

export function setOptions(selectEl, options, getLabel) {
  selectEl.innerHTML = "";
  for (const option of options) {
    const el = document.createElement("option");
    el.value = option.id;
    el.textContent = getLabel(option);
    selectEl.appendChild(el);
  }
}

export function formatSlot(slot) {
  const start = new Date(slot.start_at).toLocaleString("en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
  const end = new Date(slot.end_at).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${start} — ${end}`;
}
