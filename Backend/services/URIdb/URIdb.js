// User Response Identification db - URIdb

USER_RESPONSE_IDENTIFICATION_TABLE = {}
const SESSION_TEMPLATE = {
    value: null,
    token: null
}
function on_request(request, response) {
    const { url, method } = request;
    let body = [];
    let response_body = {};
    let request_body, id;

    if (method === 'POST') {

        // {
        //  "id": 12,
        //  "token": 3142
        // }

        if (url === '/readvalue') {
            request
                .on('data', chunk => { body.push(chunk) })
                .on('end', chunk => {
                    try {
                        request_body = JSON.parse(Buffer.concat(body).toString());
                        id = request_body["id"];
                        let client_token = request_body.token;

                        if (USER_RESPONSE_IDENTIFICATION_TABLE[id].token == null) {
                            response.statusCode = 401;
                            response.end();
                            return;
                        }

                        if (client_token == null || client_token != USER_RESPONSE_IDENTIFICATION_TABLE[id].token) {
                            response.statusCode = 403;
                            response.end();
                            return;
                        }

                        response_body.value = USER_RESPONSE_IDENTIFICATION_TABLE[id].value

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
                    USER_RESPONSE_IDENTIFICATION_TABLE[id] = SESSION_TEMPLATE;

                })
            console.log(`read ${USER_RESPONSE_IDENTIFICATION_TABLE}`)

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
                            value: null,
                            token: request_body.token
                        }

                        USER_RESPONSE_IDENTIFICATION_TABLE[id] = SessionCredits;
                        console.log(`activate ${USER_RESPONSE_IDENTIFICATION_TABLE}`)

                        response.end();
                    }
                    catch (err) {
                        response_body.error = "Unknown error occured";
                        response.end(JSON.stringify(response_body))
                    }
                })
            return;

        }


        if (url === '/setvalue') {

            // {
            //     "id": 12,
            //     "value": "jvfjjf"
            // }

            request
                .on('data', chunk => { body.push(chunk) })
                .on('end', chunk => {
                    try {
                        request_body = JSON.parse(Buffer.concat(body).toString());
                        let id = request_body.id;
                        if (USER_RESPONSE_IDENTIFICATION_TABLE[id].token == null) {
                            response.statusCode = 401;
                            response.end();
                            return;
                        }
                        let value = request_body.value;

                        USER_RESPONSE_IDENTIFICATION_TABLE[id].value = value;
                        console.log(`setstate ${USER_RESPONSE_IDENTIFICATION_TABLE}`)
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