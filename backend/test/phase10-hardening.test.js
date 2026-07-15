import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { withSerializableTransaction } from '../src/services/serializableTransaction.js';
import { AppError } from '../src/errors/AppError.js';
import { errorHandler } from '../src/errors/handler.js';
import { getEmailDeliveryConfig, sendStaffInvitationEmail } from '../src/services/emailProvider.js';
import { compensationAccountAction } from '../src/services/userService.js';
import { isTerminalJobFailure } from '../src/jobs/emailJobs.js';
import { invitationProducerConnectionOptions } from '../src/queues/invitationProducer.js';

test('serializable helper requests Serializable and retries bounded P2034 conflicts', async () => {
  let calls=0; const client={$transaction:async(fn,options)=>{calls++;assert.equal(options.isolationLevel,'Serializable');if(calls<3)throw Object.assign(new Error('conflict'),{code:'P2034'});return fn({});}};
  assert.equal(await withSerializableTransaction(client,async()=> 'ok',{maxRetries:3}),'ok'); assert.equal(calls,3);
});
test('serializable helper does not retry unrelated errors or exceed its bound', async () => {
  let calls=0; const client={$transaction:async()=>{calls++;throw Object.assign(new Error('conflict'),{code:'P2034'});}};
  await assert.rejects(()=>withSerializableTransaction(client,()=>{}, {maxRetries:2}),{code:'P2034'}); assert.equal(calls,3);
  const other={$transaction:async()=>{throw Object.assign(new Error('bad'),{code:'P2002'});}}; await assert.rejects(()=>withSerializableTransaction(other,()=>{}),{code:'P2002'});
});
test('production error responses preserve safe operational 4xx messages but hide 5xx', () => {
  const old=process.env.NODE_ENV;process.env.NODE_ENV='production';
  const capture=(err)=>{let body,status;errorHandler(err,{id:'r',originalUrl:'/x',method:'GET'},{status(v){status=v;return this;},json(v){body=v;}},()=>{});return{body,status};};
  assert.equal(capture(new AppError('Safe conflict',409,'SAFE')).body.error.message,'Safe conflict');
  assert.equal(capture(new Error('secret')).body.error.message,'Internal server error'); process.env.NODE_ENV=old;
});
test('Phase 10 source enforces invitation role sync and production delivery guard', () => {
  const service=fs.readFileSync(new URL('../src/services/userService.js',import.meta.url),'utf8'); const controller=fs.readFileSync(new URL('../src/controllers/userController.js',import.meta.url),'utf8');
  assert.match(service,/staffInvitation\.updateMany[\s\S]*data: \{ roleName: role \}/); assert.match(controller,/EMAIL_DELIVERY_UNAVAILABLE/); assert.match(controller,/await import\('\.\.\/queues\/invitationProducer\.js'\)/); assert.match(controller,/compensateFailedInvitation/);
});
test('failed reinvite compensation preserves existing invited account', () => {
  assert.equal(compensationAccountAction(false),'KEEP_INVITED');
  assert.equal(compensationAccountAction(true),'DELETE');
});
test('only terminal worker attempt triggers invitation lifecycle failure', () => {
  assert.equal(isTerminalJobFailure({attemptsMade:1,opts:{attempts:3}}),false);
  assert.equal(isTerminalJobFailure({attemptsMade:3,opts:{attempts:3}}),true);
});
test('invitation producer is bounded and disables offline buffering', () => {
  assert.equal(invitationProducerConnectionOptions.enableOfflineQueue,false);
  assert.equal(invitationProducerConnectionOptions.maxRetriesPerRequest,1);
  assert.ok(invitationProducerConnectionOptions.connectTimeout<=2000);
});
test('terminal failure source revokes live invite without disabling invited user', () => {
  const source=fs.readFileSync(new URL('../src/services/userService.js',import.meta.url),'utf8');
  const handlerStart=source.indexOf('export async function handleInvitationDeliveryFailure');
  const handlerEnd=source.indexOf('export async function assertAdminChangeAllowed',handlerStart);
  const handler=source.slice(handlerStart,handlerEnd);
  assert.match(handler,/revokedAt: new Date/);assert.doesNotMatch(handler,/accountStatus:\s*'DISABLED'/);assert.doesNotMatch(handler,/activationUrl|tokenHash/);
});
test('Resend delivery configuration requires provider, key, and sender', () => {
  assert.equal(getEmailDeliveryConfig({EMAIL_PROVIDER:'resend',RESEND_API_KEY:'key',EMAIL_FROM:'from@example.com'}).configured,true);
  assert.equal(getEmailDeliveryConfig({EMAIL_PROVIDER:'resend',EMAIL_FROM:'from@example.com'}).configured,false);
  assert.equal(getEmailDeliveryConfig({EMAIL_PROVIDER:'smtp',RESEND_API_KEY:'key',EMAIL_FROM:'from@example.com'}).configured,false);
});
test('Resend provider posts invitation and rejects non-2xx responses', async () => {
  const env={EMAIL_PROVIDER:'resend',RESEND_API_KEY:'secret',EMAIL_FROM:'from@example.com'};let request;
  await sendStaffInvitationEmail({to:'staff@example.com',name:'Staff',role:'SALES',activationUrl:'https://example.com/activate'}, {env,fetchImpl:async(url,options)=>{request={url,options};return{ok:true,json:async()=>({id:'mail'})};}});
  assert.equal(request.url,'https://api.resend.com/emails');assert.match(request.options.headers.Authorization,/Bearer secret/);assert.doesNotMatch(request.options.body,/RESEND_API_KEY/);
  await assert.rejects(()=>sendStaffInvitationEmail({to:'x',role:'SALES',activationUrl:'x'},{env,fetchImpl:async()=>({ok:false,status:422,text:async()=> 'rejected'})}),/422/);
});
