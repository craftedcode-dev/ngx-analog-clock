// Runs before every spec file of the library.
// Spies and fake timers of one test must not leak into the next one.
afterEach(() => {
	vi.restoreAllMocks();
	vi.useRealTimers();
});
