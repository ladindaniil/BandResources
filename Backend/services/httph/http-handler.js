const MODLOCATION = process.env.JSMODULES
const RSIDB_ORIGIN = process.env.RSIDB_ORIGIN
const URIDB_ORIGIN = process.env.URIDB_ORIGIN

const _http = await import("node:http");
const _rabbitmq = await import(MODLOCATION + "/rabbitmq.js");
const _api = await import(MODLOCATION + "/api.js")


const CREATE_RSI_SESSION = RSIDB_ORIGIN + "/activate"
const CREATE_URI_SESSION = URIDB_ORIGIN + "/activate"


async function request_handler(request, response) {

    const { url, method } = request;
    let payload = [];
    let SessionCredits;
    let rsi_request_successful, uri_request_successful, rabbitmq_request_successful;
    let response_payload = {};
    response.setHeader('Content-Type', 'application/json');

    function send_response() {
        if (rsi_request_successful && uri_request_successful && rabbitmq_request_successful) {
            response_payload.credits = SessionCredits;
            response.end(JSON.stringify(response_payload));
        }
    }

    function send_error(status_code, message) {
        response.statusCode = status_code;
        response_payload.error = message;
        response.end(JSON.stringify(response_payload));
    }

    if (method === 'POST') {

        if (url === '/api/v1/easyocr') {

            let uint32_session_id, session_requests;
            request
                .on('data', chunk => {
                    if (!chunk.length) return;
                    payload.push(chunk);
                    if (!session_requests) {
                        SessionCredits = _api.CreateSession();
                        const string_SessionCredits = JSON.stringify(SessionCredits);

                        uint32_session_id = Buffer.alloc(4);
                        uint32_session_id.writeInt32LE(SessionCredits.id, 0);

                        session_requests = [
                            _api.POST(CREATE_RSI_SESSION, string_SessionCredits).catch(() => false),
                            _api.POST(CREATE_URI_SESSION, string_SessionCredits).catch(() => false)
                        ];
                    }
                })
                .on('end', async () => {
                    if (!payload.length) {
                        send_error(400, 'Empty request body');
                        return;
                    }
                    [rsi_request_successful, uri_request_successful] = await Promise.all(session_requests);
                    payload.push(uint32_session_id);
                    payload = Buffer.concat(payload);
                    rabbitmq_request_successful = await _rabbitmq.push("easyocr_Q", payload);
                    send_response();
                })
        }

        if (url === '/api/v1/upscale') {

            let uint32_session_id, session_requests;
            request
                .on('data', chunk => {
                    if (!chunk.length) return;
                    payload.push(chunk);
                    if (!session_requests) {
                        SessionCredits = _api.CreateSession();
                        const string_SessionCredits = JSON.stringify(SessionCredits);

                        uint32_session_id = Buffer.alloc(4);
                        uint32_session_id.writeInt32LE(SessionCredits.id, 0);

                        session_requests = [
                            _api.POST(CREATE_RSI_SESSION, string_SessionCredits).catch(() => false),
                            _api.POST(CREATE_URI_SESSION, string_SessionCredits).catch(() => false)
                        ];
                    }
                })
                .on('end', async () => {
                    if (!payload.length) {
                        send_error(400, 'Empty request body');
                        return;
                    }
                    [rsi_request_successful, uri_request_successful] = await Promise.all(session_requests);
                    payload.push(uint32_session_id);
                    payload = Buffer.concat(payload);
                    rabbitmq_request_successful = await _rabbitmq.push("upscale_Q", payload);
                    send_response();
                })
        }
    }
}


function listener(request, response) { }

const server = _http.createServer(request_handler);

server.on('request', listener)
server.listen(process.env.PORT)