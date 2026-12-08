import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import {fixture} from './flow-fixture.mjs';
import {createMyPassportHandlers} from '../dist/index.js';
test('Express routes bind and clear the browser cookie and reject callback replay',async t=>{
  const f=fixture();let identity;
  const handlers=createMyPassportHandlers({flow:f.flow,onLogin:async result=>{identity=result.identity;},successPath:'/account'});
  const app=express();app.get('/login',handlers.login);app.get('/callback',handlers.callback);
  const server=app.listen(0,'127.0.0.1');await new Promise(resolve=>server.once('listening',resolve));t.after(()=>server.close());
  const origin='http://127.0.0.1:'+server.address().port;
  const login=await fetch(origin+'/login',{redirect:'manual'});assert.equal(login.status,303);
  const cookie=login.headers.get('set-cookie');assert.match(cookie,/HttpOnly/);assert.match(cookie,/Secure/);assert.match(cookie,/SameSite=Lax/);
  const headers={cookie:cookie.split(';')[0]};
  const callback=await fetch(origin+'/callback?code=code&state='+f.session.state,{headers,redirect:'manual'});
  assert.equal(callback.status,303);assert.equal(callback.headers.get('location'),'https://shop.example/account');assert.match(callback.headers.get('set-cookie'),/Max-Age=0/);assert.equal(identity.subject,'pairwise-user');
  const replay=await fetch(origin+'/callback?state='+f.session.state,{headers,redirect:'manual'});assert.equal(replay.status,400);assert.equal(f.exchanges(),1);
});
