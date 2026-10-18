// User Response Identification db - URIdb

URI_TABLE = {}

function on_request(request, response) {
    const { url, method } = request;
    let body = [];
    let response_body = {};

    if (method === 'POST') {

        if (url === '/readvalue') {
            request
                .on('data', chunk => { body.push(chunk) })
                .on('end', chunk => {
                    try {
                        let request_body = JSON.parse(Buffer.concat(body).toString());
                        let id = request_body["session_id"];
                        let result = URI_TABLE[id];

                        if (!result) {
                            response.statusCode = 404;
                            let message = "invalid identifier";
                            response_body.message = message;
                        }
                        else {
                            response_body.result = result;
                        }

                    }

                    catch (error) {
                        response_body.error = "Content-Type:json required";
                    }
                    response.end(JSON.stringify(response_body));
                })
            return;
        }




        if (url === '/assignvalue') {

            request
                .on('data', chunk => { body.push(chunk) })
                .on('end', chunk => {
                    request_body = JSON.parse(Buffer.concat(body).toString());
                    Object.assign(URI_TABLE, request_body);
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