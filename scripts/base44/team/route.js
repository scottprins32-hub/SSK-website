import { createFileRoute } from '@tanstack/react-router';
import { teamResponse } from '@/lib/team.server';

// Team orders: one address for all steps, see src/lib/team.server.js.
export const Route = createFileRoute('/api/team')({
  server: { handlers: { POST: ({ request, context }) => teamResponse(request, () => context.getBase44()) } },
});
