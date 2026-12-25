const { app } = require('@azure/functions');
const { handle } = require('./contact');
const { save, notify } = require('./services');

app.http('contact', {
  route: 'contact', methods: ['POST'], authLevel: 'anonymous',
  handler: (request, context) => handle(request, context, { save, notify }),
});
