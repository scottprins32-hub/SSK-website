// Team orders: one address for all steps, see team.server.js. A Base44 function, because only there the closed tables open.
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { teamResponse } from './team.server.js';

Deno.serve(request => request.method === 'POST' ? teamResponse(request, () => createClientFromRequest(request)) : Response.json({ error: 'invalid_request' }, { status: 405 }));
