import test from 'node:test';
import assert from 'node:assert/strict';
import { createInvitationToken, hashInvitationToken, invitationState, tokenHashesEqual } from '../src/services/invitationTokens.js';
import { assertAdminChangeAllowed, safeUserSelect } from '../src/services/userService.js';
import { usersQuery, inviteUserBody, acceptInvitationBody } from '../src/validations/userSchemas.js';
import { hasPermissions, PERMISSIONS as P } from '../src/config/permissions.js';

test('invitation tokens are random, hashed, and constant-safe comparable', () => {
  const a=createInvitationToken(), b=createInvitationToken();
  assert.equal(a.length,64); assert.notEqual(a,b); assert.notEqual(hashInvitationToken(a),a);
  assert.equal(tokenHashesEqual(hashInvitationToken(a),hashInvitationToken(a)),true);
  assert.equal(tokenHashesEqual(hashInvitationToken(a),hashInvitationToken(b)),false);
});
test('invitation state rejects expired, used, and revoked invitations', () => {
  const base={expiresAt:new Date('2030-01-01'),acceptedAt:null,revokedAt:null};
  assert.equal(invitationState(base,new Date('2029-01-01')),'VALID');
  assert.equal(invitationState({...base,expiresAt:new Date('2020-01-01')},new Date('2029-01-01')),'EXPIRED');
  assert.equal(invitationState({...base,acceptedAt:new Date()}),'USED');
  assert.equal(invitationState({...base,revokedAt:new Date()}),'REVOKED');
});
test('last active administrator and self-lockout are prohibited', async () => {
  const target={id:'a',roleName:'ADMIN',accountStatus:'ACTIVE'};
  await assert.rejects(()=>assertAdminChangeAllowed({user:{count:async()=>1}},target,{id:'b'},'SALES'),{code:'LAST_ACTIVE_ADMIN'});
  await assert.rejects(()=>assertAdminChangeAllowed({user:{count:async()=>2}},target,{id:'a'},undefined,'SUSPENDED'),{code:'SELF_LOCKOUT'});
});
test('only ADMIN receives user-management permission', async () => {
  for(const role of ['EXECUTIVE','OPERATIONS','QUALITY_CONTROL','SALES','IMPACT_MANAGER','CLIENT']) assert.equal(await hasPermissions(role,[P.USER_MANAGE]),false);
  assert.equal(await hasPermissions('ADMIN',[P.USER_MANAGE]),true);
});
test('user query and invite bodies are strict and bounded', () => {
  assert.equal(usersQuery.safeParse({limit:'51'}).success,false); assert.equal(usersQuery.safeParse({limit:'20',unknown:'x'}).success,false);
  assert.equal(inviteUserBody.safeParse({name:'Staff User',email:'staff@example.com',role:'CLIENT'}).success,false);
  assert.equal(acceptInvitationBody.safeParse({password:'weak-password'}).success,false);
});
test('safe user projection never includes credentials or invitation hashes', () => {
  assert.equal('password' in safeUserSelect,false); assert.equal('tokenHash' in safeUserSelect,false);
});
