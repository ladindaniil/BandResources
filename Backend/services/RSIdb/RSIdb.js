// Request State Identification - RSIdb

USER_REQUEST_STATE_IDENTIFICATION_TABLE = {}

function on_request(request, response) {
    const { method, url } = request;
    let body = [];
    let response_body = {};

    if (method === 'POST') {

        if (url === '/readstate') {
            request
                .on('data', chunk => { body.push(chunk) })
                .on('end', chunk => {
                    try {
                        let request_body = JSON.parse(Buffer.concat(body).toString());
                        let id = request_body["session_id"];
                        let state = USER_REQUEST_STATE_IDENTIFICATION_TABLE[id];

                        if (!state) {
                            response.statusCode = 404;
                            let message = "invalid identifier";
                            response_body.message = message;
                        }
                        else {
                            response_body.state = state;
                        }

                    }

                    catch (error) {
                        response_body.error = "Content-Type:json required";
                    }

                    response.end(JSON.stringify(response_body));
                })
            return;
        }




        if (url === '/assignstate') {

            request
                .on('data', chunk => { body.push(chunk) })
                .on('end', chunk => {
                    request_body = JSON.parse(Buffer.concat(body).toString());
                    Object.assign(USER_REQUEST_STATE_IDENTIFICATION_TABLE, request_body);
                    response.end();
                })
            return;

        }
    }
}

const http = require("node:http");
const server = http.createServer(on_request);

function listener() { };
server.on('request', listener)
server.listen(process.env.PORT)