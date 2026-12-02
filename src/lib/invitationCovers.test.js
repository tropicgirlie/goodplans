import test from 'node:test';
import assert from 'node:assert/strict';
import { invitationCover, validCoverId } from '../../shared/invitation-covers.js';
import { publishRequirements } from './plans.js';
import { hostedPlan } from './hostedPlans.js';

test('dining drafts and legacy coffee-default drafts receive dining artwork', () => {
  for (const title of ['Dinner out', 'Lunch with Tati', 'Sunday brunch', 'Pizza with friends'])
    assert.equal(invitationCover({ title, image: 'scrapbook_coffee_walk.jpg' }).id, 'dining');
  assert.equal(invitationCover({ title: 'Coffee with Mary' }).id, 'together');
  assert.equal(invitationCover({ title: 'Saturday dance class' }).id, 'loud');
  assert.equal(invitationCover({ title: 'Watercolour workshop' }).id, 'make');
});
test('a chosen cover, including text-only invitations, is preserved on another device', () => {
  const event = {id:'cover-event',title:'Dinner out',starts_at:'2030-12-05T18:00:00Z',ends_at:'2030-12-05T20:00:00Z',timezone:'Europe/Dublin',cover_id:'none'};
  assert.equal(invitationCover(hostedPlan(event)).image, null);
  assert.equal(invitationCover(hostedPlan({...event,cover_id:'city'})).id, 'city');
  assert.equal(validCoverId('https://untrusted.example/tracker.png'), false);
  assert.equal(validCoverId('../outside.png'), false);
});
test('publishing prerequisites lead to a usable next action and become ready after completion', () => {
  const plan={title:'Dinner',date:'',hostName:'',time:'18:00',endTime:'20:00',timezone:'Europe/Dublin'};
  assert.deepEqual(publishRequirements(plan,false).filter(r=>!r.ready).map(r=>r.id),['date','hostName','account']);
  const scheduled={...plan,date:'2030-12-05'};
  assert.equal(publishRequirements(scheduled,false).find(r=>!r.ready).action,'Add your name');
  const named={...scheduled,hostName:'Luana'};
  assert.equal(publishRequirements(named,false).find(r=>!r.ready).action,'Sign in to publish');
  assert.ok(publishRequirements(named,true).every(r=>r.ready));
  assert.equal(publishRequirements({...named,endTime:'17:00'},true)[0].ready,false);
});
