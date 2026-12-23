// Request State Identification - RSIdb

USER_REQUEST_STATE_IDENTIFICATION_TABLE = {}

const SESSION_TEMPLATE = {
    state: null,
    token: null
}
function on_request(request, response) {
    const { method, url } = request;
    let body = [];
    let response_body = {};
    let request_body, id;

    if (method === 'POST') {

        if (url === '/readstate') {
            request
                .on('data', chunk => { body.push(chunk) })
                .on('end', chunk => {
                    request_body = JSON.parse(Buffer.concat(body).toString());
                    id = request_body["id"];
                    let client_token = request_body.token;
                    try {
                        if (USER_REQUEST_STATE_IDENTIFICATION_TABLE[id].token == null) {
                            response.statusCode = 401;
                            response.end();
                            return;
                        }

                        if (client_token == null || client_token != USER_REQUEST_STATE_IDENTIFICATION_TABLE[id].token) {
                            response.statusCode = 403;
                            response.end();
                            return;
                        }
                        state = USER_REQUEST_STATE_IDENTIFICATION_TABLE[id].state;
                        response_body.state = state;

                    }

                    catch (error) {
                        if (error instanceof TypeError) {
                            response.statusCode = 401;
                            response.end();
                            return;
                        }
                        else
                            response_body.error = "expected json, got string";
                    }

                    response.end(JSON.stringify(response_body));
                    if (state > 2) {
                        USER_REQUEST_STATE_IDENTIFICATION_TABLE[id] = SESSION_TEMPLATE;
                    }
                })
            return;
        }

        if (url === '/activate') {

            // {
            // "id":12,
            // "token":3142
            // }

            request
                .on('data', chunk => { body.push(chunk) })
                .on('end', chunk => {
                    try {
                        request_body = JSON.parse(Buffer.concat(body).toString());
                        let id = request_body.id;
                        let SessionCredits = {
                            state: 0,
                            token: request_body.token
                        }

                        USER_REQUEST_STATE_IDENTIFICATION_TABLE[id] = SessionCredits;
                        console.log(USER_REQUEST_STATE_IDENTIFICATION_TABLE)

                        response.end();
                    }
                    catch (err){
                        response_body.error = "Unknown error occured";
                        response.end(JSON.stringify(response_body))
                    }
                })
            return;

        }


        if (url === '/setstate') {

            // {
            //     "id": 12,
            //     "state": 1
            // }

            request
                .on('data', chunk => { body.push(chunk) })
                .on('end', chunk => {
                    try {
                        request_body = JSON.parse(Buffer.concat(body).toString());
                        let id = request_body.id;
                        if (USER_REQUEST_STATE_IDENTIFICATION_TABLE[id].token == null) {
                            response.statusCode = 401
                            response.end();
                            return;
                        }
                        let state = request_body.state;

                        USER_REQUEST_STATE_IDENTIFICATION_TABLE[id].state = state;
                        console.log(USER_REQUEST_STATE_IDENTIFICATION_TABLE)
                        response.end();
                    }
                    catch (err) {

                        response_body.error = "Unknown error occured";
                        response.end(JSON.stringify(response_body))
                    }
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