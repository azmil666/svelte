import { test } from '../../assert';
const tick = () => Promise.resolve();

export default test({
	async test({ assert, target }) {
		target.innerHTML = '<custom-element></custom-element>';
		/** @type {any} */
		const el = target.querySelector('custom-element');

		/** @type {string[]} */
		const events = [];
		const custom_before = () => {
			events.push('before');
		};
		const click_before = () => {
			events.push('click_before');
		};
		el.addEventListener('custom', custom_before);
		el.addEventListener('click', click_before);

		await tick();

		el.addEventListener('custom', (e) => {
			events.push(e.detail);
		});
		el.addEventListener('click', () => {
			events.push('click');
		});

		el.shadowRoot.querySelector('button').click();
		assert.deepEqual(events, ['before', 'foo', 'click_before', 'click']);

		el.removeEventListener('custom', custom_before);
		el.removeEventListener('click', click_before);
		el.shadowRoot.querySelector('button').click();
		assert.deepEqual(events, ['before', 'foo', 'click_before', 'click', 'foo', 'click']);

		// Removing a listener before connecting the element
		/** @type {any} */
		const el2 = document.createElement('custom-element');
		/** @type {string[]} */
		const removed_before = [];
		const on_removed_before = () => {
			removed_before.push('called');
		};
		el2.addEventListener('custom', on_removed_before);
		el2.removeEventListener('custom', on_removed_before);
		target.appendChild(el2);
		await tick();
		el2.shadowRoot.querySelector('button').click();
		assert.deepEqual(removed_before, []);

		// Duplicate registration followed by a single removal before connecting
		/** @type {any} */
		const el3 = document.createElement('custom-element');
		/** @type {string[]} */
		const dup_removed = [];
		const on_dup = () => {
			dup_removed.push('called');
		};
		el3.addEventListener('custom', on_dup);
		el3.addEventListener('custom', on_dup);
		el3.removeEventListener('custom', on_dup);
		target.appendChild(el3);
		await tick();
		el3.shadowRoot.querySelector('button').click();
		assert.deepEqual(dup_removed, []);
	}
});
