// User Response Identification db - URIdb

USER_RESPONSE_IDENTIFICATION_TABLE = {}
const INITIAL_RECORD = {
    value: null,
    token: null
}
function on_request(request, response) {
    const { url, method } = request;
    let body = [];
    let response_body = {};

    if (method === 'POST') {

        if (url === '/readvalue') {
            request
                .on('data', chunk => { body.push(chunk) })
                .on('end', chunk => {
                    let request_body = JSON.parse(Buffer.concat(body).toString());
                    let id = request_body["id"];
                    let client_token = request_body.token;
                    try {

                        if (client_token != USER_RESPONSE_IDENTIFICATION_TABLE[id].token && client_token != null) {
                            response.statusCode = 401;
                            response.end();
                            return;
                        }

                        response_body.value = USER_RESPONSE_IDENTIFICATION_TABLE[id].value

                    }

                    catch (error) {
                        response_body.error = "Content-Type:json required";
                    }
                    response.end(JSON.stringify(response_body));
                    USER_RESPONSE_IDENTIFICATION_TABLE[id] = INITIAL_RECORD;

                })
            return;
        }

        if (url === '/activate') {

            request
                .on('data', chunk => { body.push(chunk) })
                .on('end', chunk => {
                    request_body = JSON.parse(Buffer.concat(body).toString());
                    let id = request_body.id;
                    let MainRecord = {
                        value: null,
                        token: request_body.token
                    }

                    USER_RESPONSE_IDENTIFICATION_TABLE[id] = MainRecord;
                    console.log(USER_RESPONSE_IDENTIFICATION_TABLE)

                    response.end();
                })
            return;

        }


        if (url === '/setvalue') {

            request
                .on('data', chunk => { body.push(chunk) })
                .on('end', chunk => {
                    request_body = JSON.parse(Buffer.concat(body).toString());
                    let id = request_body.id;
                    if (USER_RESPONSE_IDENTIFICATION_TABLE[id].token == null) {
                        response.end();
                        return;
                    }
                    let value = request_body.value;

                    USER_RESPONSE_IDENTIFICATION_TABLE[id].value = value;
                    console.log(USER_RESPONSE_IDENTIFICATION_TABLE)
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