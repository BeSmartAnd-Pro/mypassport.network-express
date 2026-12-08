import type {RequestHandler} from 'express';
import {parse, serialize} from 'cookie';
import {LoginFlow, successUrl, type LoginResult} from '@besmartandpro/mypassport.network-client';
export interface ExpressLoginOptions {flow: LoginFlow; onLogin: (result: LoginResult, request: Parameters<RequestHandler>[0], response: Parameters<RequestHandler>[1]) => Promise<void>; successPath?: string; cookieName?: string}
export function createMyPassportHandlers({flow, onLogin, successPath = '/', cookieName = 'mypassport_login'}: ExpressLoginOptions): {login: RequestHandler; callback: RequestHandler} {
  const destination = successUrl(flow, successPath);
  const cookie = {httpOnly:true, sameSite:'lax' as const, secure:flow.redirectUri.protocol === 'https:', path:'/'};
  return {
    login: async (_request, response, next) => {
      try {
        const {url, browserState} = await flow.begin();
        response.append('Set-Cookie', serialize(cookieName, browserState, {...cookie, maxAge:600}));
        response.set('Cache-Control', 'no-store').redirect(303, url.href);
      } catch (error) {next(error);}
    },
    callback: async (request, response) => {
      response.append('Set-Cookie', serialize(cookieName, '', {...cookie, maxAge:0}));
      response.set('Cache-Control', 'no-store');
      try {
        const callback = new URL(flow.redirectUri);
        callback.search = new URL(request.originalUrl, flow.redirectUri.origin).search;
        const result = await flow.complete(callback, parse(request.headers.cookie ?? '')[cookieName]);
        await onLogin(result, request, response);
        response.redirect(303, destination.href);
      } catch {
        response.status(400).json({error:'Logowanie nie powiodło się. Rozpocznij je ponownie.'});
      }
    }
  };
}
