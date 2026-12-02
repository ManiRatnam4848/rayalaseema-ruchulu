import test from 'node:test';
import assert from 'node:assert/strict';
import { buildNotificationEmail, validateCateringRequest } from './validate.ts';

const TODAY = '2026-12-02';
const good = {
  name: '  Priya   Reddy ',
  contact: 'priya@example.com',
  eventDate: '2026-12-20',
  guestCount: '40',
  preference: 'Vegetarian Feast',
  notes: 'Mild spice for kids',
  website: '',
};

test('a good request passes and is tidied up', () => {
  const r = validateCateringRequest(good, TODAY);
  assert.ok(r.ok && !r.isBot);
  if (r.ok && !r.isBot) {
    assert.equal(r.value.name, 'Priya Reddy');
    assert.equal(r.value.guestCount, 40);
    assert.equal(r.value.preference, 'Vegetarian Feast');
  }
});

test('phone numbers are accepted as contact', () => {
  const r = validateCateringRequest({ ...good, contact: '(972) 555-0101' }, TODAY);
  assert.ok(r.ok);
});

test('bots that fill the hidden field are silently ignored', () => {
  const r = validateCateringRequest({ ...good, website: 'http://spam.example' }, TODAY);
  assert.deepEqual(r, { ok: true, isBot: true });
});

test('bad requests are refused with a reason per field', () => {
  const r = validateCateringRequest(
    { name: 'A', contact: 'nope', eventDate: '2026-02-30', guestCount: '5', preference: 'Buffet' },
    TODAY
  );
  assert.equal(r.ok, false);
  if (!r.ok) {
    assert.deepEqual(Object.keys(r.errors).sort(), ['contact', 'eventDate', 'guestCount', 'name', 'preference']);
  }
});

test('dates in the past or more than 2 years away are refused; today is fine', () => {
  const past = validateCateringRequest({ ...good, eventDate: '2026-12-01' }, TODAY);
  assert.ok(!past.ok && past.errors.eventDate?.includes('past'));
  const far = validateCateringRequest({ ...good, eventDate: '2029-01-01' }, TODAY);
  assert.ok(!far.ok && far.errors.eventDate?.includes('2 years'));
  assert.ok(validateCateringRequest({ ...good, eventDate: TODAY }, TODAY).ok);
});

test('guest counts must be whole numbers within limits', () => {
  for (const guestCount of ['9', '10.5', 'many', '6000']) {
    const r = validateCateringRequest({ ...good, guestCount }, TODAY);
    assert.ok(!r.ok && r.errors.guestCount, `accepted ${guestCount}`);
  }
});

test('non-object bodies are refused', () => {
  assert.equal(validateCateringRequest(null, TODAY).ok, false);
  assert.equal(validateCateringRequest('hi', TODAY).ok, false);
});

test('the notification email escapes HTML from the form', () => {
  const email = buildNotificationEmail({
    name: '<script>alert(1)</script>',
    contact: 'x@y.com',
    eventDate: '2026-12-20',
    guestCount: 40,
    preference: 'Vegetarian Feast',
    notes: 'line1\nline2',
  });
  assert.ok(!email.html.includes('<script>'));
  assert.ok(email.html.includes('&lt;script&gt;'));
  assert.ok(email.html.includes('line1<br>line2'));
  assert.match(email.subject, /40 guests on Sunday, December 20, 2026/);
});
