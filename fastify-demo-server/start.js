const fastify = require('fastify');

const app = fastify({
    logger: true,
});

app.addHook('onRoute', function inspector(routeOptions) {
    console.log(routeOptions);
})

app.listen({
    port: 8080,
    host: '0.0.0.0'
})
    .then(handler)
    .catch(errorHandler)

function handler(address) {
    console.log(`Server is running on ${address}`);
}

function errorHandler(reason) {
    console.error(reason);
}