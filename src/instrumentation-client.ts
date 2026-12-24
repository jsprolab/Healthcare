import { initBotId } from 'botid/client/core';

// Invisible bot protection for forms that accept public submissions.
// Blocks automated spam/abuse without CAPTCHAs or rate limits that could
// affect legitimate users.
initBotId({
  protect: [
    { path: '/api/claim', method: 'POST' },
    { path: '/api/report', method: 'POST' },
    { path: '/api/reviews', method: 'POST' },
  ],
});
